import { expect, it } from 'vitest';
import { aplicarCabecalhos, CABECALHOS_SEGURANCA } from './cabecalhos-seguranca';

it('aplica todos os cabeçalhos de segurança na resposta', () => {
  const definidos = new Map<string, string>();
  aplicarCabecalhos({ setHeader: (n: string, v: string) => definidos.set(n, v) });
  expect(Object.fromEntries(definidos)).toEqual(CABECALHOS_SEGURANCA);
  expect(definidos.get('Strict-Transport-Security')).not.toContain('includeSubDomains');
});
