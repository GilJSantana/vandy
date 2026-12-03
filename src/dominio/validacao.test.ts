import { describe, expect, it } from 'vitest';
import { normalizarCnpj, normalizarWhatsapp } from './validacao';

describe('normalizarCnpj', () => {
  it('aceita CNPJ numérico com ou sem máscara', () => {
    expect(normalizarCnpj('11.222.333/0001-81')).toBe('11222333000181');
    expect(normalizarCnpj('11222333000181')).toBe('11222333000181');
  });

  it('aceita CNPJ alfanumérico (exemplo da Receita Federal)', () => {
    expect(normalizarCnpj('12.ABC.345/01DE-35')).toBe('12ABC34501DE35');
    expect(normalizarCnpj('12abc34501de35')).toBe('12ABC34501DE35');
  });

  it('recusa dígito verificador errado, tamanho errado e repetidos', () => {
    expect(normalizarCnpj('11.222.333/0001-82')).toBeUndefined();
    expect(normalizarCnpj('12ABC34501DE36')).toBeUndefined();
    expect(normalizarCnpj('1122233300018')).toBeUndefined();
    expect(normalizarCnpj('00000000000000')).toBeUndefined();
    expect(normalizarCnpj('12ABC34501DEAB')).toBeUndefined();
  });
});

describe('normalizarWhatsapp', () => {
  it('normaliza celular e fixo para +55', () => {
    expect(normalizarWhatsapp('(14) 99876-5432')).toBe('+5514998765432');
    expect(normalizarWhatsapp('+55 14 99876-5432')).toBe('+5514998765432');
    expect(normalizarWhatsapp('14 3222-1111')).toBe('+551432221111');
  });

  it('recusa DDD inválido e tamanho errado', () => {
    expect(normalizarWhatsapp('(01) 99876-5432')).toBeUndefined();
    expect(normalizarWhatsapp('99876-5432')).toBeUndefined();
    expect(normalizarWhatsapp('+1 555 123 4567')).toBeUndefined();
    expect(normalizarWhatsapp('')).toBeUndefined();
  });
});
