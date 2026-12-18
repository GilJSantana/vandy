import { describe, expect, it } from 'vitest';
import { agruparPorRegiao, chaveCidade, localizarCidades, nomeEstado } from './cobertura';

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

describe('agruparPorRegiao', () => {
  it('região com mais cidades primeiro, empate em ordem alfabética, cidades em ordem', () => {
    const grupos = agruparPorRegiao([
      { nome: 'Sumaré', regiao: 'Campinas' },
      { nome: 'Bauru', regiao: 'Bauru' },
      { nome: 'Atibaia', regiao: 'Campinas' },
      { nome: 'Assis', regiao: 'Marília' },
    ]);
    expect(grupos.map((g) => g.regiao)).toEqual(['Campinas', 'Bauru', 'Marília']);
    expect(grupos[0]?.municipios.map((m) => m.nome)).toEqual(['Atibaia', 'Sumaré']);
  });
});

describe('nomeEstado', () => {
  it('traduz a sigla e devolve a desconhecida como veio', () => {
    expect(nomeEstado('MT')).toBe('Mato Grosso');
    expect(nomeEstado('XX')).toBe('XX');
  });
});
