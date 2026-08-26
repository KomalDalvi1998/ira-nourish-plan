/**
 * Derived views behind the Tracking summary cards.
 *
 * Everything here reads from the existing demo layers (`foods` catalogue +
 * logged meals from the store) so the same helpers can later be pointed at
 * real meal-log rows without changing the UI.
 */
import { foods } from "./demo-data";
import type { Food, MealLog } from "./types";

/** Rough meal slot from the logged time — demo logs have no explicit slot. */
export function mealSlot(timeLabel: string): string {
  const m = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(timeLabel.trim());
  if (!m) return "Meal";
  let hour = Number(m[1] ?? 0) % 12;
  if ((m[3] ?? "").toUpperCase() === "PM") hour += 12;
  if (hour < 11) return "Breakfast";
  if (hour < 15) return "Lunch";
  if (hour < 18) return "Snack";
  return "Dinner";
}

export const reactionLabel: Record<string, string> = {
  loved: "Loved it",
  okay: "Okay with it",
  disliked: "Not a favourite yet",
};

export interface FoodRecord {
  food: Food;
  introducedOn: string;
  tries: number;
  verdict: "loved" | "okay" | "disliked" | "new";
  note: string;
  /** Most recent logged response for this food, if a log mentions it. */
  latestLog?: MealLog | undefined;
}

function matchesLog(food: Food, log: MealLog) {
  return log.mealName.toLowerCase().includes(food.name.toLowerCase());
}

export function foodRecords(logs: MealLog[]): FoodRecord[] {
  return foods
    .filter((f): f is Food & { history: NonNullable<Food["history"]> } => Boolean(f.history))
    .map((f) => ({
      food: f,
      introducedOn: f.history.introducedOn,
      tries: f.history.tries,
      verdict: f.history.verdict,
      note: f.history.note,
      latestLog: logs.find((l) => matchesLog(f, l)),
    }));
}

export function lovedRecords(logs: MealLog[]) {
  return foodRecords(logs).filter((r) => r.verdict === "loved");
}

export function exploringRecords(logs: MealLog[]) {
  return foodRecords(logs).filter((r) => r.verdict === "disliked");
}

/** Simple, non-clinical variety breakdown for the current period. */
export function varietyBreakdown(weekly: { day: string; foods: number }[]) {
  const offered = weekly.reduce((sum, d) => sum + d.foods, 0);
  const target = weekly.length * 6; // 6 different foods a day is the gentle aim
  const distinct = Math.min(offered, 24);
  const repeated = Math.max(offered - distinct, 0);
  return {
    offered,
    target,
    distinct,
    repeated,
    peak: [...weekly].sort((a, b) => b.foods - a.foods)[0] ?? { day: "—", foods: 0 },
    quietest: [...weekly].sort((a, b) => a.foods - b.foods)[0] ?? { day: "—", foods: 0 },
  };
}
