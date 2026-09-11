-- Ira nutrition catalog: fourth verified IFCT batch
-- Migration: 20260830040000_seed_verified_idli_rice_urad.sql
--
-- Primary source: ICMR-NIN IFCT 2017.
-- Basis: per 100 g edible portion.
--
-- Idli rice is represented by IFCT A014 (rice, parboiled, milled).
-- Urad dal is IFCT B003 (black gram, dal).
-- Generic "Millet" is intentionally left empty because IFCT contains
-- multiple distinct millet foods rather than one generic millet entry.
-- Sabudana is also intentionally left empty because tapioca root (F015)
-- is not the same food as tapioca/sago pearls.

UPDATE public.foods
SET nutrition = jsonb_build_object(
  'basis','per_100g',
  'energy_kcal',round(1420 / 4.184,1),
  'protein_g',7.81,
  'carbohydrate_g',76.82,
  'fat_g',0.79,
  'fiber_g',1.75,
  'energy_kj',1420,
  'source','ICMR-NIN IFCT 2017',
  'source_id','A014',
  'form','raw',
  'form_note','Representative idli-rice form: rice, parboiled, milled. IFCT A014. Idli rice is a household/product term rather than a separate IFCT food code.',
  'carbohydrate_kind','available'
)
WHERE lower(name) = 'idli rice';

UPDATE public.foods
SET nutrition = jsonb_build_object(
  'basis','per_100g',
  'energy_kcal',round(1354 / 4.184,1),
  'protein_g',23.10,
  'carbohydrate_g',51.00,
  'fat_g',1.60,
  'fiber_g',7.60,
  'energy_kj',1354,
  'source','ICMR-NIN IFCT 2017',
  'source_id','B003',
  'form','raw',
  'form_note','Black gram dal (urad dal), raw. IFCT B003.',
  'carbohydrate_kind','available'
)
WHERE lower(name) = 'urad dal';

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
WHERE lower(name) IN ('idli rice','urad dal','millet','sabudana')
ORDER BY name;
