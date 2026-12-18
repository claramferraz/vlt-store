-- Melhorias da proposta (avaliações e painel da loja). Rode uma vez no Supabase: SQL Editor > New query > Run.

-- 1. Equipe da loja: quem pode ver e atualizar todos os pedidos no painel (/painel.html)
create table if not exists public.equipe (
  email text primary key,
  criado_em timestamptz not null default now()
);
alter table public.equipe enable row level security;
revoke all on public.equipe from anon, authenticated;

create or replace function public.e_equipe()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.equipe where lower(email) = lower(auth.jwt() ->> 'email'));
$$;
revoke all on function public.e_equipe() from public, anon;
grant execute on function public.e_equipe() to authenticated;

drop policy if exists "equipe le todos os pedidos" on public.pedidos;
create policy "equipe le todos os pedidos" on public.pedidos
  for select to authenticated using ((select public.e_equipe()));

-- A equipe só muda a entrega e o rastreio; pagamento e valores continuam só com o servidor.
grant update (envio_status, rastreio) on public.pedidos to authenticated;
drop policy if exists "equipe atualiza a entrega" on public.pedidos;
create policy "equipe atualiza a entrega" on public.pedidos
  for update to authenticated using ((select public.e_equipe())) with check ((select public.e_equipe()));

-- Para incluir alguém da equipe (o e-mail da conta criada no site):
-- insert into public.equipe (email) values ('pessoa@exemplo.com');

-- 2. Avaliações: qualquer pessoa lê; só quem comprou a peça (pagamento aprovado) escreve, uma vez por peça.
create table if not exists public.avaliacoes (
  id uuid primary key default gen_random_uuid(),
  criado_em timestamptz not null default now(),
  usuario_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  peca text not null,
  nota smallint not null check (nota between 1 and 5),
  nome text not null check (char_length(nome) between 1 and 40),
  texto text not null check (char_length(texto) between 3 and 600),
  tamanho text check (tamanho in ('P', 'M', 'G')),
  unique (usuario_id, peca)
);
alter table public.avaliacoes enable row level security;
revoke all on public.avaliacoes from anon, authenticated;
grant select (id, criado_em, peca, nota, nome, texto, tamanho) on public.avaliacoes to anon, authenticated;
grant insert (peca, nota, nome, texto, tamanho) on public.avaliacoes to authenticated;
grant delete on public.avaliacoes to authenticated;

drop policy if exists "todos leem avaliacoes" on public.avaliacoes;
create policy "todos leem avaliacoes" on public.avaliacoes for select to anon, authenticated using (true);

drop policy if exists "quem comprou avalia" on public.avaliacoes;
create policy "quem comprou avalia" on public.avaliacoes for insert to authenticated
  with check (
    usuario_id = (select auth.uid())
    and exists (
      select 1 from public.pedidos p
      where p.usuario_id = (select auth.uid()) and p.status = 'pago'
        and p.itens @> jsonb_build_array(jsonb_build_object('id', avaliacoes.peca))
    )
  );

drop policy if exists "equipe apaga avaliacoes" on public.avaliacoes;
create policy "equipe apaga avaliacoes" on public.avaliacoes for delete to authenticated using ((select public.e_equipe()));
