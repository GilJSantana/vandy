// Carrega o .env local; no CI as variáveis vêm do ambiente.
try {
  process.loadEnvFile();
} catch {
  // sem .env
}

export function variavel(nome: string): string {
  const valor = process.env[nome];
  if (!valor) throw new Error(`Defina ${nome} (veja .env.example) para os testes de integração`);
  return valor;
}
