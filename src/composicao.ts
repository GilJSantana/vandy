// Único lugar que liga portas a adaptadores. Configuração só por variável de
// ambiente (hPanel em hml/produção, .env local); nenhum valor fica no código.
import { createHmac } from 'node:crypto';
import { criarBanco, migrar } from './adaptadores/drizzle/conexao';
import { RepositorioLeadsDrizzle } from './adaptadores/drizzle/repositorio-leads-drizzle';
import { NotificadorSmtp } from './adaptadores/smtp/notificador-smtp';
import { VerificadorTurnstile } from './adaptadores/turnstile/verificador-turnstile';
import type { Notificador } from './portas/notificador';
import type { RepositorioLeads } from './portas/repositorio-leads';
import type { VerificadorAntiRobo } from './portas/verificador-anti-robo';

export interface Portas {
  repositorio: RepositorioLeads;
  notificador: Notificador;
  antiRobo: VerificadorAntiRobo;
}

function exigir(nome: string): string {
  const valor = process.env[nome]?.trim();
  // Só o nome: o valor nunca vai para o log.
  if (!valor) throw new Error(`Variável de ambiente ${nome} não definida`);
  return valor;
}

function criarPortas(): Portas {
  const porta = Number(exigir('SMTP_PORT'));
  if (!Number.isInteger(porta)) throw new Error('Variável de ambiente SMTP_PORT inválida');
  const usuario = exigir('SMTP_USER');
  return {
    repositorio: new RepositorioLeadsDrizzle(criarBanco(exigir('DATABASE_URL'))),
    notificador: new NotificadorSmtp({
      host: exigir('SMTP_HOST'),
      porta,
      usuario,
      senha: exigir('SMTP_PASS'),
      de: usuario,
      para: exigir('LEADS_AVISO_PARA')
        .split(',')
        .map((e) => e.trim())
        .filter(Boolean),
    }),
    antiRobo: new VerificadorTurnstile(exigir('TURNSTILE_SECRET_KEY')),
  };
}

let instancia: Portas | undefined;

/** Portas da aplicação, criadas no primeiro uso (o build não precisa das variáveis). */
export function portas(): Portas {
  instancia ??= criarPortas();
  return instancia;
}

export interface Ambiente {
  /** Origem pública do site (SITE_URL), para comparar com o cabeçalho Origin. */
  origemSite: string;
  /** HMAC-SHA256 do IP com IP_HASH_SALT: 64 caracteres hex; o IP não é guardado. */
  hashIp(ip: string): string;
}

let ambienteCriado: Ambiente | undefined;

export function ambiente(): Ambiente {
  if (!ambienteCriado) {
    const origemSite = new URL(exigir('SITE_URL')).origin;
    const sal = exigir('IP_HASH_SALT');
    ambienteCriado = {
      origemSite,
      hashIp: (ip) => createHmac('sha256', sal).update(ip).digest('hex'),
    };
  }
  return ambienteCriado;
}

/** Variáveis exigidas na execução (o build só precisa de TURNSTILE_SITE_KEY e SITE_URL). */
const VARIAVEIS = [
  'DATABASE_URL',
  'SMTP_HOST',
  'SMTP_PORT',
  'SMTP_USER',
  'SMTP_PASS',
  'LEADS_AVISO_PARA',
  'TURNSTILE_SECRET_KEY',
  'SITE_URL',
  'IP_HASH_SALT',
];

/** Nomes (nunca valores) das variáveis exigidas que estão vazias ou ausentes. */
export function variaveisFaltando(env = process.env): string[] {
  return VARIAVEIS.filter((nome) => !env[nome]?.trim());
}

const NOME_SECRETO = /SENHA|SECRET|SALT|PASS|TOKEN|URL/i;

/** Troca por *** o valor de toda variável com nome de segredo que aparecer no texto. */
export function ocultarSegredos(texto: string, env = process.env): string {
  const valores = Object.entries(env)
    .flatMap(([nome, valor]) => {
      const v = valor?.trim();
      if (!v || !NOME_SECRETO.test(nome)) return [];
      // A senha dentro de DATABASE_URL também pode aparecer sozinha numa mensagem.
      const senha = URL.canParse(v) ? decodeURIComponent(new URL(v).password) : '';
      return senha ? [v, senha] : [v];
    })
    // Maiores primeiro: a URL inteira some antes da senha que está dentro dela.
    .sort((a, b) => b.length - a.length);
  return valores.reduce((t, v) => t.replaceAll(v, '***'), texto);
}

/** Aplica as migrações pendentes e devolve quantas. Roda antes do servidor (ADR 0006). */
export function prepararBanco(pasta: string, aoConectar?: () => void): Promise<number> {
  return migrar(exigir('DATABASE_URL'), pasta, aoConectar);
}
