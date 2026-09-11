-- Ira nutrition catalog: fifth verified nutrition batch
-- Migration: 20260830050000_seed_verified_besan_fruit_tofu_sabudana.sql
--
-- Primary source: USDA FoodData Central SR Legacy.
-- Basis: per 100 g edible portion.
--
-- USDA SR Legacy is used here because these foods do not currently have
-- an unambiguous IFCT mapping in our catalog. The project already uses
-- USDA SR Legacy as the documented fallback source for foods such as oats.
--
-- Generic/composite foods remain intentionally unpopulated.

-- Besan / chickpea flour: USDA FDC 174288.
UPDATE public.foods
SET nutrition = jsonb_build_object(
  'basis','per_100g',
  'energy_kcal',387,
  'protein_g',22.40,
  'carbohydrate_g',57.80,
  'fat_g',6.69,
  'fiber_g',10.80,
  'iron_mg',4.86,
  'calcium_mg',45,
  'energy_kj',1619,
  'source','USDA FoodData Central SR Legacy',
  'source_id','174288',
  'form','dry',
  'form_note','Chickpea flour (besan), dry. USDA FDC 174288 / NDB 16157.',
  'carbohydrate_kind','by_difference'
)
WHERE lower(name) = 'besan';

-- Kiwi: USDA FDC 168153.
UPDATE public.foods
SET nutrition = jsonb_build_object(
  'basis','per_100g',
  'energy_kcal',61,
  'protein_g',1.14,
  'carbohydrate_g',14.66,
  'fat_g',0.52,
  'fiber_g',3.00,
  'iron_mg',0.31,
  'calcium_mg',34,
  'energy_kj',255,
  'source','USDA FoodData Central SR Legacy',
  'source_id','168153',
  'form','raw',
  'form_note','Kiwifruit, green, raw, edible portion. USDA FDC 168153 / NDB 09148.',
  'carbohydrate_kind','by_difference'
)
WHERE lower(name) = 'kiwi';

-- Peach: USDA FDC 169928.
UPDATE public.foods
SET nutrition = jsonb_build_object(
  'basis','per_100g',
  'energy_kcal',39,
  'protein_g',0.91,
  'carbohydrate_g',9.54,
  'fat_g',0.25,
  'fiber_g',1.50,
  'iron_mg',0.25,
  'calcium_mg',6,
  'energy_kj',163,
  'source','USDA FoodData Central SR Legacy',
  'source_id','169928',
  'form','raw',
  'form_note','Peaches, yellow, raw, edible portion. USDA FDC 169928 / NDB 09236.',
  'carbohydrate_kind','by_difference'
)
WHERE lower(name) = 'peach';

-- Plum: USDA FDC 169949.
UPDATE public.foods
SET nutrition = jsonb_build_object(
  'basis','per_100g',
  'energy_kcal',46,
  'protein_g',0.70,
  'carbohydrate_g',11.40,
  'fat_g',0.28,
  'fiber_g',1.40,
  'iron_mg',0.17,
  'calcium_mg',6,
  'energy_kj',192,
  'source','USDA FoodData Central SR Legacy',
  'source_id','169949',
  'form','raw',
  'form_note','Plums, raw, edible portion. USDA FDC 169949 / NDB 09279.',
  'carbohydrate_kind','by_difference'
)
WHERE lower(name) = 'plum';

-- Sabudana / sago: USDA FDC 169717.
UPDATE public.foods
SET nutrition = jsonb_build_object(
  'basis','per_100g',
  'energy_kcal',358,
  'protein_g',0.19,
  'carbohydrate_g',88.70,
  'fat_g',0.02,
  'fiber_g',0.90,
  'iron_mg',1.60,
  'calcium_mg',20,
  'energy_kj',1498,
  'source','USDA FoodData Central SR Legacy',
  'source_id','169717',
  'form','dry',
  'form_note','Tapioca, pearl, dry (sabudana/sago pearls). USDA FDC 169717 / NDB 20068. Cooked sabudana is not this entry.',
  'carbohydrate_kind','by_difference'
)
WHERE lower(name) = 'sabudana';

-- Tofu: USDA FDC 172475.
UPDATE public.foods
SET nutrition = jsonb_build_object(
  'basis','per_100g',
  'energy_kcal',144,
  'protein_g',17.27,
  'carbohydrate_g',2.78,
  'fat_g',8.72,
  'fiber_g',2.30,
  'iron_mg',2.66,
  'calcium_mg',683,
  'energy_kj',603,
  'source','USDA FoodData Central SR Legacy',
  'source_id','172475',
  'form','raw',
  'form_note','Tofu, raw, firm, prepared with calcium sulfate. USDA FDC 172475 / NDB 16426. Generic catalog Tofu uses this documented representative form.',
  'carbohydrate_kind','by_difference'
)
WHERE lower(name) = 'tofu';

-- Verification
SELECT
  name,
  nutrition->>'source_id' AS source_id,
  nutrition->>'energy_kcal' AS energy_kcal,
  nutrition->>'protein_g' AS protein_g,
  nutrition->>'carbohydrate_g' AS carbohydrate_g,
  nutrition->>'fat_g' AS fat_g,
  nutrition->>'fiber_g' AS fiber_g
FROM public.foods
WHERE lower(name) IN (
  'besan','kiwi','peach','plum','sabudana','tofu'
)
ORDER BY name;
