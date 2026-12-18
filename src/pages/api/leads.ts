import { isIP } from 'node:net';
import type { APIRoute } from 'astro';
import { getEntry } from 'astro:content';
import { z } from 'astro/zod';
import { registrarLead } from '../../casos-de-uso/registrar-lead';
import { verificarEnvio } from '../../casos-de-uso/verificar-envio';
import { ambiente, portas } from '../../composicao';
import { UFS } from '../../dominio/estados';
import { normalizarCnpj, normalizarWhatsapp } from '../../dominio/validacao';

export const prerender = false;

const LIMITE_CORPO = 8 * 1024;
// Destinos fixos: nada da requisição entra no Location (sem redirecionamento aberto).
// O campo origem só escolhe entre as páginas abaixo; qualquer outro valor volta para a home.
const VOLTAS = {
  '/': { ok: '/?envio=ok#quero-revender', erro: '/?envio=erro#quero-revender' },
  '/contato': {
    ok: '/contato?envio=ok#quero-revender',
    erro: '/contato?envio=erro#quero-revender',
  },
} as const;

function voltaPara(origem: string | undefined) {
  const caminho = origem?.split(/[?#]/)[0];
  return caminho === '/contato' ? VOLTAS['/contato'] : VOLTAS['/'];
}

const vazioViraAusente = (v: unknown) => (typeof v === 'string' && v.trim() === '' ? undefined : v);
const texto = (max: number) => z.string().trim().min(2).max(max);

const esquema = z.object({
  nome: texto(120),
  empresa: texto(120),
  cidade: texto(120),
  // Opcional: página antiga ainda aberta no navegador envia sem UF.
  uf: z.preprocess(vazioViraAusente, z.enum(UFS).optional()),
  tipoNegocio: z.enum(['loja', 'escola', 'academia', 'clube', 'industria', 'outro']),
  whatsapp: z
    .string()
    .max(40)
    .refine((v) => normalizarWhatsapp(v) !== undefined)
    .transform((v) => normalizarWhatsapp(v) ?? ''),
  email: z.preprocess(vazioViraAusente, z.email().max(254).optional()),
  cnpj: z.preprocess(
    vazioViraAusente,
    z
      .string()
      .max(30)
      .refine((v) => normalizarCnpj(v) !== undefined)
      .transform((v) => normalizarCnpj(v) ?? '')
      .optional(),
  ),
  mensagem: z.preprocess(vazioViraAusente, z.string().trim().max(2000).optional()),
  // Caminho interno com UTM; qualquer outra coisa vira "/".
  origem: z
    .string()
    .max(500)
    .regex(/^\/(?!\/)/)
    .catch('/'),
  aceite: z.literal('on'),
});

/** Última entrada do X-Forwarded-For (a que o proxy da Hostinger acrescentou), senão o socket. */
function ipDoCliente(request: Request, clientAddress: string): string {
  const ultimo = request.headers.get('x-forwarded-for')?.split(',').at(-1)?.trim() ?? '';
  return isIP(ultimo) ? ultimo : clientAddress;
}

/** Lê o corpo até o limite, valendo também para envio sem Content-Length. */
async function lerCorpo(request: Request): Promise<string | undefined> {
  if (Number(request.headers.get('content-length') ?? 0) > LIMITE_CORPO) return undefined;
  if (!request.body) return '';
  const leitor = request.body.getReader();
  const partes: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await leitor.read();
    if (done) break;
    total += value.byteLength;
    if (total > LIMITE_CORPO) {
      await leitor.cancel();
      return undefined;
    }
    partes.push(value);
  }
  return Buffer.concat(partes).toString('utf8');
}

/** Código técnico do erro (ex.: ECONNREFUSED); a mensagem pode conter dados do lead. */
function codigoDoErro(erro: unknown): string {
  const causa = erro instanceof Error ? (erro.cause ?? erro) : erro;
  return (
    (causa as { code?: unknown })?.code?.toString() ?? (erro instanceof Error ? erro.name : 'erro')
  );
}

// Ordem (ADR 0010): Origin → tamanho do corpo → limite por IP → campo-isca → Turnstile →
// Zod → lead + consentimento numa transação → aviso por e-mail → resposta.
// Toda falha tem a mesma resposta: nunca revela qual verificação recusou.
export const POST: APIRoute = async ({ request, clientAddress }) => {
  const querJson = request.headers.get('accept')?.includes('application/json') ?? false;
  let volta: (typeof VOLTAS)[keyof typeof VOLTAS] = VOLTAS['/'];
  const responder = (ok: boolean) =>
    querJson
      ? Response.json({ ok }, { status: ok ? 200 : 400 })
      : new Response(null, { status: 303, headers: { Location: ok ? volta.ok : volta.erro } });

  try {
    const { origemSite, hashIp } = ambiente();
    if (request.headers.get('origin') !== origemSite) return responder(false);
    const tipo = request.headers.get('content-type') ?? '';
    if (!tipo.startsWith('application/x-www-form-urlencoded')) return responder(false);

    const corpo = await lerCorpo(request);
    if (corpo === undefined) return responder(false);
    const campos = Object.fromEntries(new URLSearchParams(corpo));
    volta = voltaPara(campos['origem']);

    const ipHash = hashIp(ipDoCliente(request, clientAddress));
    const { repositorio, notificador, antiRobo } = portas();
    const envioOk = await verificarEnvio(
      {
        ipHash,
        isca: campos['website'] ?? '',
        tokenAntiRobo: campos['cf-turnstile-response'] ?? '',
      },
      { repositorio, antiRobo },
    );
    if (!envioOk) return responder(false);

    const validado = esquema.safeParse(campos);
    if (!validado.success) return responder(false);
    const { aceite, ...dados } = validado.data;

    const politica = await getEntry('politica', 'politica');
    if (!politica) throw new Error('Política de privacidade não encontrada');

    await registrarLead(
      { ...dados, tipo: dados.tipoNegocio === 'industria' ? 'industria' : 'revenda' },
      { versaoPolitica: politica.data.versao, ipHash },
      { repositorio, notificador },
    );
    return responder(true);
  } catch (erro) {
    console.error(`Falha ao processar cadastro: ${codigoDoErro(erro)}`);
    return responder(false);
  }
};
