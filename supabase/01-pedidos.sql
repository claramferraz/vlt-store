-- Rode uma vez no Supabase: SQL Editor > New query > Run
create table public.pedidos (
  id uuid primary key default gen_random_uuid(),
  criado_em timestamptz not null default now(),
  usuario_id uuid not null references auth.users (id),
  itens jsonb not null,
  endereco jsonb not null,
  frete_nome text not null,
  frete_centavos integer not null,
  total_centavos integer not null,
  status text not null default 'aguardando pagamento',
  pagamento_id text
);

alter table public.pedidos enable row level security;

-- A cliente só LÊ os próprios pedidos. Gravar e alterar, só o servidor.
revoke all on public.pedidos from anon, authenticated;
grant select on public.pedidos to authenticated;
grant all on public.pedidos to service_role;
create policy "cliente le os proprios pedidos" on public.pedidos
  for select to authenticated using ((select auth.uid()) = usuario_id);
