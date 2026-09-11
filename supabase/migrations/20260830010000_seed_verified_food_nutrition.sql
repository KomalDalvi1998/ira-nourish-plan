-- Ira nutrition catalog
-- Migration: 20260830010000_seed_verified_food_nutrition.sql
--
-- Verified from the uploaded ICMR-NIN IFCT 2017 source.
-- Basis: per 100 g edible portion.
-- Energy is converted from IFCT kJ using 1 kcal = 4.184 kJ.
--
-- Only unambiguous/source-supported records are populated here.
-- Generic/composite foods remain untouched until they can be mapped safely.

UPDATE public.foods
SET nutrition = jsonb_build_object(
  'basis','per_100g','energy_kcal',round(1377 / 4.184,1),
  'protein_g',21.55,'carbohydrate_g',46.72,'fat_g',5.31,'fiber_g',15.15,
  'energy_kj',1377,'source','ICMR-NIN IFCT 2017','source_id','B001',
  'form','raw','form_note','Bengal gram dal (chana dal), raw. IFCT B001.',
  'carbohydrate_kind','available'
)
WHERE lower(name) IN ('besan','chana dal');

UPDATE public.foods
SET nutrition = jsonb_build_object(
  'basis','per_100g','energy_kcal',round(90 / 4.184,1),
  'protein_g',1.36,'carbohydrate_g',3.25,'fat_g',0.12,'fiber_g',2.76,
  'energy_kj',90,'source','ICMR-NIN IFCT 2017','source_id','C015',
  'form','raw','form_note','Green cabbage, raw, edible portion. IFCT C015.',
  'carbohydrate_kind','available'
)
WHERE lower(name) = 'cabbage';

UPDATE public.foods
SET nutrition = jsonb_build_object(
  'basis','per_100g','energy_kcal',round(1711 / 4.184,1),
  'protein_g',3.84,'carbohydrate_g',6.30,'fat_g',41.38,'fiber_g',10.42,
  'energy_kj',1711,'source','ICMR-NIN IFCT 2017','source_id','H007',
  'form','raw','form_note','Fresh coconut kernel. IFCT H007.',
  'carbohydrate_kind','available'
)
WHERE lower(name) = 'coconut';

UPDATE public.foods
SET nutrition = jsonb_build_object(
  'basis','per_100g','energy_kcal',round(564 / 4.184,1),
  'protein_g',13.28,'fat_g',9.15,'energy_kj',564,
  'source','ICMR-NIN IFCT 2017','source_id','M001','form','raw',
  'form_note','Poultry egg, whole, raw. IFCT M001. Extracted row does not report carbohydrate or fibre.'
)
WHERE lower(name) = 'egg';

UPDATE public.foods
SET nutrition = jsonb_build_object(
  'basis','per_100g','energy_kcal',round(704 / 4.184,1),
  'protein_g',21.81,'fat_g',9.00,'energy_kj',704,
  'source','ICMR-NIN IFCT 2017','source_id','N003','form','cooked',
  'form_note','Representative chicken form: poultry breast, skinless. IFCT N003. Catalog name is broader than the source entry.'
)
WHERE lower(name) = 'chicken';

UPDATE public.foods
SET nutrition = jsonb_build_object(
  'basis','per_100g','energy_kcal',round(1349 / 4.184,1),
  'protein_g',24.35,'carbohydrate_g',52.53,'fat_g',0.75,'fiber_g',10.43,
  'energy_kj',1349,'source','ICMR-NIN IFCT 2017','source_id','B013',
  'form','raw','form_note','Lentil dal (masoor), raw split lentil. IFCT B013.',
  'carbohydrate_kind','available'
)
WHERE lower(name) = 'lentils';

UPDATE public.foods
SET nutrition = jsonb_build_object(
  'basis','per_100g','energy_kcal',round(144 / 4.184,1),
  'protein_g',3.68,'carbohydrate_g',2.17,'fat_g',0.83,'fiber_g',4.90,
  'energy_kj',144,'source','ICMR-NIN IFCT 2017','source_id','C020',
  'form','raw','form_note','Fenugreek (methi) leaves, raw. IFCT C020.',
  'carbohydrate_kind','available'
)
WHERE lower(name) = 'methi leaves';

UPDATE public.foods
SET nutrition = jsonb_build_object(
  'basis','per_100g','energy_kcal',round(1278 / 4.184,1),
  'protein_g',18.86,'carbohydrate_g',2.41,'fat_g',24.78,
  'energy_kj',1278,'source','ICMR-NIN IFCT 2017','source_id','L003',
  'form','as_consumed','form_note','Paneer. IFCT L003.',
  'carbohydrate_kind','available'
)
WHERE lower(name) = 'paneer';

UPDATE public.foods
SET nutrition = jsonb_build_object(
  'basis','per_100g','energy_kcal',round(2176 / 4.184,1),
  'protein_g',23.65,'carbohydrate_g',17.27,'fat_g',39.63,'fiber_g',10.38,
  'energy_kj',2176,'source','ICMR-NIN IFCT 2017','source_id','H012',
  'form','raw','form_note','Groundnut (peanut) kernel, raw. IFCT H012.',
  'carbohydrate_kind','available'
)
WHERE lower(name) = 'peanut';

UPDATE public.foods
SET nutrition = jsonb_build_object(
  'basis','per_100g','energy_kcal',round(2004 / 4.184,1),
  'protein_g',21.70,'carbohydrate_g',9.76,'fat_g',43.05,'fiber_g',16.99,
  'energy_kj',2004,'source','ICMR-NIN IFCT 2017','source_id','H011',
  'form','raw','form_note','White gingelly (sesame) seeds. IFCT H011.',
  'carbohydrate_kind','available'
)
WHERE lower(name) = 'sesame';

UPDATE public.foods
SET nutrition = jsonb_build_object(
  'basis','per_100g','energy_kcal',round(1340 / 4.184,1),
  'protein_g',10.57,'carbohydrate_g',64.17,'fat_g',1.53,'fiber_g',11.36,
  'energy_kj',1340,'source','ICMR-NIN IFCT 2017','source_id','A019',
  'form','raw','form_note','Wheat flour, atta. IFCT A019.',
  'carbohydrate_kind','available'
)
WHERE lower(name) = 'whole-wheat flour';

-- Verification
SELECT name, nutrition
FROM public.foods
WHERE nutrition->>'source_id' IN
  ('A019','B001','B013','C015','C020','H007','H011','H012','L003','M001','N003')
ORDER BY name;
