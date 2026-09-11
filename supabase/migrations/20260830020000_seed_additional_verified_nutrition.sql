-- Ira nutrition catalog: second verified IFCT batch
-- Migration: 20260830020000_seed_additional_verified_nutrition.sql
--
-- Primary source: ICMR-NIN Indian Food Composition Tables (IFCT) 2017.
-- Basis: per 100 g edible portion.
--
-- This migration contains only mappings that are explicit enough to be
-- defensible from the source. Generic/composite foods remain unpopulated.
--
-- NOTE: "Besan" is intentionally NOT mapped to chana dal here. The previous
-- migration used B001 for Besan as a temporary mapping; that is not an exact
-- flour entry and should not be treated as verified besan nutrition.

UPDATE public.foods
SET nutrition = '{}'::jsonb
WHERE lower(name) = 'besan'
  AND nutrition->>'source_id' = 'B001';

-- Dalia/broken wheat -> IFCT A021 (the IFCT index explicitly maps Dalia to A021).
UPDATE public.foods
SET nutrition = jsonb_build_object(
  'basis','per_100g',
  'energy_kcal',round(1430 / 4.184,1),
  'protein_g',10.84,
  'carbohydrate_g',69.06,
  'fat_g',1.45,
  'fiber_g',8.81,
  'energy_kj',1430,
  'source','ICMR-NIN IFCT 2017',
  'source_id','A021',
  'form','raw',
  'form_note','Wheat, bulgur / dalia. IFCT index identifies Dalia as A021. Dry grain; cooked dalia is not this entry.',
  'carbohydrate_kind','available'
)
WHERE lower(name) = 'dalia/broken wheat';

-- Quinoa -> exact IFCT A009.
UPDATE public.foods
SET nutrition = jsonb_build_object(
  'basis','per_100g',
  'energy_kcal',round(1374 / 4.184,1),
  'protein_g',13.11,
  'carbohydrate_g',53.65,
  'fat_g',5.50,
  'fiber_g',14.66,
  'energy_kj',1374,
  'source','ICMR-NIN IFCT 2017',
  'source_id','A009',
  'form','raw',
  'form_note','Quinoa (Chenopodium quinoa), raw. IFCT A009.',
  'carbohydrate_kind','available'
)
WHERE lower(name) = 'quinoa';

-- Sweet corn -> IFCT A008, tender sweet maize.
UPDATE public.foods
SET nutrition = jsonb_build_object(
  'basis','per_100g',
  'energy_kcal',round(405 / 4.184,1),
  'protein_g',4.16,
  'carbohydrate_g',16.42,
  'fat_g',1.35,
  'fiber_g',3.30,
  'energy_kj',405,
  'source','ICMR-NIN IFCT 2017',
  'source_id','A008',
  'form','raw',
  'form_note','Maize, tender, sweet. IFCT A008. The catalog name "Sweet corn" uses this exact IFCT entry.',
  'carbohydrate_kind','available'
)
WHERE lower(name) = 'sweet corn';

-- Rajma -> brown rajmah representative, IFCT B019.
-- The catalog name is generic; the chosen representative is documented.
UPDATE public.foods
SET nutrition = jsonb_build_object(
  'basis','per_100g',
  'energy_kcal',round(1245 / 4.184,1),
  'protein_g',19.50,
  'carbohydrate_g',48.83,
  'fat_g',1.68,
  'fiber_g',16.95,
  'energy_kj',1245,
  'source','ICMR-NIN IFCT 2017',
  'source_id','B019',
  'form','raw',
  'form_note','Representative Rajma form: Rajmah, brown. IFCT B019. IFCT also has black and red Rajmah entries; generic catalog Rajma is mapped to brown and should be displayed as an estimate/representative mapping if the UI exposes source detail.',
  'carbohydrate_kind','available'
)
WHERE lower(name) = 'rajma';

-- Tomato -> ripe hybrid representative, IFCT D075.
UPDATE public.foods
SET nutrition = jsonb_build_object(
  'basis','per_100g',
  'energy_kcal',round(79 / 4.184,1),
  'protein_g',0.76,
  'carbohydrate_g',3.20,
  'fat_g',0.25,
  'fiber_g',1.58,
  'energy_kj',79,
  'source','ICMR-NIN IFCT 2017',
  'source_id','D075',
  'form','raw',
  'form_note','Representative tomato form: ripe hybrid tomato. IFCT D075. IFCT also has ripe local tomato D076; generic catalog Tomato uses D075.',
  'carbohydrate_kind','available'
)
WHERE lower(name) = 'tomato';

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
  'besan',
  'dalia/broken wheat',
  'quinoa',
  'sweet corn',
  'rajma',
  'tomato'
)
ORDER BY name;
