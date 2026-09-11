-- Ira Meal Library foundation
-- Extends the existing meals system.
-- Does NOT delete or recreate existing tables.

-- 1. Allow meal ingredients to temporarily exist without
-- a catalog match. Ira can resolve/add the food later.
alter table public.meal_ingredients
  alter column food_id drop not null;


-- 2. Identify where a meal came from.
-- curated = our reviewed 200-meal library
-- ai = created by Ira and approved
-- user_added = created by a parent

alter table public.meals
  add column if not exists source text
    not null default 'curated'
    check (source in ('curated', 'ai', 'user_added'));


-- 3. Track who created a user-added meal.
alter table public.meals
  add column if not exists created_by uuid
    references public.profiles(id) on delete set null;


-- 4. Allow meals to be drafted before being approved.
alter table public.meals
  add column if not exists status text
    not null default 'approved'
    check (status in ('draft', 'approved', 'archived'));


-- 5. Useful tags for Ira's meal search.
alter table public.meals
  add column if not exists tags text[]
    not null default '{}';


-- 6. Extra notes that don't need to be part of the recipe itself.
alter table public.meals
  add column if not exists allergen_notes text;

alter table public.meals
  add column if not exists serving_notes text;


-- Helpful indexes for Ira's meal searches.

create index if not exists meals_source_idx
  on public.meals (source);

create index if not exists meals_status_idx
  on public.meals (status);

create index if not exists meals_age_range_idx
  on public.meals (age_min_months, age_max_months);


comment on column public.meals.source is
  'Meal origin: curated, ai, or user_added.';

comment on column public.meals.created_by is
  'User who created the meal when source is user_added.';

comment on column public.meals.status is
  'draft, approved, or archived.';

comment on column public.meal_ingredients.food_id is
  'Optional catalog match. Ira may resolve an unmatched ingredient later.';