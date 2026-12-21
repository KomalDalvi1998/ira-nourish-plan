/**
 * Ira domain model.
 *
 * These interfaces mirror the entities that will later be persisted in
 * Supabase/PostgreSQL (baby_profiles, foods, meals, meal_plans, meal_logs,
 * pantry_items, shopping_list, reminders, daily_tips, notifications,
 * ai_conversations, ai_insights). Keep them free of UI concerns.
 */

export type MealType = "breakfast" | "lunch" | "dinner" | "snack";

export type ChipTone = "sage" | "honey" | "lavender" | "blush" | "rose" | "sky" | "cream";

export interface MealTag {
  label: string;
  tone: ChipTone;
}

/* ---------------------------------- baby --------------------------------- */

export type BabyGender = "Girl" | "Boy" | "Not shared";

/**
 * The central baby record — every service (planner, personalization, pantry,
 * reminders) reads from this one profile. `ageLabel` is a derived display
 * string; the source of truth is `birthDate` (see src/lib/baby.ts).
 */
export interface BabyProfile {
  id: string;
  name: string;
  parentName: string;
  birthDate: string; // ISO date — single source of truth for age
  ageLabel: string; // derived, e.g. "7m 15d"
  stage: string; // feeding stage description
  avatar: string;
  gender: BabyGender;
  weightKg: number | null;
  birthWeightKg: number | null;
  likes: string[];
  dislikes: string[];
  allergies: string[];
  feedingGoals: string[];
  /** Names collected at onboarding; catalog matches also live in food_introductions. */
  foodsIntroduced?: string[];
}

/* --------------------------------- foods --------------------------------- */

export type PantryCategory =
  | "Staples & Grains"
  | "Pulses & Dals"
  | "Vegetables"
  | "Fruits"
  | "Dairy"
  | "Nuts & Seeds"
  | "Other";

export interface NutritionNote {
  label: string; // e.g. "Iron"
  value: string; // qualitative, e.g. "Rich source"
  bar: number; // 0..1 subtle qualitative indicator
}

export interface ServingGuide {
  age: string; // e.g. "6–7 months"
  guidance: string;
}

export interface FoodHistory {
  introducedOn: string;
  tries: number;
  verdict: "loved" | "okay" | "disliked" | "new";
  note: string;
}

export interface Food {
  id: string;
  name: string;
  category: PantryCategory;
  ageFrom: string; // e.g. "6m+"
  image: string;
  tagline: string;
  tags: MealTag[];
  benefits: { title: string; note: string }[];
  nutrition: NutritionNote[];
  serving: ServingGuide[];
  prep: string[];
  storage: string[];
  precautions: string[];
  combos: string[]; // food ids that pair well
  history: FoodHistory | null;
  iraNote: string;
}

/* --------------------------------- meals --------------------------------- */

export interface MealIngredient {
  name: string;
  qty: string;
  emoji: string;
}

export interface MealBenefit {
  emoji: string;
  title: string;
  note: string;
}

export interface MealSwap {
  name: string;
  note: string;
}

export interface Meal {
  id: string;
  name: string;
  type: MealType;
  time: string; // "8:00 AM"
  image: string;
  ageLabel: string; // "6m+"
  texture: string; // "Smooth porridge"
  tags: MealTag[];
  why: string[]; // why Ira selected it
  ingredients: MealIngredient[];
  steps: string[];
  benefits: MealBenefit[];
  nutrition: NutritionNote[];
  serving: string;
  precautions: string[];
  swaps: MealSwap[];
  similar: string[]; // meal ids
  usesPantry: string[]; // pantry item names used
}

/** Categories keep reminders scannable and let the planner group its own nudges. */
export type ReminderCategory =
  | "Meal prep"
  | "Meal time"
  | "Grocery"
  | "Food introduction"
  | "Routine";

export interface Reminder {
  id: string;
  title: string;
  sub: string;
  /** Legacy/display fallback. Prefer `dueDate` + `time` — see src/lib/reminders.ts. */
  when: string;
  tone: ChipTone;
  done: boolean;
  repeat?: string; // e.g. "Daily", "Sundays" — repeating reminders
  dueDate?: string; // ISO yyyy-mm-dd for one-off reminders
  time?: string; // "9:00 PM"
  category?: ReminderCategory;
  /** "ira" = suggested by the prep planner, "you" = added by the parent. */
  source?: "ira" | "you";
}


export interface DayPlan {
  day: "today" | "tomorrow";
  dateLabel: string;
  meals: Meal[];
  iraNote: string;
  reminders: Reminder[];
}

/* ------------------------------ meal logging ----------------------------- */

export type MealAmount = "All of it" | "Most of it" | "Some" | "A few bites";
export type MealReaction = "loved" | "okay" | "disliked";

/**
 * Acceptance (reaction) and physical observations are deliberately separate:
 * "didn't enjoy it" teaches the planner, while physical reactions feed the
 * safety reviewer and may warrant a pediatrician note.
 */
export interface MealLogIngredient {
  name: string;
  quantity: number | null;
  unit: string | null;
  grams: number | null;
  foodId: string | null;
  catalogName?: string | null;
  sortOrder: number;
  includedInNutrition: boolean;
  excludeReason?: string;
}

export interface NutrientTotals {
  energy_kcal: number;
  protein_g: number;
  carbohydrate_g: number | null;
  fat_g: number;
  fiber_g: number | null;
  iron_mg: number | null;
  calcium_mg: number | null;
}

export interface NutritionEstimate {
  status: "estimated" | "unavailable";
  amountEaten: MealAmount;
  amountEatenFactor: number;
  includedCount: number;
  totalCount: number;
  excluded: { name: string; reason: string }[];
  message: string;
  prepared?: NutrientTotals;
  estimated?: NutrientTotals;
}

export interface MealLog {
  id: string;
  loggedAt?: string;
  mealId?: string | null;
  mealName: string;
  image: string;
  dateLabel: string;
  timeLabel: string;
  amount: MealAmount;
  reaction: MealReaction;
  feelings: string[];
  physicalReactions?: string[];
  notes?: string;
  ingredients?: MealLogIngredient[];
  nutritionEstimate?: NutritionEstimate;
}

/* --------------------------------- pantry -------------------------------- */

export type PantryStatus = "fresh" | "use-soon" | "low";

export interface PantryItem {
  id: string;
  name: string;
  emoji: string;
  category: PantryCategory;
  qty?: string;
  status: PantryStatus;
  /** ISO calendar date from the pantry_items.expires_at column. */
  expiresAt?: string | null;
  /** Derived display label, e.g. "2 days". */
  expiresIn?: string;
}

export interface ShoppingItem {
  id: string;
  name: string;
  qty: string;
  note?: string;
  checked: boolean;
}

/* ------------------------------ tips & insights -------------------------- */

export interface DailyTip {
  id: string;
  tag: string;
  title: string;
  body: string;
}

export interface IraInsight {
  id: string;
  title: string;
  body: string;
}

export interface ArticleSection {
  heading: string;
  body: string;
  points?: string[];
}

export interface KnowledgeArticle {
  id: string;
  tag: string;
  title: string;
  minutes: number;
  intro: string;
  sections: ArticleSection[];
  /** Suggested questions that open Ask Ira with this article as context. */
  askIra: string[];
}

/* ------------------------------- notifications ---------------------------- */

export type NotificationCategory = "meals" | "reminders" | "pantry" | "tips" | "insights";

export interface IraNotification {
  id: string;
  category: NotificationCategory;
  title: string;
  body: string;
  time: string;
  group: "Today" | "Yesterday" | "This week";
  read: boolean;
  /** Longer explanation shown in the notification detail dialog. */
  detail?: string;
  actionLabel?: string;
  actionTo?: string;
}


/* ---------------------------------- chat --------------------------------- */

export interface ChatMessage {
  id: string;
  role: "user" | "ira";
  text: string;
  time: string;
}

/* -------------------------------- onboarding ------------------------------ */

/** Everything the first-time setup wizard collects before creating a profile. */
export interface OnboardingDraft {
  babyName: string;
  parentName: string;
  birthDate: string; // ISO date
  gender: BabyGender;
  weightKg: number | null;
  birthWeightKg: number | null;
  stage: string;
  foodsIntroduced: string[];
  allergies: string[];
  likes: string[];
  dislikes: string[];
  feedingGoals: string[];
  pantryText: string;
}
