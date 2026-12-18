# Documentação da VLT Store (modo de teste)

Última atualização: 17/12/2026.

## 1. Visão geral

Loja virtual da VLT Store, multimarcas de moda feminina em Recife, feita como projeto de estudo e proposta. A cliente navega pela vitrine, cria uma conta, calcula o frete e paga pelo Mercado Pago. Tudo usa ambientes de teste: nada é cobrado nem enviado.

Site: https://vltstore-beta.vercel.app

## 2. Arquitetura

```
Navegador (index.html)
  |-- Supabase Auth ........ cadastro, login, troca de senha
  |-- Supabase (leitura) ... "Minha conta": só os próprios pedidos
  |-- /api/frete ----------> Melhor Envio (cotação)
  |-- /api/pedido ---------> Supabase (grava pedido) + Mercado Pago (cria pagamento)
Mercado Pago --> /api/webhook --> consulta o pagamento --> atualiza o pedido
```

- **Site:** um único `index.html`, sem framework. Fontes e a biblioteca do Supabase vêm do jsDelivr.
- **Servidor:** funções Node.js na Vercel, na pasta `api/`. Só elas usam chaves secretas.
- **Banco:** tabela `pedidos` no Supabase Postgres, com regras de acesso por linha (RLS).

## 3. Fluxos

### Cadastro e login
1. A cliente informa nome, e-mail, senha (mínimo 8 caracteres) e autoriza o uso dos dados.
2. O Supabase envia o e-mail "Confirme seu cadastro na VLT Store".
3. O link aponta para `SITE_URL/?token_hash=...&type=email`. O site confirma a conta e mostra "Cadastro confirmado".
4. Depois disso, ela entra com e-mail e senha.

### Troca de senha
"Esqueci a senha" envia o e-mail "Troque sua senha da VLT Store". O link abre o site com `type=recovery`, e o site mostra a tela de nova senha.

### Compra
1. A cliente adiciona peças à sacola, que fica salva no navegador.
2. Informa o CEP e calcula o frete (`/api/frete`).
3. Preenche o endereço e clica em **Pagar com Mercado Pago**.
4. `/api/pedido` confere o login, recalcula preços e frete no servidor, grava o pedido como `aguardando pagamento` e cria o pagamento no Mercado Pago.
5. A cliente paga na página do Mercado Pago e volta ao site com `?pagamento=sucesso`, `pendente` ou `falhou`.
6. O Mercado Pago chama `/api/webhook`, que consulta o pagamento e atualiza o status do pedido.

## 4. API

Todas as rotas aceitam só `POST` com JSON. Erros voltam como `{"erro": "mensagem"}`.

| Rota | Entrada | Resposta | Erros |
|---|---|---|---|
| `/api/frete` | `{cep, itens:[{id, tam, qtd}]}` | `{opcoes:[{id, nome, centavos, dias}]}` | 400 CEP ou item inválido; 502 serviço externo |
| `/api/pedido` | `{itens, endereco, freteId}` + cabeçalho `Authorization: Bearer <token da sessão>` | `{url}` do pagamento | 401 sem login; 400 dados inválidos ou frete recalculado diferente |
| `/api/webhook` | aviso do Mercado Pago (`type=payment`, `data.id`) | 200 | 502 se o Mercado Pago não encontrar o pagamento |

Regras: no máximo 20 itens por sacola e 10 unidades por item. Preços vêm sempre de `catalogo.json` no servidor, nunca do navegador.

Se o Melhor Envio de testes recusar todas as transportadoras, `/api/frete` devolve uma opção fixa "Frete de teste (Melhor Envio fora do ar)" de R$ 25,00. Isso só acontece enquanto o endereço do Melhor Envio for o de sandbox.

## 5. Banco de dados

Tabela `public.pedidos`, criada por `supabase/01-pedidos.sql`:

| Coluna | Conteúdo |
|---|---|
| `id` | identificador do pedido (também enviado ao Mercado Pago) |
| `criado_em` | data e hora |
| `usuario_id` | conta da cliente |
| `itens` | peças, tamanhos, quantidades e preços em centavos |
| `endereco` | endereço de entrega |
| `frete_nome`, `frete_centavos` | envio escolhido |
| `total_centavos` | peças + frete |
| `status` | ver abaixo |
| `pagamento_id` | número do pagamento no Mercado Pago |

Status: `aguardando pagamento` (inicial), `pendente`, `pago`, `recusado`, `cancelado`, `estornado` e `conferir` (pago com valor diferente do pedido). Um pedido `pago` só muda se o mesmo pagamento for estornado.

Acesso: visitantes não leem nem gravam. A cliente logada só lê os próprios pedidos. Gravar e alterar é feito apenas pelo servidor, com a chave secreta.

Continua em [OPERACAO.md](OPERACAO.md): configuração, catálogo, testes, limitações e solução de problemas.
