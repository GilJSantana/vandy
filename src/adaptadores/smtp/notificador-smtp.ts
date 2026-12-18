import type { ConnectionOptions } from 'node:tls';
import nodemailer from 'nodemailer';
import type { Lead } from '../../dominio/lead';
import type { Notificador } from '../../portas/notificador';

export interface ConfigSmtp {
  host: string;
  porta: number;
  usuario: string;
  senha: string;
  /** Remetente: caixa do domínio (SPF, DKIM, DMARC — ADR 0008). */
  de: string;
  /** LEADS_AVISO_PARA, já separado. */
  para: string[];
  /** Só para teste local com certificado autoassinado; a composição não usa. */
  tls?: ConnectionOptions;
}

/** Aviso de novo lead por e-mail, sempre com TLS (465 direto ou STARTTLS obrigatório). */
export class NotificadorSmtp implements Notificador {
  private readonly transporte;

  constructor(private readonly config: ConfigSmtp) {
    this.transporte = nodemailer.createTransport({
      host: config.host,
      port: config.porta,
      secure: config.porta === 465,
      requireTLS: true,
      auth: { user: config.usuario, pass: config.senha },
      tls: { minVersion: 'TLSv1.2', ...config.tls },
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 20_000,
    });
  }

  async avisarNovoLead(lead: Lead): Promise<void> {
    const linhas: [string, string | undefined][] = [
      ['Tipo', lead.tipo],
      ['Nome', lead.nome],
      ['Empresa', lead.empresa],
      ['Tipo de negócio', lead.tipoNegocio],
      ['Cidade', lead.cidade],
      ['UF', lead.uf],
      ['WhatsApp', lead.whatsapp],
      ['E-mail', lead.email],
      ['CNPJ', lead.cnpj],
      ['Mensagem', lead.mensagem],
      ['Origem', lead.origem],
      ['Recebido em', lead.criadoEm.toISOString()],
      ['ID', lead.id],
    ];
    // Só texto puro: nada do formulário vira HTML nem cabeçalho.
    await this.transporte.sendMail({
      from: this.config.de,
      to: this.config.para,
      subject: `Novo cadastro no site (${lead.tipo})`,
      text: linhas
        .filter(([, valor]) => valor)
        .map(([rotulo, valor]) => `${rotulo}: ${valor}`)
        .join('\n'),
    });
  }
}
