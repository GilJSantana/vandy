import { describe, expect, it } from 'vitest';
import { RepositorioLeadsEmMemoria } from '../adaptadores/em-memoria/repositorio-leads-em-memoria';
import { VerificadorAntiRoboEmMemoria } from '../adaptadores/em-memoria/verificador-anti-robo-em-memoria';
import { LIMITE_ENVIOS_POR_HORA, verificarEnvio } from './verificar-envio';

const agora = new Date('2026-12-03T10:15:00Z');
const envio = { ipHash: 'a'.repeat(64), isca: '', tokenAntiRobo: 'token' };

function portas(antiRoboAprova = true) {
  return {
    repositorio: new RepositorioLeadsEmMemoria(),
    antiRobo: new VerificadorAntiRoboEmMemoria(antiRoboAprova),
  };
}

describe('verificarEnvio', () => {
  it('aceita envio dentro do limite, sem isca e com token válido', async () => {
    const p = portas();
    expect(await verificarEnvio(envio, p, agora)).toBe(true);
    expect(p.antiRobo.tokens).toEqual(['token']);
  });

  it(`recusa a partir do envio ${LIMITE_ENVIOS_POR_HORA + 1} na mesma hora, sem consultar o anti-robô`, async () => {
    const p = portas();
    for (let i = 0; i < LIMITE_ENVIOS_POR_HORA; i++) {
      expect(await verificarEnvio(envio, p, agora)).toBe(true);
    }
    expect(await verificarEnvio(envio, p, agora)).toBe(false);
    expect(p.antiRobo.tokens).toHaveLength(LIMITE_ENVIOS_POR_HORA);
  });

  it('libera de novo na hora seguinte', async () => {
    const p = portas();
    for (let i = 0; i <= LIMITE_ENVIOS_POR_HORA; i++) await verificarEnvio(envio, p, agora);
    expect(await verificarEnvio(envio, p, new Date('2026-12-03T11:00:00Z'))).toBe(true);
  });

  it('recusa quando o campo-isca vem preenchido, sem consultar o anti-robô', async () => {
    const p = portas();
    expect(await verificarEnvio({ ...envio, isca: 'http://spam' }, p, agora)).toBe(false);
    expect(p.antiRobo.tokens).toEqual([]);
  });

  it('recusa quando o anti-robô reprova', async () => {
    expect(await verificarEnvio(envio, portas(false), agora)).toBe(false);
  });
});
