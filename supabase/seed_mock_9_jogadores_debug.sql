-- Seed de diagnostico para 9 jogadores mock
-- Use este arquivo se o seed simples nao refletir no app.
--
-- Ele:
-- 1. cria ou reaproveita 9 usuarios mock no auth.users
-- 2. sincroniza 9 profiles
-- 3. adiciona esses 9 jogadores em todos os grupos
-- 4. devolve um resumo com contagens para diagnostico

do $$
begin
  if not exists (select 1 from public.groups) then
    raise exception 'Nenhum grupo encontrado. Crie um grupo antes de rodar o seed.';
  end if;
end
$$;

with seed_players as (
  select *
  from (
    values
      ('ricardo-kaka', 'Ricardo ''Kaka'' Silva', 'Kaka', 'Meio-campo', 'Jogador', 'RK'),
      ('marcos-oliveira', 'Marcos Oliveira', 'Marquinhos', 'Zagueiro', 'Jogador', 'MO'),
      ('felipe-santos', 'Felipe Santos', 'Felipao', 'Atacante', 'Jogador', 'FS'),
      ('andre-costa', 'Andre Costa', 'Andre', 'Goleiro', 'Jogador', 'AC'),
      ('lucas-lima', 'Lucas Lima', 'Lukinha', 'Lateral', 'Jogador', 'LL'),
      ('joao-vitor', 'Joao Vitor', 'JV', 'Meio-campo', 'Jogador', 'JV'),
      ('bruno-nogueira', 'Bruno Nogueira', 'Brunao', 'Atacante', 'Jogador', 'BN'),
      ('caio-rocha', 'Caio Rocha', 'Caio', 'Zagueiro', 'Jogador', 'CR'),
      ('diego-moura', 'Diego Moura', 'Diego', 'Lateral', 'Jogador', 'DM')
  ) as players(slug, display_name, nickname, preferred_position, group_role, avatar_seed)
),
seed_players_with_email as (
  select
    slug,
    concat('mock.', slug, '@pelada.test') as email,
    display_name,
    nickname,
    preferred_position,
    group_role,
    avatar_seed
  from seed_players
),
inserted_users as (
  insert into auth.users (
    instance_id,
    id,
    aud,
    role,
    email,
    encrypted_password,
    email_confirmed_at,
    last_sign_in_at,
    raw_app_meta_data,
    raw_user_meta_data,
    created_at,
    updated_at,
    confirmation_token,
    email_change,
    email_change_token_new,
    recovery_token
  )
  select
    '00000000-0000-0000-0000-000000000000',
    gen_random_uuid(),
    'authenticated',
    'authenticated',
    players.email,
    crypt('pelada123', gen_salt('bf')),
    timezone('utc', now()),
    timezone('utc', now()),
    '{"provider":"email","providers":["email"]}'::jsonb,
    jsonb_build_object(
      'display_name', players.display_name,
      'nickname', players.nickname,
      'avatar_seed', players.avatar_seed
    ),
    timezone('utc', now()),
    timezone('utc', now()),
    '',
    '',
    '',
    ''
  from seed_players_with_email players
  where not exists (
    select 1
    from auth.users existing_users
    where lower(existing_users.email) = lower(players.email)
  )
  returning id, email
),
seeded_users as (
  select users.id, users.email
  from auth.users users
  join seed_players_with_email players
    on lower(users.email) = lower(players.email)
),
upsert_profiles as (
  insert into public.profiles (
    id,
    email,
    display_name,
    nickname,
    avatar_seed,
    preferred_position
  )
  select
    users.id,
    players.email,
    players.display_name,
    players.nickname,
    players.avatar_seed,
    players.preferred_position
  from seeded_users users
  join seed_players_with_email players
    on lower(users.email) = lower(players.email)
  on conflict (id) do update
  set
    email = excluded.email,
    display_name = excluded.display_name,
    nickname = excluded.nickname,
    avatar_seed = excluded.avatar_seed,
    preferred_position = excluded.preferred_position,
    updated_at = timezone('utc', now())
  returning id
),
inserted_members as (
  insert into public.group_members (
    group_id,
    user_id,
    role,
    is_active
  )
  select
    groups.id,
    users.id,
    players.group_role,
    true
  from public.groups groups
  cross join seeded_users users
  join seed_players_with_email players
    on lower(users.email) = lower(players.email)
  on conflict (group_id, user_id) do update
  set
    role = excluded.role,
    is_active = true
  returning group_id, user_id
),
group_totals as (
  select
    groups.id,
    groups.name,
    count(group_members.user_id) filter (where group_members.is_active = true) as membros_ativos
  from public.groups groups
  left join public.group_members
    on group_members.group_id = groups.id
  group by groups.id, groups.name
)
select
  group_totals.name as grupo,
  group_totals.membros_ativos,
  (select count(*) from seeded_users) as mocks_encontrados_no_auth,
  (select count(*) from upsert_profiles) as perfis_sincronizados,
  (select count(*) from inserted_members where inserted_members.group_id = group_totals.id) as membros_mock_neste_grupo
from group_totals
order by group_totals.name;
