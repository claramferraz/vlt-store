# Melhorias da proposta (dezembro de 2026)

Escolhidas depois da análise de mercado. Tudo continua em modo de teste.

## Barra de benefícios (melhoria 2)

- Topo do site: **5% OFF no Pix · Frete grátis acima de R$ 399 · Retire na loja em Recife em 2h**, mais o aviso de modo de teste. No celular, os benefícios se alternam a cada 4 segundos.
- Os benefícios valem de verdade na compra, calculados no servidor (`vlt-loja/api/_beneficios.js`):
  - **Pix:** 5% de desconto nas peças (o frete não entra). Com Pix escolhido na sacola, o Mercado Pago só oferece Pix.
  - **Frete grátis:** a opção mais barata sai de graça quando as peças somam R$ 399 ou mais.
  - **Retirada na loja:** opção grátis "Retirar na loja · Tamarineira" na lista de frete.
- Sacola: mostra quanto falta para o frete grátis e a escolha "Pix" ou "Cartão e outros meios", com o desconto no total.
- Arquivo: `vlt-loja/js/beneficios.js`. Para mudar os valores, altere `FRETE_GRATIS` e `PIX` nos dois arquivos.

## Página da peça (melhoria 4)

Somado ao que já existia (etiquetas, parcelas, tamanhos, tamanho ideal, tabela de medidas, "Tem na loja?"):

- Fotos de detalhe (a mesma foto ampliada em cima e embaixo) ao lado da foto principal.
- Nota das clientes logo abaixo do nome.
- "Não achou seu tamanho? Avise-me quando chegar", pelo WhatsApp.
- Como veste (caimento e comprimento), composição e cuidados. São dados de exemplo; a loja confirma os de cada peça.
- Avaliações: qualquer pessoa lê; só quem comprou a peça com pagamento aprovado pode avaliar, uma vez por peça (tabela `avaliacoes`).
- Complete o look: semijoias nas roupas e vestidos nas semijoias.
- Arquivo: `vlt-loja/js/peca-mais.js`.

## Consultoras a um toque (melhoria 6)

- Cartões da Ana, Carol e Rebeca na seção Atendimento, com especialidade e "Atendendo agora" pelo horário da loja.
- Botão fixo de WhatsApp em todas as páginas e atalho dentro da peça. Se a cliente está vendo uma peça, a mensagem já vai com ela, o tamanho e o link (`/#peca=<id>`), que abre a peça direto.
- Arquivo: `vlt-loja/js/consultoras.js`. As especialidades são provisórias: confirmar com a loja.

## Rodapé de confiança (melhoria 7)

- Ajuda (trocas, entrega, guia de tamanhos, perguntas frequentes, meus pedidos), A VLT (sobre, loja, trabalhe conosco, privacidade), Pagamento (bandeiras, pagamento seguro) e A loja (Google Maps, endereço, telefone, Instagram).
- Os textos das políticas são modelos e aparecem marcados assim. A loja revisa antes de vender.
- O CNPJ aparece quando for preenchido em `CNPJ` no topo de `vlt-loja/js/rodape.js`.

## Painel da loja (melhoria 8)

- Endereço: `/painel.html` (fora dos buscadores).
- Só entra quem está na tabela `equipe` do Supabase. Para incluir alguém: `insert into public.equipe (email) values ('pessoa@exemplo.com');`
- Mostra vendas pagas do dia, pedidos do dia, pedidos para separar e aguardando pagamento.
- Em cada pedido: mudar a entrega (em preparação, enviado, entregue, cancelado), preencher o rastreio, lembrar o pagamento no WhatsApp e abrir o Melhor Envio para gerar a etiqueta.
- A equipe só altera entrega e rastreio. Pagamento e valores continuam só com o servidor.

## Banco de dados

`supabase/02-equipe-e-avaliacoes.sql` cria a tabela `equipe`, a função `e_equipe()`, as regras do painel e a tabela `avaliacoes`. Já aplicado no projeto do Supabase.

## Painel da loja: melhorias rápidas

- **Ficha do pedido:** clique no número do pedido (ou em "Ver ficha"). Mostra peças com foto e tamanho, cliente e celular, entrega ou retirada, valores, mensagens prontas para o WhatsApp e o histórico. O botão "Imprimir lista de separação" imprime só as peças, a cliente e a entrega.
- **Celular na compra:** a sacola pede o celular com DDD (obrigatório, conferido no servidor). As mensagens do painel abrem direto na conversa da cliente.
- **Retirada na loja:** novo status "Pronto para retirar" e "Retirado". A cliente vê em Meus pedidos um código de retirada (os 6 últimos caracteres do pedido); a equipe confere o mesmo código na ficha.
- **Aviso de pedido novo:** a cada 30 segundos o painel procura pedidos pagos novos, toca um som, mostra um aviso e destaca a linha. "Ativar aviso de pedido novo" liga também a notificação do navegador.
- **Busca, período e planilha:** busca por número, cliente, peça, cidade ou rastreio; filtro de datas; "Baixar planilha" gera um CSV (abre no Excel e no Google Planilhas) com os pedidos filtrados.
- **Histórico:** cada mudança de pagamento, entrega ou rastreio fica registrada com data e autor (tabela `pedidos_historico`, só a equipe lê).
- Banco: `supabase/03-painel-historico.sql`, já aplicado.

- Banco: `supabase/04-entrega-so-pago.sql`, já aplicado. Impede marcar "pronto para retirar", "enviado" ou "entregue" antes do pagamento aprovado.
