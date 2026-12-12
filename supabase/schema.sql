-- Amiart · banco de contas (Supabase)
-- Rode no SQL Editor do projeto. Pode rodar mais de uma vez.
-- Segurança: RLS ligado, escrita só por função com login, regras de username
-- e limite de tentativas no servidor (o navegador só ajuda com mensagens).

create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  username    text unique,
  created_at  timestamptz not null default now(),
  constraint username_formato check (
    username is null
    or (username ~ '^[a-z0-9_][a-z0-9_.]{1,28}[a-z0-9_]$' and username !~ '\.\.')
  )
);

create table if not exists public.acoes_limite (
  id          bigserial primary key,
  user_id     uuid not null references auth.users (id) on delete cascade,
  acao        text not null,
  created_at  timestamptz not null default now()
);
create index if not exists acoes_limite_user_idx on public.acoes_limite (user_id, acao, created_at);

-- RLS: cada pessoa só lê o próprio perfil. Nenhuma escrita direta.
alter table public.profiles enable row level security;
alter table public.acoes_limite enable row level security;

drop policy if exists "perfil: ler o proprio" on public.profiles;
create policy "perfil: ler o proprio" on public.profiles
  for select to authenticated using (id = (select auth.uid()));

revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
revoke all on public.acoes_limite from anon, authenticated;

-- Usernames reservados (rotas do site e nomes de equipe)
create table if not exists public.usernames_reservados (nome text primary key);
insert into public.usernames_reservados (nome) values
  ('admin'), ('administrador'), ('suporte'), ('ajuda'), ('amiart'), ('ateliê'), ('atelie'),
  ('login'), ('entrar'), ('cadastro'), ('conta'), ('conta_teste'), ('api'), ('www'),
  ('oficial'), ('equipe'), ('contato'), ('produtos'), ('historia'), ('sobre'), ('root'), ('null')
on conflict do nothing;
revoke all on public.usernames_reservados from anon, authenticated;

-- Escolher o username (uma vez só). Cria o perfil.
create or replace function public.escolher_username(p_username text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  v_nome text := lower(trim(coalesce(p_username, '')));
  recentes int;
  atual text;
begin
  if uid is null then
    return jsonb_build_object('ok', false, 'erro', 'nao_logado');
  end if;

  -- Limite: no máximo 10 tentativas por hora por conta
  select count(*) into recentes from public.acoes_limite
   where user_id = uid and acao = 'escolher_username'
     and created_at > now() - interval '1 hour';
  if recentes >= 10 then
    return jsonb_build_object('ok', false, 'erro', 'muitas_tentativas');
  end if;
  insert into public.acoes_limite (user_id, acao) values (uid, 'escolher_username');

  if length(v_nome) < 3 or length(v_nome) > 30 then
    return jsonb_build_object('ok', false, 'erro', 'formato');
  end if;
  if v_nome !~ '^[a-z0-9_][a-z0-9_.]{1,28}[a-z0-9_]$' or v_nome ~ '\.\.' then
    return jsonb_build_object('ok', false, 'erro', 'formato');
  end if;
  if exists (select 1 from public.usernames_reservados r where r.nome = v_nome) then
    return jsonb_build_object('ok', false, 'erro', 'reservado');
  end if;

  select username into atual from public.profiles where id = uid;
  if atual is not null then
    return jsonb_build_object('ok', false, 'erro', 'ja_escolhido', 'username', atual);
  end if;

  begin
    insert into public.profiles (id, username) values (uid, v_nome);
  exception when unique_violation then
    return jsonb_build_object('ok', false, 'erro', 'em_uso');
  end;

  return jsonb_build_object('ok', true, 'username', v_nome);
end;
$$;

-- Ver o próprio username (para o site saber se a conta já escolheu um)
create or replace function public.meu_username()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select p.username from public.profiles p where p.id = auth.uid();
$$;

revoke all on function public.escolher_username(text) from public, anon;
revoke all on function public.meu_username() from public, anon;
grant execute on function public.escolher_username(text) to authenticated;
grant execute on function public.meu_username() to authenticated;
