/**
 * Derived views behind the Tracking summary cards.
 *
 * Everything here reads from the existing demo layers (`foods` catalogue +
 * logged meals from the store) so the same helpers can later be pointed at
 * real meal-log rows without changing the UI.
 */
import { feedingAtAGlance, foods, recentMealLogs, trackingStats } from "./demo-data";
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

/* ------------------------- derived tracking metrics ------------------------ */
/**
 * Tracking reads its numbers from the meal-log collection, not from a second
 * hard-coded set. The demo baseline (`trackingStats`) stands in for logs that
 * pre-date this session; anything logged now is layered on top. When real
 * meal-log rows land, drop the baseline and compute purely from `logs`.
 */

const seedLogIds = new Set(recentMealLogs.map((l) => l.id));
const seedLogNames = new Set(recentMealLogs.map((l) => l.mealName.toLowerCase()));

/** Logs created in this session (i.e. after the demo seed). */
export function sessionLogs(logs: MealLog[]): MealLog[] {
  return logs.filter((l) => !seedLogIds.has(l.id));
}

function distinctNewNames(logs: MealLog[], filter?: (l: MealLog) => boolean) {
  const names = new Set<string>();
  for (const l of sessionLogs(logs)) {
    const key = l.mealName.toLowerCase();
    if (seedLogNames.has(key)) continue;
    if (filter && !filter(l)) continue;
    names.add(key);
  }
  return names.size;
}

export function derivedStats(logs: MealLog[]) {
  const fresh = sessionLogs(logs);
  const newFoods = distinctNewNames(logs);
  const weeklyVariety = trackingStats.weeklyVariety.map((d, i, arr) =>
    i === arr.length - 1 ? { ...d, foods: d.foods + fresh.length } : d
  );
  return {
    mealsLogged: trackingStats.mealsLogged + fresh.length,
    foodsIntroduced: trackingStats.foodsIntroduced + newFoods,
    foodsLoved: trackingStats.foodsLoved + distinctNewNames(logs, (l) => l.reaction === "loved"),
    foodsDisliked:
      trackingStats.foodsDisliked + distinctNewNames(logs, (l) => l.reaction === "disliked"),
    varietyScore: Math.min(100, trackingStats.varietyScore + newFoods * 2),
    weeklyVariety,
    newFoods,
    sessionCount: fresh.length,
  };
}

/** "Feeding at a glance" recomputed against the same log collection. */
export function derivedGlance(logs: MealLog[]) {
  const fresh = sessionLogs(logs);
  const accepted = fresh.filter((l) => l.amount === "All of it" || l.amount === "Most of it").length;
  const newFoods = distinctNewNames(logs);
  const bump = (raw: string, add: number) => {
    const nums = raw.match(/\d+/g);
    if (!nums) return raw;
    let seen = 0;
    return raw.replace(/\d+/g, (n) => {
      seen += 1;
      // "14 of 18" — first number is the accepted count, second the total offered
      if (seen === 1) return String(Number(n) + add);
      return String(Number(n) + fresh.length);
    });
  };
  return feedingAtAGlance.map((g) => {
    if (g.label === "Meals offered") return { ...g, value: bump(g.value, fresh.length) };
    if (g.label === "Different foods") return { ...g, value: bump(g.value, newFoods) };
    if (g.label === "Accepted well") return { ...g, value: bump(g.value, accepted) };
    if (g.label === "New tastes") return { ...g, value: bump(g.value, newFoods) };
    return g;
  });
}
