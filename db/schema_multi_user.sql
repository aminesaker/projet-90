-- PROJET 90 — passage multi-utilisateur (nov. 2026)
-- Programmes personnalisés par utilisateur + relation coach/athlète consentie.
-- À exécuter après db/schema_p90.sql.

-- Profil : nom affiché, programme actif, code coach
alter table public.p90_profiles add column if not exists display_name text;
alter table public.p90_profiles add column if not exists active_program_id uuid;
alter table public.p90_profiles add column if not exists coach_code text;

create or replace function public.p90_gen_coach_code()
returns text language sql volatile
set search_path = public, pg_catalog
as $$
  select upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));
$$;

update public.p90_profiles set coach_code = public.p90_gen_coach_code() where coach_code is null;
create unique index if not exists p90_profiles_coach_code_key on public.p90_profiles(coach_code);
alter table public.p90_profiles alter column coach_code set default public.p90_gen_coach_code();

-- Programmes
create table if not exists public.p90_programs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  description text,
  is_template boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists p90_programs_user on public.p90_programs(user_id);

create table if not exists public.p90_program_days (
  id uuid primary key default gen_random_uuid(),
  program_id uuid not null references public.p90_programs(id) on delete cascade,
  weekday integer not null check (weekday between 0 and 6),
  label text not null,
  title text not null,
  focus text,
  position integer not null default 0
);
create index if not exists p90_program_days_program on public.p90_program_days(program_id);

create table if not exists public.p90_program_exercises (
  id uuid primary key default gen_random_uuid(),
  day_id uuid not null references public.p90_program_days(id) on delete cascade,
  name text not null,
  sets integer not null default 3,
  reps text not null default '10',
  rest integer not null default 90,
  note text,
  position integer not null default 0
);
create index if not exists p90_program_ex_day on public.p90_program_exercises(day_id);

-- Lien coach / athlète : créé par l'ATHLÈTE uniquement, révocable des deux côtés
create table if not exists public.p90_coach_links (
  id uuid primary key default gen_random_uuid(),
  coach_id uuid not null references auth.users(id) on delete cascade,
  athlete_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'accepted' check (status in ('accepted','revoked')),
  created_at timestamptz not null default now(),
  unique (coach_id, athlete_id),
  check (coach_id <> athlete_id)
);
create index if not exists p90_coach_links_coach on public.p90_coach_links(coach_id);
create index if not exists p90_coach_links_athlete on public.p90_coach_links(athlete_id);

-- security definer pour éviter la récursion RLS sur p90_coach_links
create or replace function public.p90_is_coach_of(athlete uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.p90_coach_links
     where coach_id = auth.uid() and athlete_id = athlete and status = 'accepted'
  );
$$;
revoke execute on function public.p90_is_coach_of(uuid) from anon, public;
grant execute on function public.p90_is_coach_of(uuid) to authenticated;

-- Recherche d'un coach par code, sans exposer la table des profils
create or replace function public.p90_find_coach(code text)
returns table (coach_id uuid, display_name text)
language sql stable security definer set search_path = public as $$
  select p.id, p.display_name from public.p90_profiles p
   where p.coach_code = upper(trim(code)) and p.id <> auth.uid() limit 1;
$$;
revoke execute on function public.p90_find_coach(text) from anon, public;
grant execute on function public.p90_find_coach(text) to authenticated;

-- Création du profil à l'inscription
create or replace function public.p90_handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.p90_profiles (id, coach_code)
  values (new.id, public.p90_gen_coach_code())
  on conflict (id) do nothing;
  return new;
end;
$$;
revoke execute on function public.p90_handle_new_user() from anon, authenticated, public;

drop trigger if exists p90_on_auth_user_created on auth.users;
create trigger p90_on_auth_user_created
  after insert on auth.users for each row execute function public.p90_handle_new_user();

-- RLS
alter table public.p90_programs enable row level security;
alter table public.p90_program_days enable row level security;
alter table public.p90_program_exercises enable row level security;
alter table public.p90_coach_links enable row level security;

drop policy if exists p90_programs_select on public.p90_programs;
drop policy if exists p90_programs_insert on public.p90_programs;
drop policy if exists p90_programs_update on public.p90_programs;
drop policy if exists p90_programs_delete on public.p90_programs;
create policy p90_programs_select on public.p90_programs for select
  using (auth.uid() = user_id or is_template or public.p90_is_coach_of(user_id));
create policy p90_programs_insert on public.p90_programs for insert with check (auth.uid() = user_id);
create policy p90_programs_update on public.p90_programs for update using (auth.uid() = user_id);
create policy p90_programs_delete on public.p90_programs for delete using (auth.uid() = user_id);

drop policy if exists p90_days_select on public.p90_program_days;
drop policy if exists p90_days_write on public.p90_program_days;
drop policy if exists p90_days_update on public.p90_program_days;
drop policy if exists p90_days_delete on public.p90_program_days;
create policy p90_days_select on public.p90_program_days for select
  using (exists (select 1 from public.p90_programs p where p.id = program_id
                  and (p.user_id = auth.uid() or p.is_template or public.p90_is_coach_of(p.user_id))));
create policy p90_days_write on public.p90_program_days for insert
  with check (exists (select 1 from public.p90_programs p where p.id = program_id and p.user_id = auth.uid()));
create policy p90_days_update on public.p90_program_days for update
  using (exists (select 1 from public.p90_programs p where p.id = program_id and p.user_id = auth.uid()));
create policy p90_days_delete on public.p90_program_days for delete
  using (exists (select 1 from public.p90_programs p where p.id = program_id and p.user_id = auth.uid()));

drop policy if exists p90_ex_select on public.p90_program_exercises;
drop policy if exists p90_ex_write on public.p90_program_exercises;
drop policy if exists p90_ex_update on public.p90_program_exercises;
drop policy if exists p90_ex_delete on public.p90_program_exercises;
create policy p90_ex_select on public.p90_program_exercises for select
  using (exists (select 1 from public.p90_program_days d join public.p90_programs p on p.id = d.program_id
                  where d.id = day_id and (p.user_id = auth.uid() or p.is_template or public.p90_is_coach_of(p.user_id))));
create policy p90_ex_write on public.p90_program_exercises for insert
  with check (exists (select 1 from public.p90_program_days d join public.p90_programs p on p.id = d.program_id
                       where d.id = day_id and p.user_id = auth.uid()));
create policy p90_ex_update on public.p90_program_exercises for update
  using (exists (select 1 from public.p90_program_days d join public.p90_programs p on p.id = d.program_id
                  where d.id = day_id and p.user_id = auth.uid()));
create policy p90_ex_delete on public.p90_program_exercises for delete
  using (exists (select 1 from public.p90_program_days d join public.p90_programs p on p.id = d.program_id
                  where d.id = day_id and p.user_id = auth.uid()));

-- Liens coach : insertion réservée à l'athlète ; suppression par les deux
drop policy if exists p90_links_select on public.p90_coach_links;
drop policy if exists p90_links_insert on public.p90_coach_links;
drop policy if exists p90_links_update on public.p90_coach_links;
drop policy if exists p90_links_delete on public.p90_coach_links;
create policy p90_links_select on public.p90_coach_links for select
  using (auth.uid() = athlete_id or auth.uid() = coach_id);
create policy p90_links_insert on public.p90_coach_links for insert
  with check (auth.uid() = athlete_id);
create policy p90_links_update on public.p90_coach_links for update
  using (auth.uid() = athlete_id or auth.uid() = coach_id);
create policy p90_links_delete on public.p90_coach_links for delete
  using (auth.uid() = athlete_id or auth.uid() = coach_id);

-- Lecture coach sur les données d'entraînement et de nutrition. Écriture : propriétaire seul.
do $$
declare t text;
begin
  foreach t in array array['p90_weight_logs','p90_food_logs','p90_workout_sets','p90_shopping_items','p90_budget_items']
  loop
    execute format('drop policy if exists %I on public.%I;', t||'_select', t);
    execute format('create policy %I on public.%I for select using (auth.uid() = user_id or public.p90_is_coach_of(user_id));', t||'_select', t);
  end loop;
end $$;

drop policy if exists p90_profiles_select on public.p90_profiles;
create policy p90_profiles_select on public.p90_profiles for select
  using (auth.uid() = id or public.p90_is_coach_of(id));
