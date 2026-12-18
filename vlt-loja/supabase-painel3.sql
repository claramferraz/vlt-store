-- Painel da loja: "pronto para retirar", "enviado" e "entregue" só com pagamento aprovado.
-- Vale para qualquer alteração (painel, Table Editor ou servidor). Rode uma vez no Supabase.
create or replace function public.pedidos_entrega_so_pago()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.envio_status is distinct from old.envio_status
     and new.envio_status in ('pronto para retirar', 'enviado', 'entregue')
     and new.status <> 'pago' then
    raise exception 'O pedido só pode ser marcado como "%" depois do pagamento aprovado.', new.envio_status
      using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

drop trigger if exists pedidos_entrega_so_pago on public.pedidos;
create trigger pedidos_entrega_so_pago before update on public.pedidos
  for each row execute function public.pedidos_entrega_so_pago();
