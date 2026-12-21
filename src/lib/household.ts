import { pantryItemMeta } from "./ai/pantry-parser";
import { matchCatalogFoods } from "./food-match";
import {
  estimateFromSnapshot,
  snapshotFromEstimate,
  type CatalogFood,
  type CatalogMeasure,
} from "./nutrition";
import { getSupabaseClient } from "./supabase/client";
import type { Json } from "./supabase/database";
import { describeDataError } from "./supabase/errors";
import type {
  MealAmount,
  MealLog,
  MealLogIngredient,
  MealReaction,
  PantryCategory,
  PantryItem,
  PantryStatus,
  ShoppingItem,
  Reminder,
  ReminderCategory,
} from "./types";

export type FoodCatalogState = {
  foods: CatalogFood[];
  measures: CatalogMeasure[];
};

export const emptyFoodCatalog = (): FoodCatalogState => ({ foods: [], measures: [] });

export type FoodIntroductionView = {
  id: string;
  foodId: string | null;
  name: string;
  introducedAt: string | null;
  status: string | null;
  image: string | null;
};

export type HouseholdState = {
  pantry: PantryItem[];
  shoppingList: ShoppingItem[];
  mealLogs: MealLog[];
  introductions: FoodIntroductionView[];
};

export const emptyHousehold = (): HouseholdState => ({
  pantry: [],
  shoppingList: [],
  mealLogs: [],
  introductions: [],
});

const PANTRY_CATEGORIES: PantryCategory[] = [
  "Staples & Grains",
  "Pulses & Dals",
  "Vegetables",
  "Fruits",
  "Dairy",
  "Nuts & Seeds",
  "Other",
];

const MEAL_AMOUNTS: MealAmount[] = ["All of it", "Most of it", "Some", "A few bites"];

type PantryRow = {
  id: string;
  name: string;
  food_id?: string | null;
  category: string | null;
  quantity: number | string | null;
  unit: string | null;
  status: string | null;
  expires_at: string | null;
};

type ShoppingRow = {
  id: string;
  name: string;
  quantity: number | string | null;
  unit: string | null;
  checked: boolean | null;
};

type ObservationRow = {
  observation_type: string | null;
  value: string | null;
};

type MealRel = {
  name: string | null;
  image_url: string | null;
};

type IngredientRow = {
  id?: string;
  food_id: string | null;
  name: string;
  quantity: number | string | null;
  unit: string | null;
  grams: number | string | null;
  sort_order: number | null;
};

type MealLogRow = {
  id: string;
  logged_at: string;
  amount_eaten: string | null;
  acceptance: string | null;
  notes: string | null;
  nutrition_snapshot?: Json | null;
  meals?: MealRel | MealRel[] | null;
  meal_log_observations?: ObservationRow[] | null;
  meal_log_ingredients?: IngredientRow[] | null;
};

type IntroductionRow = {
  id: string;
  food_id: string | null;
  name: string;
  introduced_at: string | null;
  status: string | null;
  foods?: {
    id: string;
    name: string;
    image_url: string | null;
  } | {
    id: string;
    name: string;
    image_url: string | null;
  }[] | null;
};

type ReminderRow = {
  id: string;
  title: string;
  description: string | null;
  reminder_date: string;
  reminder_time: string | null;
  type: string | null;
  completed: boolean;
};

const REMINDER_CATEGORIES: ReminderCategory[] = [
  "Meal prep",
  "Meal time",
  "Grocery",
  "Food introduction",
  "Routine",
];

function toReminderCategory(value: string | null): ReminderCategory {
  if (value && REMINDER_CATEGORIES.includes(value as ReminderCategory)) {
    return value as ReminderCategory;
  }
  return "Routine";
}

function toReminder(row: ReminderRow): Reminder {
  const time = row.reminder_time
    ? new Date(`1970-01-01T${row.reminder_time}`).toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
      })
    : undefined;

  const category = toReminderCategory(row.type);

  return {
    id: row.id,
    title: row.title,
    sub: row.description?.trim() || "Added by you",
    when: row.reminder_date
      ? `${row.reminder_date}${time ? ` · ${time}` : ""}`
      : time ?? "",
    tone: "sage",
    done: Boolean(row.completed),
    dueDate: row.reminder_date,
    ...(time ? { time } : {}),
    category,
    source: row.type === "ira" ? "ira" : "you",
  };
}

function throwIfError(error: unknown, fallback: string): void {
  if (error) throw new Error(describeDataError(error, fallback));
}

export function parseQty(qty?: string): { quantity: number | null; unit: string | null } {
  const raw = qty?.trim() ?? "";
  if (!raw) return { quantity: null, unit: null };
  const match = raw.match(/^(\d+(?:\.\d+)?)\s*(.*)$/);
  if (!match) return { quantity: null, unit: raw };
  return {
    quantity: Number(match[1]),
    unit: match[2]?.trim() || null,
  };
}

function formatQty(quantity: number | string | null, unit: string | null): string {
  const n = quantity == null || quantity === "" ? "" : String(quantity);
  return [n, unit?.trim() ?? ""].filter(Boolean).join(" ").trim();
}

function asCategory(value: string | null, fallbackName: string): PantryCategory {
  if (value && (PANTRY_CATEGORIES as string[]).includes(value)) {
    return value as PantryCategory;
  }
  return pantryItemMeta(fallbackName).category;
}

function toPantryStatus(status: string | null): PantryStatus {
  if (status === "low") return "low";
  if (status === "use-soon") return "use-soon";
  return "fresh";
}

function fromPantryStatus(status: PantryStatus): string {
  return status === "fresh" ? "available" : status;
}

function expiresInLabel(expiresAt: string | null): string | undefined {
  if (!expiresAt) return undefined;
  const days = Math.round((Date.parse(expiresAt + "T00:00:00") - Date.now()) / 86_400_000);
  if (Number.isNaN(days)) return undefined;
  if (days <= 0) return "today";
  if (days === 1) return "1 day";
  return `${days} days`;
}

function firstRel<T>(value: T | T[] | null | undefined): T | null {
  if (!value) return null;
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

function snapshotRecord(value: Json | null | undefined): Record<string, unknown> {
  if (value && typeof value === "object" && !Array.isArray(value)) return value as Record<string, unknown>;
  return {};
}

function toMealAmount(value: string | null): MealAmount {
  if (value && (MEAL_AMOUNTS as string[]).includes(value)) return value as MealAmount;
  return "Some";
}

function toMealReaction(value: string | null): MealReaction {
  const key = (value ?? "").toLowerCase();
  if (key === "loved" || key === "liked" || key === "accepted") return "loved";
  if (key === "disliked" || key === "refused" || key === "rejected") return "disliked";
  if (!key) return "okay";
  return "okay";
}

function dateLabel(iso: string): string {
  const logged = new Date(iso);
  if (Number.isNaN(logged.getTime())) return "";
  const start = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  const diff = Math.round((start(new Date()) - start(logged)) / 86_400_000);
  if (diff === 0) return "Today";
  if (diff === 1) return "Yesterday";
  if (diff > 1 && diff < 7) return `${diff} days ago`;
  return logged.toLocaleDateString();
}

function timeLabel(iso: string): string {
  const logged = new Date(iso);
  if (Number.isNaN(logged.getTime())) return "";
  return logged.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

export function toPantryItem(row: PantryRow): PantryItem {
  const meta = pantryItemMeta(row.name);
  const qty = formatQty(row.quantity, row.unit);
  const expiresIn = expiresInLabel(row.expires_at);
  return {
    id: row.id,
    name: row.name,
    emoji: meta.emoji,
    category: asCategory(row.category, row.name),
    ...(qty ? { qty } : {}),
    status: toPantryStatus(row.status),
    ...(row.expires_at ? { expiresAt: row.expires_at } : {}),
    ...(expiresIn ? { expiresIn } : {}),
  };
}

export function toShoppingItem(row: ShoppingRow): ShoppingItem {
  return {
    id: row.id,
    name: row.name,
    qty: formatQty(row.quantity, row.unit),
    checked: Boolean(row.checked),
  };
}

function toLoggedIngredient(row: IngredientRow): MealLogIngredient {
  const quantity = row.quantity == null || row.quantity === "" ? null : Number(row.quantity);
  const grams = row.grams == null || row.grams === "" ? null : Number(row.grams);
  const hasQty = quantity != null && Number.isFinite(quantity);
  const hasGrams = grams != null && Number.isFinite(grams) && grams > 0;
  return {
    name: row.name,
    quantity: hasQty ? quantity : null,
    unit: row.unit,
    grams: hasGrams ? grams : null,
    foodId: row.food_id,
    sortOrder: row.sort_order ?? 0,
    includedInNutrition: Boolean(row.food_id && hasGrams),
    ...(!row.food_id ? { excludeReason: "unmatched_food" } : !hasGrams ? { excludeReason: "unknown_grams" } : {}),
  };
}

export function toMealLog(row: MealLogRow): MealLog {
  const meal = firstRel(row.meals);
  const snap = snapshotRecord(row.nutrition_snapshot);
  const snapName = typeof snap["mealName"] === "string" ? snap["mealName"] : "";
  const snapImage = typeof snap["image"] === "string" ? snap["image"] : "";
  const observations = row.meal_log_observations ?? [];
  const feelings: string[] = [];
  const physicalReactions: string[] = [];
  for (const obs of observations) {
    const value = obs.value?.trim();
    if (!value) continue;
    const type = (obs.observation_type ?? "").toLowerCase();
    if (type === "physical" || type === "physical_reaction") physicalReactions.push(value);
    else feelings.push(value);
  }

  const ingredients = (row.meal_log_ingredients ?? [])
    .slice()
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
    .map(toLoggedIngredient);
  const amount = toMealAmount(row.amount_eaten);
  const nutritionEstimate = estimateFromSnapshot(snap, amount, ingredients);

  return {
    id: row.id,
    loggedAt: row.logged_at,
    mealName: meal?.name?.trim() || snapName.trim() || "Logged meal",
    image: meal?.image_url || snapImage || "",
    dateLabel: dateLabel(row.logged_at),
    timeLabel: timeLabel(row.logged_at),
    amount,
    reaction: toMealReaction(row.acceptance),
    feelings,
    ...(physicalReactions.length ? { physicalReactions } : {}),
    ...(row.notes?.trim() ? { notes: row.notes.trim() } : {}),
    ...(ingredients.length ? { ingredients } : {}),
    ...(nutritionEstimate ? { nutritionEstimate } : {}),
  };
}

function toIntroduction(row: IntroductionRow): FoodIntroductionView {
  const food = firstRel(row.foods);

  return {
    id: row.id,
    foodId: row.food_id,
    name: food?.name?.trim() || row.name.trim(),
    introducedAt: row.introduced_at,
    status: row.status,
    image: food?.image_url ?? null,
  };
}

function pantryInsertRow(
  userId: string,
  babyId: string,
  item: PantryItem,
  foodId: string | null,
) {
  const parsed = parseQty(item.qty);
  return {
    user_id: userId,
    baby_id: babyId,
    food_id: foodId,
    name: item.name,
    category: item.category,
    quantity: parsed.quantity,
    unit: parsed.unit,
    status: fromPantryStatus(item.status),
    expires_at: item.expiresAt ?? null,
  };
}

async function foodIdsForNames(
  names: string[],
  catalog: { id: string; name: string }[],
): Promise<Map<string, string>> {
  const foodIdByName = new Map<string, string>();
  for (const name of names) {
    const { matched } = matchCatalogFoods([name], catalog);
    const foodId = matched[0]?.foodId;
    if (foodId) foodIdByName.set(name.toLowerCase(), foodId);
  }
  return foodIdByName;
}

export async function loadHousehold(userId: string, babyId: string): Promise<HouseholdState> {
  const supabase = getSupabaseClient();

  const [pantryRes, shoppingRes, logsRes, introRes] = await Promise.all([
    supabase
      .from("pantry_items")
      .select("id, name, food_id, category, quantity, unit, status, expires_at")
      .eq("user_id", userId)
      .eq("baby_id", babyId)
      .order("created_at", { ascending: true }),
    supabase
      .from("shopping_items")
      .select("id, name, quantity, unit, checked")
      .eq("user_id", userId)
      .eq("baby_id", babyId)
      .order("created_at", { ascending: true }),
    supabase
      .from("meal_logs")
      .select(
        "id, logged_at, amount_eaten, acceptance, notes, nutrition_snapshot, meals ( name, image_url ), meal_log_observations ( observation_type, value ), meal_log_ingredients ( food_id, name, quantity, unit, grams, sort_order )",
      )
      .eq("user_id", userId)
      .eq("baby_id", babyId)
      .order("logged_at", { ascending: false }),
    supabase
      .from("food_introductions")
      .select("id, food_id, name, introduced_at, status")
      .eq("user_id", userId)
      .eq("baby_id", babyId)
      .order("introduced_at", { ascending: true }),
  ]);

  throwIfError(pantryRes.error, "Couldn't load your pantry.");
  throwIfError(shoppingRes.error, "Couldn't load your shopping list.");
  throwIfError(logsRes.error, "Couldn't load your meal logs.");
  throwIfError(introRes.error, "Couldn't load food introductions.");

  const introRows = (introRes.data ?? []) as IntroductionRow[];
  const foodIds = introRows.map((row) => row.food_id).filter((id): id is string => Boolean(id));
  let foodById = new Map<string, { name: string; image_url: string | null }>();
  if (foodIds.length > 0) {
    const foodsRes = await supabase.from("foods").select("id, name, image_url").in("id", foodIds);
    throwIfError(foodsRes.error, "Couldn't load the food catalog.");
    foodById = new Map(
      (foodsRes.data ?? []).map((row) => [String(row.id), { name: String(row.name), image_url: (row.image_url as string | null) ?? null }]),
    );
  }

  return {
    pantry: ((pantryRes.data ?? []) as PantryRow[]).map(toPantryItem),
    shoppingList: ((shoppingRes.data ?? []) as ShoppingRow[]).map(toShoppingItem),
    mealLogs: ((logsRes.data ?? []) as MealLogRow[]).map(toMealLog),
    introductions: introRows.map((row) => {
      const food = row.food_id ? foodById.get(row.food_id) : undefined;
      return toIntroduction({
        ...row,
        foods: food ? { id: row.food_id ?? "", name: food.name, image_url: food.image_url } : null,
      });
    }),
  };
}

export async function loadFoodCatalog(): Promise<FoodCatalogState> {
  const supabase = getSupabaseClient();
  const [foodsRes, measuresRes] = await Promise.all([
    supabase.from("foods").select("id, name, nutrition").eq("is_active", true).order("name", { ascending: true }),
    supabase.from("food_measures").select("food_id, label, grams"),
  ]);
  throwIfError(foodsRes.error, "Couldn't load the food catalog.");
  throwIfError(measuresRes.error, "Couldn't load food measures.");
  return {
    foods: ((foodsRes.data ?? []) as CatalogFood[]).map((row) => ({
      id: String(row.id),
      name: String(row.name),
      nutrition: row.nutrition,
    })),
    measures: ((measuresRes.data ?? []) as CatalogMeasure[]).map((row) => ({
      food_id: String(row.food_id),
      label: String(row.label),
      grams: row.grams,
    })),
  };
}

export async function insertPantryItems(
  userId: string,
  babyId: string,
  items: PantryItem[],
  catalog: { id: string; name: string }[] = [],
): Promise<PantryItem[]> {
  if (items.length === 0) return [];
  const foodIdByName = await foodIdsForNames(
    items.map((item) => item.name),
    catalog,
  );
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("pantry_items")
    .insert(
      items.map((item) =>
        pantryInsertRow(userId, babyId, item, foodIdByName.get(item.name.toLowerCase()) ?? null),
      ),
    )
    .select("id, name, food_id, category, quantity, unit, status, expires_at");

  throwIfError(error, "Couldn't save pantry items.");
  const saved = ((data ?? []) as PantryRow[]).map(toPantryItem);
  if (items.length > 0 && saved.length === 0) {
    throw new Error("Couldn't save pantry items.");
  }
  return saved;
}

export async function persistOnboardingPantry(
  userId: string,
  babyId: string,
  items: PantryItem[],
  catalog: { id: string; name: string }[],
): Promise<PantryItem[]> {
  return insertPantryItems(userId, babyId, items, catalog);
}

export async function deletePantryItem(userId: string, babyId: string, id: string): Promise<void> {
  const supabase = getSupabaseClient();
  const { error } = await supabase
    .from("pantry_items")
    .delete()
    .eq("id", id)
    .eq("user_id", userId)
    .eq("baby_id", babyId);
  throwIfError(error, "Couldn't remove that pantry item.");
}

export async function updatePantryItem(
  userId: string,
  babyId: string,
  id: string,
  patch: Partial<PantryItem>,
): Promise<PantryItem> {
  const update: {
    name?: string;
    category?: PantryCategory;
    quantity?: number | null;
    unit?: string | null;
    status?: string;
    expires_at?: string | null;
  } = {};

  if (patch.name !== undefined) {
    update.name = patch.name.trim();
  }

  if (patch.category !== undefined) {
    update.category = patch.category;
  }

  if (patch.qty !== undefined) {
    const parsed = parseQty(patch.qty);
    update.quantity = parsed.quantity;
    update.unit = parsed.unit;
  }

  if (patch.status !== undefined) {
    update.status = fromPantryStatus(patch.status);
  }

  if (patch.expiresAt !== undefined) {
    update.expires_at = patch.expiresAt || null;
  }

  const supabase = getSupabaseClient();

  const { data, error } = await supabase
    .from("pantry_items")
    .update(update)
    .eq("id", id)
    .eq("user_id", userId)
    .eq("baby_id", babyId)
    .select("id, name, food_id, category, quantity, unit, status, expires_at")
    .single();

  throwIfError(error, "Couldn't update that pantry item.");

  if (!data) {
    throw new Error("Couldn't update that pantry item.");
  }

  return toPantryItem(data as PantryRow);
}

export async function insertShoppingItem(
  userId: string,
  babyId: string,
  name: string,
): Promise<ShoppingItem> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("shopping_items")
    .insert({
      user_id: userId,
      baby_id: babyId,
      name,
      quantity: null,
      unit: null,
      checked: false,
    })
    .select("id, name, quantity, unit, checked")
    .single();
  throwIfError(error, "Couldn't add that shopping item.");
  if (!data) throw new Error("Couldn't add that shopping item.");
  return toShoppingItem(data as ShoppingRow);
}

export async function deleteShoppingItem(userId: string, babyId: string, id: string): Promise<void> {
  const supabase = getSupabaseClient();
  const { error } = await supabase
    .from("shopping_items")
    .delete()
    .eq("id", id)
    .eq("user_id", userId)
    .eq("baby_id", babyId);
  throwIfError(error, "Couldn't remove that shopping item.");
}

export async function setShoppingChecked(
  userId: string,
  babyId: string,
  id: string,
  checked: boolean,
): Promise<void> {
  const supabase = getSupabaseClient();
  const { error } = await supabase
    .from("shopping_items")
    .update({ checked, updated_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", userId)
    .eq("baby_id", babyId);
  throwIfError(error, "Couldn't update that shopping item.");
}

const MASS_UNITS: Record<string, number> = {
  mg: 0.001,
  g: 1,
  gm: 1,
  gram: 1,
  grams: 1,
  kg: 1000,
  kgs: 1000,
  kilo: 1000,
  kilos: 1000,
};

const VOLUME_UNITS: Record<string, number> = {
  ml: 1,
  milliliter: 1,
  milliliters: 1,
  l: 1000,
  litre: 1000,
  litres: 1000,
  liter: 1000,
  liters: 1000,
};

const COUNT_UNITS = new Set(["pc", "pcs", "piece", "pieces", "item", "items"]);

function normalizeFoodName(value: string): string {
  return value
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

function normalizeUnit(value: string | null | undefined): string | null {
  const unit = value?.trim().toLowerCase();
  return unit ? unit.replace(/\./g, "") : null;
}

function quantityInBaseUnit(quantity: number, unit: string | null): { kind: "mass" | "volume" | "count" | "other"; value: number } {
  const normalized = normalizeUnit(unit);
  if (normalized && MASS_UNITS[normalized] !== undefined) {
    return { kind: "mass", value: quantity * MASS_UNITS[normalized] };
  }
  if (normalized && VOLUME_UNITS[normalized] !== undefined) {
    return { kind: "volume", value: quantity * VOLUME_UNITS[normalized] };
  }
  if (!normalized || COUNT_UNITS.has(normalized)) {
    return { kind: "count", value: quantity };
  }
  return { kind: "other", value: quantity };
}

function convertQuantity(
  quantity: number,
  fromUnit: string | null,
  toUnit: string | null,
): number | null {
  const from = quantityInBaseUnit(quantity, fromUnit);
  const to = quantityInBaseUnit(1, toUnit);
  if (from.kind !== to.kind) return null;
  if (from.kind === "other") {
    const fromNormalized = normalizeUnit(fromUnit);
    const toNormalized = normalizeUnit(toUnit);
    return fromNormalized === toNormalized ? quantity : null;
  }
  return from.value / to.value;
}

function lowThreshold(unit: string | null): number | null {
  const normalized = normalizeUnit(unit);
  if (normalized && MASS_UNITS[normalized] !== undefined) return 100 / MASS_UNITS[normalized];
  if (normalized && VOLUME_UNITS[normalized] !== undefined) return 100 / VOLUME_UNITS[normalized];
  if (!normalized || COUNT_UNITS.has(normalized)) return 1;
  return null;
}

export type PantryMealSyncResult = {
  updated: PantryItem[];
  removedIds: string[];
};

/** Deduct the explicitly logged ingredient quantities from the baby's pantry. */
export async function syncPantryAfterMeal(
  userId: string,
  babyId: string,
  ingredients: MealLogIngredient[] = [],
): Promise<PantryMealSyncResult> {
  const usableIngredients = ingredients.filter(
    (ingredient) =>
      ingredient.name.trim() &&
      ((ingredient.quantity != null && Number.isFinite(Number(ingredient.quantity))) ||
        (ingredient.grams != null && Number.isFinite(Number(ingredient.grams)))),
  );
  if (usableIngredients.length === 0) return { updated: [], removedIds: [] };

  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("pantry_items")
    .select("id, name, food_id, category, quantity, unit, status, expires_at")
    .eq("user_id", userId)
    .eq("baby_id", babyId)
    .order("created_at", { ascending: true });

  throwIfError(error, "Couldn't sync pantry after the meal.");

  const rows = ((data ?? []) as PantryRow[]).slice();
  const updated: PantryItem[] = [];
  const removedIds: string[] = [];
  for (const ingredient of usableIngredients) {
    const ingredientName = normalizeFoodName(ingredient.name);
    const ingredientFoodId = ingredient.foodId?.trim() || null;
    const row =
      (ingredientFoodId
        ? rows.find((candidate) => candidate.food_id === ingredientFoodId)
        : undefined) ??
      rows.find((candidate) => normalizeFoodName(candidate.name) === ingredientName);
    if (!row) continue;

    const pantryQuantity = row.quantity == null || row.quantity === "" ? null : Number(row.quantity);
    if (pantryQuantity == null || !Number.isFinite(pantryQuantity)) continue;

    let deduction: number | null = null;
    const ingredientQuantity =
      ingredient.quantity == null ? null : Number(ingredient.quantity);
    const ingredientUnit = normalizeUnit(ingredient.unit);
    const pantryUnit = normalizeUnit(row.unit);

    if (ingredientQuantity != null && Number.isFinite(ingredientQuantity)) {
      deduction = convertQuantity(ingredientQuantity, ingredientUnit, pantryUnit);
    }

    if (deduction == null && ingredient.grams != null && Number.isFinite(Number(ingredient.grams))) {
      deduction = convertQuantity(Number(ingredient.grams), "g", pantryUnit);
    }

    if (deduction == null || deduction <= 0) continue;

    const nextQuantity = Math.max(0, pantryQuantity - deduction);

    if (nextQuantity <= 0) {
      const { error: deleteError } = await supabase
        .from("pantry_items")
        .delete()
        .eq("id", row.id)
        .eq("user_id", userId)
        .eq("baby_id", babyId);
      throwIfError(deleteError, "Couldn't remove a used-up pantry item.");
      removedIds.push(row.id);
      continue;
    }

    const threshold = lowThreshold(pantryUnit);
    const nextStatus = threshold != null && nextQuantity <= threshold ? "low" : row.status ?? "available";
    const { data: saved, error: updateError } = await supabase
      .from("pantry_items")
      .update({ quantity: Number(nextQuantity.toFixed(3)), unit: row.unit, status: nextStatus })
      .eq("id", row.id)
      .eq("user_id", userId)
      .eq("baby_id", babyId)
      .select("id, name, food_id, category, quantity, unit, status, expires_at")
      .single();
    throwIfError(updateError, "Couldn't update pantry after the meal.");
    if (!saved) continue;

    const savedItem = toPantryItem(saved as PantryRow);
    updated.push(savedItem);
    const rowIndex = rows.findIndex((candidate) => candidate.id === row.id);
    if (rowIndex >= 0) rows[rowIndex] = saved as PantryRow;
  }

  return { updated, removedIds };
}

export async function persistMealLog(
  userId: string,
  babyId: string,
  log: MealLog,
): Promise<MealLog> {
  const supabase = getSupabaseClient();
  const estimate = log.nutritionEstimate;

  const snapshot: Json = estimate
    ? (JSON.parse(
        JSON.stringify(
          snapshotFromEstimate(
            log.mealName,
            log.image || undefined,
            estimate,
          ),
        ),
      ) as Json)
    : {
        mealName: log.mealName,
        ...(log.image ? { image: log.image } : {}),
      };

  const { data, error } = await supabase
    .from("meal_logs")
    .insert({
      user_id: userId,
      baby_id: babyId,
      meal_id: log.mealId ?? null,
      logged_at: new Date().toISOString(),
      amount_eaten: log.amount,
      acceptance: log.reaction,
      notes: log.notes ?? null,
      nutrition_snapshot: snapshot,
    })
    .select("id, logged_at, amount_eaten, acceptance, notes, nutrition_snapshot")
    .single();

  throwIfError(error, "Couldn't save that meal log.");
  if (!data) throw new Error("Couldn't save that meal log.");

  const observations: { type: string; value: string }[] = [
    ...log.feelings.map((value) => ({ type: "feeling", value })),
    ...(log.physicalReactions ?? []).map((value) => ({
      type: "physical",
      value,
    })),
  ].filter((row) => row.value.trim());

  if (observations.length > 0) {
    const { error: obsError } = await supabase
      .from("meal_log_observations")
      .insert(
        observations.map((row) => ({
          user_id: userId,
          meal_log_id: data.id,
          observation_type: row.type,
          value: row.value,
        })),
      );

    throwIfError(
      obsError,
      "Meal was saved, but observations could not be stored.",
    );
  }

  const ingredientLines = (log.ingredients ?? []).filter(
    (row) => row.name.trim(),
  );

  if (ingredientLines.length > 0) {
    const { error: ingredientError } = await supabase
      .from("meal_log_ingredients")
      .insert(
        ingredientLines.map((row, index) => ({
          user_id: userId,
          baby_id: babyId,
          meal_log_id: data.id,
          food_id: row.foodId || null,
          name: row.name.trim(),
          quantity: row.quantity,
          unit: row.unit,
          grams: row.grams,
          sort_order: row.sortOrder ?? index,
        })),
      );

    throwIfError(
      ingredientError,
      "Meal was saved, but ingredients could not be stored.",
    );
  }

  return {
    ...toMealLog({
      ...(data as MealLogRow),
      meal_log_observations: observations.map((row) => ({
        observation_type: row.type,
        value: row.value,
      })),
      meal_log_ingredients: ingredientLines.map((row, index) => ({
        food_id: row.foodId,
        name: row.name,
        quantity: row.quantity,
        unit: row.unit,
        grams: row.grams,
        sort_order: row.sortOrder ?? index,
      })),
    }),
    mealId: log.mealId ?? null,
  };
}

export async function deleteMealLog(
  userId: string,
  babyId: string,
  id: string,
): Promise<void> {
  const supabase = getSupabaseClient();

  const { error: observationsError } = await supabase
    .from("meal_log_observations")
    .delete()
    .eq("meal_log_id", id)
    .eq("user_id", userId);

  throwIfError(
    observationsError,
    "Couldn't remove the meal observations.",
  );

  const { error: ingredientsError } = await supabase
    .from("meal_log_ingredients")
    .delete()
    .eq("meal_log_id", id)
    .eq("user_id", userId)
    .eq("baby_id", babyId);

  throwIfError(
    ingredientsError,
    "Couldn't remove the meal ingredients.",
  );

  const { error } = await supabase
    .from("meal_logs")
    .delete()
    .eq("id", id)
    .eq("user_id", userId)
    .eq("baby_id", babyId);

  throwIfError(error, "Couldn't remove that meal log.");
}

export async function loadReminders(
  userId: string,
  babyId: string,
): Promise<Reminder[]> {
  const supabase = getSupabaseClient();

  const { data, error } = await supabase
    .from("reminders")
    .select(
      "id, title, description, reminder_date, reminder_time, type, completed",
    )
    .eq("user_id", userId)
    .eq("baby_id", babyId)
    .order("reminder_date", { ascending: true })
    .order("reminder_time", { ascending: true });

  throwIfError(error, "Couldn't load your reminders.");

  return ((data ?? []) as ReminderRow[]).map(toReminder);
}

export async function insertReminder(
  userId: string,
  babyId: string,
  reminder: Omit<Reminder, "id">,
): Promise<Reminder> {
  const supabase = getSupabaseClient();

  const { data, error } = await supabase
    .from("reminders")
    .insert({
      user_id: userId,
      baby_id: babyId,
      title: reminder.title,
      description: reminder.sub || null,
      reminder_date: reminder.dueDate ?? new Date().toISOString().slice(0, 10),
      reminder_time: reminder.time
        ? new Date(`1970-01-01 ${reminder.time}`).toTimeString().slice(0, 8)
        : null,
      type: reminder.source === "ira" ? "ira" : reminder.category ?? "Routine",
      completed: reminder.done,
    })
    .select(
      "id, title, description, reminder_date, reminder_time, type, completed",
    )
    .single();

  throwIfError(error, "Couldn't save that reminder.");

  if (!data) throw new Error("Couldn't save that reminder.");

  return toReminder(data as ReminderRow);
}

export async function updateReminder(
  userId: string,
  babyId: string,
  id: string,
  patch: Partial<Reminder>,
): Promise<Reminder> {
  const supabase = getSupabaseClient();

  const update: {
    title?: string;
    description?: string | null;
    reminder_date?: string;
    reminder_time?: string | null;
    type?: string;
    completed?: boolean;
  } = {};

  if (patch.title !== undefined) {
    update.title = patch.title;
  }

  if (patch.sub !== undefined) {
    update.description = patch.sub || null;
  }

  if (patch.dueDate !== undefined) {
    update.reminder_date = patch.dueDate;
  }

  if (patch.time !== undefined) {
    update.reminder_time = patch.time
      ? new Date(`1970-01-01 ${patch.time}`)
          .toTimeString()
          .slice(0, 8)
      : null;
  }

  if (patch.category !== undefined) {
    update.type = patch.category;
  }

  if (patch.done !== undefined) {
    update.completed = patch.done;
  }

  const { data, error } = await supabase
    .from("reminders")
    .update(update)
    .eq("id", id)
    .eq("user_id", userId)
    .eq("baby_id", babyId)
    .select(
      "id, title, description, reminder_date, reminder_time, type, completed",
    )
    .single();

  throwIfError(error, "Couldn't update that reminder.");

  if (!data) {
    throw new Error("Couldn't update that reminder.");
  }

  return toReminder(data as ReminderRow);
}

export async function deleteReminder(
  userId: string,
  babyId: string,
  id: string,
): Promise<void> {
  const supabase = getSupabaseClient();

  const { error } = await supabase
    .from("reminders")
    .delete()
    .eq("id", id)
    .eq("user_id", userId)
    .eq("baby_id", babyId);

  throwIfError(error, "Couldn't remove that reminder.");
}

// =========================================================
// IRA CONVERSATIONS / MESSAGES
// =========================================================

export type IraConversation = {
  id: string;
  userId: string;
  babyId: string;
  title: string | null;
  topic: string | null;
  createdAt: string;
  updatedAt: string;
};

export type IraMessage = {
  id: string;
  conversationId: string;
  userId: string;
  babyId: string;
  role: "user" | "ira";
  content: string;
  createdAt: string;
};

type IraConversationRow = {
  id: string;
  user_id: string;
  baby_id: string;
  title: string | null;
  topic: string | null;
  created_at: string;
  updated_at: string;
};

type IraMessageRow = {
  id: string;
  conversation_id: string;
  user_id: string;
  baby_id: string;
  role: "user" | "ira";
  content: string;
  created_at: string;
};

function toIraConversation(row: IraConversationRow): IraConversation {
  return {
    id: row.id,
    userId: row.user_id,
    babyId: row.baby_id,
    title: row.title,
    topic: row.topic,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function toIraMessage(row: IraMessageRow): IraMessage {
  return {
    id: row.id,
    conversationId: row.conversation_id,
    userId: row.user_id,
    babyId: row.baby_id,
    role: row.role,
    content: row.content,
    createdAt: row.created_at,
  };
}

/**
 * Load the user's most recent Ira conversation for this baby.
 * If none exists, create the first one.
 */
export async function getOrCreateIraConversation(
  userId: string,
  babyId: string,
): Promise<IraConversation> {
  const supabase = getSupabaseClient();

  const { data, error } = await supabase
    .from("ira_conversations")
    .select("id, user_id, baby_id, title, topic, created_at, updated_at")
    .eq("user_id", userId)
    .eq("baby_id", babyId)
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  throwIfError(error, "Couldn't load Ira's conversation.");

  if (data) {
    return toIraConversation(data as IraConversationRow);
  }

  const { data: created, error: createError } = await supabase
    .from("ira_conversations")
    .insert({
      user_id: userId,
      baby_id: babyId,
      title: "Ira",
      topic: null,
    })
    .select("id, user_id, baby_id, title, topic, created_at, updated_at")
    .single();

  throwIfError(createError, "Couldn't create Ira's conversation.");

  if (!created) {
    throw new Error("Couldn't create Ira's conversation.");
  }

  return toIraConversation(created as IraConversationRow);
}

/**
 * Load messages belonging to one Ira conversation.
 */
export async function loadIraMessages(
  userId: string,
  babyId: string,
  conversationId: string,
  limit = 30,
): Promise<IraMessage[]> {
  const supabase = getSupabaseClient();

  const { data, error } = await supabase
    .from("ira_messages")
    .select(
      "id, conversation_id, user_id, baby_id, role, content, created_at",
    )
    .eq("user_id", userId)
    .eq("baby_id", babyId)
    .eq("conversation_id", conversationId)
    .order("created_at", { ascending: false })
    .limit(limit);

  throwIfError(error, "Couldn't load Ira's conversation.");

  return ((data ?? []) as IraMessageRow[])
    .reverse()
    .map(toIraMessage);
}

/**
 * Save one message in the current Ira conversation.
 */
export async function saveIraMessage(
  userId: string,
  babyId: string,
  conversationId: string,
  role: "user" | "ira",
  content: string,
): Promise<IraMessage> {
  const trimmed = content.trim();

  if (!trimmed) {
    throw new Error("Ira message cannot be empty.");
  }

  const supabase = getSupabaseClient();

  const { data, error } = await supabase
    .from("ira_messages")
    .insert({
      conversation_id: conversationId,
      user_id: userId,
      baby_id: babyId,
      role,
      content: trimmed,
    })
    .select(
      "id, conversation_id, user_id, baby_id, role, content, created_at",
    )
    .single();

  throwIfError(error, "Couldn't save Ira's message.");

  if (!data) {
    throw new Error("Couldn't save Ira's message.");
  }

  // Keep the conversation's updated_at current.
  const { error: conversationError } = await supabase
    .from("ira_conversations")
    .update({ updated_at: new Date().toISOString() })
    .eq("id", conversationId)
    .eq("user_id", userId)
    .eq("baby_id", babyId);

  throwIfError(
    conversationError,
    "Message was saved, but the conversation could not be updated.",
  );

  return toIraMessage(data as IraMessageRow);
}

/**
 * Update the conversation title/topic when we have useful context.
 */
export async function updateIraConversation(
  userId: string,
  babyId: string,
  conversationId: string,
  patch: {
    title?: string | null;
    topic?: string | null;
  },
): Promise<IraConversation> {
  const supabase = getSupabaseClient();

  const update: {
    title?: string | null;
    topic?: string | null;
    updated_at: string;
  } = {
    updated_at: new Date().toISOString(),
  };

  if (patch.title !== undefined) {
    update.title = patch.title;
  }

  if (patch.topic !== undefined) {
    update.topic = patch.topic;
  }

  const { data, error } = await supabase
    .from("ira_conversations")
    .update(update)
    .eq("id", conversationId)
    .eq("user_id", userId)
    .eq("baby_id", babyId)
    .select("id, user_id, baby_id, title, topic, created_at, updated_at")
    .single();

  throwIfError(error, "Couldn't update Ira's conversation.");

  if (!data) {
    throw new Error("Couldn't update Ira's conversation.");
  }

  return toIraConversation(data as IraConversationRow);
}

// =========================================================
// IRA LONG-TERM MEMORIES
// =========================================================

export type IraMemoryType =
  | "preference"
  | "dislike"
  | "temporary_context"
  | "feeding_observation"
  | "planning_preference";

export type IraMemory = {
  id: string;
  userId: string;
  babyId: string;
  memoryType: IraMemoryType;
  subject: string | null;
  value: string;
  confidence: number | null;
  sourceMessageId: string | null;
  active: boolean;
  expiresAt: string | null;
  createdAt: string;
  updatedAt: string;
};

type IraMemoryRow = {
  id: string;
  user_id: string;
  baby_id: string;
  memory_type: string;
  subject: string | null;
  value: string;
  confidence: number | null;
  source_message_id: string | null;
  active: boolean;
  expires_at: string | null;
  created_at: string;
  updated_at: string;
};

function toIraMemory(row: IraMemoryRow): IraMemory {
  return {
    id: row.id,
    userId: row.user_id,
    babyId: row.baby_id,
    memoryType: row.memory_type as IraMemoryType,
    subject: row.subject,
    value: row.value,
    confidence: row.confidence,
    sourceMessageId: row.source_message_id,
    active: row.active,
    expiresAt: row.expires_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/**
 * Load active memories that have not expired.
 *
 * Canonical feeding/safety facts should continue to come from the
 * application's real tables. These memories are for useful conversational
 * preferences and context.
 */
export async function loadIraMemories(
  userId: string,
  babyId: string,
): Promise<IraMemory[]> {
  const supabase = getSupabaseClient();

  const now = new Date().toISOString();

  const { data, error } = await supabase
    .from("ira_memories")
    .select(
      [
        "id",
        "user_id",
        "baby_id",
        "memory_type",
        "subject",
        "value",
        "confidence",
        "source_message_id",
        "active",
        "expires_at",
        "created_at",
        "updated_at",
      ].join(","),
    )
    .eq("user_id", userId)
    .eq("baby_id", babyId)
    .eq("active", true)
    .or(`expires_at.is.null,expires_at.gt.${now}`)
    .order("updated_at", { ascending: false });

  throwIfError(error, "Couldn't load Ira's memories.");

  return ((data ?? []) as unknown as IraMemoryRow[]).map(toIraMemory);
}

/**
 * Save a new memory or update the existing active memory for the same
 * memory type + subject.
 *
 * We intentionally do not create a unique database constraint here because
 * memory subjects may evolve over time.
 */
export async function saveIraMemory(
  userId: string,
  babyId: string,
  memory: {
    memoryType: IraMemoryType;
    subject?: string | null;
    value: string;
    confidence?: number | null;
    sourceMessageId?: string | null;
    expiresAt?: string | null;
  },
): Promise<IraMemory> {
  const value = memory.value.trim();

  if (!value) {
    throw new Error("Ira memory cannot be empty.");
  }

  const subject = memory.subject?.trim() || null;
  const supabase = getSupabaseClient();

  // Look for the current memory about the same subject.
  let existingQuery = supabase
    .from("ira_memories")
    .select(
      [
        "id",
        "user_id",
        "baby_id",
        "memory_type",
        "subject",
        "value",
        "confidence",
        "source_message_id",
        "active",
        "expires_at",
        "created_at",
        "updated_at",
      ].join(","),
    )
    .eq("user_id", userId)
    .eq("baby_id", babyId)
    .eq("memory_type", memory.memoryType)
    .eq("active", true);

  if (subject) {
    existingQuery = existingQuery.ilike("subject", subject);
  } else {
    existingQuery = existingQuery.is("subject", null);
  }

  const { data: existingData, error: existingError } =
    await existingQuery
      .order("updated_at", { ascending: false })
      .limit(1)
      .maybeSingle();

  throwIfError(existingError, "Couldn't check Ira's existing memory.");

  const payload = {
    user_id: userId,
    baby_id: babyId,
    memory_type: memory.memoryType,
    subject,
    value,
    confidence:
      memory.confidence == null
        ? null
        : Math.max(0, Math.min(1, memory.confidence)),
    source_message_id: memory.sourceMessageId ?? null,
    active: true,
    expires_at: memory.expiresAt ?? null,
    updated_at: new Date().toISOString(),
  };

  if (existingData) {
    const { data, error } = await supabase
      .from("ira_memories")
      .update(payload)
      .eq(
  "id",
  (existingData as unknown as { id: string }).id,
)
      .eq("user_id", userId)
      .eq("baby_id", babyId)
      .select(
        [
          "id",
          "user_id",
          "baby_id",
          "memory_type",
          "subject",
          "value",
          "confidence",
          "source_message_id",
          "active",
          "expires_at",
          "created_at",
          "updated_at",
        ].join(","),
      )
      .single();

    throwIfError(error, "Couldn't update Ira's memory.");

    if (!data) {
      throw new Error("Couldn't update Ira's memory.");
    }

    return toIraMemory(data as unknown as IraMemoryRow);
  }

  const { data, error } = await supabase
    .from("ira_memories")
    .insert({
      ...payload,
      created_at: new Date().toISOString(),
    })
    .select(
      [
        "id",
        "user_id",
        "baby_id",
        "memory_type",
        "subject",
        "value",
        "confidence",
        "source_message_id",
        "active",
        "expires_at",
        "created_at",
        "updated_at",
      ].join(","),
    )
    .single();

  throwIfError(error, "Couldn't save Ira's memory.");

  if (!data) {
    throw new Error("Couldn't save Ira's memory.");
  }

  return toIraMemory(data as unknown as IraMemoryRow);
}

/**
 * Deactivate a memory without deleting its history.
 */
export async function deactivateIraMemory(
  userId: string,
  babyId: string,
  memoryId: string,
): Promise<void> {
  const supabase = getSupabaseClient();

  const { error } = await supabase
    .from("ira_memories")
    .update({
      active: false,
      updated_at: new Date().toISOString(),
    })
    .eq("id", memoryId)
    .eq("user_id", userId)
    .eq("baby_id", babyId);

  throwIfError(error, "Couldn't deactivate Ira's memory.");
}