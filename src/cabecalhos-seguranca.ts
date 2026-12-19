// Cabeçalhos de segurança de todas as respostas (páginas, arquivos e /api/leads), aplicados
// por scripts/iniciar.ts antes do servidor do Astro (ADR 0014). A CSP de scripts e estilos
// vai em <meta> por página, com hashes gerados no build (security.csp em astro.config.mjs);
// frame-ancestors só vale em cabeçalho, por isso fica aqui.
export const CABECALHOS_SEGURANCA: Readonly<Record<string, string>> = {
  // Sem includeSubDomains: nem todo subdomínio de vandy.com.br está confirmado em HTTPS.
  'Strict-Transport-Security': 'max-age=31536000',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'DENY',
  'Content-Security-Policy': "frame-ancestors 'none'",
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
};

export function aplicarCabecalhos(resposta: { setHeader(nome: string, valor: string): unknown }) {
  for (const [nome, valor] of Object.entries(CABECALHOS_SEGURANCA)) resposta.setHeader(nome, valor);
}
