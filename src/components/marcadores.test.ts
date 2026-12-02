import { expect, it } from 'vitest';
import { separarMarcadores } from './marcadores';

it('marca cada [ASSIM] e mantém o texto em volta', () => {
  expect(separarMarcadores('Pedido mínimo de [R$ VALOR], pagamento em [CONDIÇÃO].')).toEqual([
    { texto: 'Pedido mínimo de ', marcador: false },
    { texto: '[R$ VALOR]', marcador: true },
    { texto: ', pagamento em ', marcador: false },
    { texto: '[CONDIÇÃO]', marcador: true },
    { texto: '.', marcador: false },
  ]);
});

it('texto sem marcador vira um trecho só', () => {
  expect(separarMarcadores('Estado de São Paulo')).toEqual([
    { texto: 'Estado de São Paulo', marcador: false },
  ]);
});
