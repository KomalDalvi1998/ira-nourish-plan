-- Ira nutrition catalog: final representative mappings for generic foods
-- Migration: 20260830060000_seed_representative_generic_nutrition.sql
--
-- These are NOT exact food identities. They are documented representative
-- mappings for generic catalog names that are used by existing meals.
-- Source: USDA FoodData Central SR Legacy / Foundation records.
--
-- The UI should treat these as estimates/representative values if it exposes
-- source information. Do not present them as exact measurements for every
-- possible food covered by the generic name.
--
-- Foods intentionally left empty:
--   Berries, Fish, Seasonal fruit
-- These names are too broad to justify a single representative without
-- changing the food definition.

-- Generic "Dal" -> representative raw masoor/lentil profile already in catalog.
UPDATE public.foods
SET nutrition = jsonb_build_object(
  'basis','per_100g',
  'energy_kcal',322.4,
  'protein_g',24.35,
  'carbohydrate_g',52.53,
  'fat_g',0.75,
  'fiber_g',10.43,
  'energy_kj',1349,
  'source','ICMR-NIN IFCT 2017',
  'source_id','B013',
  'form','raw',
  'form_note','Representative mapping for generic "Dal": raw split lentil/masoor, IFCT B013. Generic Dal can include several pulse varieties, so this is an estimate.',
  'carbohydrate_kind','available',
  'representative_mapping',true
)
WHERE lower(name) = 'dal';

-- Generic "Vegetables" -> same neutral mixed-vegetable reference used below.
UPDATE public.foods
SET nutrition = jsonb_build_object(
  'basis','per_100g',
  'energy_kcal',72,
  'protein_g',3.33,
  'carbohydrate_g',13.47,
  'fat_g',0.52,
  'fiber_g',4.00,
  'energy_kj',301,
  'source','USDA FoodData Central SR Legacy',
  'source_id','170471',
  'form','raw/frozen',
  'form_note','Representative mapping for generic "Vegetables": USDA mixed vegetables, frozen, unprepared. Generic vegetables vary substantially; this is an estimate.',
  'carbohydrate_kind','by_difference',
  'representative_mapping',true
)
WHERE lower(name) = 'vegetables';

-- Mixed vegetables -> USDA mixed vegetables, frozen, unprepared.
UPDATE public.foods
SET nutrition = jsonb_build_object(
  'basis','per_100g',
  'energy_kcal',72,
  'protein_g',3.33,
  'carbohydrate_g',13.47,
  'fat_g',0.52,
  'fiber_g',4.00,
  'energy_kj',301,
  'source','USDA FoodData Central SR Legacy',
  'source_id','170471',
  'form','frozen_unprepared',
  'form_note','USDA mixed vegetables, frozen, unprepared. Used as a representative estimate for the catalog term "Mixed vegetables"; actual mixes vary.',
  'carbohydrate_kind','by_difference',
  'representative_mapping',true
)
WHERE lower(name) = 'mixed vegetables';

-- Mixed nuts -> USDA mixed nuts, dry roasted, with peanuts, no salt.
UPDATE public.foods
SET nutrition = jsonb_build_object(
  'basis','per_100g',
  'energy_kcal',607,
  'protein_g',19.50,
  'carbohydrate_g',22.42,
  'fat_g',53.50,
  'fiber_g',6.40,
  'calcium_mg',87,
  'iron_mg',3.73,
  'energy_kj',2540,
  'source','USDA FoodData Central SR Legacy',
  'source_id','170585',
  'form','dry_roasted_unsalted',
  'form_note','Representative mapping for generic "Mixed nuts": mixed nuts, dry roasted, with peanuts, without salt added. Actual nut mixes vary.',
  'carbohydrate_kind','by_difference',
  'representative_mapping',true
)
WHERE lower(name) = 'mixed nuts';

-- Pasta/noodles -> USDA cooked enriched pasta, without added salt.
UPDATE public.foods
SET nutrition = jsonb_build_object(
  'basis','per_100g',
  'energy_kcal',158,
  'protein_g',5.80,
  'carbohydrate_g',30.86,
  'fat_g',0.93,
  'fiber_g',1.80,
  'calcium_mg',7,
  'iron_mg',1.28,
  'energy_kj',661,
  'source','USDA FoodData Central SR Legacy',
  'source_id','169737',
  'form','cooked',
  'form_note','Representative mapping for generic "Pasta/noodles": pasta, cooked, enriched, without added salt. Noodles and other pasta products can differ; this is an estimate.',
  'carbohydrate_kind','by_difference',
  'representative_mapping',true
)
WHERE lower(name) = 'pasta/noodles';

-- Cheese -> USDA low-sodium cheddar/colby representative.
UPDATE public.foods
SET nutrition = jsonb_build_object(
  'basis','per_100g',
  'energy_kcal',398,
  'protein_g',24.35,
  'carbohydrate_g',1.91,
  'fat_g',32.62,
  'fiber_g',0,
  'calcium_mg',746,
  'iron_mg',0.72,
  'energy_kj',1665,
  'source','USDA FoodData Central SR Legacy',
  'source_id','173440',
  'form','as_consumed',
  'form_note','Representative mapping for generic "Cheese": low-sodium cheddar or colby. Cheese varieties differ substantially; this is an estimate.',
  'carbohydrate_kind','by_difference',
  'representative_mapping',true
)
WHERE lower(name) = 'cheese';

-- Chickpea hummus -> USDA commercial hummus.
UPDATE public.foods
SET nutrition = jsonb_build_object(
  'basis','per_100g',
  'energy_kcal',237,
  'protein_g',7.78,
  'carbohydrate_g',15.00,
  'fat_g',17.82,
  'fiber_g',5.50,
  'calcium_mg',47,
  'iron_mg',2.54,
  'energy_kj',992,
  'source','USDA FoodData Central SR Legacy',
  'source_id','174289',
  'form','prepared_commercial',
  'form_note','Commercial hummus. Used as a representative prepared-food mapping for "Chickpea hummus"; recipe and tahini/oil content can vary.',
  'carbohydrate_kind','by_difference',
  'representative_mapping',true
)
WHERE lower(name) = 'chickpea hummus';

-- Millet -> USDA millet, raw, SR Legacy.
UPDATE public.foods
SET nutrition = jsonb_build_object(
  'basis','per_100g',
  'energy_kcal',378,
  'protein_g',11.00,
  'carbohydrate_g',72.80,
  'fat_g',4.22,
  'fiber_g',8.50,
  'calcium_mg',8,
  'iron_mg',3.01,
  'energy_kj',1582,
  'source','USDA FoodData Central SR Legacy',
  'source_id','169702',
  'form','raw',
  'form_note','Representative mapping for generic "Millet": millet, raw. Millet varieties differ; this is a representative estimate.',
  'carbohydrate_kind','by_difference',
  'representative_mapping',true
)
WHERE lower(name) = 'millet';

-- Final audit: generic foods and whether nutrition is populated.
SELECT
  name,
  nutrition->>'source_id' AS source_id,
  nutrition->>'representative_mapping' AS representative_mapping,
  nutrition->>'form_note' AS form_note
FROM public.foods
WHERE lower(name) IN (
  'berries','cheese','chickpea hummus','dal','fish','millet',
  'mixed nuts','mixed vegetables','pasta/noodles','seasonal fruit','vegetables'
)
ORDER BY name;
