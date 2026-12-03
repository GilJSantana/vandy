/**
 * CNPJ com dígitos verificadores. Aceita o formato numérico e o alfanumérico
 * (Receita Federal, a partir de julho de 2026): 12 caracteres [0-9A-Z] + 2 dígitos.
 * Devolve só os 14 caracteres, em maiúsculas, ou undefined se inválido.
 */
export function normalizarCnpj(entrada: string): string | undefined {
  const cnpj = entrada.toUpperCase().replace(/[.\-/\s]/g, '');
  if (!/^[0-9A-Z]{12}\d{2}$/.test(cnpj) || /^(.)\1{13}$/.test(cnpj)) return undefined;
  const valores = [...cnpj].map((c) => c.charCodeAt(0) - 48);
  const digito = (n: number) => {
    const pesos =
      n === 12 ? [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2] : [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
    const resto = pesos.reduce((soma, peso, i) => soma + peso * (valores[i] ?? 0), 0) % 11;
    return resto < 2 ? 0 : 11 - resto;
  };
  return digito(12) === valores[12] && digito(13) === valores[13] ? cnpj : undefined;
}

/**
 * WhatsApp brasileiro em +55DDNNNNNNNNN. Aceita com ou sem +55, com máscara;
 * DDD de 11 a 99, fixo com 8 dígitos ou celular com 9 começando por 9. Devolve undefined se inválido.
 */
export function normalizarWhatsapp(entrada: string): string | undefined {
  let digitos = entrada.replace(/\D/g, '');
  if (digitos.length >= 12 && digitos.startsWith('55')) digitos = digitos.slice(2);
  // Fixo: 8 dígitos; celular: 9 dígitos começando com 9.
  if (!/^[1-9][1-9](\d{8}|9\d{8})$/.test(digitos)) return undefined;
  return `+55${digitos}`;
}
