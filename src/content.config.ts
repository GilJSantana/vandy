import { defineCollection } from 'astro:content';
import { file } from 'astro/loaders';
import { z } from 'astro/zod';

// Links internos começam com "/" ou "#"; links externos (como a loja) vêm de src/config.ts.
const link = z.object({ texto: z.string(), href: z.string().regex(/^[/#]/) });

const geral = defineCollection({
  loader: file('src/content/geral.yaml'),
  schema: z.object({
    nomeSite: z.string(),
    rotuloInicio: z.string(),
    subtituloMarca: z.array(z.string()),
    pularParaConteudo: z.string(),
    navegacao: z.array(link),
    botaoCliente: z.string(),
    botaoRevender: link,
    rodape: z.object({
      descricao: z.string(),
      navegacao: z.array(link),
      textoLoja: z.string(),
      direitos: z.string(),
    }),
  }),
});

// Uma entrada por página; um bloco por seção. Textos com [ASSIM] marcam dado que falta.
const home = defineCollection({
  loader: file('src/content/home.yaml'),
  schema: z.object({
    abertura: z.object({
      selo: z.string(),
      titulo: z.string(),
      tituloDestaque: z.string(),
      subtitulo: z.string(),
      botaoRevender: link,
      botaoCliente: z.string(),
      passos: z.object({
        titulo: z.string(),
        itens: z.array(z.object({ titulo: z.string(), texto: z.string() })),
      }),
    }),
    segmentos: z.object({
      rotulo: z.string(),
      titulo: z.string(),
      apoio: z.string(),
      chamada: z.string(),
      cartoes: z.array(
        z.object({
          mix: z.enum(['loja', 'escola', 'academia', 'clube']),
          titulo: z.string(),
          texto: z.string(),
        }),
      ),
    }),
    porQue: z.object({
      rotulo: z.string(),
      titulo: z.string(),
      apoio: z.string(),
      itens: z.array(z.object({ rotulo: z.string(), titulo: z.string(), texto: z.string() })),
    }),
    mix: z.object({
      rotulo: z.string(),
      titulo: z.string(),
      apoio: z.string(),
      rotuloEscolha: z.string(),
      rotuloSugestao: z.string(),
      selo: z.string(),
      botao: link,
      segmentos: z.array(
        z.object({
          id: z.enum(['loja', 'escola', 'academia', 'clube']),
          nome: z.string(),
          titulo: z.string(),
          nota: z.string(),
          itens: z.array(z.object({ nome: z.string(), marca: z.string() })),
        }),
      ),
    }),
    marcas: z.object({
      rotulo: z.string(),
      titulo: z.string(),
      itens: z.array(z.object({ nome: z.string(), logo: z.string(), texto: z.string() })),
      convite: z.object({
        rotulo: z.string(),
        titulo: z.string(),
        chamada: z.string(),
        href: z.string().regex(/^[/#]/),
      }),
    }),
    regioes: z.object({
      rotulo: z.string(),
      titulo: z.string(),
      apoio: z.string(),
      itens: z.array(z.object({ nome: z.string(), prazo: z.string() })),
      outra: z.object({ texto: z.string(), chamada: z.string(), href: z.string().regex(/^[/#]/) }),
    }),
    provas: z.object({
      rotuloAcessivel: z.string(),
      numeros: z.array(z.object({ rotulo: z.string(), valor: z.string(), destaque: z.boolean() })),
      depoimento: z.object({ texto: z.string(), autor: z.string() }),
    }),
    industrias: z.object({
      rotulo: z.string(),
      titulo: z.string(),
      apoio: z.string(),
      botao: link,
      prazo: z.string(),
    }),
  }),
});

export const collections = { geral, home };
