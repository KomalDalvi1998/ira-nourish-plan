-- Phase 2.1: sourced household-measure weights for the curated catalog.
-- Grams come from USDA FoodData Central SR Legacy foodPortions only.
-- Idempotent on (food_id, label). Does not change oats rows already seeded.

insert into public.food_measures (food_id, label, grams, source, notes)
select f.id, m.label, m.grams, m.source, m.notes
from public.foods f
join (
  values
    (
      'Rice',
      '1 cup dry',
      185,
      'USDA FoodData Central SR Legacy 168877 foodPortions',
      'Analog for raw milled rice volume. FDC: Rice, white, long-grain, regular, raw, enriched; amount 1, modifier cup, gramWeight 185. Dry grain only — not cooked rice. No USDA tablespoon portion exists for this food.'
    ),
    (
      'Moong dal',
      '1 tbsp',
      13,
      'USDA FoodData Central SR Legacy 174256 foodPortions',
      'Analog for dry moong dal. FDC: Mung beans, mature seeds, raw; amount 1, modifier tbsp, gramWeight 13.'
    ),
    (
      'Moong dal',
      '1 cup',
      207,
      'USDA FoodData Central SR Legacy 174256 foodPortions',
      'Analog for dry moong dal. FDC: Mung beans, mature seeds, raw; amount 1, modifier cup, gramWeight 207.'
    ),
    (
      'Masoor dal',
      '1 tbsp',
      12,
      'USDA FoodData Central SR Legacy 172420 foodPortions',
      'Analog for dry masoor dal. FDC: Lentils, raw; amount 1, modifier tablespoon, gramWeight 12.'
    ),
    (
      'Masoor dal',
      '1 cup',
      192,
      'USDA FoodData Central SR Legacy 172420 foodPortions',
      'Analog for dry masoor dal. FDC: Lentils, raw; amount 1, modifier cup, gramWeight 192.'
    ),
    (
      'Banana',
      '1 banana',
      118,
      'USDA FoodData Central SR Legacy 173944 foodPortions',
      'FDC: Bananas, raw; amount 1, modifier medium (7" to 7-7/8" long), gramWeight 118. Default banana when size is not given. 1/2 banana scales from this row.'
    ),
    (
      'Banana',
      '1 small banana',
      101,
      'USDA FoodData Central SR Legacy 173944 foodPortions',
      'FDC: Bananas, raw; amount 1, modifier small (6" to 6-7/8" long), gramWeight 101.'
    ),
    (
      'Banana',
      '1 cup sliced',
      150,
      'USDA FoodData Central SR Legacy 173944 foodPortions',
      'FDC: Bananas, raw; amount 1, modifier cup, sliced, gramWeight 150.'
    ),
    (
      'Banana',
      '1 cup mashed',
      225,
      'USDA FoodData Central SR Legacy 173944 foodPortions',
      'FDC: Bananas, raw; amount 1, modifier cup, mashed, gramWeight 225.'
    ),
    (
      'Apple',
      '1 apple',
      182,
      'USDA FoodData Central SR Legacy 171688 foodPortions',
      'FDC: Apples, raw, with skin; amount 1, modifier medium (3" dia), gramWeight 182. Default apple when size is not given.'
    ),
    (
      'Apple',
      '1 small apple',
      149,
      'USDA FoodData Central SR Legacy 171688 foodPortions',
      'FDC: Apples, raw, with skin; amount 1, modifier small (2-3/4" dia), gramWeight 149.'
    ),
    (
      'Apple',
      '1 cup chopped',
      125,
      'USDA FoodData Central SR Legacy 171688 foodPortions',
      'FDC: Apples, raw, with skin; amount 1, modifier cup, quartered or chopped, gramWeight 125.'
    ),
    (
      'Pear',
      '1 pear',
      178,
      'USDA FoodData Central SR Legacy 169118 foodPortions',
      'FDC: Pears, raw; amount 1, modifier medium, gramWeight 178. Default pear when size is not given.'
    ),
    (
      'Pear',
      '1 small pear',
      148,
      'USDA FoodData Central SR Legacy 169118 foodPortions',
      'FDC: Pears, raw; amount 1, modifier small, gramWeight 148.'
    ),
    (
      'Pear',
      '1 cup cubes',
      161,
      'USDA FoodData Central SR Legacy 169118 foodPortions',
      'FDC: Pears, raw; amount 1, modifier cup, cubes, gramWeight 161.'
    ),
    (
      'Carrot',
      '1 small carrot',
      50,
      'USDA FoodData Central SR Legacy 170393 foodPortions',
      'FDC: Carrots, raw; amount 1, modifier small (5-1/2" long), gramWeight 50.'
    ),
    (
      'Carrot',
      '1 carrot',
      61,
      'USDA FoodData Central SR Legacy 170393 foodPortions',
      'FDC: Carrots, raw; amount 1, modifier medium, gramWeight 61. Default carrot when size is not given.'
    ),
    (
      'Carrot',
      '1 cup chopped',
      128,
      'USDA FoodData Central SR Legacy 170393 foodPortions',
      'FDC: Carrots, raw; amount 1, modifier cup chopped, gramWeight 128.'
    ),
    (
      'Potato',
      '1 small potato',
      170,
      'USDA FoodData Central SR Legacy 170026 foodPortions',
      'FDC: Potatoes, flesh and skin, raw; amount 1, modifier Potato small (1-3/4" to 2-1/2" dia), gramWeight 170. Raw potato.'
    ),
    (
      'Potato',
      '1 potato',
      213,
      'USDA FoodData Central SR Legacy 170026 foodPortions',
      'FDC: Potatoes, flesh and skin, raw; amount 1, modifier Potato medium (2-1/4" to 3-1/4" dia), gramWeight 213. Raw potato.'
    ),
    (
      'Potato',
      '1/2 cup diced',
      75,
      'USDA FoodData Central SR Legacy 170026 foodPortions',
      'FDC: Potatoes, flesh and skin, raw; amount 0.5, modifier cup, diced, gramWeight 75. 1 cup diced scales from this sourced half-cup.'
    ),
    (
      'Sweet potato',
      '1 sweet potato',
      130,
      'USDA FoodData Central SR Legacy 168482 foodPortions',
      'FDC: Sweet potato, raw, unprepared; amount 1, modifier sweetpotato, 5" long, gramWeight 130. Raw.'
    ),
    (
      'Sweet potato',
      '1 cup cubes',
      133,
      'USDA FoodData Central SR Legacy 168482 foodPortions',
      'FDC: Sweet potato, raw, unprepared; amount 1, modifier cup, cubes, gramWeight 133. Raw cubes, not cooked mash.'
    ),
    (
      'Pumpkin',
      '1 cup cubes',
      116,
      'USDA FoodData Central SR Legacy 168448 foodPortions',
      'FDC: Pumpkin, raw; amount 1, modifier cup (1" cubes), gramWeight 116. Raw cubes, not cooked puree.'
    ),
    (
      'Green peas',
      '1 cup',
      145,
      'USDA FoodData Central SR Legacy 170419 foodPortions',
      'FDC: Peas, green, raw; amount 1, modifier cup, gramWeight 145. Raw peas.'
    ),
    (
      'Spinach',
      '1 cup',
      30,
      'USDA FoodData Central SR Legacy 168462 foodPortions',
      'FDC: Spinach, raw; amount 1, modifier cup, gramWeight 30. Raw leaves, not cooked spinach.'
    ),
    (
      'Spinach',
      '1 leaf',
      10,
      'USDA FoodData Central SR Legacy 168462 foodPortions',
      'FDC: Spinach, raw; amount 1, modifier leaf, gramWeight 10.'
    ),
    (
      'Bottle gourd',
      '1/2 cup pieces',
      58,
      'USDA FoodData Central SR Legacy 169232 foodPortions',
      'Analog for raw lauki. FDC: Gourd, white-flowered (calabash), raw; amount 0.5, modifier cup (1" pieces), gramWeight 58. 1 cup pieces scales from this sourced half-cup. Whole-gourd weight is omitted (too large for a baby portion).'
    ),
    (
      'Curd',
      '1 cup',
      245,
      'USDA FoodData Central SR Legacy 171284 foodPortions',
      'Matches catalog yogurt analog. FDC: Yogurt, plain, whole milk; amount 1, modifier cup (8 fl oz), gramWeight 245. No USDA tablespoon portion on this food.'
    ),
    (
      'Milk',
      '1 tbsp',
      15,
      'USDA FoodData Central SR Legacy 171265 foodPortions',
      'Volume analog for liquid cow milk. FDC: Milk, whole, 3.25% milkfat, with added vitamin D; amount 1, modifier tbsp, gramWeight 15. Catalog nutrition remains IFCT L002.'
    ),
    (
      'Milk',
      '1 cup',
      244,
      'USDA FoodData Central SR Legacy 171265 foodPortions',
      'Volume analog for liquid cow milk. FDC: Milk, whole, 3.25% milkfat, with added vitamin D; amount 1, modifier cup, gramWeight 244. Catalog nutrition remains IFCT L002.'
    ),
    (
      'Ghee',
      '1 tbsp',
      12.8,
      'USDA FoodData Central SR Legacy 173412 foodPortions',
      'Matches catalog ghee analog. FDC: Butter oil, anhydrous; amount 1, modifier tbsp, gramWeight 12.8. No USDA teaspoon portion on this food.'
    ),
    (
      'Ghee',
      '1 cup',
      205,
      'USDA FoodData Central SR Legacy 173412 foodPortions',
      'FDC: Butter oil, anhydrous; amount 1, modifier cup, gramWeight 205.'
    ),
    (
      'Dates',
      '1 date',
      7.1,
      'USDA FoodData Central SR Legacy 171726 foodPortions',
      'Analog for dried pale-brown dates. FDC: Dates, deglet noor; amount 1, modifier date, pitted, gramWeight 7.1. Not Medjool (those are heavier).'
    ),
    (
      'Dates',
      '1 cup chopped',
      147,
      'USDA FoodData Central SR Legacy 171726 foodPortions',
      'FDC: Dates, deglet noor; amount 1, modifier cup, chopped, gramWeight 147.'
    ),
    (
      'Almonds',
      '1 almond',
      1.2,
      'USDA FoodData Central SR Legacy 170567 foodPortions',
      'FDC: Nuts, almonds; amount 1, modifier almond, gramWeight 1.2.'
    ),
    (
      'Almonds',
      '1 cup',
      143,
      'USDA FoodData Central SR Legacy 170567 foodPortions',
      'FDC: Nuts, almonds; amount 1, modifier cup, whole, gramWeight 143.'
    ),
    (
      'Almonds',
      '1 cup ground',
      95,
      'USDA FoodData Central SR Legacy 170567 foodPortions',
      'FDC: Nuts, almonds; amount 1, modifier cup, ground, gramWeight 95.'
    ),
    (
      'Peanut powder',
      '1 cup',
      60,
      'USDA FoodData Central SR Legacy 174267 foodPortions',
      'Analog for dry peanut powder volume. FDC: Peanut flour, defatted; amount 1, modifier cup, gramWeight 60. No USDA tablespoon portion on this food.'
    ),
    (
      'Walnuts',
      '1 cup chopped',
      117,
      'USDA FoodData Central SR Legacy 170187 foodPortions',
      'FDC: Nuts, walnuts, english; amount 1, modifier cup, chopped, gramWeight 117. No USDA tablespoon portion on this food.'
    ),
    (
      'Walnuts',
      '1 cup ground',
      80,
      'USDA FoodData Central SR Legacy 170187 foodPortions',
      'FDC: Nuts, walnuts, english; amount 1, modifier cup, ground, gramWeight 80.'
    )
) as m(food_name, label, grams, source, notes)
  on f.name = m.food_name
where not exists (
  select 1 from public.food_measures existing
  where existing.food_id = f.id and existing.label = m.label
);
