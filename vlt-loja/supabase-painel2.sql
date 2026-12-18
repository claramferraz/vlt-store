-- Painel da loja, melhorias rápidas: retirada na loja e histórico de cada pedido.
-- Rode uma vez no Supabase: SQL Editor > New query > Run.

-- 1. Novo status de entrega para pedidos com retirada na loja
alter table public.pedidos drop constraint if exists envio_status_valido;
alter table public.pedidos add constraint envio_status_valido
  check (envio_status in ('aguardando envio', 'em preparação', 'pronto para retirar', 'enviado', 'entregue', 'cancelado'));

-- 2. Histórico: quem mudou o quê em cada pedido (só a equipe lê)
create table if not exists public.pedidos_historico (
  id bigint generated always as identity primary key,
  pedido_id uuid not null references public.pedidos (id) on delete cascade,
  em timestamptz not null default now(),
  quem text not null,
  campo text not null,
  de text,
  para text
);
create index if not exists pedidos_historico_pedido on public.pedidos_historico (pedido_id, em);
alter table public.pedidos_historico enable row level security;
revoke all on public.pedidos_historico from anon, authenticated;
grant select on public.pedidos_historico to authenticated;
drop policy if exists "equipe le o historico" on public.pedidos_historico;
create policy "equipe le o historico" on public.pedidos_historico
  for select to authenticated using ((select public.e_equipe()));

create or replace function public.pedidos_registra_historico()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  autor text := coalesce(auth.jwt() ->> 'email', 'sistema (site e Mercado Pago)');
begin
  if tg_op = 'INSERT' then
    insert into public.pedidos_historico (pedido_id, quem, campo, para) values (new.id, 'cliente (site)', 'pedido', 'criado');
    return new;
  end if;
  if new.status is distinct from old.status then
    insert into public.pedidos_historico (pedido_id, quem, campo, de, para) values (new.id, autor, 'pagamento', old.status, new.status);
  end if;
  if new.envio_status is distinct from old.envio_status then
    insert into public.pedidos_historico (pedido_id, quem, campo, de, para) values (new.id, autor, 'entrega', old.envio_status, new.envio_status);
  end if;
  if new.rastreio is distinct from old.rastreio then
    insert into public.pedidos_historico (pedido_id, quem, campo, de, para) values (new.id, autor, 'rastreio', old.rastreio, new.rastreio);
  end if;
  return new;
end;
$$;

drop trigger if exists pedidos_historico_ins on public.pedidos;
create trigger pedidos_historico_ins after insert on public.pedidos
  for each row execute function public.pedidos_registra_historico();
drop trigger if exists pedidos_historico_upd on public.pedidos;
create trigger pedidos_historico_upd after update on public.pedidos
  for each row execute function public.pedidos_registra_historico();
