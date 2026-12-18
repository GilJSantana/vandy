import { and, eq, lt, ne, sql } from 'drizzle-orm';
import type { Consentimento, Lead } from '../../dominio/lead';
import type { RepositorioLeads } from '../../portas/repositorio-leads';
import type { Banco } from './conexao';
import { consentimentos, leads, limiteEnvios } from './schema';

export class RepositorioLeadsDrizzle implements RepositorioLeads {
  constructor(private readonly banco: Banco) {}

  async salvar(lead: Lead, consentimento: Consentimento): Promise<void> {
    await this.banco.transaction(async (tx) => {
      await tx.insert(leads).values({
        ...lead,
        uf: lead.uf ?? null,
        email: lead.email ?? null,
        cnpj: lead.cnpj ?? null,
        mensagem: lead.mensagem ?? null,
      });
      await tx.insert(consentimentos).values(consentimento);
    });
  }

  async marcarNotificado(leadId: string, em: Date): Promise<void> {
    await this.banco.update(leads).set({ notificadoEm: em }).where(eq(leads.id, leadId));
  }

  async contarEnvio(chave: string, janela: Date): Promise<number> {
    await this.banco
      .insert(limiteEnvios)
      .values({ chave, janela })
      .onDuplicateKeyUpdate({ set: { contagem: sql`${limiteEnvios.contagem} + 1` } });
    const [linha] = await this.banco
      .select({ contagem: limiteEnvios.contagem })
      .from(limiteEnvios)
      .where(and(eq(limiteEnvios.chave, chave), eq(limiteEnvios.janela, janela)));
    return linha?.contagem ?? 0;
  }

  async apagarLeadsAntesDe(data: Date): Promise<number> {
    // Consentimentos saem junto pelo ON DELETE CASCADE.
    const [resultado] = await this.banco
      .delete(leads)
      .where(and(lt(leads.criadoEm, data), ne(leads.status, 'virou cliente')));
    return resultado.affectedRows;
  }

  async apagarLimitesAntesDe(data: Date): Promise<number> {
    const [resultado] = await this.banco.delete(limiteEnvios).where(lt(limiteEnvios.janela, data));
    return resultado.affectedRows;
  }
}
