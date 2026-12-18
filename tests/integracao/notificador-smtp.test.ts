import { expect, it } from 'vitest';
import { NotificadorSmtp } from '../../src/adaptadores/smtp/notificador-smtp';
import { criarLead } from '../../src/dominio/lead';

// Mailpit do docker-compose: STARTTLS obrigatório com certificado autoassinado.
const MAILPIT_API = 'http://127.0.0.1:8025/api/v1';

it('envia o aviso por STARTTLS para todos os destinatários, em texto puro', async () => {
  const id = crypto.randomUUID();
  const lead = criarLead(
    {
      tipo: 'revenda',
      nome: 'Teste SMTP',
      empresa: 'Empresa <b>Teste</b>',
      tipoNegocio: 'loja',
      cidade: 'Cidade Teste',
      uf: 'SP',
      whatsapp: '+5500000000000',
      origem: '/',
    },
    id,
    new Date(),
  );
  const notificador = new NotificadorSmtp({
    host: '127.0.0.1',
    porta: 1025,
    usuario: 'teste',
    senha: 'teste',
    de: 'avisos@vandy.local',
    para: ['a@vandy.local', 'b@vandy.local'],
    tls: { rejectUnauthorized: false },
  });

  await notificador.avisarNovoLead(lead);

  const busca = await fetch(`${MAILPIT_API}/search?query=${encodeURIComponent(`"ID: ${id}"`)}`);
  const { messages } = (await busca.json()) as {
    messages: { ID: string; To: { Address: string }[] }[];
  };
  expect(messages).toHaveLength(1);
  expect(messages[0]?.To.map((t) => t.Address)).toEqual(['a@vandy.local', 'b@vandy.local']);
  const mensagem = (await (await fetch(`${MAILPIT_API}/message/${messages[0]?.ID}`)).json()) as {
    Text: string;
    HTML: string;
  };
  expect(mensagem.Text).toContain('Empresa: Empresa <b>Teste</b>');
  expect(mensagem.Text).toContain('UF: SP');
  expect(mensagem.HTML).toBe('');
});

it('recusa certificado não confiável em vez de enviar', async () => {
  const notificador = new NotificadorSmtp({
    host: '127.0.0.1',
    porta: 1025,
    usuario: 'teste',
    senha: 'teste',
    de: 'avisos@vandy.local',
    para: ['a@vandy.local'],
    // Certificado autoassinado sem exceção: a conexão TLS falha e nada é enviado.
  });
  const lead = criarLead(
    {
      tipo: 'revenda',
      nome: 'x',
      empresa: 'x',
      tipoNegocio: 'loja',
      cidade: 'x',
      whatsapp: '+5500000000000',
      origem: '/',
    },
    crypto.randomUUID(),
    new Date(),
  );
  await expect(notificador.avisarNovoLead(lead)).rejects.toThrow();
});
