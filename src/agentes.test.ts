import { describe, expect, it } from 'vitest';
import { atenderAgentes, prefereMarkdown } from './agentes';

const NAVEGADOR = 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,*/*;q=0.8';

describe('prefereMarkdown', () => {
  it.each([
    ['text/markdown', true],
    ['Text/Markdown; charset=utf-8', true],
    ['text/markdown, text/html;q=0.9, */*;q=0.1', true],
    ['text/markdown, text/html', true],
    ['text/html, text/markdown', false],
    ['text/html, text/markdown;q=0.5', false],
    ['text/markdown;q=0', false],
    ['text/markdown;q=x', false],
    [NAVEGADOR, false],
    ['*/*', false],
    ['', false],
    [undefined, false],
  ])('%s → %s', (accept, esperado) => {
    expect(prefereMarkdown(accept)).toBe(esperado);
  });
});

describe('atenderAgentes', () => {
  function atender(url: string, accept?: string, method = 'GET') {
    const pedido = { url, method, headers: { accept } };
    const cabecalhos: Record<string, string> = {};
    atenderAgentes(pedido, { setHeader: (n, v) => (cabecalhos[n] = v) });
    return { url: pedido.url, cabecalhos };
  }

  it('home em HTML ganha Link e Vary, sem trocar o conteúdo', () => {
    expect(atender('/?utm_source=x', NAVEGADOR)).toEqual({
      url: '/?utm_source=x',
      cabecalhos: { Link: '</llms.txt>; rel="alternate"; type="text/markdown"', Vary: 'Accept' },
    });
  });

  it('home em Markdown entrega o /llms.txt', () => {
    const { url, cabecalhos } = atender('/?utm_source=x', 'text/markdown');
    expect(url).toBe('/llms.txt?utm_source=x');
    expect(cabecalhos['Content-Type']).toBe('text/markdown; charset=utf-8');
    expect(cabecalhos['Vary']).toBe('Accept');
  });

  it('/llms.txt sai sempre como Markdown', () => {
    expect(atender('/llms.txt').cabecalhos).toEqual({
      'Content-Type': 'text/markdown; charset=utf-8',
    });
  });

  it('não mexe em outras páginas nem em envio de formulário', () => {
    expect(atender('/marcas', 'text/markdown')).toEqual({ url: '/marcas', cabecalhos: {} });
    expect(atender('/api/leads', 'text/markdown', 'POST').cabecalhos).toEqual({});
    expect(atender('/', 'text/markdown', 'POST')).toEqual({ url: '/', cabecalhos: {} });
  });
});
