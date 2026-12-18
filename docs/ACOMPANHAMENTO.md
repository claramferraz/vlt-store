# Acompanhamento de pedidos

A página **Meus pedidos** (`/#meus-pedidos`, botão no topo do site) mostra cada pedido da cliente com:

- **Pagamento:** aguardando, em análise, aprovado, recusado, cancelado, estornado ou em conferência. Atualizado sozinho pelo aviso do Mercado Pago.
- **Entrega:** linha do tempo Pedido recebido → Pagamento aprovado → Em preparação → Enviado → Entregue.
- **Rastreio:** código com botão de copiar e link para o Melhor Rastreio.
- Itens, frete, total, endereço e data da última atualização.

Arquivos: `vlt-loja/js/pedidos.js` e `vlt-loja/css/pedidos.css`, carregados no fim do `index.html`.

## Como a loja atualiza a entrega

Por enquanto a entrega é atualizada à mão no Supabase (ainda não há painel da loja):

1. Abra **Table Editor → pedidos**.
2. Na linha do pedido, mude `envio_status` para `em preparação`, `enviado`, `entregue` ou `cancelado`.
3. Ao enviar, preencha `rastreio` com o código (ex.: `AA123456789BR`).
4. Salve. A data de `atualizado_em` muda sozinha, e a cliente vê a mudança ao abrir ou atualizar a página.

A entrega só avança na linha do tempo depois que o pagamento estiver aprovado.

## Mudança no banco (já aplicada em 17/12/2026)

```sql
alter table public.pedidos
  add column if not exists envio_status text not null default 'aguardando envio',
  add column if not exists rastreio text,
  add column if not exists atualizado_em timestamptz not null default now();

alter table public.pedidos drop constraint if exists envio_status_valido;
alter table public.pedidos add constraint envio_status_valido
  check (envio_status in ('aguardando envio', 'em preparação', 'enviado', 'entregue', 'cancelado'));

create or replace function public.pedidos_marca_atualizacao()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.atualizado_em := now();
  return new;
end;
$$;

drop trigger if exists pedidos_atualizado on public.pedidos;
create trigger pedidos_atualizado before update on public.pedidos
  for each row execute function public.pedidos_marca_atualizacao();
```

A cliente continua só podendo **ler** os próprios pedidos; status e rastreio são alterados apenas pela loja ou pelo servidor.

## Próximo passo possível

Gerar a etiqueta pelo Melhor Envio e preencher o rastreio automaticamente, além de um painel para a loja atualizar os pedidos sem abrir o Supabase.
