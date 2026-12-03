import { describe, expect, it } from 'vitest';
import { anosDeMercado } from './empresa';

describe('anosDeMercado', () => {
  it('conta só os anos-calendário completos depois do ano de início', () => {
    expect(anosDeMercado(2015, new Date('2026-12-03T12:00:00Z'))).toBe(10);
  });

  it('muda na virada do ano, à meia-noite de Brasília', () => {
    // 31/12/2026 23:59 em Brasília (UTC−3) ainda é 2026.
    expect(anosDeMercado(2015, new Date('2027-01-01T02:59:59Z'))).toBe(10);
    // 1º/1/2027 00:00 em Brasília: 2016 a 2026 completos.
    expect(anosDeMercado(2015, new Date('2027-01-01T03:00:00Z'))).toBe(11);
  });

  it('no limite, o próprio ano de início e o ano seguinte não têm ano completo garantido', () => {
    expect(anosDeMercado(2015, new Date('2015-06-01T12:00:00Z'))).toBe(0);
    expect(anosDeMercado(2015, new Date('2016-12-31T12:00:00Z'))).toBe(0);
    expect(anosDeMercado(2015, new Date('2017-01-01T12:00:00Z'))).toBe(1);
  });

  it('não devolve número negativo para ano de início no futuro', () => {
    expect(anosDeMercado(2030, new Date('2026-12-03T12:00:00Z'))).toBe(0);
  });

  it('recusa ano de início que não é inteiro', () => {
    expect(() => anosDeMercado(2015.5, new Date('2026-12-03T12:00:00Z'))).toThrow();
  });
});
