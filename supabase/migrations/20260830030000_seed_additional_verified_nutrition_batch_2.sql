-- Ira nutrition catalog: third verified IFCT batch
-- Migration: 20260830030000_seed_additional_verified_nutrition_batch_2.sql
--
-- Primary source: uploaded ICMR-NIN Indian Food Composition Tables (IFCT) 2017.
-- Basis: per 100 g edible portion.
-- Only source-supported values are written. Fields not reported in the
-- extracted IFCT row are intentionally omitted rather than set to zero.

-- Salmon: exact IFCT P068.
UPDATE public.foods
SET nutrition = jsonb_build_object(
  'basis','per_100g',
  'energy_kcal',round(721 / 4.184,1),
  'protein_g',20.97,
  'fat_g',9.86,
  'energy_kj',721,
  'source','ICMR-NIN IFCT 2017',
  'source_id','P068',
  'form','raw',
  'form_note','Salmon (Salmo salar), IFCT P068. The extracted IFCT Table 1 row reports moisture, protein, ash, fat and energy; carbohydrate and dietary fibre are not reported in that row.'
)
WHERE lower(name) = 'salmon';

-- Sapota: exact IFCT E060.
UPDATE public.foods
SET nutrition = jsonb_build_object(
  'basis','per_100g',
  'energy_kcal',round(307 / 4.184,1),
  'protein_g',0.92,
  'carbohydrate_g',13.90,
  'fat_g',1.26,
  'fiber_g',9.60,
  'energy_kj',307,
  'source','ICMR-NIN IFCT 2017',
  'source_id','E060',
  'form','raw',
  'form_note','Sapota (Achras sapota), edible portion. IFCT E060.',
  'carbohydrate_kind','available'
)
WHERE lower(name) = 'sapota';

-- Prawn: representative freshwater big prawn, IFCT S008.
-- The catalog name "Prawn" is generic; the chosen representative is documented.
UPDATE public.foods
SET nutrition = jsonb_build_object(
  'basis','per_100g',
  'energy_kcal',round(380 / 4.184,1),
  'protein_g',19.24,
  'fat_g',0.52,
  'energy_kj',380,
  'source','ICMR-NIN IFCT 2017',
  'source_id','S008',
  'form','raw',
  'form_note','Representative prawn form: prawns, big (Macrobrachium rosenbergii), IFCT S008. Generic catalog Prawn is mapped to this representative entry. Carbohydrate and dietary fibre are not reported in the extracted IFCT Table 1 row.'
)
WHERE lower(name) = 'prawn';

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
WHERE lower(name) IN ('salmon','sapota','prawn')
ORDER BY name;
