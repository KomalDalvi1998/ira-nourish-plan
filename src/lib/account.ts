import anviAvatar from "@/assets/brand/anvi-avatar.jpg";
import { shortAge } from "@/lib/baby";
import type { BabyGender, BabyProfile, OnboardingDraft } from "@/lib/types";

import { parsePantryText } from "./ai/pantry-parser";
import { matchCatalogFoods } from "./food-match";
import { emptyHousehold, loadHousehold, persistOnboardingPantry, type HouseholdState } from "./household";
import { getSupabaseClient } from "./supabase/client";
import type { BabyProfileRow, Json, ProfileRow } from "./supabase/database";
import { describeDataError } from "./supabase/errors";
import type { PantryItem } from "./types";

export type DietaryExtras = {
  feedingGoals: string[];
  likes: string[];
  dislikes: string[];
  foodsIntroduced: string[];
  birthWeightKg: number | null;
};

export type OnboardingSaveResult = {
  baby: BabyProfile;
  profileName: string;
  savedIntroductions: number;
  unmatchedFoods: string[];
  pantry: PantryItem[];
};

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
}

function asNumber(value: unknown): number | null {
  if (value == null || value === "") return null;
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : null;
}

function parseGender(value: string | null): BabyGender {
  if (value === "Girl" || value === "Boy" || value === "Not shared") return value;
  return "Not shared";
}

export function parseDietaryExtras(value: Json | undefined): DietaryExtras {
  if (Array.isArray(value)) {
    return {
      feedingGoals: asStringArray(value),
      likes: [],
      dislikes: [],
      foodsIntroduced: [],
      birthWeightKg: null,
    };
  }

  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    return {
      feedingGoals: asStringArray(record["feedingGoals"]),
      likes: asStringArray(record["likes"]),
      dislikes: asStringArray(record["dislikes"]),
      foodsIntroduced: asStringArray(record["foodsIntroduced"]),
      birthWeightKg: asNumber(record["birthWeightKg"]),
    };
  }

  return {
    feedingGoals: [],
    likes: [],
    dislikes: [],
    foodsIntroduced: [],
    birthWeightKg: null,
  };
}

export function toBabyProfile(
  row: BabyProfileRow,
  parentName: string,
  extras?: DietaryExtras,
): BabyProfile {
  const parsed = extras ?? parseDietaryExtras(row.dietary_restrictions);
  return {
    id: row.id,
    name: row.name,
    parentName,
    birthDate: row.birth_date,
    ageLabel: shortAge(row.birth_date),
    stage: row.feeding_stage ?? "",
    avatar: anviAvatar,
    gender: parseGender(row.gender),
    weightKg: asNumber(row.weight_kg),
    birthWeightKg: parsed.birthWeightKg,
    likes: parsed.likes,
    dislikes: parsed.dislikes,
    allergies: asStringArray(row.allergies),
    feedingGoals: parsed.feedingGoals,
    foodsIntroduced: parsed.foodsIntroduced,
  };
}

export function emptyBabyProfile(): BabyProfile {
  return {
    id: "",
    name: "",
    parentName: "",
    birthDate: "",
    ageLabel: "",
    stage: "",
    avatar: anviAvatar,
    gender: "Not shared",
    weightKg: null,
    birthWeightKg: null,
    likes: [],
    dislikes: [],
    allergies: [],
    feedingGoals: [],
    foodsIntroduced: [],
  };
}

function throwIfError(error: unknown, fallback: string): void {
  if (error) throw new Error(describeDataError(error, fallback));
}

export async function ensureProfile(userId: string, fullName?: string | null): Promise<ProfileRow> {
  const supabase = getSupabaseClient();
  const { data: existing, error: selectError } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();
  throwIfError(selectError, "Couldn't load your profile.");

  if (existing) {
    const nextName = fullName?.trim();
    if (nextName && !existing.full_name) {
      const { data: updated, error: updateError } = await supabase
        .from("profiles")
        .update({ full_name: nextName, updated_at: new Date().toISOString() })
        .eq("id", userId)
        .select("*")
        .single();
      throwIfError(updateError, "Couldn't update your profile.");
      return updated ?? { ...existing, full_name: nextName };
    }
    return existing;
  }

  const { data: created, error: insertError } = await supabase
    .from("profiles")
    .insert({ id: userId, full_name: fullName?.trim() || null })
    .select("*")
    .single();

  if (insertError) {
    const { data: retry, error: retryError } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .maybeSingle();
    throwIfError(retryError ?? insertError, "Couldn't create your profile.");
    if (retry) return retry;
    throw new Error(describeDataError(insertError, "Couldn't create your profile."));
  }

  if (!created) throw new Error("Couldn't create your profile.");
  return created;
}

export async function loadActiveBaby(
  userId: string,
  parentName: string,
): Promise<BabyProfile | null> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("baby_profiles")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();
  throwIfError(error, "Couldn't load your baby's profile.");
  if (!data) return null;
  return toBabyProfile(data, parentName);
}

export async function loadAccount(
  userId: string,
  fullNameHint?: string | null,
): Promise<{ profile: ProfileRow; baby: BabyProfile | null } & HouseholdState> {
  const profile = await ensureProfile(userId, fullNameHint);
  const parentName = profile.full_name?.trim() || "";
  const baby = await loadActiveBaby(userId, parentName);
  const household = baby ? await loadHousehold(userId, baby.id) : emptyHousehold();
  return { profile, baby, ...household };
}

function dietaryPayload(draft: OnboardingDraft): Json {
  return {
    feedingGoals: draft.feedingGoals,
    likes: draft.likes,
    dislikes: draft.dislikes,
    foodsIntroduced: draft.foodsIntroduced,
    birthWeightKg: draft.birthWeightKg,
  };
}

export async function persistOnboarding(
  userId: string,
  draft: OnboardingDraft,
): Promise<OnboardingSaveResult> {
  const supabase = getSupabaseClient();
  const parentName = draft.parentName.trim();
  const profile = await ensureProfile(userId, parentName || null);

  const { data: existingBaby, error: existingError } = await supabase
    .from("baby_profiles")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();
  throwIfError(existingError, "Couldn't load your baby's profile.");

  let babyRow = existingBaby;
  if (!babyRow) {
    const { data: created, error: babyError } = await supabase
      .from("baby_profiles")
      .insert({
        user_id: userId,
        name: draft.babyName.trim(),
        birth_date: draft.birthDate,
        gender: draft.gender,
        weight_kg: draft.weightKg,
        feeding_stage: draft.stage || null,
        allergies: draft.allergies,
        dietary_restrictions: dietaryPayload(draft),
      })
      .select("*")
      .single();
    throwIfError(babyError, "Couldn't save your baby's profile.");
    babyRow = created;
  } else {
    const { data: updated, error: updateError } = await supabase
      .from("baby_profiles")
      .update({
        name: draft.babyName.trim(),
        birth_date: draft.birthDate,
        gender: draft.gender,
        weight_kg: draft.weightKg,
        feeding_stage: draft.stage || null,
        allergies: draft.allergies,
        dietary_restrictions: dietaryPayload(draft),
        updated_at: new Date().toISOString(),
      })
      .eq("id", babyRow.id)
      .eq("user_id", userId)
      .select("*")
      .single();
    throwIfError(updateError, "Couldn't update your baby's profile.");
    babyRow = updated ?? babyRow;
  }
  if (!babyRow) throw new Error("Couldn't save your baby's profile.");

  let savedIntroductions = 0;
  let unmatchedFoods = [...draft.foodsIntroduced];
  const parsedPantry = draft.pantryText.trim() ? parsePantryText(draft.pantryText).items : [];

  let catalog: { id: string; name: string }[] = [];
  try {
    const { data: foods, error: foodsError } = await supabase.from("foods").select("id, name");
    throwIfError(foodsError, "Couldn't load the food catalog.");
    catalog = (foods ?? []).map((row) => ({
      id: String(row.id),
      name: String(row.name),
    }));
  } catch (error) {
    if (draft.foodsIntroduced.length > 0) throw error;
    catalog = [];
  }

 if (draft.foodsIntroduced.length > 0) {
  const { matched, unmatched } = matchCatalogFoods(
    draft.foodsIntroduced,
    catalog,
  );

  unmatchedFoods = unmatched;

  const { data: existingIntros, error: existingIntroError } = await supabase
    .from("food_introductions")
    .select("food_id, name")
    .eq("user_id", userId)
    .eq("baby_id", babyRow.id);

  throwIfError(existingIntroError, "Couldn't load food introductions.");

  const existingNames = new Set(
    (existingIntros ?? [])
      .map((row) => String(row.name ?? "").trim().toLowerCase())
      .filter(Boolean),
  );

  const existingFoodIds = new Set(
    (existingIntros ?? [])
      .map((row) => row.food_id)
      .filter((id): id is string => typeof id === "string" && id.length > 0),
  );

  const introductionCandidates = [
    ...matched.map((food) => ({
      foodId: food.foodId,
      name: food.name,
    })),
    ...unmatched.map((name) => ({
      foodId: null,
      name: name.trim(),
    })),
  ];

  const seenNames = new Set<string>();
  const toInsert = introductionCandidates.filter((food) => {
    const normalizedName = food.name.trim().toLowerCase();

    if (!normalizedName) return false;
    if (seenNames.has(normalizedName)) return false;
    if (existingNames.has(normalizedName)) return false;

    if (food.foodId && existingFoodIds.has(food.foodId)) return false;

    seenNames.add(normalizedName);
    return true;
  });

  if (toInsert.length > 0) {
    const introducedAt = new Date().toISOString().slice(0, 10);

    const { error: introError } = await supabase
      .from("food_introductions")
      .insert(
        toInsert.map((food) => ({
          user_id: userId,
          baby_id: babyRow.id,
          food_id: food.foodId,
          name: food.name.trim(),
          introduced_at: introducedAt,
          status: "introduced",
        })),
      );

    throwIfError(
      introError,
      "Baby was saved, but food introductions could not be stored.",
    );
  }

  savedIntroductions = toInsert.length;
}

  const existingHousehold = await loadHousehold(userId, babyRow.id);
  const havePantry = new Set(existingHousehold.pantry.map((item) => item.name.toLowerCase()));
  const pantryToInsert = parsedPantry.filter((item) => !havePantry.has(item.name.toLowerCase()));
  const insertedPantry = await persistOnboardingPantry(userId, babyRow.id, pantryToInsert, catalog);
  const pantry = [...existingHousehold.pantry, ...insertedPantry];

  const profileName = profile.full_name?.trim() || parentName;
  return {
    baby: toBabyProfile(babyRow, profileName, parseDietaryExtras(dietaryPayload(draft))),
    profileName,
    savedIntroductions,
    unmatchedFoods,
    pantry,
  };
}

export async function persistBabyPatch(
  userId: string,
  babyId: string,
  patch: Partial<BabyProfile>,
): Promise<void> {
  if (!babyId) return;
  const supabase = getSupabaseClient();
  const update: {
    name?: string;
    birth_date?: string;
    gender?: string | null;
    weight_kg?: number | null;
    feeding_stage?: string | null;
    allergies?: Json;
    updated_at?: string;
  } = { updated_at: new Date().toISOString() };

  if (patch.name !== undefined) update.name = patch.name;
  if (patch.birthDate !== undefined) update.birth_date = patch.birthDate;
  if (patch.gender !== undefined) update.gender = patch.gender;
  if (patch.weightKg !== undefined) update.weight_kg = patch.weightKg;
  if (patch.stage !== undefined) update.feeding_stage = patch.stage;
  if (patch.allergies !== undefined) update.allergies = patch.allergies;

  const { error } = await supabase.from("baby_profiles").update(update).eq("id", babyId).eq("user_id", userId);
  throwIfError(error, "Couldn't update the baby profile.");
}
