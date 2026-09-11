-- Curated complementary-food catalog. Values are IFCT 2017 Table 1 + Table 5
-- (Longvah et al., NIN/ICMR) unless source is USDA FDC SR Legacy.

insert into public.foods (name, description, category, nutrition, allergen, allergen_type)
select *
from (
  values
    (
      'Rice',
      'Rice, raw, milled (Oryza sativa). IFCT 2017 A015. Raw milled grain, not cooked rice.',
      'Staples & Grains',
      jsonb_build_object(
        'basis', 'per_100g',
        'energy_kcal', round(1491 / 4.184, 1),
        'protein_g', 7.94,
        'carbohydrate_g', 78.24,
        'fat_g', 0.52,
        'fiber_g', 2.81,
        'iron_mg', 0.65,
        'calcium_mg', 7.49,
        'source', 'ICMR-NIN IFCT 2017',
        'source_id', 'A015',
        'form', 'raw',
        'form_note', 'Raw milled rice, edible portion. Do not treat as cooked rice.',
        'energy_kj', 1491,
        'carbohydrate_kind', 'available'
      ),
      false,
      null
    ),
    (
      'Ragi',
      'Finger millet / ragi (Eleusine coracana). IFCT 2017 A010. Raw grain.',
      'Staples & Grains',
      jsonb_build_object(
        'basis', 'per_100g',
        'energy_kcal', round(1342 / 4.184, 1),
        'protein_g', 7.16,
        'carbohydrate_g', 66.82,
        'fat_g', 1.92,
        'fiber_g', 11.18,
        'iron_mg', 4.62,
        'calcium_mg', 364,
        'source', 'ICMR-NIN IFCT 2017',
        'source_id', 'A010',
        'form', 'raw',
        'form_note', 'Raw finger millet grain. Flour of the same grain is the same catalog entry; cooked porridge is not.',
        'energy_kj', 1342,
        'carbohydrate_kind', 'available'
      ),
      false,
      null
    ),
    (
      'Oats',
      'Rolled/quick oats, dry, not fortified. USDA FDC SR Legacy 173904. Not in IFCT 2017 cereals table.',
      'Staples & Grains',
      jsonb_build_object(
        'basis', 'per_100g',
        'energy_kcal', 379,
        'protein_g', 13.15,
        'carbohydrate_g', 67.7,
        'fat_g', 6.52,
        'fiber_g', 10.1,
        'iron_mg', 4.25,
        'calcium_mg', 52,
        'source', 'USDA FoodData Central SR Legacy',
        'source_id', '173904',
        'form', 'dry',
        'form_note', 'Dry uncooked oats. Cooked oatmeal is not this entry.',
        'carbohydrate_kind', 'by_difference'
      ),
      false,
      null
    ),
    (
      'Poha',
      'Rice flakes (poha). IFCT 2017 A011. Flattened rice, not cooked poha dish.',
      'Staples & Grains',
      jsonb_build_object(
        'basis', 'per_100g',
        'energy_kcal', round(1480 / 4.184, 1),
        'protein_g', 7.44,
        'carbohydrate_g', 76.75,
        'fat_g', 1.14,
        'fiber_g', 3.46,
        'iron_mg', 4.46,
        'calcium_mg', 9.19,
        'source', 'ICMR-NIN IFCT 2017',
        'source_id', 'A011',
        'form', 'processed_dry',
        'form_note', 'Dry rice flakes. Hydrated/cooked poha is not this entry.',
        'energy_kj', 1480,
        'carbohydrate_kind', 'available'
      ),
      false,
      null
    ),
    (
      'Suji',
      'Wheat semolina (suji/rava). IFCT 2017 A022. Raw semolina.',
      'Staples & Grains',
      jsonb_build_object(
        'basis', 'per_100g',
        'energy_kcal', round(1396 / 4.184, 1),
        'protein_g', 11.38,
        'carbohydrate_g', 68.43,
        'fat_g', 0.74,
        'fiber_g', 9.72,
        'iron_mg', 2.98,
        'calcium_mg', 29.38,
        'source', 'ICMR-NIN IFCT 2017',
        'source_id', 'A022',
        'form', 'raw',
        'form_note', 'Raw wheat semolina. Cooked upma/halwa is not this entry.',
        'energy_kj', 1396,
        'carbohydrate_kind', 'available'
      ),
      false,
      null
    ),
    (
      'Moong dal',
      'Green gram dal (Vigna radiata). IFCT 2017 B010. Raw split dal.',
      'Pulses & Dals',
      jsonb_build_object(
        'basis', 'per_100g',
        'energy_kcal', round(1363 / 4.184, 1),
        'protein_g', 23.88,
        'carbohydrate_g', 52.59,
        'fat_g', 1.35,
        'fiber_g', 9.37,
        'iron_mg', 3.93,
        'calcium_mg', 43.13,
        'source', 'ICMR-NIN IFCT 2017',
        'source_id', 'B010',
        'form', 'raw',
        'form_note', 'Raw split green gram. Cooked dal is not this entry.',
        'energy_kj', 1363,
        'carbohydrate_kind', 'available'
      ),
      false,
      null
    ),
    (
      'Masoor dal',
      'Lentil dal (Lens culinaris). IFCT 2017 B013. Raw split masoor.',
      'Pulses & Dals',
      jsonb_build_object(
        'basis', 'per_100g',
        'energy_kcal', round(1349 / 4.184, 1),
        'protein_g', 24.35,
        'carbohydrate_g', 52.53,
        'fat_g', 0.75,
        'fiber_g', 10.43,
        'iron_mg', 7.06,
        'calcium_mg', 44.32,
        'source', 'ICMR-NIN IFCT 2017',
        'source_id', 'B013',
        'form', 'raw',
        'form_note', 'Raw split lentil. Cooked dal is not this entry.',
        'energy_kj', 1349,
        'carbohydrate_kind', 'available'
      ),
      false,
      null
    ),
    (
      'Banana',
      'Banana, ripe, robusta (Musa x paradisiaca). IFCT 2017 E012. Ripe fruit, edible portion.',
      'Fruits',
      jsonb_build_object(
        'basis', 'per_100g',
        'energy_kcal', round(440 / 4.184, 1),
        'protein_g', 1.23,
        'carbohydrate_g', 23.63,
        'fat_g', 0.33,
        'fiber_g', 1.94,
        'iron_mg', 0.28,
        'calcium_mg', 5.07,
        'source', 'ICMR-NIN IFCT 2017',
        'source_id', 'E012',
        'form', 'raw',
        'form_note', 'Ripe robusta banana, edible portion.',
        'energy_kj', 440,
        'carbohydrate_kind', 'available'
      ),
      false,
      null
    ),
    (
      'Apple',
      'Apple, big (Malus domestica). IFCT 2017 E001. Raw fruit, edible portion.',
      'Fruits',
      jsonb_build_object(
        'basis', 'per_100g',
        'energy_kcal', round(261 / 4.184, 1),
        'protein_g', 0.29,
        'carbohydrate_g', 13.11,
        'fat_g', 0.64,
        'fiber_g', 2.59,
        'iron_mg', 0.26,
        'calcium_mg', 13.68,
        'source', 'ICMR-NIN IFCT 2017',
        'source_id', 'E001',
        'form', 'raw',
        'form_note', 'Raw apple, edible portion.',
        'energy_kj', 261,
        'carbohydrate_kind', 'available'
      ),
      false,
      null
    ),
    (
      'Pear',
      'Pear (Pyrus sp.). IFCT 2017 E051. Raw fruit, edible portion.',
      'Fruits',
      jsonb_build_object(
        'basis', 'per_100g',
        'energy_kcal', round(157 / 4.184, 1),
        'protein_g', 0.36,
        'carbohydrate_g', 8.09,
        'fat_g', 0.27,
        'fiber_g', 4.48,
        'iron_mg', 0.28,
        'calcium_mg', 6.55,
        'source', 'ICMR-NIN IFCT 2017',
        'source_id', 'E051',
        'form', 'raw',
        'form_note', 'Raw pear, edible portion.',
        'energy_kj', 157,
        'carbohydrate_kind', 'available'
      ),
      false,
      null
    ),
    (
      'Carrot',
      'Carrot, orange (Daucus carota). IFCT 2017 F002. Raw root, edible portion.',
      'Vegetables',
      jsonb_build_object(
        'basis', 'per_100g',
        'energy_kcal', round(139 / 4.184, 1),
        'protein_g', 0.95,
        'carbohydrate_g', 5.55,
        'fat_g', 0.47,
        'fiber_g', 4.18,
        'iron_mg', 0.60,
        'calcium_mg', 35.09,
        'source', 'ICMR-NIN IFCT 2017',
        'source_id', 'F002',
        'form', 'raw',
        'form_note', 'Raw orange carrot. Cooked carrot is not this entry.',
        'energy_kj', 139,
        'carbohydrate_kind', 'available'
      ),
      false,
      null
    ),
    (
      'Potato',
      'Potato, brown skin, big (Solanum tuberosum). IFCT 2017 F006. Raw tuber, edible portion.',
      'Vegetables',
      jsonb_build_object(
        'basis', 'per_100g',
        'energy_kcal', round(292 / 4.184, 1),
        'protein_g', 1.54,
        'carbohydrate_g', 14.89,
        'fat_g', 0.23,
        'fiber_g', 1.71,
        'iron_mg', 0.57,
        'calcium_mg', 9.52,
        'source', 'ICMR-NIN IFCT 2017',
        'source_id', 'F006',
        'form', 'raw',
        'form_note', 'Raw potato. Boiled/mashed potato is not this entry.',
        'energy_kj', 292,
        'carbohydrate_kind', 'available'
      ),
      false,
      null
    ),
    (
      'Sweet potato',
      'Sweet potato, raw, unprepared. USDA FDC SR Legacy 168482. IFCT F013 minerals could not be extracted reliably from the table scan, so the whole nutrient set uses USDA rather than mixing sources.',
      'Vegetables',
      jsonb_build_object(
        'basis', 'per_100g',
        'energy_kcal', 86,
        'protein_g', 1.57,
        'carbohydrate_g', 20.1,
        'fat_g', 0.05,
        'fiber_g', 3.0,
        'iron_mg', 0.61,
        'calcium_mg', 30,
        'source', 'USDA FoodData Central SR Legacy',
        'source_id', '168482',
        'form', 'raw',
        'form_note', 'Raw unprepared sweet potato. Cooked mash is not this entry.',
        'carbohydrate_kind', 'by_difference'
      ),
      false,
      null
    ),
    (
      'Pumpkin',
      'Pumpkin, orange, round (Cucurbita maxima). IFCT 2017 D066. Raw vegetable, edible portion.',
      'Vegetables',
      jsonb_build_object(
        'basis', 'per_100g',
        'energy_kcal', round(97 / 4.184, 1),
        'protein_g', 0.84,
        'carbohydrate_g', 4.00,
        'fat_g', 0.16,
        'fiber_g', 2.56,
        'iron_mg', 0.36,
        'calcium_mg', 23.06,
        'source', 'ICMR-NIN IFCT 2017',
        'source_id', 'D066',
        'form', 'raw',
        'form_note', 'Raw pumpkin. Cooked mash is not this entry.',
        'energy_kj', 97,
        'carbohydrate_kind', 'available'
      ),
      false,
      null
    ),
    (
      'Green peas',
      'Peas, fresh (Pisum sativum). IFCT 2017 D061. Fresh raw peas, not dry peas.',
      'Vegetables',
      jsonb_build_object(
        'basis', 'per_100g',
        'energy_kcal', round(340 / 4.184, 1),
        'protein_g', 7.25,
        'carbohydrate_g', 11.88,
        'fat_g', 0.13,
        'fiber_g', 6.32,
        'iron_mg', 1.58,
        'calcium_mg', 28.24,
        'source', 'ICMR-NIN IFCT 2017',
        'source_id', 'D061',
        'form', 'raw',
        'form_note', 'Fresh raw green peas. Cooked peas are not this entry.',
        'energy_kj', 340,
        'carbohydrate_kind', 'available'
      ),
      false,
      null
    ),
    (
      'Spinach',
      'Spinach (Spinacia oleracea). IFCT 2017 C033. Raw leaves.',
      'Vegetables',
      jsonb_build_object(
        'basis', 'per_100g',
        'energy_kcal', round(102 / 4.184, 1),
        'protein_g', 2.14,
        'carbohydrate_g', 2.05,
        'fat_g', 0.64,
        'fiber_g', 2.38,
        'iron_mg', 2.95,
        'calcium_mg', 82.29,
        'source', 'ICMR-NIN IFCT 2017',
        'source_id', 'C033',
        'form', 'raw',
        'form_note', 'Raw spinach leaves. Cooked spinach is not this entry.',
        'energy_kj', 102,
        'carbohydrate_kind', 'available'
      ),
      false,
      null
    ),
    (
      'Bottle gourd',
      'Bottle gourd, elongate, pale green (Lagenaria vulgaris). IFCT 2017 D007. Raw vegetable.',
      'Vegetables',
      jsonb_build_object(
        'basis', 'per_100g',
        'energy_kcal', round(46 / 4.184, 1),
        'protein_g', 0.53,
        'carbohydrate_g', 1.68,
        'fat_g', 0.13,
        'fiber_g', 2.12,
        'iron_mg', 0.26,
        'calcium_mg', 15.42,
        'source', 'ICMR-NIN IFCT 2017',
        'source_id', 'D007',
        'form', 'raw',
        'form_note', 'Raw bottle gourd. Cooked lauki is not this entry.',
        'energy_kj', 46,
        'carbohydrate_kind', 'available'
      ),
      false,
      null
    ),
    (
      'Curd',
      'Plain whole-milk yogurt used as the closest USDA analogue for Indian dahi. IFCT 2017 has no dahi/curd row (milk products are buffalo milk, cow milk, paneer, khoa).',
      'Dairy',
      jsonb_build_object(
        'basis', 'per_100g',
        'energy_kcal', 61,
        'protein_g', 3.47,
        'carbohydrate_g', 4.66,
        'fat_g', 3.25,
        'fiber_g', 0,
        'iron_mg', 0.05,
        'calcium_mg', 121,
        'source', 'USDA FoodData Central SR Legacy',
        'source_id', '171284',
        'form', 'cultured',
        'form_note', 'USDA plain whole-milk yogurt. Not IFCT dahi. Homemade curd fat level may differ.',
        'carbohydrate_kind', 'by_difference'
      ),
      false,
      null
    ),
    (
      'Milk',
      'Milk, whole, cow. IFCT 2017 L002. Liquid milk, not formula.',
      'Dairy',
      jsonb_build_object(
        'basis', 'per_100g',
        'energy_kcal', round(305 / 4.184, 1),
        'protein_g', 3.26,
        'carbohydrate_g', 4.94,
        'fat_g', 4.48,
        'fiber_g', 0,
        'iron_mg', 0.15,
        'calcium_mg', 118,
        'source', 'ICMR-NIN IFCT 2017',
        'source_id', 'L002',
        'form', 'as_consumed',
        'form_note', 'Whole cow milk. IFCT dairy table has no dietary fibre column; fibre is recorded as 0.',
        'energy_kj', 305,
        'carbohydrate_kind', 'available'
      ),
      false,
      null
    ),
    (
      'Ghee',
      'Clarified butter. IFCT 2017 lists ghee (T013) in the fatty-acid table only, without a complete proximate+mineral row. USDA butter oil, anhydrous (FDC 173412) is the composition fallback.',
      'Other',
      jsonb_build_object(
        'basis', 'per_100g',
        'energy_kcal', 876,
        'protein_g', 0.28,
        'carbohydrate_g', 0,
        'fat_g', 99.5,
        'fiber_g', 0,
        'iron_mg', 0,
        'calcium_mg', 4,
        'source', 'USDA FoodData Central SR Legacy',
        'source_id', '173412',
        'form', 'as_consumed',
        'form_note', 'USDA anhydrous butter oil used as ghee equivalent. IFCT T013 is fatty acids only.',
        'carbohydrate_kind', 'by_difference'
      ),
      false,
      null
    ),
    (
      'Dates',
      'Dates, dry, pale brown (Phoenix dactylifera). IFCT 2017 E017. Dried fruit.',
      'Fruits',
      jsonb_build_object(
        'basis', 'per_100g',
        'energy_kcal', round(1340 / 4.184, 1),
        'protein_g', 2.45,
        'carbohydrate_g', 74.91,
        'fat_g', 0.35,
        'fiber_g', 8.95,
        'iron_mg', 3.20,
        'calcium_mg', 71.20,
        'source', 'ICMR-NIN IFCT 2017',
        'source_id', 'E017',
        'form', 'dried',
        'form_note', 'Dried pale-brown dates, not fresh dates.',
        'energy_kj', 1340,
        'carbohydrate_kind', 'available'
      ),
      false,
      null
    ),
    (
      'Almonds',
      'Almond (Prunus amygdalus). IFCT 2017 H001. Raw nuts.',
      'Nuts & Seeds',
      jsonb_build_object(
        'basis', 'per_100g',
        'energy_kcal', round(2549 / 4.184, 1),
        'protein_g', 18.41,
        'carbohydrate_g', 3.04,
        'fat_g', 58.49,
        'fiber_g', 13.06,
        'iron_mg', 4.59,
        'calcium_mg', 228,
        'source', 'ICMR-NIN IFCT 2017',
        'source_id', 'H001',
        'form', 'raw',
        'form_note', 'Raw almonds. Soaked/blanched almonds are not a separate cooked nutrient row.',
        'energy_kj', 2549,
        'carbohydrate_kind', 'available'
      ),
      true,
      'tree_nut'
    ),
    (
      'Peanut powder',
      'Ground nut (Arachis hypogaea). IFCT 2017 H012 raw kernel. Used for unsweetened 100% peanut powder until a roasted-powder row exists.',
      'Nuts & Seeds',
      jsonb_build_object(
        'basis', 'per_100g',
        'energy_kcal', round(2176 / 4.184, 1),
        'protein_g', 23.65,
        'carbohydrate_g', 17.27,
        'fat_g', 39.63,
        'fiber_g', 10.38,
        'iron_mg', 3.44,
        'calcium_mg', 54,
        'source', 'ICMR-NIN IFCT 2017',
        'source_id', 'H012',
        'form', 'raw',
        'form_note', 'Raw groundnut kernel. Roasted or defatted peanut powder is not this entry.',
        'energy_kj', 2176,
        'carbohydrate_kind', 'available'
      ),
      true,
      'peanut'
    ),
    (
      'Walnuts',
      'Walnut (Juglans regia). IFCT 2017 H021. Raw nuts.',
      'Nuts & Seeds',
      jsonb_build_object(
        'basis', 'per_100g',
        'energy_kcal', round(2809 / 4.184, 1),
        'protein_g', 14.92,
        'carbohydrate_g', 10.14,
        'fat_g', 64.27,
        'fiber_g', 5.39,
        'iron_mg', 3.21,
        'calcium_mg', 105,
        'source', 'ICMR-NIN IFCT 2017',
        'source_id', 'H021',
        'form', 'raw',
        'form_note', 'Raw walnuts.',
        'energy_kj', 2809,
        'carbohydrate_kind', 'available'
      ),
      true,
      'tree_nut'
    )
) as seed(name, description, category, nutrition, allergen, allergen_type)
where not exists (
  select 1 from public.foods existing where existing.name = seed.name
);

insert into public.food_measures (food_id, label, grams, source, notes)
select f.id, m.label, m.grams, m.source, m.notes
from public.foods f
join (
  values
    (
      'Oats',
      '1 cup dry',
      81,
      'USDA FoodData Central SR Legacy 173904 foodPortions',
      'FDC portion: amount 1, modifier cup, gramWeight 81. Dry oats only.'
    ),
    (
      'Oats',
      '1/3 cup dry',
      27,
      'USDA FoodData Central SR Legacy 173904 foodPortions',
      'FDC portion: amount 0.33, modifier cup, gramWeight 27. Dry oats only.'
    )
) as m(food_name, label, grams, source, notes)
  on f.name = m.food_name
where not exists (
  select 1 from public.food_measures existing
  where existing.food_id = f.id and existing.label = m.label
);
