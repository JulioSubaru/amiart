-- Amiart · coleções (peças prontas, temas, chaveiros, kits...) organizadas pela Beatriz
-- Rode no SQL Editor DEPOIS de schema.sql, loja.sql e perfil.sql. Pode rodar mais de uma vez.

-- 1) Quem pode organizar a loja (o painel /admin)
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);
alter table public.admins enable row level security;
revoke all on public.admins from anon, authenticated;

create or replace function public.eh_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins a where a.user_id = auth.uid());
$$;
revoke all on function public.eh_admin() from public, anon;
grant execute on function public.eh_admin() to authenticated;

-- 2) Coleções e as peças de cada uma
create table if not exists public.colecoes (
  id         serial primary key,
  slug       text unique not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug) <= 60),
  nome       text not null check (length(nome) between 2 and 60),
  descricao  text not null default '' check (length(descricao) <= 300),
  tipo       text not null default 'tema' check (tipo in ('prontas', 'tema', 'chaveiros', 'kits', 'outro')),
  ordem      integer not null default 0,
  ativa      boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.produto_colecao (
  produto_id integer not null references public.produtos (id) on delete cascade,
  colecao_id integer not null references public.colecoes (id) on delete cascade,
  primary key (produto_id, colecao_id)
);
create index if not exists produto_colecao_colecao_idx on public.produto_colecao (colecao_id);

alter table public.colecoes enable row level security;
alter table public.produto_colecao enable row level security;

-- Visitantes veem as coleções ativas; a admin vê e muda tudo
drop policy if exists "colecoes: ver ativas" on public.colecoes;
create policy "colecoes: ver ativas" on public.colecoes
  for select to anon, authenticated using (ativa or (select public.eh_admin()));
drop policy if exists "colecoes: admin altera" on public.colecoes;
create policy "colecoes: admin altera" on public.colecoes
  for all to authenticated using ((select public.eh_admin())) with check ((select public.eh_admin()));

drop policy if exists "produto_colecao: ver" on public.produto_colecao;
create policy "produto_colecao: ver" on public.produto_colecao
  for select to anon, authenticated using (true);
drop policy if exists "produto_colecao: admin altera" on public.produto_colecao;
create policy "produto_colecao: admin altera" on public.produto_colecao
  for all to authenticated using ((select public.eh_admin())) with check ((select public.eh_admin()));

revoke all on public.colecoes, public.produto_colecao from anon, authenticated;
grant select on public.colecoes, public.produto_colecao to anon, authenticated;
grant insert, update, delete on public.colecoes, public.produto_colecao to authenticated;
grant usage on sequence public.colecoes_id_seq to authenticated;

-- 3) Coleções iniciais (a Beatriz pode mudar tudo depois no painel)
insert into public.colecoes (slug, nome, descricao, tipo, ordem) values
  ('pecas-prontas', 'Peças prontas', 'Amigurumis feitos à mão, prontos para levar.', 'prontas', 1),
  ('chaveiros-e-kits', 'Chaveiros e kits', 'Chaveiros e kits pequenos, ótimos para presentear.', 'chaveiros', 2),
  ('halloween', 'Tema Halloween', 'Abóboras e fantasminhas para o Dia das Bruxas.', 'tema', 3),
  ('herois', 'Tema heróis', 'Personagens de teia em vermelho e azul.', 'tema', 4)
on conflict (slug) do nothing;

-- Distribui as peças atuais pelas coleções (só se a coleção ainda estiver vazia)
insert into public.produto_colecao (produto_id, colecao_id)
select p.id, c.id from public.produtos p, public.colecoes c
where c.slug = 'pecas-prontas' and p.nome !~* '(chaveir|kit)'
  and not exists (select 1 from public.produto_colecao x where x.colecao_id = c.id)
on conflict do nothing;

insert into public.produto_colecao (produto_id, colecao_id)
select p.id, c.id from public.produtos p, public.colecoes c
where c.slug = 'chaveiros-e-kits' and p.nome ~* '(chaveir|kit)'
  and not exists (select 1 from public.produto_colecao x where x.colecao_id = c.id)
on conflict do nothing;

insert into public.produto_colecao (produto_id, colecao_id)
select p.id, c.id from public.produtos p, public.colecoes c
where c.slug = 'halloween' and p.nome ~* '(fantasm|abóbora|abobora)'
  and not exists (select 1 from public.produto_colecao x where x.colecao_id = c.id)
on conflict do nothing;

insert into public.produto_colecao (produto_id, colecao_id)
select p.id, c.id from public.produtos p, public.colecoes c
where c.slug = 'herois' and p.nome ~* 'teia'
  and not exists (select 1 from public.produto_colecao x where x.colecao_id = c.id)
on conflict do nothing;

-- 4) Dar acesso ao painel para a Beatriz: troque o email pelo da conta dela no site e rode
-- insert into public.admins (user_id)
-- select id from auth.users where email = 'EMAIL-DA-BEATRIZ@exemplo.com'
-- on conflict do nothing;
