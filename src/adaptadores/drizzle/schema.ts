import {
  char,
  datetime,
  index,
  int,
  mysqlEnum,
  mysqlTable,
  primaryKey,
  text,
  varchar,
} from 'drizzle-orm/mysql-core';

// Migrações só acrescentam (ADR 0006). Datas em UTC.
const dataHora = (nome: string) => datetime(nome, { mode: 'date', fsp: 3 });

export const leads = mysqlTable(
  'leads',
  {
    id: char('id', { length: 36 }).primaryKey(),
    tipo: mysqlEnum('tipo', ['revenda', 'industria']).notNull(),
    nome: varchar('nome', { length: 120 }).notNull(),
    empresa: varchar('empresa', { length: 120 }).notNull(),
    tipoNegocio: mysqlEnum('tipo_negocio', [
      'loja',
      'escola',
      'academia',
      'clube',
      'industria',
      'outro',
    ]).notNull(),
    cidade: varchar('cidade', { length: 120 }).notNull(),
    // Nula nos leads anteriores ao campo (2026-12).
    uf: char('uf', { length: 2 }),
    whatsapp: varchar('whatsapp', { length: 20 }).notNull(),
    email: varchar('email', { length: 254 }),
    cnpj: char('cnpj', { length: 14 }),
    mensagem: text('mensagem'),
    origem: varchar('origem', { length: 500 }).notNull(),
    status: mysqlEnum('status', ['novo', 'em contato', 'virou cliente', 'descartado'])
      .notNull()
      .default('novo'),
    criadoEm: dataHora('criado_em').notNull(),
    notificadoEm: dataHora('notificado_em'),
  },
  (t) => [index('leads_criado_em').on(t.criadoEm)],
);

export const consentimentos = mysqlTable('consentimentos', {
  id: int('id').autoincrement().primaryKey(),
  leadId: char('lead_id', { length: 36 })
    .notNull()
    .unique()
    .references(() => leads.id, { onDelete: 'cascade' }),
  versaoPolitica: varchar('versao_politica', { length: 40 }).notNull(),
  aceitoEm: dataHora('aceito_em').notNull(),
  ipHash: char('ip_hash', { length: 64 }).notNull(),
});

export const limiteEnvios = mysqlTable(
  'limite_envios',
  {
    chave: char('chave', { length: 64 }).notNull(),
    janela: dataHora('janela').notNull(),
    contagem: int('contagem').notNull().default(1),
  },
  (t) => [primaryKey({ columns: [t.chave, t.janela] }), index('limite_envios_janela').on(t.janela)],
);
