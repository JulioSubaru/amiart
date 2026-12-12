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

-- Peças (nomes e fotos). Preço e estoque ficam como "a combinar": preencha no Table Editor.
insert into public.produtos (slug, nome, descricao, imagem, ordem) values
  ('amigurumi-1', 'Bichinho azul e creme gordinho', 'Feito à mão em crochê.', '/img/produtos/1.jpg', 1),
  ('amigurumi-2', 'Bola vermelha e branca', 'Bolinha de crochê vermelha e branca, feita à mão.', '/img/produtos/2.jpg', 2),
  ('amigurumi-3', 'Fantasminha verde que brilha no escuro', 'Fantasminha de crochê que brilha no escuro.', '/img/produtos/3.jpg', 3),
  ('amigurumi-4', 'Abóbora de Halloween', 'Abóbora de crochê com rostinho sorridente.', '/img/produtos/4.jpg', 4),
  ('amigurumi-5', 'Herói de teia vermelho e azul', 'Boneco de crochê vermelho e azul, com detalhes de teia.', '/img/produtos/5.jpg', 5),
  ('amigurumi-6', 'Chaveirinho de teia vermelho e azul', 'Chaveiro pequeno de crochê vermelho e azul.', '/img/produtos/6.jpg', 6),
  ('amigurumi-7', 'Polvo azul de laço branco', 'Polvo de crochê azul com laço branco.', '/img/produtos/7.jpg', 7),
  ('amigurumi-8', 'Chaveiros fantasminha coloridos', 'Kit de chaveiros fantasminha de crochê, em cores variadas.', '/img/produtos/8.jpg', 8),
  ('amigurumi-9', 'Chaveiro personagem azul e bege', 'Chaveiro de crochê de personagem azul e bege.', '/img/produtos/9.jpg', 9),
  ('amigurumi-10', 'Bichinho amarelo com capuz', 'Bichinho de crochê amarelo com capuz preto.', '/img/produtos/10.jpg', 10),
  ('amigurumi-11', 'Chaveiros bolinha de olhos', 'Kit de chaveiros bolinha de olhos, feitos à mão.', '/img/produtos/11.jpg', 11),
  ('amigurumi-12', 'Elefantinho azul', 'Elefantinho de crochê azul, feito à mão.', '/img/produtos/12.jpg', 12)
on conflict (slug) do update set
  nome = excluded.nome, descricao = excluded.descricao, imagem = excluded.imagem, ordem = excluded.ordem;
