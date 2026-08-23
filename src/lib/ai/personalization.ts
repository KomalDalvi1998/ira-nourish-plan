/**
 * Personalization (demo) — derives Anvi's evolving preferences from meal logs
 * and produces the small "Ira noticed" observations used across the app.
 *
 * Later this becomes the Personalization agent; today it computes the same
 * outputs deterministically from the store so the UI already adapts.
 */
import type { MealLog } from "../types";

export interface DerivedPreferences {
  lovedMeals: string[];
  okayMeals: string[];
  dislikedMeals: string[];
  acceptanceRate: number; // 0..1
}

export function derivePreferences(logs: MealLog[]): DerivedPreferences {
  const loved = new Set<string>();
  const okay = new Set<string>();
  const disliked = new Set<string>();
  for (const log of logs) {
    if (log.reaction === "loved") loved.add(log.mealName);
    if (log.reaction === "okay") okay.add(log.mealName);
    if (log.reaction === "disliked") disliked.add(log.mealName);
  }
  const total = logs.length || 1;
  const acceptance = (loved.size * 1 + okay.size * 0.5) / Math.max(loved.size + okay.size + disliked.size, 1);
  return {
    lovedMeals: [...loved],
    okayMeals: [...okay],
    dislikedMeals: [...disliked],
    acceptanceRate: Math.round((total ? acceptance : 0) * 100) / 100,
  };
}

/** Short observation strings for "Ira noticed" cards. */
export function buildObservations(logs: MealLog[]): string[] {
  const prefs = derivePreferences(logs);
  const out: string[] = [];
  if (prefs.lovedMeals.length)
    out.push(`${prefs.lovedMeals[0]} is a consistent favourite — I'll keep it in gentle rotation.`);
  if (prefs.dislikedMeals.length)
    out.push(
      `${prefs.dislikedMeals[0]} was refused. I'll pause it, then reintroduce it mixed into a loved base in a week or two.`
    );
  if (!out.length) out.push("Log a few meals and I'll start learning what your baby loves.");
  return out;
}
