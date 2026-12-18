import { spawn, type ChildProcess } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { eq, like } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { criarBanco, type Banco } from '../../src/adaptadores/drizzle/conexao';
import { consentimentos, leads } from '../../src/adaptadores/drizzle/schema';
import { variavel } from './ambiente';

// Sobe o build real (npm run build antes) e fala com ele por HTTP. Teste de aceite do
// deploy (ADR 0011): roda uma cópia só de dist/, numa pasta temporária sem node_modules.
const PORTA = 4322;
const SITE = `http://localhost:${PORTA}`;
const URL_ROTA = `${SITE}/api/leads`;
const MARCA = `Rota${Date.now()}`;

let servidor: ChildProcess;
let pastaIsolada = '';
let log = '';
let banco: Banco;

beforeAll(async () => {
  if (!existsSync('dist/iniciar.mjs')) throw new Error('Rode npm run build antes deste teste');
  banco = criarBanco(variavel('DATABASE_URL'));
  pastaIsolada = mkdtempSync(join(tmpdir(), 'vandy-dist-'));
  cpSync('dist', pastaIsolada, { recursive: true });
  servidor = spawn('node', ['iniciar.mjs'], {
    cwd: pastaIsolada,
    env: {
      ...process.env,
      PORT: String(PORTA),
      HOST: '127.0.0.1',
      SITE_URL: SITE,
      // Chave de teste pública da Cloudflare que sempre aprova.
      TURNSTILE_SECRET_KEY: '1x0000000000000000000000000000000AA',
      // Só no teste: o Mailpit local usa certificado autoassinado.
      NODE_TLS_REJECT_UNAUTHORIZED: '0',
    },
  });
  servidor.stdout?.on('data', (d) => (log += d));
  servidor.stderr?.on('data', (d) => (log += d));
  for (let i = 0; i < 60; i++) {
    if (
      await fetch(SITE).then(
        (r) => r.ok,
        () => false,
      )
    )
      return;
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Servidor não subiu:\n${log}`);
}, 30_000);

afterAll(async () => {
  servidor?.kill();
  if (pastaIsolada) rmSync(pastaIsolada, { recursive: true, force: true });
  if (!banco) return;
  await banco.delete(leads).where(like(leads.nome, `${MARCA}%`));
  await banco.$client.end();
});

let ipSeguinte = 1;
const ipNovo = () => `10.0.${Math.floor(Math.random() * 250)}.${ipSeguinte++}`;

function campos(extra: Record<string, string> = {}) {
  return {
    nome: `${MARCA} ${crypto.randomUUID()}`,
    empresa: 'Empresa Teste',
    tipoNegocio: 'loja',
    cidade: 'Cidade Teste',
    uf: 'SP',
    whatsapp: '(14) 99876-5432',
    email: '',
    cnpj: '11.222.333/0001-81',
    origem: '/?utm_source=teste',
    aceite: 'on',
    website: '',
    'cf-turnstile-response': 'XXXX.DUMMY.TOKEN.XXXX',
    ...extra,
  };
}

function enviar(
  dados: Record<string, string>,
  opcoes: { origin?: string | null; ip?: string; json?: boolean; corpo?: BodyInit } = {},
) {
  const headers = new Headers({ 'Content-Type': 'application/x-www-form-urlencoded' });
  if (opcoes.origin !== null) headers.set('Origin', opcoes.origin ?? SITE);
  if (opcoes.json !== false) headers.set('Accept', 'application/json');
  headers.set('X-Forwarded-For', `203.0.113.9, ${opcoes.ip ?? ipNovo()}`);
  return fetch(URL_ROTA, {
    method: 'POST',
    headers,
    body: opcoes.corpo ?? new URLSearchParams(dados),
    redirect: 'manual',
    // @ts-expect-error duplex é exigido pelo Node para corpo em stream
    duplex: 'half',
  });
}

async function contarLeads() {
  return (
    await banco
      .select({ id: leads.id })
      .from(leads)
      .where(like(leads.nome, `${MARCA}%`))
  ).length;
}

async function leadPorNome(nome: string) {
  const [lead] = await banco.select().from(leads).where(eq(leads.nome, nome));
  return lead;
}

async function esperarAviso(id: string) {
  for (let i = 0; i < 20; i++) {
    const r = await fetch(
      `http://127.0.0.1:8025/api/v1/search?query=${encodeURIComponent(`"ID: ${id}"`)}`,
    );
    const { messages } = (await r.json()) as { messages: unknown[] };
    if (messages.length) return messages.length;
    await new Promise((r) => setTimeout(r, 250));
  }
  return 0;
}

describe('dist/ isolado', () => {
  it('migra, sobe e responde a home sem node_modules', async () => {
    expect(log).toContain('banco: conectado');
    expect(log).toMatch(/migrações aplicadas: \d+/);
    expect(log).toContain('servidor: subindo');
    expect((await fetch(SITE)).status).toBe(200);
  });

  it('não processa imagem em execução: /_image responde 404', async () => {
    expect((await fetch(`${SITE}/_image?href=/favicon.ico&w=16&f=webp`)).status).toBe(404);
  });
});

describe('POST /api/leads', () => {
  it('grava lead e consentimento, avisa por e-mail e responde ok', async () => {
    const dados = campos();
    const resposta = await enviar(dados);
    expect(resposta.status).toBe(200);
    expect(await resposta.json()).toEqual({ ok: true });

    const lead = await leadPorNome(dados.nome);
    expect(lead).toMatchObject({
      tipo: 'revenda',
      uf: 'SP',
      whatsapp: '+5514998765432',
      cnpj: '11222333000181',
      email: null,
      origem: '/?utm_source=teste',
      status: 'novo',
    });
    const [aceite] = await banco
      .select()
      .from(consentimentos)
      .where(eq(consentimentos.leadId, lead?.id ?? ''));
    expect(aceite?.versaoPolitica).toMatch(/\S/);
    expect(aceite?.ipHash).toMatch(/^[0-9a-f]{64}$/);
    expect(await esperarAviso(lead?.id ?? '')).toBe(1);
    expect((await leadPorNome(dados.nome))?.notificadoEm).toBeInstanceOf(Date);
  });

  it('sem Accept JSON responde 303 para destinos fixos', async () => {
    const ok = await enviar(campos(), { json: false });
    expect(ok.status).toBe(303);
    expect(ok.headers.get('location')).toBe('/?envio=ok#quero-revender');

    const erro = await enviar(campos({ aceite: '' }), { json: false });
    expect(erro.status).toBe(303);
    expect(erro.headers.get('location')).toBe('/?envio=erro#quero-revender');
  });

  it('sem Accept JSON, envio vindo de /contato volta para /contato', async () => {
    const ok = await enviar(campos({ origem: '/contato?utm_source=teste' }), { json: false });
    expect(ok.headers.get('location')).toBe('/contato?envio=ok#quero-revender');
    const erro = await enviar(campos({ origem: '/contato', aceite: '' }), { json: false });
    expect(erro.headers.get('location')).toBe('/contato?envio=erro#quero-revender');
    // Origem desconhecida nunca vira destino: volta para a home.
    const outra = await enviar(campos({ origem: '//exemplo.com' }), { json: false });
    expect(outra.headers.get('location')).toBe('/?envio=ok#quero-revender');
  });

  it('aceita envio sem UF (página antiga aberta no navegador) e grava UF nula', async () => {
    const { uf: _semUf, ...dados } = campos();
    expect((await enviar(dados)).status).toBe(200);
    expect((await leadPorNome(dados.nome))?.uf).toBeNull();
  });

  const recusas: [string, () => Promise<Response>][] = [
    ['Origin de outro site', () => enviar(campos(), { origin: 'https://exemplo.com' })],
    ['sem Origin', () => enviar(campos(), { origin: null })],
    ['corpo acima de 8 KB', () => enviar(campos({ mensagem: 'x'.repeat(9000) }))],
    [
      'corpo acima de 8 KB sem Content-Length',
      () =>
        enviar(campos(), {
          corpo: new ReadableStream({
            start(c) {
              c.enqueue(new TextEncoder().encode(`nome=${'x'.repeat(9000)}`));
              c.close();
            },
          }),
        }),
    ],
    ['campo-isca preenchido', () => enviar(campos({ website: 'http://spam.example' }))],
    ['sem token do Turnstile', () => enviar(campos({ 'cf-turnstile-response': '' }))],
    ['WhatsApp inválido', () => enviar(campos({ whatsapp: '123' }))],
    ['CNPJ com dígito errado', () => enviar(campos({ cnpj: '11.222.333/0001-82' }))],
    ['sem aceite', () => enviar(campos({ aceite: '' }))],
    ['tipo de negócio fora da lista', () => enviar(campos({ tipoNegocio: 'banco' }))],
    ['UF fora da lista', () => enviar(campos({ uf: 'XX' }))],
  ];

  it.each(recusas)('recusa %s com a mesma resposta genérica e sem gravar', async (_, chamar) => {
    const antes = await contarLeads();
    const resposta = await chamar();
    expect(resposta.status).toBe(400);
    expect(await resposta.text()).toBe('{"ok":false}');
    expect(await contarLeads()).toBe(antes);
  });

  it('limita a 5 envios por hora por IP, usando a última entrada do X-Forwarded-For', async () => {
    const ip = ipNovo();
    for (let i = 0; i < 5; i++) expect((await enviar(campos(), { ip })).status).toBe(200);
    const sexto = campos();
    expect((await enviar(sexto, { ip })).status).toBe(400);
    expect(await leadPorNome(sexto.nome)).toBeUndefined();
    expect((await enviar(campos())).status).toBe(200);
  });

  it('não escreve dados pessoais no log', () => {
    expect(log).not.toContain(MARCA);
    expect(log).not.toContain('99876');
    expect(log).not.toContain('11222333000181');
  });
});
