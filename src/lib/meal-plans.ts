import { getSupabaseClient } from "@/lib/supabase/client";
import type {
  Meal,
  MealIngredient,
  MealTag,
  MealType,
  NutritionNote,
} from "@/lib/types";

type MealPlanRow = {
  id: string;
  user_id: string;
  baby_id: string;
  plan_date: string;
  status: string;
  generated_by: string | null;
};

type MealPlanItemRow = {
  id: string;
  meal_plan_id: string;
  meal_id: string;
  meal_type: string;
  scheduled_time: string | null;
  reason: string | null;
  nutrition: Record<string, unknown>;
  sort_order: number;
};

type MealRow = {
  id: string;
  name: string;
  description: string | null;
  meal_type: string | null;
  texture: string | null;
  prep_time_minutes: number | null;
  image_url: string | null;
  instructions: unknown;
  nutrition: Record<string, unknown> | null;
  age_min_months: number | null;
  age_max_months: number | null;
  tags: string[] | null;
  allergen_notes: string | null;
  serving_notes: string | null;
};

type PlannerMealRow = {
  id: string;
  name: string;
  meal_type: string | null;
};

type MealIngredientRow = {
  id: string;
  meal_id: string;
  food_id: string | null;
  name: string;
  quantity: number | null;
  unit: string | null;
  optional: boolean | null;
  sort_order: number | null;
};

function toMealType(value: string | null): MealType {
  const normalized = value?.toLowerCase();

  if (
    normalized === "breakfast" ||
    normalized === "lunch" ||
    normalized === "dinner" ||
    normalized === "snack"
  ) {
    return normalized;
  }

  return "snack";
}

function ageLabel(
  min: number | null,
  max: number | null,
): string {
  if (min !== null && max !== null) {
    return `${min}–${max}m`;
  }

  if (min !== null) {
    return `${min}m+`;
  }

  return "All ages";
}

function mealTime(
  mealType: string,
  scheduledTime: string | null,
): string {
  if (scheduledTime) {
    const [hourString, minute] = scheduledTime.split(":");
    const hour = Number(hourString);

    if (Number.isFinite(hour)) {
      const suffix = hour >= 12 ? "PM" : "AM";
      const displayHour = hour % 12 || 12;
      return `${displayHour}:${minute ?? "00"} ${suffix}`;
    }
  }

  switch (mealType.toLowerCase()) {
    case "breakfast":
      return "8:00 AM";
    case "lunch":
      return "12:30 PM";
    case "dinner":
      return "6:30 PM";
    case "snack":
      return "3:30 PM";
    default:
      return "";
  }
}

function parseInstructions(instructions: unknown): string[] {
  if (Array.isArray(instructions)) {
    return instructions.filter(
      (item): item is string => typeof item === "string",
    );
  }

  if (
    instructions &&
    typeof instructions === "object" &&
    "steps" in instructions
  ) {
    const steps = (instructions as { steps?: unknown }).steps;

    if (Array.isArray(steps)) {
      return steps.filter(
        (item): item is string => typeof item === "string",
      );
    }
  }

  return [];
}

function toTags(tags: string[] | null): MealTag[] {
  return (tags ?? []).map((tag) => ({
    label: tag,
    tone: "sage",
  }));
}

function toIngredients(
  rows: MealIngredientRow[],
): MealIngredient[] {
  return rows
    .slice()
    .sort(
      (a, b) =>
        (a.sort_order ?? 0) - (b.sort_order ?? 0),
    )
    .map((ingredient) => ({
      name: ingredient.name,
      qty:
        ingredient.quantity !== null
          ? `${ingredient.quantity}${
              ingredient.unit ? ` ${ingredient.unit}` : ""
            }`
          : "",
      emoji: "🥣",
    }));
}

function toNutritionNotes(
  nutrition: Record<string, unknown> | null,
): NutritionNote[] {
  if (!nutrition) return [];

  return Object.entries(nutrition)
    .filter(
      ([, value]) =>
        typeof value === "string" && value.trim().length > 0,
    )
    .map(([label, value]) => ({
      label,
      value: value as string,
      bar: 0.5,
    }));
}

function toMeal(
  meal: MealRow,
  item: MealPlanItemRow,
  ingredients: MealIngredientRow[],
): Meal {
  const type = toMealType(
    meal.meal_type ?? item.meal_type,
  );

  return {
    id: meal.id,
    name: meal.name,
    type,
    time: mealTime(
      item.meal_type,
      item.scheduled_time,
    ),
    image: meal.image_url ?? "",
    ageLabel: ageLabel(
      meal.age_min_months,
      meal.age_max_months,
    ),
    texture:
      meal.texture ?? "Age-appropriate texture",
    tags: toTags(meal.tags),
    why: item.reason ? [item.reason] : [],
    ingredients: toIngredients(ingredients),
    steps: parseInstructions(meal.instructions),
    benefits: [],
    nutrition: toNutritionNotes(meal.nutrition),
    serving: meal.serving_notes ?? "",
    precautions: meal.allergen_notes
      ? [meal.allergen_notes]
      : [],
    swaps: [],
    similar: [],
    usesPantry: ingredients.map(
      (ingredient) => ingredient.name,
    ),
  };
}

export async function loadTodaysPlan(
  userId: string,
  babyId: string,
  planDate: string,
): Promise<{
  plan: MealPlanRow | null;
  meals: Meal[];
}> {
  const supabase = getSupabaseClient();

  const {
    data: planRaw,
    error: planError,
  } = await supabase
    .from("meal_plans")
    .select(
      "id,user_id,baby_id,plan_date,status,generated_by",
    )
    .eq("user_id", userId)
    .eq("baby_id", babyId)
    .eq("plan_date", planDate)
    .maybeSingle();

  if (planError) {
    throw planError;
  }

  const plan = planRaw as MealPlanRow | null;

  if (!plan) {
    return {
      plan: null,
      meals: [],
    };
  }

  const {
    data: itemsRaw,
    error: itemsError,
  } = await supabase
    .from("meal_plan_items")
    .select(
      "id,meal_plan_id,meal_id,meal_type,scheduled_time,reason,nutrition,sort_order",
    )
    .eq("user_id", userId)
    .eq("meal_plan_id", plan.id)
    .order("sort_order", {
      ascending: true,
    });

  if (itemsError) {
    throw itemsError;
  }

  const items =
    (itemsRaw ?? []) as unknown as MealPlanItemRow[];

  if (items.length === 0) {
    return {
      plan,
      meals: [],
    };
  }

  const mealIds = items.map(
    (item) => item.meal_id,
  );

  const [mealResult, ingredientResult] = await Promise.all([
    supabase
      .from("meals")
      .select(
        [
          "id",
          "name",
          "description",
          "meal_type",
          "texture",
          "prep_time_minutes",
          "image_url",
          "instructions",
          "nutrition",
          "age_min_months",
          "age_max_months",
          "tags",
          "allergen_notes",
          "serving_notes",
        ].join(","),
      )
      .in("id", mealIds),
    supabase
      .from("meal_ingredients")
      .select(
        "id,meal_id,food_id,name,quantity,unit,optional,sort_order",
      )
      .in("meal_id", mealIds)
      .order("sort_order", {
        ascending: true,
      }),
  ]);

  if (mealResult.error) {
    throw mealResult.error;
  }

  if (ingredientResult.error) {
    throw ingredientResult.error;
  }

  const mealRows =
    (mealResult.data ?? []) as unknown as MealRow[];
  const ingredientRows =
    (ingredientResult.data ?? []) as unknown as MealIngredientRow[];

  const mealsById = new Map<string, MealRow>();

  for (const meal of mealRows) {
    mealsById.set(meal.id, meal);
  }

  const ingredientsByMealId =
    new Map<string, MealIngredientRow[]>();

  for (const ingredient of ingredientRows) {
    const existing =
      ingredientsByMealId.get(
        ingredient.meal_id,
      ) ?? [];

    existing.push(ingredient);

    ingredientsByMealId.set(
      ingredient.meal_id,
      existing,
    );
  }

  const meals: Meal[] = [];

  for (const item of items) {
    const meal = mealsById.get(item.meal_id);

    if (!meal) {
      continue;
    }

    meals.push(
      toMeal(
        meal,
        item,
        ingredientsByMealId.get(meal.id) ?? [],
      ),
    );
  }

  return {
    plan,
    meals,
  };
}

export async function createTodaysPlan(
  userId: string,
  babyId: string,
  planDate: string,
  babyAgeMonths: number,
  pantryNames: string[],
  dislikes: string[] = [],
  allergies: string[] = [],
): Promise<void> {
  const supabase = getSupabaseClient();

  const {
    data: existingPlanRaw,
    error: existingError,
  } = await supabase
    .from("meal_plans")
    .select("id")
    .eq("user_id", userId)
    .eq("baby_id", babyId)
    .eq("plan_date", planDate)
    .maybeSingle();

  if (existingError) {
    throw existingError;
  }

  if (existingPlanRaw) {
    return;
  }

  const {
    data: mealRowsRaw,
    error: mealsError,
  } = await supabase
    .from("meals")
    .select(
      "id,name,meal_type,age_min_months,age_max_months",
    )
    .eq("source", "curated")
    .eq("status", "draft")
    .lte("age_min_months", babyAgeMonths)
    .gte("age_max_months", babyAgeMonths);

  if (mealsError) {
    throw mealsError;
  }

  const mealRows =
    (mealRowsRaw ?? []) as unknown as PlannerMealRow[];

  if (mealRows.length === 0) {
    throw new Error(
      "No suitable meals are available for this stage.",
    );
  }

  const mealIds = mealRows.map(
    (meal) => meal.id,
  );

  const {
    data: ingredientRowsRaw,
    error: ingredientsError,
  } = await supabase
    .from("meal_ingredients")
    .select("meal_id,name")
    .in("meal_id", mealIds);

  if (ingredientsError) {
    throw ingredientsError;
  }

  const ingredientRows =
    (ingredientRowsRaw ?? []) as unknown as Array<{
      meal_id: string;
      name: string;
    }>;

  const pantry = pantryNames
    .map((name) => name.trim().toLowerCase())
    .filter(Boolean);

  const blocked = [
    ...dislikes,
    ...allergies,
  ]
    .map((name) => name.trim().toLowerCase())
    .filter(Boolean);

  const ingredientsByMeal =
    new Map<string, string[]>();

  for (const row of ingredientRows) {
    const existing =
      ingredientsByMeal.get(row.meal_id) ?? [];

    existing.push(row.name.trim().toLowerCase());

    ingredientsByMeal.set(
      row.meal_id,
      existing,
    );
  }

  function scoreMeal(
    meal: PlannerMealRow,
  ): number {
    const ingredients =
      ingredientsByMeal.get(meal.id) ?? [];

    const mealName =
      meal.name.trim().toLowerCase();

    const containsBlockedFood =
      blocked.some(
        (blockedName) =>
          mealName.includes(blockedName) ||
          ingredients.some((ingredient) =>
            ingredient.includes(blockedName),
          ),
      );

    if (containsBlockedFood) {
      return -10000;
    }

    let score = 0;

    for (const ingredient of ingredients) {
      const available = pantry.some(
        (pantryName) =>
          pantryName.includes(ingredient) ||
          ingredient.includes(pantryName),
      );

      if (available) {
        score += 10;
      }
    }

    const missingCount =
      ingredients.filter(
        (ingredient) =>
          !pantry.some(
            (pantryName) =>
              pantryName.includes(ingredient) ||
              ingredient.includes(pantryName),
          ),
      ).length;

    score -= missingCount * 3;

    return score;
  }

  const mealTypes = [
    "Breakfast",
    "Lunch",
    "Dinner",
  ];

  const selected: Array<
    PlannerMealRow | null
  > = [];

  for (const type of mealTypes) {
    const candidates = mealRows
      .filter(
        (meal) => meal.meal_type === type,
      )
      .map((meal) => ({
        meal,
        score: scoreMeal(meal),
      }))
      .filter(
        (item) => item.score > -10000,
      )
      .sort(
        (a, b) => b.score - a.score,
      );

    selected.push(
      candidates[0]?.meal ?? null,
    );
  }

  if (
    selected.some(
      (meal) => meal === null,
    )
  ) {
    throw new Error(
      "I couldn't find a suitable breakfast, lunch, and dinner for today's plan.",
    );
  }

  const chosenMeals =
    selected.filter(
      (meal): meal is PlannerMealRow =>
        meal !== null,
    );

  const {
    data: planRaw,
    error: planError,
  } = await supabase
    .from("meal_plans")
    .insert({
      user_id: userId,
      baby_id: babyId,
      plan_date: planDate,
      status: "active",
      generated_by: "ira",
    })
    .select("id")
    .single();

  if (planError) {
    throw planError;
  }

  if (!planRaw) {
    throw new Error(
      "Today's meal plan could not be created.",
    );
  }

  const plan = planRaw as {
    id: string;
  };

  const times: Record<string, string> = {
    Breakfast: "08:00:00",
    Lunch: "12:30:00",
    Dinner: "18:30:00",
  };

  const items = chosenMeals.map(
    (meal, index) => {
      const mealType =
        meal.meal_type ??
        mealTypes[index]!;

      return {
        user_id: userId,
        meal_plan_id: plan.id,
        meal_id: meal.id,
        meal_type: mealType,
        scheduled_time:
          times[mealType] ?? null,
        reason:
          "Selected for your baby's stage with preference given to meals that use foods already in your pantry.",
        nutrition: {},
        sort_order: index,
      };
    },
  );

  const {
    error: itemsError,
  } = await supabase
    .from("meal_plan_items")
    .insert(items);

  if (itemsError) {
    await supabase
      .from("meal_plans")
      .delete()
      .eq("id", plan.id)
      .eq("user_id", userId)
      .eq("baby_id", babyId);

    throw itemsError;
  }
}