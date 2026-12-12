-- Amiart · loja (produtos, pedidos). Rode DEPOIS de schema.sql. Pode rodar mais de uma vez.
-- Preços ficam só no servidor: o navegador manda o que quer, o banco calcula o total.

create table if not exists public.produtos (
  id              serial primary key,
  slug            text unique not null,
  nome            text not null,
  descricao       text not null default '',
  imagem          text not null default '',
  -- preço em centavos. Nulo = "a definir": aparece na loja, mas não pode ser comprado.
  preco_centavos  integer check (preco_centavos is null or preco_centavos > 0),
  estoque         integer check (estoque is null or estoque >= 0),
  ativo           boolean not null default true,
  ordem           integer not null default 0
);

create table if not exists public.pedidos (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references auth.users (id) on delete cascade,
  status          text not null default 'aguardando_pagamento',
  total_centavos  integer not null check (total_centavos > 0),
  criado_em       timestamptz not null default now()
);

create table if not exists public.itens_pedido (
  id              bigserial primary key,
  pedido_id       uuid not null references public.pedidos (id) on delete cascade,
  produto_id      integer not null references public.produtos (id),
  nome            text not null,
  quantidade      integer not null check (quantidade between 1 and 50),
  preco_centavos  integer not null check (preco_centavos > 0)
);

alter table public.produtos enable row level security;
alter table public.pedidos enable row level security;
alter table public.itens_pedido enable row level security;

-- Catálogo: qualquer visitante lê só o que está ativo. Ninguém altera pelo site.
drop policy if exists "produtos: ver ativos" on public.produtos;
create policy "produtos: ver ativos" on public.produtos
  for select to anon, authenticated using (ativo);
revoke all on public.produtos from anon, authenticated;
grant select on public.produtos to anon, authenticated;

-- Pedidos: cada pessoa vê só os próprios. Nada de escrita direta.
drop policy if exists "pedidos: ver os proprios" on public.pedidos;
create policy "pedidos: ver os proprios" on public.pedidos
  for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "itens: ver os proprios" on public.itens_pedido;
create policy "itens: ver os proprios" on public.itens_pedido
  for select to authenticated using (
    exists (select 1 from public.pedidos p where p.id = pedido_id and p.user_id = (select auth.uid()))
  );
revoke all on public.pedidos from anon, authenticated;
revoke all on public.itens_pedido from anon, authenticated;
grant select on public.pedidos to authenticated;
grant select on public.itens_pedido to authenticated;

-- Produtos de exemplo (sem preço: edite no Table Editor depois)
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

-- Criar pedido: recebe [{"produto_id": 1, "quantidade": 2}, ...] e calcula tudo no servidor
create or replace function public.criar_pedido(p_itens jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  item jsonb;
  prod public.produtos%rowtype;
  qtd integer;
  total integer := 0;
  novo_id uuid;
  recentes int;
begin
  if uid is null then
    return jsonb_build_object('ok', false, 'erro', 'nao_logado');
  end if;
  if jsonb_typeof(p_itens) <> 'array' or jsonb_array_length(p_itens) not between 1 and 30 then
    return jsonb_build_object('ok', false, 'erro', 'carrinho_invalido');
  end if;

  -- Limite: 20 pedidos por hora por conta
  select count(*) into recentes from public.pedidos
   where user_id = uid and criado_em > now() - interval '1 hour';
  if recentes >= 20 then
    return jsonb_build_object('ok', false, 'erro', 'muitos_pedidos');
  end if;

  -- Confere cada item antes de gravar qualquer coisa
  for item in select * from jsonb_array_elements(p_itens) loop
    qtd := coalesce((item->>'quantidade')::int, 0);
    if qtd < 1 or qtd > 50 then
      return jsonb_build_object('ok', false, 'erro', 'quantidade_invalida');
    end if;
    select * into prod from public.produtos
     where id = (item->>'produto_id')::int and ativo;
    if not found then
      return jsonb_build_object('ok', false, 'erro', 'produto_indisponivel');
    end if;
    if prod.preco_centavos is null then
      return jsonb_build_object('ok', false, 'erro', 'preco_a_definir', 'produto', prod.nome);
    end if;
    if prod.estoque is not null and prod.estoque < qtd then
      return jsonb_build_object('ok', false, 'erro', 'sem_estoque', 'produto', prod.nome);
    end if;
    total := total + prod.preco_centavos * qtd;
  end loop;

  insert into public.pedidos (user_id, total_centavos) values (uid, total) returning id into novo_id;

  for item in select * from jsonb_array_elements(p_itens) loop
    select * into prod from public.produtos where id = (item->>'produto_id')::int;
    qtd := (item->>'quantidade')::int;
    insert into public.itens_pedido (pedido_id, produto_id, nome, quantidade, preco_centavos)
      values (novo_id, prod.id, prod.nome, qtd, prod.preco_centavos);
    if prod.estoque is not null then
      update public.produtos set estoque = estoque - qtd where id = prod.id;
    end if;
  end loop;

  return jsonb_build_object('ok', true, 'pedido_id', novo_id, 'total_centavos', total);
end;
$$;

revoke all on function public.criar_pedido(jsonb) from public, anon;
grant execute on function public.criar_pedido(jsonb) to authenticated;
