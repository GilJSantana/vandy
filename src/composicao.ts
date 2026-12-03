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

/** Aplica as migrações pendentes. Roda na inicialização, antes do servidor (ADR 0006). */
export function prepararBanco(): Promise<void> {
  return migrar(exigir('DATABASE_URL'));
}
