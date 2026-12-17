# Operação da VLT Store (modo de teste)

Complemento de [DOCUMENTACAO.md](DOCUMENTACAO.md).

## 6. Configuração

### Vercel
- Root Directory: `vlt-loja`.
- Variáveis: `SUPABASE_SECRET_KEY`, `MP_ACCESS_TOKEN`, `ME_TOKEN`, `ME_EMAIL`, `SITE_URL`.
- Mudança de variável só vale depois de uma nova publicação (Redeploy ou commit).

### Supabase
- URL Configuration: Site URL e Redirect URL com o endereço do site em `https://`.
- E-mails: SMTP próprio com remetente "VLT Store" (hoje pelo Gmail).
- Modelos de e-mail personalizados para "Confirm sign up" e "Reset password", em português, com links que usam `{{ .SiteURL }}` e `{{ .TokenHash }}`.
- A URL do projeto e a chave pública ficam no `index.html`. A chave pública pode ficar no site; a secreta, nunca.

### Mercado Pago
Aplicação Checkout Pro com credenciais de teste. Os testes de compra usam uma conta de comprador de teste, criada em "Contas de teste".

### Melhor Envio
Conta e token criados em sandbox.melhorenvio.com.br, com permissão de cálculo de frete. O CEP de origem é o da loja (52050-020).

## 7. Catálogo

Os produtos ficam em `vlt-loja/produtos.json`. Campos: `id` (único), `nome`, `cat` (Festa, Casual ou Semijoias), `preco` em centavos, `peso` em kg, `largura`, `altura` e `comprimento` em cm, `tam` (lista de tamanhos), `cor` (fundo do cartão) e `foto` (link da imagem, opcional). Os preços e medidas atuais são fictícios.

## 8. Segurança

- Chaves secretas só nas variáveis da Vercel.
- Preço e frete recalculados no servidor, para impedir alteração pelo navegador.
- O webhook não confia no aviso recebido: consulta o pagamento direto no Mercado Pago e confere o valor.
- RLS no banco, como descrito em DOCUMENTACAO.md.
- Página marcada como `noindex`, para não aparecer em buscadores.
- Cartão e Pix são digitados na página do Mercado Pago, não no site.

## 9. Testes realizados (17/12/2026)

- **Servidor:** 27 de 27 verificações passaram: página e catálogo; frete para Recife, São Paulo e Manaus; recusa de CEP, produto, tamanho e quantidade inválidos; pedido recusado sem login ou com login falso; webhook ignora avisos inválidos; banco fechado para visitantes; cadastro com confirmação; links de e-mail em `https`; nenhuma chave secreta no site.
- **Telas:** filtros, sacola, contador, total, aviso de CEP inválido, frete somado ao total, compra sem login pedindo para entrar, validações de senha e da autorização de dados, login com senha errada, aviso de pagamento não concluído e link de e-mail expirado.
- **Manual:** cadastro e confirmação por e-mail funcionando.
- **Pendente:** confirmar uma compra paga de ponta a ponta. O primeiro pedido de teste ficou como `aguardando pagamento`, e nenhum aviso do Mercado Pago tinha chegado até o momento do teste.

## 10. Limitações e próximos passos

- Sem controle de estoque.
- Sem geração de etiqueta e rastreio no Melhor Envio.
- Sem painel da loja: os pedidos são vistos na tabela `pedidos` do Supabase.
- O webhook não valida a assinatura `x-signature`; a segurança vem da consulta direta ao Mercado Pago.
- E-mail enviado pelo Gmail: limite diário e risco de cair no spam.
- `supabase.sql` fica acessível no endereço do site. Ele só tem a estrutura da tabela, sem dados.
- A mensagem de "muitas tentativas" no cadastro ainda não foi publicada.

Para produção: autorização da VLT Store; contas da própria loja no Mercado Pago e no Melhor Envio; `ME_URL` de produção, sem o frete de teste; domínio e e-mail próprios; produtos reais; políticas de privacidade e de trocas; retirada do aviso de modo de teste.

## 11. Solução de problemas

| Problema | O que verificar |
|---|---|
| Cadastro "Não foi possível concluir" | Limite de envio de e-mails no Supabase (Authentication → Rate Limits) ou SMTP |
| Link do e-mail não confirma | Site URL e Redirect URLs no Supabase; link já usado ou vencido |
| Frete não aparece | Logs da Vercel em `/api/frete`; token `ME_TOKEN`; instabilidade do sandbox |
| Pedido não vira "pago" | Logs da Vercel em `/api/webhook`; `SITE_URL` com `https://`; pagamento concluído com o comprador de teste |
| "A loja ainda não foi configurada" | Variável faltando na Vercel; fazer Redeploy |
