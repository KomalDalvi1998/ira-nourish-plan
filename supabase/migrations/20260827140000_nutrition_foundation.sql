-- Phase 1 nutrition foundation.
-- Catalog values: ICMR-NIN IFCT 2017 (raw edible portion unless noted) or USDA FDC SR Legacy fallback.
-- energy_kcal for IFCT rows is converted from IFCT ENERC (kJ) using 1 kcal = 4.184 kJ.
-- carbohydrate_g for IFCT rows is CHOAVLDF (available carbohydrate), not USDA carbohydrate-by-difference.

-- Supporting uniqueness so log ingredients can reference the same user/baby as the parent log.
alter table public.meal_logs
  add constraint meal_logs_id_user_id_baby_id_key unique (id, user_id, baby_id);

create table public.meal_log_ingredients (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  baby_id uuid not null,
  meal_log_id uuid not null,
  food_id uuid references public.foods (id) on delete set null,
  name text not null,
  quantity numeric,
  unit text,
  grams numeric,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  constraint meal_log_ingredients_baby_user_fkey
    foreign key (baby_id, user_id) references public.baby_profiles (id, user_id) on delete cascade,
  constraint meal_log_ingredients_log_owner_fkey
    foreign key (meal_log_id, user_id, baby_id)
    references public.meal_logs (id, user_id, baby_id) on delete cascade
);

create index meal_log_ingredients_user_id_idx on public.meal_log_ingredients (user_id);
create index meal_log_ingredients_baby_id_idx on public.meal_log_ingredients (baby_id);
create index meal_log_ingredients_log_id_idx on public.meal_log_ingredients (meal_log_id);
create index meal_log_ingredients_food_id_idx on public.meal_log_ingredients (food_id);

alter table public.meal_log_ingredients enable row level security;

create policy "Users manage their meal log ingredients"
  on public.meal_log_ingredients
  for all
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

grant select, insert, update, delete on public.meal_log_ingredients to authenticated;

create table public.food_measures (
  id uuid primary key default gen_random_uuid(),
  food_id uuid not null references public.foods (id) on delete cascade,
  label text not null,
  grams numeric not null check (grams > 0),
  source text not null,
  notes text,
  created_at timestamptz not null default now(),
  unique (food_id, label)
);

create index food_measures_food_id_idx on public.food_measures (food_id);

alter table public.food_measures enable row level security;

create policy "Authenticated users can read food measures"
  on public.food_measures
  for select
  to authenticated
  using (true);

grant select on public.food_measures to authenticated;

comment on table public.meal_log_ingredients is
  'Private per-log ingredient lines. food_id is optional when the parent entered an unmatched name.';

comment on table public.food_measures is
  'Household-measure to gram conversions. Only seeded when a named source provides the weight.';

comment on column public.foods.nutrition is
  'Structured per-100g object: basis, energy_kcal, protein_g, carbohydrate_g, fat_g, fiber_g, iron_mg, calcium_mg, source, source_id, plus form/form_note. Empty {} means unknown.';
