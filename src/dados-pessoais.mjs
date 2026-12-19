// Procura dados pessoais em texto publicado (critério de aceite: nenhum dado individual de
// cliente exposto). Usado por scripts/verificar-dados-pessoais.mjs sobre dist/client.
// JavaScript puro para o script rodar no Node sem compilação.

const PADROES = [
  ['CPF', /\b\d{3}\.\d{3}\.\d{3}-\d{2}\b/g],
  ['CNPJ', /\b\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}\b/g],
  ['e-mail', /[\w.%+-]+@[a-z\d-]+(?:\.[a-z\d-]+)*\.[a-z]{2,}\b/gi],
  ['telefone', /\(\d{2}\)\s?9?\d{4}-\d{4}\b|\b\d{2}\s9\d{4}-\d{4}\b/g],
  ['telefone em link', /(?:wa\.me\/|tel:\+?|phone=)(\d{10,13})/g],
];

/** Só os dígitos, sem o 55 do Brasil: (11) 99192-6890, 5511991926890 e +55 11... comparam igual. */
const digitos = (valor) => {
  const d = valor.replace(/\D/g, '');
  return d.length > 11 && d.startsWith('55') ? d.slice(2) : d;
};

/**
 * @param {string} texto
 * @param {{ dominios: string[], valores: string[] }} permitidos e-mails desses domínios e
 *   valores exatos (comparados pelos dígitos, quando têm dígitos) que podem aparecer.
 * @returns {{ tipo: string, valor: string }[]}
 */
export function procurarDadosPessoais(texto, permitidos) {
  const valores = new Set(permitidos.valores.map((v) => v.toLowerCase()));
  const numeros = new Set(permitidos.valores.map(digitos).filter((d) => d.length >= 10));
  const permitido = (tipo, valor) =>
    valores.has(valor.toLowerCase()) ||
    (tipo === 'e-mail'
      ? permitidos.dominios.some((d) => valor.toLowerCase().endsWith(`@${d}`))
      : numeros.has(digitos(valor)));
  const achados = [];
  for (const [tipo, padrao] of PADROES) {
    for (const m of texto.matchAll(padrao)) {
      const valor = m[1] ?? m[0];
      if (!permitido(tipo, valor)) achados.push({ tipo, valor });
    }
  }
  return achados;
}
