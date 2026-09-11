import { matchIngredientFood } from "./food-match";
import type { FoodNutrition } from "./supabase/database";
import type { Json } from "./supabase/database";
import type { MealAmount, MealLogIngredient, NutrientTotals, NutritionEstimate } from "./types";

export type CatalogFood = {
  id: string;
  name: string;
  nutrition: Json;
};

export type CatalogMeasure = {
  food_id: string;
  label: string;
  grams: number | string;
};

/** Documented leftover approximation — not a measured leftover weight. */
export const AMOUNT_EATEN_FACTORS: Record<MealAmount, number> = {
  "All of it": 1,
  "Most of it": 0.75,
  Some: 0.4,
  "A few bites": 0.15,
};

const UNICODE_FRACTIONS: Record<string, number> = {
  "¼": 0.25,
  "½": 0.5,
  "¾": 0.75,
  "⅓": 1 / 3,
  "⅔": 2 / 3,
  "⅛": 0.125,
};

export function parseLooseNumber(raw: string): number | null {
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed) return null;
  if (trimmed in UNICODE_FRACTIONS) return UNICODE_FRACTIONS[trimmed] ?? null;
  const mixed = trimmed.match(/^(\d+)\s+(\d+)\s*\/\s*(\d+)$/);
  if (mixed) {
    const whole = Number(mixed[1]);
    const num = Number(mixed[2]);
    const den = Number(mixed[3]);
    if (den) return whole + num / den;
  }
  const frac = trimmed.match(/^(\d+)\s*\/\s*(\d+)$/);
  if (frac) {
    const num = Number(frac[1]);
    const den = Number(frac[2]);
    if (den) return num / den;
  }
  const prefixed = trimmed.match(/^(\d+(?:\.\d+)?)\s*([¼½¾⅓⅔⅛])$/);
  if (prefixed) {
    const whole = Number(prefixed[1]);
    const extra = UNICODE_FRACTIONS[prefixed[2] ?? ""] ?? 0;
    return whole + extra;
  }
  const n = Number(trimmed);
  return Number.isFinite(n) ? n : null;
}

export function parseQuantityUnit(qty: string): { quantity: number | null; unit: string | null } {
  const raw = qty.trim();
  if (!raw) return { quantity: null, unit: null };
  const leading = raw.match(/^([¼½¾⅓⅔⅛]|\d+\s+\d+\s*\/\s*\d+|\d+\s*\/\s*\d+|\d+(?:\.\d+)?\s*[¼½¾⅓⅔⅛]?)\s*(.*)$/);
  if (!leading) return { quantity: null, unit: raw };
  return {
    quantity: parseLooseNumber(leading[1] ?? ""),
    unit: leading[2]?.trim() || null,
  };
}

const FORM_WORDS = new Set([
  "dry",
  "raw",
  "uncooked",
  "packed",
  "pitted",
  "fl",
  "oz",
  "floz",
]);

const SIZE_ONLY = new Set(["small", "medium", "large"]);

function normalizeUnit(value: string): string {
  return value
    .toLowerCase()
    .replace(/[(),"]+/g, " ")
    .replace(/tablespoons?\b/g, "tbsp")
    .replace(/\btblsp\b/g, "tbsp")
    .replace(/\btbs\b/g, "tbsp")
    .replace(/teaspoons?\b/g, "tsp")
    .replace(/cups?\b/g, "cup")
    .replace(/bananas\b/g, "banana")
    .replace(/carrots\b/g, "carrot")
    .replace(/apples\b/g, "apple")
    .replace(/pears\b/g, "pear")
    .replace(/potatoes\b/g, "potato")
    .replace(/dates\b/g, "date")
    .replace(/almonds\b/g, "almond")
    .replace(/\s+/g, " ")
    .trim();
}

function baseUnit(unit: string): string {
  const tokens = normalizeUnit(unit)
    .split(" ")
    .filter((token) => token && !FORM_WORDS.has(token) && !/^\d+(\.\d+)?$/.test(token));
  return tokens.join(" ") || normalizeUnit(unit);
}

function isGramUnit(unit: string): boolean {
  return /^(g|gram|grams|gm)$/.test(normalizeUnit(unit));
}

function isKgUnit(unit: string): boolean {
  return /^(kg|kgs|kilogram|kilograms)$/.test(normalizeUnit(unit));
}

type ParsedMeasure = { quantity: number; unit: string; label: string; grams: number };

function parseMeasureLabel(label: string, grams: number): ParsedMeasure | null {
  if (!Number.isFinite(grams) || grams <= 0) return null;
  const parsed = parseQuantityUnit(label);
  const unit = parsed.unit ? baseUnit(parsed.unit) : baseUnit(label);
  if (!unit) return null;
  return {
    quantity: parsed.quantity != null && parsed.quantity > 0 ? parsed.quantity : 1,
    unit,
    label,
    grams,
  };
}

function parseUserMeasure(
  quantity: number | null,
  unitText: string,
): { quantity: number; unit: string } | null {
  if (quantity != null && quantity <= 0) return null;
  const fromUnit = parseQuantityUnit(unitText);
  if (fromUnit.quantity != null && fromUnit.unit) {
    const unit = baseUnit(fromUnit.unit);
    if (!unit) return null;
    if (quantity == null || quantity === 1) return { quantity: fromUnit.quantity, unit };
    return { quantity: quantity * fromUnit.quantity, unit };
  }
  const unit = baseUnit(fromUnit.unit ?? unitText);
  if (!unit) return null;
  if (quantity == null) {
    if (fromUnit.quantity != null && fromUnit.quantity > 0) return { quantity: fromUnit.quantity, unit };
    return { quantity: 1, unit };
  }
  return { quantity, unit };
}

function qtyClose(a: number, b: number): boolean {
  return Math.abs(a - b) < 0.02 || Math.abs(a / b - 1) < 0.03;
}

export function resolveGrams(
  quantity: number | null,
  unit: string | null,
  foodId: string | null,
  measures: CatalogMeasure[],
): number | null {
  const unitText = unit?.trim() ?? "";
  if (unitText && isGramUnit(unitText)) {
    if (quantity == null || quantity <= 0) return null;
    return quantity;
  }
  if (unitText && isKgUnit(unitText)) {
    if (quantity == null || quantity <= 0) return null;
    return quantity * 1000;
  }
  if (!foodId || !unitText) return null;

  const user = parseUserMeasure(quantity, unitText);
  if (!user || user.quantity <= 0) return null;

  const parsedMeasures = measures
    .filter((row) => row.food_id === foodId)
    .flatMap((row) => {
      const parsed = parseMeasureLabel(row.label, Number(row.grams));
      return parsed ? [parsed] : [];
    });
  if (parsedMeasures.length === 0) return null;

  const unitNorm = normalizeUnit(unitText);
  const exactLabel = parsedMeasures.find((row) => normalizeUnit(row.label) === unitNorm);
  if (exactLabel && (quantity == null || quantity === 1 || qtyClose(quantity, exactLabel.quantity))) {
    return exactLabel.grams;
  }

  let candidates = parsedMeasures.filter((row) => row.unit === user.unit);
  if (candidates.length === 0 && SIZE_ONLY.has(user.unit)) {
    const sized = parsedMeasures.filter((row) => row.unit.includes(user.unit));
    if (sized.length === 1) candidates = sized;
  }
  if (candidates.length === 0) return null;

  const exactQty = candidates.find((row) => qtyClose(row.quantity, user.quantity));
  if (exactQty) return exactQty.grams;

  const unitBasis = candidates.find((row) => qtyClose(row.quantity, 1)) ?? candidates[0];
  if (!unitBasis || unitBasis.quantity <= 0) return null;
  return unitBasis.grams * (user.quantity / unitBasis.quantity);
}

/** Short unit tokens to hint in the log-meal form, e.g. tbsp, cup, banana. */
export function householdMeasureHints(measures: CatalogMeasure[]): string[] {
  const seen = new Set<string>();
  const hints: string[] = [];
  for (const row of measures) {
    const parsed = parseMeasureLabel(row.label, Number(row.grams));
    const token = parsed?.unit || normalizeUnit(row.label);
    if (!token || seen.has(token)) continue;
    seen.add(token);
    hints.push(token);
  }
  return hints;
}

export function parseFoodNutrition(value: Json | null | undefined): FoodNutrition | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;

  const row = value as Record<string, unknown>;
  if (row["basis"] !== "per_100g") return null;

  const source = typeof row["source"] === "string" ? row["source"] : "";
  const sourceId = typeof row["source_id"] === "string" ? row["source_id"] : "";
  if (!source) return null;

  const required = {
    energy_kcal: Number(row["energy_kcal"]),
    protein_g: Number(row["protein_g"]),
    fat_g: Number(row["fat_g"]),
  };

  if (Object.values(required).some((n) => !Number.isFinite(n))) return null;

  const optionalNumber = (key: string): number | null => {
    const value = row[key];
    if (value === null || value === undefined || value === "") return null;
    const n = Number(value);
    return Number.isFinite(n) ? n : null;
  };

  return {
    basis: "per_100g",
    energy_kcal: required.energy_kcal,
    protein_g: required.protein_g,
    carbohydrate_g: optionalNumber("carbohydrate_g"),
    fat_g: required.fat_g,
    fiber_g: optionalNumber("fiber_g"),
    iron_mg: optionalNumber("iron_mg"),
    calcium_mg: optionalNumber("calcium_mg"),
    source,
    source_id: sourceId,
  };
}

function emptyTotals(): NutrientTotals {
  return {
    energy_kcal: 0,
    protein_g: 0,
    carbohydrate_g: null,
    fat_g: 0,
    fiber_g: null,
    iron_mg: null,
    calcium_mg: null,
  };
}

function scaleTotals(totals: NutrientTotals, factor: number): NutrientTotals {
  const scaleOptional = (value: number | null, digits: number): number | null =>
    value == null ? null : roundNutrient(value * factor, digits);

  return {
    energy_kcal: roundNutrient(totals.energy_kcal * factor, 2),
    protein_g: roundNutrient(totals.protein_g * factor, 2),
    carbohydrate_g: scaleOptional(totals.carbohydrate_g, 2),
    fat_g: roundNutrient(totals.fat_g * factor, 2),
    fiber_g: scaleOptional(totals.fiber_g, 2),
    iron_mg: scaleOptional(totals.iron_mg, 2),
    calcium_mg: scaleOptional(totals.calcium_mg, 2),
  };
}

function addScaled(target: NutrientTotals, nutrition: FoodNutrition, grams: number): void {
  const factor = grams / 100;

  target.energy_kcal += nutrition.energy_kcal * factor;
  target.protein_g += nutrition.protein_g * factor;
  target.fat_g += nutrition.fat_g * factor;

  if (nutrition.carbohydrate_g != null) {
    target.carbohydrate_g =
      (target.carbohydrate_g ?? 0) + nutrition.carbohydrate_g * factor;
  }

  if (nutrition.fiber_g != null) {
    target.fiber_g =
      (target.fiber_g ?? 0) + nutrition.fiber_g * factor;
  }

  if (nutrition.iron_mg != null) {
    target.iron_mg =
      (target.iron_mg ?? 0) + nutrition.iron_mg * factor;
  }

  if (nutrition.calcium_mg != null) {
    target.calcium_mg =
      (target.calcium_mg ?? 0) + nutrition.calcium_mg * factor;
  }
}

function roundNutrient(value: number, digits: number): number {
  const f = 10 ** digits;
  return Math.round(value * f) / f;
}

export function coverageMessage(included: number, total: number, estimated: boolean): string {
  if (total === 0) {
    return "Nutrition estimate unavailable for this meal because no ingredients were recorded.";
  }
  if (!estimated || included === 0) {
    return "Nutrition estimate unavailable for this meal because ingredient quantities could not be determined.";
  }
  if (included === total) {
    return `Nutrition estimate based on all ${total} ingredients, adjusted for how much was eaten.`;
  }
  return `Nutrition estimate based on ${included} of ${total} ingredients.`;
}

function exclusionNote(name: string, reason: string): string {
  if (reason === "unknown_grams") {
    return `${name} excluded — household quantity could not be converted.`;
  }
  if (reason === "unmatched_food") {
    return `${name} excluded — not matched to a catalog food.`;
  }
  if (reason === "missing_nutrition") {
    return `${name} excluded — nutrition data is unavailable.`;
  }
  return `${name} excluded.`;
}

export function withExclusionNotes(message: string, excluded: { name: string; reason: string }[]): string {
  if (excluded.length === 0) return message;
  return `${message} ${excluded.map((row) => exclusionNote(row.name, row.reason)).join(" ")}`.trim();
}

export function resolveLoggedIngredient(
  name: string,
  quantity: number | null,
  unit: string | null,
  catalog: CatalogFood[],
  measures: CatalogMeasure[],
  sortOrder: number,
): MealLogIngredient {
  const trimmed = name.trim();
  const match = matchIngredientFood(trimmed, catalog);
  const food = match ? catalog.find((row) => row.id === match.foodId) : undefined;
  const nutrition = food ? parseFoodNutrition(food.nutrition) : null;
  const grams = resolveGrams(quantity, unit, match?.foodId ?? null, measures);

  let excludeReason: string | undefined;
  if (!trimmed) excludeReason = "missing_name";
  else if (!match) excludeReason = "unmatched_food";
  else if (grams == null) excludeReason = "unknown_grams";
  else if (!nutrition) excludeReason = "missing_nutrition";

  return {
    name: trimmed,
    quantity,
    unit,
    grams,
    foodId: match?.foodId ?? null,
    catalogName: match?.catalogName ?? null,
    sortOrder,
    includedInNutrition: !excludeReason,
    ...(excludeReason ? { excludeReason } : {}),
  };
}

export function estimateMealNutrition(
  ingredients: MealLogIngredient[],
  catalog: CatalogFood[],
  amount: MealAmount,
): NutritionEstimate {
  const totalCount = ingredients.filter((row) => row.name.trim()).length;
  const factor = AMOUNT_EATEN_FACTORS[amount];
  const prepared = emptyTotals();
  let includedCount = 0;
  const excluded: { name: string; reason: string }[] = [];

  for (const row of ingredients) {
    if (!row.name.trim()) continue;
    const food = row.foodId ? catalog.find((item) => item.id === row.foodId) : undefined;
    const nutrition = food ? parseFoodNutrition(food.nutrition) : null;
    if (!row.foodId || row.grams == null || row.grams <= 0 || !nutrition) {
      excluded.push({
        name: row.name,
        reason: row.excludeReason ?? (row.grams == null ? "unknown_grams" : "unmatched_food"),
      });
      continue;
    }
    includedCount += 1;
    addScaled(prepared, nutrition, row.grams);
  }

  const estimated = includedCount > 0;
  const message = withExclusionNotes(coverageMessage(includedCount, totalCount, estimated), excluded);

  if (!estimated) {
    return {
      status: "unavailable",
      amountEaten: amount,
      amountEatenFactor: factor,
      includedCount,
      totalCount,
      excluded,
      message,
    };
  }

  return {
    status: "estimated",
    amountEaten: amount,
    amountEatenFactor: factor,
    includedCount,
    totalCount,
    excluded,
    message,
    prepared: scaleTotals(prepared, 1),
    estimated: scaleTotals(prepared, factor),
  };
}

export function snapshotFromEstimate(
  mealName: string,
  image: string | undefined,
  estimate: NutritionEstimate,
): Record<string, unknown> {
  return {
    mealName,
    ...(image ? { image } : {}),
    version: 1,
    kind: "estimated",
    amountEaten: estimate.amountEaten,
    amountEatenFactor: estimate.amountEatenFactor,
    includedCount: estimate.includedCount,
    totalCount: estimate.totalCount,
    excluded: estimate.excluded,
    message: estimate.message,
    status: estimate.status,
    ...(estimate.prepared ? { prepared: estimate.prepared } : {}),
    ...(estimate.estimated ? { estimated: estimate.estimated } : {}),
  };
}

export function estimateFromSnapshot(
  snap: Record<string, unknown>,
  amount: MealAmount,
  ingredients: MealLogIngredient[],
): NutritionEstimate | undefined {
  if (snap["version"] !== 1 || snap["kind"] !== "estimated") return undefined;
  const status = snap["status"] === "estimated" ? "estimated" : "unavailable";
  const includedCount = Number(snap["includedCount"]);
  const totalCount = Number(snap["totalCount"]);
  const factor = Number(snap["amountEatenFactor"]);
  const message = typeof snap["message"] === "string" ? snap["message"] : coverageMessage(includedCount, totalCount, status === "estimated");
  const excluded = Array.isArray(snap["excluded"])
    ? snap["excluded"].flatMap((row) => {
        if (!row || typeof row !== "object") return [];
        const item = row as Record<string, unknown>;
        if (typeof item["name"] !== "string") return [];
        return [{ name: item["name"], reason: typeof item["reason"] === "string" ? item["reason"] : "unknown" }];
      })
    : ingredients.filter((row) => !row.includedInNutrition).map((row) => ({ name: row.name, reason: row.excludeReason ?? "unknown" }));

  const estimated = readTotals(snap["estimated"]);
  const prepared = readTotals(snap["prepared"]);
  if (status === "unavailable" || !estimated) {
    return {
      status: "unavailable",
      amountEaten: amount,
      amountEatenFactor: Number.isFinite(factor) ? factor : AMOUNT_EATEN_FACTORS[amount],
      includedCount: Number.isFinite(includedCount) ? includedCount : 0,
      totalCount: Number.isFinite(totalCount) ? totalCount : ingredients.length,
      excluded,
      message,
    };
  }
  return {
    status: "estimated",
    amountEaten: amount,
    amountEatenFactor: Number.isFinite(factor) ? factor : AMOUNT_EATEN_FACTORS[amount],
    includedCount: Number.isFinite(includedCount) ? includedCount : 0,
    totalCount: Number.isFinite(totalCount) ? totalCount : ingredients.length,
    excluded,
    message,
    ...(prepared ? { prepared } : {}),
    estimated,
  };
}

function readTotals(value: unknown): NutrientTotals | undefined {
  if (!value || typeof value !== "object") return undefined;

  const row = value as Record<string, unknown>;

  const required = {
    energy_kcal: Number(row["energy_kcal"]),
    protein_g: Number(row["protein_g"]),
    fat_g: Number(row["fat_g"]),
  };

  if (Object.values(required).some((n) => !Number.isFinite(n))) {
    return undefined;
  }

  const optionalNumber = (key: string): number | null => {
    const value = row[key];
    if (value === null || value === undefined || value === "") return null;
    const n = Number(value);
    return Number.isFinite(n) ? n : null;
  };

  return {
    energy_kcal: required.energy_kcal,
    protein_g: required.protein_g,
    carbohydrate_g: optionalNumber("carbohydrate_g"),
    fat_g: required.fat_g,
    fiber_g: optionalNumber("fiber_g"),
    iron_mg: optionalNumber("iron_mg"),
    calcium_mg: optionalNumber("calcium_mg"),
  };
}
export type MealLibraryIngredient = {
  id: string;
  name: string;
  food_id: string | null;
  quantity: number | string | null;
  unit: string | null;
  sort_order: number;
};

export function estimateMealLibraryNutrition(
  ingredients: MealLibraryIngredient[],
  catalog: CatalogFood[],
  measures: CatalogMeasure[] = [],
): NutritionEstimate {
  const prepared = emptyTotals();
  const excluded: { name: string; reason: string }[] = [];

  const usableIngredients = ingredients.filter((row) => row.name.trim());
  const totalCount = usableIngredients.length;

  let includedCount = 0;

  for (const ingredient of usableIngredients) {
    const food = ingredient.food_id
      ? catalog.find((item) => item.id === ingredient.food_id)
      : undefined;

    if (!food) {
      excluded.push({
        name: ingredient.name,
        reason: "unmatched_food",
      });
      continue;
    }

    const nutrition = parseFoodNutrition(food.nutrition);

    if (!nutrition) {
      excluded.push({
        name: ingredient.name,
        reason: "missing_nutrition",
      });
      continue;
    }

    const grams = resolveGrams(
      ingredient.quantity == null ? null : Number(ingredient.quantity),
      ingredient.unit,
      ingredient.food_id,
      measures,
    );

    if (grams == null || grams <= 0) {
      excluded.push({
        name: ingredient.name,
        reason: "unknown_grams",
      });
      continue;
    }

    addScaled(prepared, nutrition, grams);
    includedCount += 1;
  }

  if (includedCount === 0) {
    return {
      status: "unavailable",
      amountEaten: "All of it",
      amountEatenFactor: 1,
      includedCount,
      totalCount,
      excluded,
      message: withExclusionNotes(
        coverageMessage(includedCount, totalCount, false),
        excluded,
      ),
    };
  }

  return {
    status: "estimated",
    amountEaten: "All of it",
    amountEatenFactor: 1,
    includedCount,
    totalCount,
    excluded,
    message: withExclusionNotes(
      coverageMessage(includedCount, totalCount, true),
      excluded,
    ),
    prepared: scaleTotals(prepared, 1),
    estimated: scaleTotals(prepared, 1),
  };
}
