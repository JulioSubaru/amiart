-- Amiart · dados da pessoa para encomendas + fotos de referência
-- Rode no SQL Editor DEPOIS do schema.sql. Pode rodar mais de uma vez.

-- 1) Dados do perfil (nome, nascimento, cidade e WhatsApp opcional)
alter table public.profiles add column if not exists nome       text;
alter table public.profiles add column if not exists nascimento date;
alter table public.profiles add column if not exists cidade     text;
alter table public.profiles add column if not exists telefone   text;

-- Salvar os dados (validação no servidor; o navegador só ajuda)
create or replace function public.salvar_perfil(
  p_nome text, p_nascimento date, p_cidade text, p_telefone text default null
)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  v_nome text := regexp_replace(trim(coalesce(p_nome, '')), '\s+', ' ', 'g');
  v_cidade text := regexp_replace(trim(coalesce(p_cidade, '')), '\s+', ' ', 'g');
  v_tel text := regexp_replace(coalesce(p_telefone, ''), '\D', '', 'g');
  recentes int;
begin
  if uid is null then
    return jsonb_build_object('ok', false, 'erro', 'nao_logado');
  end if;
  if not exists (select 1 from public.profiles where id = uid) then
    return jsonb_build_object('ok', false, 'erro', 'sem_usuario');
  end if;

  select count(*) into recentes from public.acoes_limite
   where user_id = uid and acao = 'salvar_perfil' and created_at > now() - interval '1 hour';
  if recentes >= 20 then
    return jsonb_build_object('ok', false, 'erro', 'muitas_tentativas');
  end if;
  insert into public.acoes_limite (user_id, acao) values (uid, 'salvar_perfil');

  if length(v_nome) < 2 or length(v_nome) > 80 then
    return jsonb_build_object('ok', false, 'erro', 'nome');
  end if;
  if p_nascimento is null or p_nascimento > current_date or p_nascimento < date '1900-01-01' then
    return jsonb_build_object('ok', false, 'erro', 'nascimento');
  end if;
  if length(v_cidade) < 2 or length(v_cidade) > 80 then
    return jsonb_build_object('ok', false, 'erro', 'cidade');
  end if;
  if v_tel <> '' and (length(v_tel) < 10 or length(v_tel) > 13) then
    return jsonb_build_object('ok', false, 'erro', 'telefone');
  end if;

  update public.profiles
     set nome = v_nome, nascimento = p_nascimento, cidade = v_cidade, telefone = nullif(v_tel, '')
   where id = uid;
  return jsonb_build_object('ok', true);
end;
$$;

-- Ler o próprio perfil completo
create or replace function public.meu_perfil()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'username', p.username, 'nome', p.nome, 'nascimento', p.nascimento,
    'cidade', p.cidade, 'telefone', p.telefone
  )
  from public.profiles p where p.id = auth.uid();
$$;

revoke all on function public.salvar_perfil(text, date, text, text) from public, anon;
revoke all on function public.meu_perfil() from public, anon;
grant execute on function public.salvar_perfil(text, date, text, text) to authenticated;
grant execute on function public.meu_perfil() to authenticated;

-- 2) Fotos de referência das encomendas
-- Bucket privado: só a própria conta envia e lê a sua pasta. O ateliê recebe
-- links assinados (válidos por 30 dias) dentro da mensagem do WhatsApp.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('referencias', 'referencias', false, 5242880,
        array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'])
on conflict (id) do update
  set public = false, file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "referencias: enviar na propria pasta" on storage.objects;
create policy "referencias: enviar na propria pasta" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'referencias' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "referencias: ler a propria pasta" on storage.objects;
create policy "referencias: ler a propria pasta" on storage.objects
  for select to authenticated
  using (bucket_id = 'referencias' and (storage.foldername(name))[1] = (select auth.uid())::text);
