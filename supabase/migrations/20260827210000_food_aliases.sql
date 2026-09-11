-- Food aliases / alternate names.
-- Keeps language and regional food names out of application code.

create table if not exists public.food_aliases (
  id uuid primary key default gen_random_uuid(),
  food_id uuid not null references public.foods(id) on delete cascade,
  alias text not null,
  language text not null default 'en',
  created_at timestamptz not null default now(),
  unique (food_id, alias, language)
);

create index if not exists food_aliases_alias_idx
  on public.food_aliases (lower(alias));

create index if not exists food_aliases_food_id_idx
  on public.food_aliases (food_id);

alter table public.food_aliases enable row level security;

drop policy if exists "Authenticated users can read food aliases"
  on public.food_aliases;

create policy "Authenticated users can read food aliases"
  on public.food_aliases
  for select
  to authenticated
  using (true);

grant select on public.food_aliases to authenticated;


-- Initial aliases.
-- Only add aliases where the meaning is clear.

insert into public.food_aliases (food_id, alias, language)
select f.id, a.alias, a.language
from public.foods f
join (
  values
    ('Ragi', 'ragi flour', 'en'),
    ('Ragi', 'finger millet', 'en'),

    ('Poha', 'rice flakes', 'en'),

    ('Suji', 'rava', 'en'),
    ('Suji', 'sooji', 'en'),
    ('Suji', 'semolina', 'en'),

    ('Moong dal', 'moong dhal', 'en'),
    ('Moong dal', 'mung dal', 'en'),
    ('Moong dal', 'green gram dal', 'en'),

    ('Masoor dal', 'masoor dhal', 'en'),

    ('Banana', 'bananas', 'en'),

    ('Carrot', 'carrots', 'en'),

    ('Potato', 'aloo', 'hi'),
    ('Potato', 'alu', 'hi'),

    ('Sweet potato', 'shakarkand', 'hi'),

    ('Spinach', 'palak', 'hi'),

    ('Bottle gourd', 'lauki', 'hi'),
    ('Bottle gourd', 'doodhi', 'hi'),

    ('Curd', 'dahi', 'hi'),
    ('Curd', 'yogurt', 'en'),
    ('Curd', 'yoghurt', 'en'),

    ('Milk', 'cow milk', 'en'),

    ('Almonds', 'almond', 'en'),
    ('Walnuts', 'walnut', 'en'),
    ('Dates', 'date', 'en'),

    ('Green peas', 'green pea', 'en')
) as a(alias_food, alias, language)
  on lower(f.name) = lower(a.alias_food)
on conflict (food_id, alias, language) do nothing;