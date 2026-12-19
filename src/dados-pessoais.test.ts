import { expect, it } from 'vitest';
import { procurarDadosPessoais } from './dados-pessoais.mjs';

const permitidos = {
  dominios: ['vandy.com.br'],
  valores: ['5511991926890', '(11) 90000-0000', 'voce@empresa.com.br'],
};

it('acha CPF, CNPJ, e-mail e telefone de terceiros', () => {
  const texto = `Cliente 123.456.789-09, CNPJ 11.222.333/0001-81, joao@loja.com.br,
    (14) 99876-5432, 14 99876-5432 e https://wa.me/5514998765432`;
  expect(procurarDadosPessoais(texto, permitidos).map((a) => a.tipo)).toEqual([
    'CPF',
    'CNPJ',
    'e-mail',
    'telefone',
    'telefone',
    'telefone em link',
  ]);
});

it('aceita o contato da Vandy, em qualquer formato, e os exemplos do formulário', () => {
  const texto = `representacoes@vandy.com.br (11) 99192-6890 https://wa.me/5511991926890
    tel:+5511991926890 (11) 90000-0000 voce@empresa.com.br`;
  expect(procurarDadosPessoais(texto, permitidos)).toEqual([]);
});

it('não confunde datas, versões e hashes com telefone', () => {
  const texto = '2026-12-18 v1.2.3 sha256-1234-5678 @fontsource/inter id-2026-1234';
  expect(procurarDadosPessoais(texto, permitidos)).toEqual([]);
});
