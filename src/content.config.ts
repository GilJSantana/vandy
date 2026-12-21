import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { FORMATO_WHATSAPP } from './components/contato';
import { CATEGORIAS_MIX } from './components/mix';
import { UFS } from './dominio/estados';

// Links internos começam com "/" ou "#"; links externos (como a loja) vêm de src/config.ts.
const link = z.strictObject({ texto: z.string(), href: z.string().regex(/^[/#]/) });
const categoriaMix = z.enum(CATEGORIAS_MIX);
const campo = z.strictObject({ rotulo: z.string(), exemplo: z.string() });

const geral = defineCollection({
  loader: file('src/content/geral.yaml'),
  schema: z.strictObject({
    nomeSite: z.string(),
    imagemSocialAlt: z.string().min(10),
    rotuloInicio: z.string(),
    subtituloMarca: z.array(z.string()),
    pularParaConteudo: z.string(),
    navegacao: z.array(link),
    botaoCliente: z.string(),
    empresa: z.strictObject({
      desde: z.number().int().min(1900).max(new Date().getFullYear()),
      // O mesmo da política de privacidade; único CNPJ que pode aparecer no site
      // (scripts/verificar-dados-pessoais.mjs).
      cnpj: z.string().regex(/^\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}$/, 'Use 00.000.000/0000-00'),
      // Dados estruturados da home (src/seo.ts): só cidade e UF, sem o endereço completo.
      sede: z.strictObject({ cidade: z.string(), uf: z.enum(UFS) }),
      servico: z.string(),
    }),
    contato: z.strictObject({
      whatsapp: z.string().regex(FORMATO_WHATSAPP, 'Use 55 + DDD + celular, só dígitos'),
      mensagemWhatsapp: z.string().min(1).max(200),
      email: z.email(),
    }),
    botaoRevender: link,
    paginaNaoEncontrada: z.strictObject({ inicio: z.string(), catalogo: z.string() }),
    paginaSegmento: z.strictObject({
      rotulo: z.string(),
      rotuloMix: z.string(),
      selo: z.string(),
      outros: z.string(),
    }),
    categoriasMix: z.strictObject(
      Object.fromEntries(CATEGORIAS_MIX.map((c) => [c, z.string()])) as Record<
        (typeof CATEGORIAS_MIX)[number],
        z.ZodString
      >,
    ),
    paginaContato: z.strictObject({
      lojistas: z.strictObject({ titulo: z.string(), texto: z.string(), chamada: link }),
      industrias: z.strictObject({ titulo: z.string(), texto: z.string(), chamada: link }),
      clientes: z.strictObject({ titulo: z.string(), texto: z.string(), chamada: z.string() }),
    }),
    paginaQuemAtendemos: z.strictObject({
      perfis: z.string(),
      perfisApoio: z.string(),
      categorias: z.string(),
      marcas: z.string(),
      verSegmento: z.string(),
      carteira: z.string(),
      carteiraApoio: z.string(),
      botaoRevender: link,
      botaoMix: link,
    }),
    paginaIndustrias: z.strictObject({
      botao: link,
      categorias: z.string(),
      verMarcas: z.string(),
      cobertura: z.string(),
      verMapa: z.string(),
      perfil: z.string(),
      perfilApoio: z.string(),
      contato: z.string(),
      contatoApoio: z.string(),
      mensagemWhatsapp: z.string().min(1).max(200),
    }),
    paginaCobertura: z.strictObject({
      rotuloMapa: z.string(),
      legenda: z.string(),
      cidades: z.string(),
      estados: z.string(),
      busca: z.string(),
      nenhuma: z.string(),
      tituloSP: z.string(),
      outrosEstados: z.string(),
      dadosDe: z.string(),
      regiao: z.string(),
      todasRegioes: z.string(),
      regiaoDe: z.string(),
      cidade: z.string(),
      cidadesPlural: z.string(),
      dicaMapa: z.string(),
      outrasNaRegiao: z.string(),
      unicaNaRegiao: z.string(),
      porEstado: z.string(),
      colunaEstado: z.string(),
    }),
    rodape: z.strictObject({
      descricao: z.string(),
      navegacao: z.array(link),
      textoLoja: z.string(),
      direitos: z.string(),
    }),
  }),
});

// Gerado por scripts/agregar-carteira.py a partir da carteira da Mercos: só dados agregados.
const cobertura = defineCollection({
  loader: file('src/content/cobertura.yaml'),
  schema: z.strictObject({
    atualizadoEm: z.date(),
    clientesAtivos: z.number().int().nonnegative(),
    cidades: z.record(z.string().regex(/^[A-Z]{2}$/), z.array(z.string()).min(1)),
    segmentos: z.array(z.string()).min(1),
  }),
});

// Uma entrada por página; um bloco por seção. Textos com [ASSIM] marcam dado que falta.
const home = defineCollection({
  loader: file('src/content/home.yaml'),
  schema: z.strictObject({
    abertura: z.strictObject({
      selo: z.string(),
      titulo: z.string(),
      tituloDestaque: z.string(),
      subtitulo: z.string(),
      botaoRevender: link,
      botaoCliente: z.string(),
      passos: z.strictObject({
        titulo: z.string(),
        itens: z.array(z.strictObject({ titulo: z.string(), texto: z.string() })),
      }),
    }),
    segmentos: z.strictObject({
      rotulo: z.string(),
      titulo: z.string(),
      apoio: z.string(),
      chamada: z.string(),
      todos: link,
      cartoes: z.array(
        z.strictObject({
          mix: z.enum(['loja', 'escola', 'academia', 'clube']),
          titulo: z.string(),
          texto: z.string(),
        }),
      ),
    }),
    porQue: z.strictObject({
      rotulo: z.string(),
      titulo: z.string(),
      apoio: z.string(),
      itens: z.array(
        z.strictObject({
          rotulo: z.string(),
          titulo: z.string(),
          texto: z.string(),
          // Texto de um link para o portal de pedidos (URL_LOJA).
          chamadaLoja: z.string().optional(),
        }),
      ),
    }),
    mix: z.strictObject({
      rotulo: z.string(),
      titulo: z.string(),
      apoio: z.string(),
      rotuloEscolha: z.string(),
      rotuloSugestao: z.string(),
      selo: z.string(),
      // O destino é o formulário com o tipo de negócio do mix (linkFormulario).
      botao: z.strictObject({ texto: z.string() }),
      saibaMais: z.string(),
    }),
    marcas: z.strictObject({
      rotulo: z.string(),
      titulo: z.string(),
      titularidade: z.string(),
      convite: z.strictObject({
        rotulo: z.string(),
        titulo: z.string(),
        chamada: z.string(),
        href: z.string().regex(/^[/#]/),
      }),
    }),
    regioes: z.strictObject({
      rotulo: z.string(),
      titulo: z.string(),
      apoio: z.string(),
      itens: z.array(z.string()),
      mapa: link,
      entrega: z.strictObject({ texto: z.string(), chamada: z.string() }),
      outra: z.strictObject({
        texto: z.string(),
        chamada: z.string(),
        href: z.string().regex(/^[/#]/),
      }),
    }),
    provas: z.strictObject({
      rotuloAcessivel: z.string(),
      anos: z.string(),
      desde: z.string(),
      clientes: z.string(),
      cidades: z.string(),
      estados: z.string(),
      marcas: z.string(),
      categorias: z.string(),
      revisado: z.string(),
    }),
    industrias: z.strictObject({
      rotulo: z.string(),
      titulo: z.string(),
      apoio: z.string(),
      botao: link,
      saibaMais: link,
    }),
    contato: z.strictObject({
      rotulo: z.string(),
      titulo: z.string(),
      apoio: z.string(),
      canais: z.strictObject({
        whatsapp: z.string(),
        email: z.string(),
        atendimento: z.strictObject({ rotulo: z.string(), valor: z.string() }),
      }),
      cliente: z.strictObject({ titulo: z.string(), texto: z.string(), chamada: z.string() }),
      formulario: z.strictObject({
        nome: campo,
        empresa: campo,
        uf: z.strictObject({ rotulo: z.string(), padrao: z.enum(UFS) }),
        tipoNegocio: z.strictObject({
          rotulo: z.string(),
          vazio: z.string(),
          opcoes: z.array(
            z.strictObject({
              valor: z.enum(['loja', 'escola', 'academia', 'clube', 'industria', 'outro']),
              texto: z.string(),
            }),
          ),
        }),
        cidade: campo,
        whatsapp: campo,
        email: campo,
        cnpj: campo,
        aceite: z.strictObject({
          texto: z.string(),
          link: z.string(),
          href: z.string().regex(/^\//),
          novaAba: z.string(),
        }),
        isca: z.string(),
        estados: z.strictObject({ enviando: z.string(), sucesso: z.string(), erro: z.string() }),
        botao: z.string(),
        alternativa: z.string(),
      }),
    }),
  }),
});

// Política de privacidade: a versão do frontmatter é gravada em cada aceite do formulário.
const politica = defineCollection({
  loader: glob({ pattern: 'politica.md', base: './src/content' }),
  schema: z.strictObject({
    titulo: z.string(),
    versao: z.string().min(1).max(40),
    atualizadaEm: z.string(),
    descricao: z.string().max(160),
  }),
});

// Um arquivo por segmento: alimenta o "Monte seu mix" da home e a página /segmentos/<id>.
// O nome do arquivo é o id usado em #mix-<id> e nos cartões de "Quem atendemos".
const segmentos = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/segmentos' }),
  schema: z.strictObject({
    ordem: z.number().int(),
    nome: z.string(),
    titulo: z.string(),
    descricao: z.string().max(160),
    nota: z.string(),
    itens: z
      .array(z.strictObject({ nome: z.string(), marca: z.string(), categoria: categoriaMix }))
      .min(1),
  }),
});

// Uma marca por arquivo: o resumo vai para a home, o corpo para a página /marcas.
const marcas = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/marcas' }),
  schema: ({ image }) =>
    z.strictObject({
      ordem: z.number().int(),
      nome: z.string(),
      // Arquivo em src/assets/marcas/, otimizado no build.
      logo: image(),
      // true quando o logo oficial já é feito para fundo escuro: sai sem a inversão de cor.
      logoFundoEscuro: z.boolean().default(false),
      logoAlt: z.string().min(20),
      resumo: z.string(),
      // false enquanto a Vandy não confirmar como trabalha com a marca (representação direta,
      // distribuidor...): o texto não pode dizer que representa nem atribuir fabricação.
      // Regra em src/conteudo-marcas.test.ts; pendência em docs/pendencias-conteudo.md.
      relacaoConfirmada: z.boolean().default(true),
    }),
});

// Páginas de texto corrido (quem somos, introdução de marcas): título, descrição e corpo.
const paginas = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/paginas' }),
  schema: z.strictObject({ titulo: z.string(), descricao: z.string().max(160) }),
});

export const collections = { geral, home, cobertura, politica, segmentos, marcas, paginas };
