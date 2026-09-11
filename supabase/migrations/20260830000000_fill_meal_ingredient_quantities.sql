-- Ira Meal Library
-- Migration: 20260830000000_fill_meal_ingredient_quantities.sql
--
-- Recipe quantities remain parent-friendly: tbsp / tsp / cup / egg.
-- Gram equivalents are stored in public.food_measures so the UI and
-- nutrition engine can use them and display e.g. "1 tbsp (≈ 8 g)".
--
-- NOTE:
-- These are household conversion estimates, not nutrition values.
-- They are deliberately labelled as estimates. Verified nutrition
-- per 100 g must be added separately before presenting nutrition as
-- a calculated result.
--
-- IMPORTANT:
-- Do NOT put "(8 g)" into meal_ingredients.unit. The database should
-- keep quantity=1 and unit='tbsp'; food_measures supplies the gram
-- equivalent.

INSERT INTO public.food_measures
  (food_id, label, grams, source, notes)
SELECT
  f.id,
  v.label,
  v.grams,
  v.source,
  v.notes
FROM (
  VALUES
    ('Berries',            '1 tbsp', 10::numeric, 'Household conversion estimate', 'Approximate; berry type and size vary.'),
    ('Besan',              '1 tbsp', 8::numeric,  'Household conversion estimate', 'Approximate level tablespoon of dry besan.'),
    ('Cabbage',            '1 tbsp', 6::numeric,  'Household conversion estimate', 'Approximate chopped cabbage weight.'),
    ('Chana dal',          '1 tbsp', 12::numeric, 'Household conversion estimate', 'Approximate dry chana dal weight.'),
    ('Cheese',              '1 tbsp', 9::numeric,  'Household conversion estimate', 'Approximate grated/crumbled cheese weight.'),
    ('Chicken',             '1 tbsp', 9::numeric,  'Household conversion estimate', 'Approximate cooked finely chopped chicken weight.'),
    ('Chickpea hummus',     '1 tbsp', 15::numeric, 'Household conversion estimate', 'Approximate hummus weight.'),
    ('Coconut',              '1 tbsp', 6::numeric,  'Household conversion estimate', 'Approximate freshly grated coconut weight.'),
    ('Dal',                  '1 tbsp', 15::numeric, 'Household conversion estimate', 'Composite ingredient; varies by dal and consistency.'),
    ('Dalia/broken wheat',   '1 tbsp', 10::numeric, 'Household conversion estimate', 'Approximate dry broken-wheat weight.'),
    ('Egg',                  '1 egg', 50::numeric,   'Household conversion estimate', 'Approximate edible weight of one medium egg without shell.'),
    ('Fish',                 '1 tbsp', 10::numeric, 'Household conversion estimate', 'Approximate cooked flaked fish weight; species varies.'),
    ('Idli rice',            '1 tbsp', 12::numeric, 'Household conversion estimate', 'Approximate dry idli-rice weight.'),
    ('Kiwi',                 '1 tbsp', 10::numeric, 'Household conversion estimate', 'Approximate diced edible kiwi weight.'),
    ('Lentils',              '1 tbsp', 12::numeric, 'Household conversion estimate', 'Approximate dry lentil weight.'),
    ('Methi leaves',         '1 tbsp', 2::numeric,  'Household conversion estimate', 'Approximate chopped raw methi leaves.'),
    ('Millet',               '1 tbsp', 12::numeric, 'Household conversion estimate', 'Approximate dry millet weight.'),
    ('Mixed nuts',           '1 tbsp', 8::numeric,  'Household conversion estimate', 'Approximate chopped/ground weight; composition varies.'),
    ('Mixed vegetables',     '1 tbsp', 10::numeric, 'Household conversion estimate', 'Composite ingredient; composition varies.'),
    ('Paneer',               '1 tbsp', 15::numeric, 'Household conversion estimate', 'Approximate crumbled/diced paneer weight.'),
    ('Pasta/noodles',        '1 tbsp', 10::numeric, 'Household conversion estimate', 'Approximate cooked pasta/noodle weight.'),
    ('Peach',                '1 tbsp', 10::numeric, 'Household conversion estimate', 'Approximate diced edible peach weight.'),
    ('Peanut',               '1 tbsp', 9::numeric,  'Household conversion estimate', 'Approximate chopped/ground peanut weight.'),
    ('Plum',                 '1 tbsp', 10::numeric, 'Household conversion estimate', 'Approximate diced edible plum weight.'),
    ('Prawn',                '1 tbsp', 10::numeric, 'Household conversion estimate', 'Approximate cooked chopped prawn weight.'),
    ('Quinoa',               '1 tbsp', 12::numeric, 'Household conversion estimate', 'Approximate dry quinoa weight.'),
    ('Rajma',                '1 tbsp', 15::numeric, 'Household conversion estimate', 'Approximate cooked/mashed rajma weight.'),
    ('Sabudana',             '1 tbsp', 12::numeric, 'Household conversion estimate', 'Approximate dry sabudana weight.'),
    ('Salmon',               '1 tbsp', 10::numeric, 'Household conversion estimate', 'Approximate cooked flaked salmon weight.'),
    ('Sapota',               '1 tbsp', 10::numeric, 'Household conversion estimate', 'Approximate diced edible sapota weight.'),
    ('Seasonal fruit',       '1 tbsp', 10::numeric, 'Household conversion estimate', 'Composite fruit; actual weight varies by fruit.'),
    ('Sesame',               '1 tbsp', 9::numeric,  'Household conversion estimate', 'Approximate dry sesame-seed weight.'),
    ('Sweet corn',           '1 tbsp', 10::numeric, 'Household conversion estimate', 'Approximate cooked corn-kernel weight.'),
    ('Tofu',                 '1 tbsp', 15::numeric, 'Household conversion estimate', 'Approximate diced/crumbled tofu weight.'),
    ('Tomato',               '1 tbsp', 15::numeric, 'Household conversion estimate', 'Approximate chopped raw tomato weight.'),
    ('Urad dal',             '1 tbsp', 12::numeric, 'Household conversion estimate', 'Approximate dry urad-dal weight.'),
    ('Vegetables',           '1 tbsp', 10::numeric, 'Household conversion estimate', 'Composite ingredient; composition varies.'),
    ('Whole-wheat flour',    '1 tbsp', 8::numeric,  'Household conversion estimate', 'Approximate level tablespoon of whole-wheat flour.')
) AS v(name, label, grams, source, notes)
JOIN public.foods f
  ON lower(trim(f.name)) = lower(trim(v.name))
WHERE NOT EXISTS (
  SELECT 1
  FROM public.food_measures fm
  WHERE fm.food_id = f.id
    AND lower(trim(fm.label)) = lower(trim(v.label))
);

-- Verify the measures were added.
SELECT
  f.name,
  fm.label,
  fm.grams,
  fm.source
FROM public.foods f
JOIN public.food_measures fm
  ON fm.food_id = f.id
WHERE f.name IN (
  'Berries','Besan','Cabbage','Chana dal','Cheese','Chicken',
  'Chickpea hummus','Coconut','Dal','Dalia/broken wheat','Egg','Fish',
  'Idli rice','Kiwi','Lentils','Methi leaves','Millet','Mixed nuts',
  'Mixed vegetables','Paneer','Pasta/noodles','Peach','Peanut','Plum',
  'Prawn','Quinoa','Rajma','Sabudana','Salmon','Sapota','Seasonal fruit',
  'Sesame','Sweet corn','Tofu','Tomato','Urad dal','Vegetables',
  'Whole-wheat flour'
)
ORDER BY f.name;
