-- Amiart · correção: salvar usuário dava erro ("Não foi possível salvar agora").
-- A variável "nome" tinha o mesmo nome da coluna de usernames_reservados e o
-- Postgres recusava a função por ambiguidade. Rode no SQL Editor (pode rodar de novo).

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

revoke all on function public.escolher_username(text) from public, anon;
grant execute on function public.escolher_username(text) to authenticated;
