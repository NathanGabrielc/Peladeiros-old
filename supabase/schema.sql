create extension if not exists pgcrypto;
create extension if not exists citext;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

create or replace function public.try_parse_jsonb(value text)
returns jsonb
language plpgsql
immutable
as $$
begin
  if value is null or btrim(value) = '' then
    return null;
  end if;

  return value::jsonb;
exception
  when others then
    return null;
end;
$$;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email citext unique,
  display_name text not null,
  nickname text,
  avatar_seed text,
  preferred_position text check (preferred_position in ('Goleiro', 'Zagueiro', 'Lateral', 'Meio-campo', 'Atacante')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (
    id,
    email,
    display_name,
    nickname,
    avatar_seed
  )
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'display_name', split_part(coalesce(new.email, 'jogador'), '@', 1)),
    new.raw_user_meta_data ->> 'nickname',
    coalesce(new.raw_user_meta_data ->> 'avatar_seed', replace(new.id::text, '-', ''))
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

create table if not exists public.groups (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  icon_key text not null default 'dribbble',
  management_mode text not null default 'rapido',
  status text not null default 'Ativo',
  invite_code text not null unique default upper(substring(replace(gen_random_uuid()::text, '-', '') from 1 for 10)),
  owner_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.group_members (
  group_id uuid not null references public.groups (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  role text not null default 'Jogador',
  is_active boolean not null default true,
  joined_at timestamptz not null default timezone('utc', now()),
  primary key (group_id, user_id)
);

create or replace function public.handle_group_created()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.group_members (group_id, user_id, role)
  values (new.id, new.owner_id, 'Organizador')
  on conflict (group_id, user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_group_created on public.groups;
create trigger on_group_created
after insert on public.groups
for each row execute procedure public.handle_group_created();

create table if not exists public.matches (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups (id) on delete cascade,
  created_by uuid not null references public.profiles (id) on delete restrict,
  title text not null,
  mode text not null default 'rapido',
  status text not null default 'pre-jogo',
  duration_minutes integer not null default 10,
  players_per_team integer not null default 5,
  finish_by text not null default 'ambos',
  rotation_type text not null default 'vencedor-fica',
  goals_to_win integer check (goals_to_win is null or goals_to_win > 0),
  timer_seconds integer not null default 0 check (timer_seconds >= 0),
  started_at timestamptz,
  ended_at timestamptz,
  summary_craque_id uuid references public.profiles (id) on delete set null,
  summary_artilheiro_id uuid references public.profiles (id) on delete set null,
  summary_assistente_id uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.match_presences (
  match_id uuid not null references public.matches (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  status text not null default 'presente',
  checked_in_at timestamptz not null default timezone('utc', now()),
  primary key (match_id, user_id)
);

create table if not exists public.match_teams (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references public.matches (id) on delete cascade,
  name text not null,
  short_name text not null,
  color_key text not null,
  slot_index integer not null check (slot_index >= 0),
  is_waiting boolean not null default false,
  captain_user_id uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  unique (match_id, slot_index)
);

create table if not exists public.match_team_players (
  team_id uuid not null references public.match_teams (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  is_bench boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  primary key (team_id, user_id)
);

create table if not exists public.match_events (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references public.matches (id) on delete cascade,
  team_id uuid references public.match_teams (id) on delete cascade,
  kind text not null,
  minute_number integer not null default 0 check (minute_number >= 0),
  minute_label text not null,
  title text not null,
  description text not null,
  player_id uuid references public.profiles (id) on delete set null,
  assist_player_id uuid references public.profiles (id) on delete set null,
  out_player_id uuid references public.profiles (id) on delete set null,
  in_player_id uuid references public.profiles (id) on delete set null,
  created_by uuid not null references public.profiles (id) on delete restrict,
  created_at timestamptz not null default timezone('utc', now())
);

alter table public.groups add column if not exists icon_key text;
alter table public.groups add column if not exists management_mode text;

update public.groups
set icon_key = coalesce(public.try_parse_jsonb(description) ->> 'iconKey', icon_key, 'dribbble')
where icon_key is null;

update public.groups
set management_mode = coalesce(public.try_parse_jsonb(description) ->> 'managementMode', management_mode, 'rapido')
where management_mode is null;

update public.groups
set icon_key = 'dribbble'
where icon_key not in ('dribbble', 'award', 'users', 'target', 'flag');

update public.groups
set management_mode = 'rapido'
where management_mode not in ('rapido', 'completo');

update public.groups
set description = null
where public.try_parse_jsonb(description) is not null
  and (
    public.try_parse_jsonb(description) ? 'iconKey'
    or public.try_parse_jsonb(description) ? 'managementMode'
    or public.try_parse_jsonb(description) ? 'matchTemplate'
  );

alter table public.groups alter column icon_key set default 'dribbble';
alter table public.groups alter column management_mode set default 'rapido';
alter table public.groups alter column icon_key set not null;
alter table public.groups alter column management_mode set not null;

alter table public.group_members drop constraint if exists group_members_role_check;

update public.group_members
set role = 'Capitao'
where role in ('Capitão', 'CapitÃ£o', 'Capitao');

update public.group_members
set role = 'Jogador'
where role not in ('Organizador', 'Capitao', 'Jogador');

alter table public.group_members alter column role set default 'Jogador';

update public.matches
set players_per_team = greatest(2, least(players_per_team, 22))
where players_per_team < 2 or players_per_team > 22;

update public.matches
set mode = 'rapido'
where mode not in ('rapido', 'completo');

alter table public.matches alter column mode set default 'rapido';
alter table public.matches alter column players_per_team set default 5;

update public.match_presences
set status = 'presente'
where status not in ('confirmado', 'presente', 'faltou');

update public.match_teams
set color_key = 'verde'
where color_key not in ('amarelo', 'azul', 'vermelho', 'verde', 'laranja', 'branco', 'preto');

update public.match_events
set kind = 'assistencia'
where kind = 'assistência';

update public.match_events
set kind = 'substituicao'
where kind = 'substituição';

update public.match_events
set kind = 'lesao'
where kind = 'lesão';

update public.match_events
set kind = 'saida-antecipada'
where kind in ('saída-antecipada', 'saida_antecipada');

alter table public.groups drop constraint if exists groups_status_check;
alter table public.groups drop constraint if exists groups_icon_key_check;
alter table public.groups drop constraint if exists groups_management_mode_check;
alter table public.matches drop constraint if exists matches_mode_check;
alter table public.matches drop constraint if exists matches_status_check;
alter table public.matches drop constraint if exists matches_duration_minutes_check;
alter table public.matches drop constraint if exists matches_players_per_team_check;
alter table public.matches drop constraint if exists matches_finish_by_check;
alter table public.matches drop constraint if exists matches_rotation_type_check;
alter table public.match_presences drop constraint if exists match_presences_status_check;
alter table public.match_teams drop constraint if exists match_teams_color_key_check;
alter table public.match_events drop constraint if exists match_events_kind_check;

alter table public.groups
  add constraint groups_status_check check (status in ('Ativo', 'Pausado')),
  add constraint groups_icon_key_check check (icon_key in ('dribbble', 'award', 'users', 'target', 'flag')),
  add constraint groups_management_mode_check check (management_mode in ('rapido', 'completo'));

alter table public.group_members
  add constraint group_members_role_check check (role in ('Organizador', 'Capitao', 'Jogador'));

alter table public.matches
  add constraint matches_mode_check check (mode in ('rapido', 'completo')),
  add constraint matches_status_check check (status in ('pre-jogo', 'ao-vivo', 'pausada', 'finalizada')),
  add constraint matches_duration_minutes_check check (duration_minutes > 0),
  add constraint matches_players_per_team_check check (players_per_team between 2 and 22),
  add constraint matches_finish_by_check check (finish_by in ('tempo', 'gols', 'ambos')),
  add constraint matches_rotation_type_check check (rotation_type in ('vencedor-fica', 'fixo'));

alter table public.match_presences
  add constraint match_presences_status_check check (status in ('confirmado', 'presente', 'faltou'));

alter table public.match_teams
  add constraint match_teams_color_key_check check (color_key in ('amarelo', 'azul', 'vermelho', 'verde', 'laranja', 'branco', 'preto'));

alter table public.match_events
  add constraint match_events_kind_check check (kind in ('gol', 'assistencia', 'substituicao', 'lesao', 'saida-antecipada'));

create index if not exists idx_groups_owner_id on public.groups (owner_id);
create index if not exists idx_group_members_user_id on public.group_members (user_id);
create index if not exists idx_matches_group_id on public.matches (group_id);
create index if not exists idx_matches_status on public.matches (status);
create index if not exists idx_match_teams_match_id on public.match_teams (match_id);
create index if not exists idx_match_events_match_id on public.match_events (match_id);
create index if not exists idx_match_presences_match_id on public.match_presences (match_id);

drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at
before update on public.profiles
for each row execute procedure public.set_updated_at();

drop trigger if exists set_groups_updated_at on public.groups;
create trigger set_groups_updated_at
before update on public.groups
for each row execute procedure public.set_updated_at();

drop trigger if exists set_matches_updated_at on public.matches;
create trigger set_matches_updated_at
before update on public.matches
for each row execute procedure public.set_updated_at();

create or replace function public.is_group_member(target_group_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.group_members gm
    where gm.group_id = target_group_id
      and gm.user_id = auth.uid()
      and gm.is_active = true
  );
$$;

create or replace function public.is_group_organizer(target_group_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.groups g
    where g.id = target_group_id
      and g.owner_id = auth.uid()
  )
  or exists (
    select 1
    from public.group_members gm
    where gm.group_id = target_group_id
      and gm.user_id = auth.uid()
      and gm.is_active = true
      and gm.role = 'Organizador'
  );
$$;

alter table public.profiles enable row level security;
alter table public.groups enable row level security;
alter table public.group_members enable row level security;
alter table public.matches enable row level security;
alter table public.match_presences enable row level security;
alter table public.match_teams enable row level security;
alter table public.match_team_players enable row level security;
alter table public.match_events enable row level security;

drop policy if exists "profiles_select_authenticated" on public.profiles;
create policy "profiles_select_authenticated"
on public.profiles
for select
to authenticated
using (true);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
on public.profiles
for update
to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);

drop policy if exists "groups_select_for_members" on public.groups;
create policy "groups_select_for_members"
on public.groups
for select
to authenticated
using (owner_id = auth.uid() or public.is_group_member(id));

drop policy if exists "groups_insert_by_owner" on public.groups;
create policy "groups_insert_by_owner"
on public.groups
for insert
to authenticated
with check (owner_id = auth.uid());

drop policy if exists "groups_update_by_owner" on public.groups;
create policy "groups_update_by_owner"
on public.groups
for update
to authenticated
using (owner_id = auth.uid())
with check (owner_id = auth.uid());

drop policy if exists "groups_delete_by_owner" on public.groups;
create policy "groups_delete_by_owner"
on public.groups
for delete
to authenticated
using (owner_id = auth.uid());

drop policy if exists "group_members_select_for_members" on public.group_members;
create policy "group_members_select_for_members"
on public.group_members
for select
to authenticated
using (public.is_group_member(group_id) or public.is_group_organizer(group_id));

drop policy if exists "group_members_insert_for_organizers" on public.group_members;
create policy "group_members_insert_for_organizers"
on public.group_members
for insert
to authenticated
with check (public.is_group_organizer(group_id));

drop policy if exists "group_members_update_for_organizers" on public.group_members;
create policy "group_members_update_for_organizers"
on public.group_members
for update
to authenticated
using (public.is_group_organizer(group_id))
with check (public.is_group_organizer(group_id));

drop policy if exists "group_members_delete_for_organizers" on public.group_members;
create policy "group_members_delete_for_organizers"
on public.group_members
for delete
to authenticated
using (public.is_group_organizer(group_id));

drop policy if exists "matches_select_for_members" on public.matches;
create policy "matches_select_for_members"
on public.matches
for select
to authenticated
using (public.is_group_member(group_id) or public.is_group_organizer(group_id));

drop policy if exists "matches_insert_for_organizers" on public.matches;
create policy "matches_insert_for_organizers"
on public.matches
for insert
to authenticated
with check (public.is_group_organizer(group_id) and created_by = auth.uid());

drop policy if exists "matches_update_for_organizers" on public.matches;
create policy "matches_update_for_organizers"
on public.matches
for update
to authenticated
using (public.is_group_organizer(group_id))
with check (public.is_group_organizer(group_id));

drop policy if exists "match_presences_select_for_members" on public.match_presences;
create policy "match_presences_select_for_members"
on public.match_presences
for select
to authenticated
using (
  exists (
    select 1
    from public.matches m
    where m.id = match_id
      and (public.is_group_member(m.group_id) or public.is_group_organizer(m.group_id))
  )
);

drop policy if exists "match_presences_insert_for_members_or_organizers" on public.match_presences;
create policy "match_presences_insert_for_members_or_organizers"
on public.match_presences
for insert
to authenticated
with check (
  exists (
    select 1
    from public.matches m
    where m.id = match_id
      and (
        public.is_group_organizer(m.group_id)
        or (public.is_group_member(m.group_id) and user_id = auth.uid())
      )
  )
);

drop policy if exists "match_presences_update_for_members_or_organizers" on public.match_presences;
create policy "match_presences_update_for_members_or_organizers"
on public.match_presences
for update
to authenticated
using (
  exists (
    select 1
    from public.matches m
    where m.id = match_id
      and (
        public.is_group_organizer(m.group_id)
        or (public.is_group_member(m.group_id) and user_id = auth.uid())
      )
  )
)
with check (
  exists (
    select 1
    from public.matches m
    where m.id = match_id
      and (
        public.is_group_organizer(m.group_id)
        or (public.is_group_member(m.group_id) and user_id = auth.uid())
      )
  )
);

drop policy if exists "match_teams_select_for_members" on public.match_teams;
create policy "match_teams_select_for_members"
on public.match_teams
for select
to authenticated
using (
  exists (
    select 1
    from public.matches m
    where m.id = match_id
      and (public.is_group_member(m.group_id) or public.is_group_organizer(m.group_id))
  )
);

drop policy if exists "match_teams_write_for_organizers" on public.match_teams;
create policy "match_teams_write_for_organizers"
on public.match_teams
for all
to authenticated
using (
  exists (
    select 1
    from public.matches m
    where m.id = match_id
      and public.is_group_organizer(m.group_id)
  )
)
with check (
  exists (
    select 1
    from public.matches m
    where m.id = match_id
      and public.is_group_organizer(m.group_id)
  )
);

drop policy if exists "match_team_players_select_for_members" on public.match_team_players;
create policy "match_team_players_select_for_members"
on public.match_team_players
for select
to authenticated
using (
  exists (
    select 1
    from public.match_teams mt
    join public.matches m on m.id = mt.match_id
    where mt.id = team_id
      and (public.is_group_member(m.group_id) or public.is_group_organizer(m.group_id))
  )
);

drop policy if exists "match_team_players_write_for_organizers" on public.match_team_players;
create policy "match_team_players_write_for_organizers"
on public.match_team_players
for all
to authenticated
using (
  exists (
    select 1
    from public.match_teams mt
    join public.matches m on m.id = mt.match_id
    where mt.id = team_id
      and public.is_group_organizer(m.group_id)
  )
)
with check (
  exists (
    select 1
    from public.match_teams mt
    join public.matches m on m.id = mt.match_id
    where mt.id = team_id
      and public.is_group_organizer(m.group_id)
  )
);

drop policy if exists "match_events_select_for_members" on public.match_events;
create policy "match_events_select_for_members"
on public.match_events
for select
to authenticated
using (
  exists (
    select 1
    from public.matches m
    where m.id = match_id
      and (public.is_group_member(m.group_id) or public.is_group_organizer(m.group_id))
  )
);

drop policy if exists "match_events_write_for_organizers" on public.match_events;
create policy "match_events_write_for_organizers"
on public.match_events
for all
to authenticated
using (
  exists (
    select 1
    from public.matches m
    where m.id = match_id
      and public.is_group_organizer(m.group_id)
  )
)
with check (
  exists (
    select 1
    from public.matches m
    where m.id = match_id
      and public.is_group_organizer(m.group_id)
  )
  and created_by = auth.uid()
);
