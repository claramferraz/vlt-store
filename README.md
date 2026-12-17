# VLT Store · loja virtual (modo de teste)

Loja online para a **VLT Store**, multimarcas de moda feminina em Recife, feita como **projeto de estudo e proposta**. Não é o site oficial da loja. Tudo roda em **modo de teste**: nenhum pagamento é cobrado e nenhum pacote é enviado.

**Site:** https://vltstore-beta.vercel.app

## O que a loja faz

- Vitrine com abas: Tudo, Vestidos (Festa e Casual), Partes de cima, Partes de baixo e Semijoias
- Fotos de roupas reais em cada peça, com escolha de tamanho
- Sacola salva no navegador
- Conta da cliente com e-mail e senha, confirmação por e-mail e troca de senha
- Cálculo de frete pelo Melhor Envio (ambiente de testes)
- Pagamento pelo Mercado Pago Checkout Pro (credenciais de teste)
- Página **Meus pedidos**, separada da sacola, com o status do pagamento e o acompanhamento da entrega
- Status do pagamento atualizado pelo aviso (webhook) do Mercado Pago

## Tecnologias

| Parte | Tecnologia |
|---|---|
| Site | HTML, CSS e JavaScript puros, sem framework |
| Servidor | Funções Node.js na Vercel (pasta `api/`) |
| Contas e banco | Supabase (Auth e Postgres) |
| Pagamento | Mercado Pago Checkout Pro |
| Frete | Melhor Envio (sandbox) |
| E-mails | SMTP próprio configurado no Supabase |

## Estrutura

```
vlt-loja/            <- pasta publicada (Root Directory na Vercel)
  index.html         site completo: vitrine, sacola, conta e checkout
  catalogo.json      catálogo: categoria, preço em centavos, tamanhos, peso, medidas e foto
  catalogo.js        abas da vitrine e cartões com foto
  pedidos.js/.css    página Meus pedidos
  supabase.sql       cria a tabela de pedidos e as regras de acesso
  api/_lib.js        código comum: catálogo, frete, validações e erros
  api/frete.js       POST /api/frete: cota o frete
  api/pedido.js      POST /api/pedido: cria o pedido e o pagamento
  api/webhook.js     POST /api/webhook: recebe o aviso do Mercado Pago
docs/                documentação completa
index.html           versão antiga, não é publicada
```

## Como configurar

1. **Supabase:** rode `vlt-loja/supabase.sql` no SQL Editor. Em *Authentication → URL Configuration*, use o endereço do site em **Site URL** e **Redirect URLs**.
2. **Vercel:** importe o repositório, defina **Root Directory** como `vlt-loja` e crie as variáveis abaixo.
3. **Publicar:** cada commit na branch `main` gera uma nova publicação.

| Variável | O que é |
|---|---|
| `SUPABASE_SECRET_KEY` | chave secreta do Supabase (`sb_secret_...`) |
| `MP_ACCESS_TOKEN` | Access Token de teste do Mercado Pago |
| `ME_TOKEN` | token do Melhor Envio (sandbox) |
| `ME_EMAIL` | e-mail de contato exigido pelo Melhor Envio |
| `SITE_URL` | endereço do site, com `https://` |

Chaves secretas ficam só nas variáveis da Vercel. Nunca as coloque no código ou no GitHub.

## Documentação

Arquitetura, fluxos, API, banco, segurança, testes e limitações: [docs/DOCUMENTACAO.md](docs/DOCUMENTACAO.md).

## Fotos

As fotos são do [Unsplash](https://unsplash.com), de uso livre pela [licença do site](https://unsplash.com/license), e servem só para ilustrar. Elas não mostram peças da VLT Store. Para usar fotos da loja, com autorização, troque o campo `foto` em `catalogo.json` por um link de imagem.

## Antes de usar de verdade

Para vender, é preciso autorização da VLT Store, contas de produção da própria loja (Mercado Pago, Melhor Envio e e-mail com domínio próprio), produtos reais e políticas de privacidade e de trocas.
