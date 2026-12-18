import { describe, expect, it } from 'vitest';
import { chaveCidade, localizarCidades } from './cobertura';

describe('chaveCidade', () => {
  it('ignora acento, trema, caixa e espaços sobrando', () => {
    expect(chaveCidade('Birigüi')).toBe(chaveCidade('Birigui'));
    expect(chaveCidade('Piratininga ')).toBe('piratininga');
    expect(chaveCidade('SÃO  José dos Campos')).toBe('sao jose dos campos');
  });

  it('mantém o hífen, que distingue nomes no IBGE', () => {
    expect(chaveCidade('Embu-Guaçu')).toBe('embu-guacu');
  });
});

describe('localizarCidades', () => {
  const municipios = [
    { codigo: '1', nome: 'Birigui' },
    { codigo: '2', nome: 'São Paulo' },
  ];

  it('casa a grafia da Mercos com a do IBGE', () => {
    const { encontrados, faltando } = localizarCidades(['Birigüi', 'São Paulo'], municipios);
    expect(encontrados.map((m) => m.codigo)).toEqual(['1', '2']);
    expect(faltando).toEqual([]);
  });

  it('devolve o nome sem par em vez de descartar', () => {
    expect(localizarCidades(['Cidade Inventada'], municipios).faltando).toEqual([
      'Cidade Inventada',
    ]);
  });
});
