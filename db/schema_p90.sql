-- PROJET 90 — tables préfixées "p90_" (à exécuter dans le SQL Editor Supabase du projet nour-coran).
-- Isolé du reste de la base et protégé par RLS : chaque utilisateur ne voit que ses données.

create table if not exists public.p90_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  height_cm numeric,
  goal_weight numeric,
  target_kcal integer not null default 2500,
  target_protein integer not null default 190,
  target_carbs integer not null default 265,
  target_fat integer not null default 70,
  created_at timestamptz not null default now()
);

create table if not exists public.p90_weight_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null default current_date,
  weight numeric not null,
  body_fat numeric,
  created_at timestamptz not null default now()
);
create index if not exists p90_weight_user_date on public.p90_weight_logs(user_id, date);

create table if not exists public.p90_food_logs (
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
create index if not exists p90_food_user_date on public.p90_food_logs(user_id, date);

create table if not exists public.p90_workout_sets (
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
create index if not exists p90_workout_user_date on public.p90_workout_sets(user_id, date);

create table if not exists public.p90_shopping_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  qty text,
  category text,
  checked boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists p90_shopping_user on public.p90_shopping_items(user_id);

create table if not exists public.p90_budget_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  price numeric not null default 0,
  category text,
  bought boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists p90_budget_user on public.p90_budget_items(user_id);

-- RLS
alter table public.p90_profiles enable row level security;
alter table public.p90_weight_logs enable row level security;
alter table public.p90_food_logs enable row level security;
alter table public.p90_workout_sets enable row level security;
alter table public.p90_shopping_items enable row level security;
alter table public.p90_budget_items enable row level security;

-- Profil : id = auth.uid()
drop policy if exists p90_profiles_select on public.p90_profiles;
drop policy if exists p90_profiles_insert on public.p90_profiles;
drop policy if exists p90_profiles_update on public.p90_profiles;
create policy p90_profiles_select on public.p90_profiles for select using (auth.uid() = id);
create policy p90_profiles_insert on public.p90_profiles for insert with check (auth.uid() = id);
create policy p90_profiles_update on public.p90_profiles for update using (auth.uid() = id);

-- Autres tables : user_id = auth.uid()
do $$
declare t text;
begin
  foreach t in array array['p90_weight_logs','p90_food_logs','p90_workout_sets','p90_shopping_items','p90_budget_items']
  loop
    execute format('drop policy if exists %I on public.%I;', t||'_select', t);
    execute format('drop policy if exists %I on public.%I;', t||'_insert', t);
    execute format('drop policy if exists %I on public.%I;', t||'_update', t);
    execute format('drop policy if exists %I on public.%I;', t||'_delete', t);
    execute format('create policy %I on public.%I for select using (auth.uid() = user_id);', t||'_select', t);
    execute format('create policy %I on public.%I for insert with check (auth.uid() = user_id);', t||'_insert', t);
    execute format('create policy %I on public.%I for update using (auth.uid() = user_id);', t||'_update', t);
    execute format('create policy %I on public.%I for delete using (auth.uid() = user_id);', t||'_delete', t);
  end loop;
end $$;
