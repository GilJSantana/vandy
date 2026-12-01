import { defineCollection } from 'astro:content';
import { file } from 'astro/loaders';
import { z } from 'astro/zod';

// Links internos começam com "/"; links externos (como a loja) vêm de src/config.ts.
const link = z.object({ texto: z.string(), href: z.string().startsWith('/') });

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

export const collections = { geral };
