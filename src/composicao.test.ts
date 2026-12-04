import { describe, expect, it } from 'vitest';
import { ocultarSegredos, variaveisFaltando } from './composicao';

describe('ocultarSegredos', () => {
  const env = {
    BANCO_URL: 'tcp://usuario:s3nh%40forte@db.exemplo/vandy',
    SMTP_PASS: 'senha-smtp',
    TURNSTILE_SECRET_KEY: 'chave-secreta',
    IP_HASH_SALT: 'sal',
    SMTP_HOST: 'smtp.exemplo',
    VAZIA: '',
  };

  it('troca por *** valores de variáveis com nome de segredo', () => {
    const texto = `falhou ${env.BANCO_URL} senha-smtp chave-secreta sal smtp.exemplo`;
    expect(ocultarSegredos(texto, env)).toBe('falhou *** *** *** *** smtp.exemplo');
  });

  it('oculta também a senha solta de uma URL, já decodificada', () => {
    expect(ocultarSegredos('usou s3nh@forte', env)).toBe('usou ***');
  });
});

describe('variaveisFaltando', () => {
  it('devolve só os nomes das vazias ou ausentes', () => {
    expect(variaveisFaltando({ DATABASE_URL: 'x', SMTP_HOST: '  ' })).toEqual([
      'SMTP_HOST',
      'SMTP_PORT',
      'SMTP_USER',
      'SMTP_PASS',
      'LEADS_AVISO_PARA',
      'TURNSTILE_SECRET_KEY',
      'SITE_URL',
      'IP_HASH_SALT',
    ]);
  });
});
