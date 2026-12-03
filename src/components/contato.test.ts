import { describe, expect, it } from 'vitest';
import { formatarWhatsapp, linkWhatsapp } from './contato';

describe('formatarWhatsapp', () => {
  it('formata celular com DDD', () => {
    expect(formatarWhatsapp('5511991926890')).toBe('(11) 99192-6890');
  });

  it('recusa número fora do formato', () => {
    expect(() => formatarWhatsapp('11991926890')).toThrow();
    expect(() => formatarWhatsapp('551133334444')).toThrow();
  });
});

describe('linkWhatsapp', () => {
  it('monta o link wa.me com a mensagem codificada', () => {
    expect(linkWhatsapp('5511991926890', 'Olá, vim pelo site & quero revender')).toBe(
      'https://wa.me/5511991926890?text=Ol%C3%A1%2C%20vim%20pelo%20site%20%26%20quero%20revender',
    );
  });
});
