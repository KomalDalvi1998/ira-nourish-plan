/**
 * Derived views behind the Tracking summary cards.
 * Numbers come from this user's meal logs, introductions, and profile — never demo totals.
 */
import { pantryItemMeta } from "./ai/pantry-parser";
import { canonicalFoodName } from "./food-match";
import type { FoodIntroductionView } from "./household";
import type { MealLog } from "./types";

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

export interface TrackingFood {
  id: string;
  name: string;
  image: string;
  emoji: string;
}

export interface FoodRecord {
  food: TrackingFood;
  introducedOn: string;
  tries: number;
  verdict: "loved" | "okay" | "disliked" | "new";
  note: string;
  latestLog?: MealLog | undefined;
  catalogFoodId?: string;
}

export type TrackingPeriod = "week" | "month" | "all";

function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function daysAgo(n: number, now: Date): Date {
  const d = startOfDay(now);
  d.setDate(d.getDate() - n);
  return d;
}

function logDate(log: MealLog, now: Date): Date {
  if (log.dateLabel === "Today") return startOfDay(now);
  if (log.dateLabel === "Yesterday") return daysAgo(1, now);
  const match = /^(\d+) days ago$/.exec(log.dateLabel);
  if (match) return daysAgo(Number(match[1]), now);
  const parsed = Date.parse(log.dateLabel);
  return Number.isNaN(parsed) ? startOfDay(now) : startOfDay(new Date(parsed));
}

function inPeriod(date: Date, period: TrackingPeriod, now: Date): boolean {
  if (period === "all") return true;
  const from = period === "week" ? daysAgo(6, now) : daysAgo(29, now);
  return date >= from && date <= startOfDay(now);
}

function verdictFromLogs(logs: MealLog[]): "loved" | "okay" | "disliked" | "new" {
  if (!logs.length) return "new";
  if (logs.some((l) => l.reaction === "disliked")) return "disliked";
  if (logs.every((l) => l.reaction === "loved")) return "loved";
  if (logs.some((l) => l.reaction === "loved")) return "loved";
  return "okay";
}

export function foodRecords(
  logs: MealLog[],
  introductions: FoodIntroductionView[],
  profileNames: string[],
): FoodRecord[] {
  const names = new Map<string, { name: string; id: string; image: string; introducedOn: string; note: string; catalogFoodId?: string }>();

  const remember = (
    name: string,
    extra: { id?: string; image?: string | null; introducedOn?: string; note?: string; catalogFoodId?: string },
  ) => {
    const key = canonicalFoodName(name);
    if (!key) return;
    const current = names.get(key);
    const next = extra.catalogFoodId ?? current?.catalogFoodId;
    names.set(key, {
      name: current?.name ?? name.trim(),
      id: extra.id ?? current?.id ?? `food-${key.replace(/\s+/g, "-")}`,
      image: extra.image || current?.image || "",
      introducedOn: extra.introducedOn ?? current?.introducedOn ?? "Not dated",
      note: extra.note ?? current?.note ?? "",
      ...(next ? { catalogFoodId: next } : {}),
    });
  };

  for (const intro of introductions) {
    remember(intro.name, {
      id: intro.foodId ?? intro.id,
      image: intro.image,
      introducedOn: intro.introducedAt ?? "Not dated",
      note: "Saved from your introductions.",
      ...(intro.foodId ? { catalogFoodId: intro.foodId } : {}),
    });
  }
  for (const name of profileNames) {
    remember(name, {
      introducedOn: "From setup",
      note: "You told Ira this was already introduced.",
    });
  }
  for (const log of logs) remember(log.mealName, { introducedOn: log.dateLabel, note: `Logged ${log.dateLabel.toLowerCase()}.` });

  return [...names.values()]
    .map((entry) => {
      const matching = logs.filter((l) => {
        const a = l.mealName.toLowerCase();
        const b = entry.name.toLowerCase();
        return a === b || a.includes(b) || b.includes(a);
      });
      const meta = pantryItemMeta(entry.name);
      return {
        food: { id: entry.id, name: entry.name, image: entry.image, emoji: meta.emoji },
        introducedOn: entry.introducedOn,
        tries: matching.length,
        verdict: verdictFromLogs(matching),
        note: entry.note,
        ...(matching[0] ? { latestLog: matching[0] } : {}),
        ...(entry.catalogFoodId ? { catalogFoodId: entry.catalogFoodId } : {}),
      } satisfies FoodRecord;
    })
    .sort((a, b) => a.food.name.localeCompare(b.food.name));
}

export function lovedRecords(
  logs: MealLog[],
  introductions: FoodIntroductionView[],
  profileNames: string[],
) {
  return foodRecords(logs, introductions, profileNames).filter((r) => r.verdict === "loved");
}

export function exploringRecords(
  logs: MealLog[],
  introductions: FoodIntroductionView[],
  profileNames: string[],
) {
  return foodRecords(logs, introductions, profileNames).filter((r) => r.verdict === "disliked");
}

export function varietyBreakdown(weekly: { day: string; foods: number }[]) {
  const offered = weekly.reduce((sum, d) => sum + d.foods, 0);
  const target = weekly.length * 6;
  const distinct = Math.min(
    offered,
    new Set(weekly.map((d) => d.day + d.foods)).size ? offered : 0,
  );
  const uniqueEstimate = weekly.reduce((sum, d) => sum + d.foods, 0);
  const repeated = Math.max(offered - Math.min(uniqueEstimate, offered), 0);
  return {
    offered,
    target,
    distinct: offered,
    repeated,
    peak: [...weekly].sort((a, b) => b.foods - a.foods)[0] ?? { day: "—", foods: 0 },
    quietest: [...weekly].sort((a, b) => a.foods - b.foods)[0] ?? { day: "—", foods: 0 },
  };
}

function weekdayLabel(d: Date): string {
  return d.toLocaleDateString("en-US", { weekday: "short" });
}

export function derivedStats(
  logs: MealLog[],
  introductions: FoodIntroductionView[],
  profileNames: string[],
  now: Date = new Date(),
) {
  const records = foodRecords(logs, introductions, profileNames);
  const weekLogs = logs.filter((l) => inPeriod(logDate(l, now), "week", now));
  const weeklyVariety = Array.from({ length: 7 }, (_, i) => {
    const day = daysAgo(6 - i, now);
    const count = logs.filter((l) => logDate(l, now).getTime() === day.getTime()).length;
    return { day: weekdayLabel(day), foods: count };
  });
  const distinctWeek = new Set(weekLogs.map((l) => l.mealName.toLowerCase())).size;
  const target = 7 * 6;
  const varietyScore = logs.length === 0 && records.length === 0 ? 0 : Math.min(100, Math.round((distinctWeek / target) * 100));

  return {
    mealsLogged: logs.length,
    foodsIntroduced: records.length,
    foodsLoved: records.filter((r) => r.verdict === "loved").length,
    foodsDisliked: records.filter((r) => r.verdict === "disliked").length,
    varietyScore,
    weeklyVariety,
    newFoods: records.filter((r) => r.introducedOn === "Today" || r.introducedOn.toLowerCase().includes("this week")).length,
    sessionCount: weekLogs.length,
  };
}

export function derivedGlance(logs: MealLog[], now: Date = new Date()) {
  const weekLogs = logs.filter((l) => inPeriod(logDate(l, now), "week", now));
  const accepted = weekLogs.filter((l) => l.amount === "All of it" || l.amount === "Most of it").length;
  const different = new Set(weekLogs.map((l) => l.mealName.toLowerCase())).size;
  return [
    { label: "Meals offered", value: String(weekLogs.length), sub: "last 7 days" },
    { label: "Different foods", value: String(different), sub: "last 7 days" },
    {
      label: "Accepted well",
      value: weekLogs.length ? `${accepted} of ${weekLogs.length}` : "0 of 0",
      sub: "most or all eaten",
    },
    { label: "New tastes", value: String(different), sub: "named in this week's logs" },
  ];
}

export function acceptanceByMealFromLogs(logs: MealLog[]) {
  const slots = ["Breakfast", "Lunch", "Snack", "Dinner"] as const;
  return slots.map((slot) => {
    const group = logs.filter((l) => mealSlot(l.timeLabel) === slot);
    const accepted = group.filter((l) => l.amount === "All of it" || l.amount === "Most of it" || l.reaction === "loved").length;
    const rate = group.length ? accepted / group.length : 0;
    return {
      slot,
      accepted: rate,
      note: group.length ? `${group.length} logged` : "No meals logged in this slot yet.",
    };
  });
}

export function foodJourneyFromRecords(records: FoodRecord[], logs: MealLog[], period: TrackingPeriod, now: Date = new Date()) {
  const filtered = records.filter((r) => {
    if (period === "all") return true;
    const probe = logs.find((l) => l.mealName.toLowerCase().includes(r.food.name.toLowerCase()));
    const label = probe?.dateLabel ?? r.introducedOn;
    if (!label || label === "Not dated" || label === "From setup") return false;
    return inPeriod(logDate({ dateLabel: label } as MealLog, now), period, now);
  });
  const summary =
    filtered.length === 0
      ? "Nothing recorded for this period yet."
      : `${filtered.length} food${filtered.length === 1 ? "" : "s"} in this period.`;
  return {
    summary,
    newFoods: filtered.map((r) => ({
      name: r.food.name,
      emoji: r.food.emoji,
      when: r.introducedOn,
      verdict: r.verdict,
    })),
  };
}

export function milestonesFromStage(stage: string): { label: string; done: boolean }[] {
  const s = stage.toLowerCase();
  const stageNum = s.includes("stage 4") ? 4 : s.includes("stage 3") ? 3 : s.includes("stage 2") ? 2 : s.includes("stage 1") ? 1 : s.includes("pre-solids") ? 0 : null;
  const items = [
    { label: "Takes smooth purees", min: 1 },
    { label: "Enjoys soft mashes", min: 2 },
    { label: "Practising tiny lumps", min: 2 },
    { label: "Reaches for the spoon", min: 3 },
    { label: "First finger foods", min: 3 },
    { label: "Drinks from an open cup", min: 4 },
  ];
  if (stageNum == null) {
    return items.map((item) => ({ label: item.label, done: false }));
  }
  return items.map((item) => ({ label: item.label, done: stageNum >= item.min }));
}

export function trackingTrends(logs: MealLog[], babyName: string) {
  if (!logs.length) {
    return [
      {
        emoji: "📝",
        title: "Waiting on the first logs",
        note: `Once a few meals are logged for ${babyName || "your baby"}, I'll point out calm patterns here.`,
      },
    ];
  }
  const prefsSlots = ["Breakfast", "Lunch", "Snack", "Dinner"].map((slot) => {
    const group = logs.filter((l) => mealSlot(l.timeLabel) === slot);
    const loved = group.filter((l) => l.reaction === "loved").length;
    return { slot, n: group.length, loved };
  });
  const best = [...prefsSlots].sort((a, b) => b.loved - a.loved || b.n - a.n)[0];
  const out = [];
  if (best && best.n > 0) {
    out.push({
      emoji: "🌅",
      title: `${best.slot} is the strongest slot so far`,
      note: `${best.loved} of ${best.n} logged ${best.slot.toLowerCase()} meals were loved.`,
    });
  }
  const refused = logs.filter((l) => l.reaction === "disliked");
  if (refused.length) {
    out.push({
      emoji: "🤍",
      title: "A few tastes are still paused",
      note: `${refused[0]!.mealName} was logged as not a favourite yet.`,
    });
  }
  if (!out.length) {
    out.push({
      emoji: "🥗",
      title: "Logging has started",
      note: "Keep recording meals and this picture will fill in on its own.",
    });
  }
  return out.slice(0, 3);
}

export function refusalNote(logs: MealLog[]): string | null {
  const disliked = logs.filter((l) => l.reaction === "disliked");
  if (!disliked.length) return null;
  const name = disliked[0]!.mealName;
  const count = disliked.filter((l) => l.mealName.toLowerCase() === name.toLowerCase()).length;
  return `${name} has been logged as not a favourite ${count === 1 ? "once" : `${count} times`}. I'll treat that as paused, not abandoned.`;
}
