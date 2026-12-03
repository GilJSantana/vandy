# Roteiro da virada de DNS

Hoje a loja Mercos responde em `vandy.com.br`. No dia da publicação ela passa
para `pedidos.vandy.com.br` e o site institucional assume o domínio principal.

## Alguns dias antes

- [ ] Anotar os registros DNS atuais de `vandy.com.br` e `www` (os que apontam para a Mercos).
- [ ] Reduzir o TTL desses registros para 300 segundos.
- [ ] Mercos ativa a loja em `pedidos.vandy.com.br`; testar se abre com HTTPS.
- [ ] Confirmar se a loja pode responder nos dois endereços por um período.
- [ ] Obter da Mercos o formato das URLs de produto e configurar os redirecionamentos.
- [ ] `npm run verificar:marcadores` sem pendências (o CI da `producao` bloqueia se houver).

## No dia

- [ ] Aplicação de produção publicada na Hostinger com `vandy.com.br` cadastrado, aguardando o DNS.
- [ ] Em horário de pouco movimento, trocar os registros de `vandy.com.br` e `www` para a Hostinger.
- [ ] Verificar: site com HTTPS, formulário gravando, botões levando a `pedidos.vandy.com.br`,
      um link antigo de produto redirecionado, página 404 funcionando.

## Se algo falhar

- [ ] Voltar os registros anotados. Com TTL baixo, a loja volta a `vandy.com.br` em minutos.

## Depois

- [ ] Avisar os clientes pelo WhatsApp sobre o novo endereço da loja.
- [ ] Voltar o TTL ao valor normal.
- [ ] Cadastrar o site no Google Search Console e enviar o sitemap.
- [ ] Registrar a linha de base (visitas, cadastros, origem).
