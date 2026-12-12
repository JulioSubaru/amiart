-- Amiart · catálogo de peças. Rode DEPOIS de schema.sql. Pode rodar mais de uma vez.
-- As encomendas são feitas pelo WhatsApp, então não há pedidos no banco.

create table if not exists public.produtos (
  id              serial primary key,
  slug            text unique not null,
  nome            text not null,
  descricao       text not null default '',
  imagem          text not null default '',
  -- preço em centavos. Nulo = "a combinar" (aparece na loja, mas não tem preço fixo).
  preco_centavos  integer check (preco_centavos is null or preco_centavos > 0),
  -- estoque. Nulo = sem controle. 0 = esgotado.
  estoque         integer check (estoque is null or estoque >= 0),
  ativo           boolean not null default true,
  ordem           integer not null default 0
);

alter table public.produtos enable row level security;

-- Catálogo: qualquer visitante lê só o que está ativo. Ninguém altera pelo site.
drop policy if exists "produtos: ver ativos" on public.produtos;
create policy "produtos: ver ativos" on public.produtos
  for select to anon, authenticated using (ativo);
revoke all on public.produtos from anon, authenticated;
grant select on public.produtos to anon, authenticated;

-- Peças de exemplo (edite no Table Editor)
insert into public.produtos (slug, nome, descricao, imagem, ordem) values
  ('amigurumi-1', 'Amigurumi 1', 'Peça de crochê feita à mão.', '/img/produtos/1.jpg', 1),
  ('amigurumi-2', 'Amigurumi 2', 'Peça de crochê feita à mão.', '/img/produtos/2.jpg', 2),
  ('amigurumi-3', 'Amigurumi 3', 'Peça de crochê feita à mão.', '/img/produtos/3.jpg', 3),
  ('amigurumi-4', 'Amigurumi 4', 'Peça de crochê feita à mão.', '/img/produtos/4.jpg', 4),
  ('amigurumi-5', 'Amigurumi 5', 'Peça de crochê feita à mão.', '/img/produtos/5.jpg', 5),
  ('amigurumi-6', 'Amigurumi 6', 'Peça de crochê feita à mão.', '/img/produtos/6.jpg', 6),
  ('amigurumi-7', 'Amigurumi 7', 'Peça de crochê feita à mão.', '/img/produtos/7.jpg', 7),
  ('amigurumi-8', 'Amigurumi 8', 'Peça de crochê feita à mão.', '/img/produtos/8.jpg', 8),
  ('amigurumi-9', 'Amigurumi 9', 'Peça de crochê feita à mão.', '/img/produtos/9.jpg', 9),
  ('amigurumi-10', 'Amigurumi 10', 'Peça de crochê feita à mão.', '/img/produtos/10.jpg', 10),
  ('amigurumi-11', 'Amigurumi 11', 'Peça de crochê feita à mão.', '/img/produtos/11.jpg', 11),
  ('amigurumi-12', 'Amigurumi 12', 'Peça de crochê feita à mão.', '/img/produtos/12.jpg', 12)
on conflict (slug) do nothing;
