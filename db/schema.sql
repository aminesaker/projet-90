-- PROJET 90 — schéma de base de données (Supabase / Postgres)
-- Chaque table est protégée par RLS : un utilisateur ne voit que ses propres données.

-- ============ PROFIL ============
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  height_cm numeric,
  goal_weight numeric,
  target_kcal integer not null default 2500,
  target_protein integer not null default 190,
  target_carbs integer not null default 265,
  target_fat integer not null default 70,
  created_at timestamptz not null default now()
);

-- ============ POIDS ============
create table if not exists public.weight_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null default current_date,
  weight numeric not null,
  body_fat numeric,
  created_at timestamptz not null default now()
);
create index if not exists weight_logs_user_date on public.weight_logs(user_id, date);

-- ============ JOURNAL ALIMENTAIRE ============
create table if not exists public.food_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null default current_date,
  meal text not null default 'Repas',
  food_id text,
  name text not null,
  grams numeric not null,
  kcal numeric not null,
  protein numeric not null,
  carbs numeric not null,
  fat numeric not null,
  created_at timestamptz not null default now()
);
create index if not exists food_logs_user_date on public.food_logs(user_id, date);

-- ============ SÉRIES D'ENTRAÎNEMENT (cases cochées) ============
create table if not exists public.workout_sets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null default current_date,
  day_id text not null,
  exercise_id text not null,
  exercise_name text not null,
  set_index integer not null,
  done boolean not null default true,
  created_at timestamptz not null default now(),
  unique (user_id, date, exercise_id, set_index)
);
create index if not exists workout_sets_user_date on public.workout_sets(user_id, date);

-- ============ COURSES ============
create table if not exists public.shopping_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  qty text,
  category text,
  checked boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists shopping_items_user on public.shopping_items(user_id);

-- ============ BUDGET ============
create table if not exists public.budget_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  price numeric not null default 0,
  category text,
  bought boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists budget_items_user on public.budget_items(user_id);

-- ============ RLS ============
alter table public.profiles enable row level security;
alter table public.weight_logs enable row level security;
alter table public.food_logs enable row level security;
alter table public.workout_sets enable row level security;
alter table public.shopping_items enable row level security;
alter table public.budget_items enable row level security;

-- Profiles : id = auth.uid()
create policy "profiles_select" on public.profiles for select using (auth.uid() = id);
create policy "profiles_insert" on public.profiles for insert with check (auth.uid() = id);
create policy "profiles_update" on public.profiles for update using (auth.uid() = id);

-- Modèle générique user_id = auth.uid() pour les autres tables
do $$
declare t text;
begin
  foreach t in array array['weight_logs','food_logs','workout_sets','shopping_items','budget_items']
  loop
    execute format('create policy %I on public.%I for select using (auth.uid() = user_id);', t||'_select', t);
    execute format('create policy %I on public.%I for insert with check (auth.uid() = user_id);', t||'_insert', t);
    execute format('create policy %I on public.%I for update using (auth.uid() = user_id);', t||'_update', t);
    execute format('create policy %I on public.%I for delete using (auth.uid() = user_id);', t||'_delete', t);
  end loop;
end $$;

-- ============ Création auto du profil à l'inscription ============
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id) values (new.id) on conflict do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
