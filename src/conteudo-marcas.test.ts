// Critério de aceite: marca sem relação comercial confirmada não aparece como representada
// nem com fabricação atribuída a alguém (caso Ciclos 360 / Grupo Mizza).
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const PASTA = 'src/content/marcas';
const PROIBIDO = /represent|fabric|produz|Mizza/i;

const marcas = readdirSync(PASTA)
  .filter((f) => f.endsWith('.md'))
  .map((arquivo) => {
    const texto = readFileSync(join(PASTA, arquivo), 'utf8');
    // Comentários YAML explicam a pendência e podem citar o fabricante; não são publicados.
    const publicado = texto.replace(/^#.*$/gm, '');
    return { arquivo, texto, publicado, confirmada: !/^relacaoConfirmada:\s*false\b/m.test(texto) };
  });

describe('marcas sem relação comercial confirmada', () => {
  it('a Ciclos 360 está marcada como sem confirmação', () => {
    expect(marcas.find((m) => m.arquivo === 'ciclos-360.md')?.confirmada).toBe(false);
  });

  for (const { arquivo, publicado } of marcas.filter((m) => !m.confirmada)) {
    it(`${arquivo} não diz que a Vandy representa nem quem fabrica`, () => {
      expect(publicado.match(PROIBIDO)?.[0]).toBeUndefined();
    });
  }
});
