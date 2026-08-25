/**
 * Reminder date helpers.
 *
 * Reminders store a real ISO `dueDate` plus a display `time`, so grouping
 * ("Today", "Tomorrow", "Upcoming") is derived rather than parsed out of a
 * label. The prep planner writes the same shape.
 */
import type { Reminder } from "./types";

/** ISO yyyy-mm-dd for today + `offset` days, in local time. */
export function isoDay(offset = 0): string {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function parseIso(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1, 12, 0, 0, 0);
}

/** Whole days between today and the given ISO date (negative = past). */
export function daysFromToday(iso: string): number {
  const today = parseIso(isoDay(0)).getTime();
  return Math.round((parseIso(iso).getTime() - today) / 86_400_000);
}

export function dayLabel(iso: string): string {
  const diff = daysFromToday(iso);
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  if (diff === -1) return "Yesterday";
  const d = parseIso(iso);
  if (diff > 1 && diff < 7) return d.toLocaleDateString("en-US", { weekday: "long" });
  return d.toLocaleDateString("en-US", { day: "numeric", month: "short" });
}

/** The short label shown on a reminder row. */
export function reminderWhen(reminder: Reminder): string {
  if (reminder.repeat) return reminder.time ? `${reminder.time}` : reminder.when;
  if (reminder.dueDate) {
    return reminder.time ? `${dayLabel(reminder.dueDate)} · ${reminder.time}` : dayLabel(reminder.dueDate);
  }
  return reminder.when;
}

export type ReminderBucket = "today" | "upcoming" | "past";

export function bucketOf(reminder: Reminder): ReminderBucket {
  if (!reminder.dueDate) return "today";
  const diff = daysFromToday(reminder.dueDate);
  if (diff < 0) return "past";
  if (diff === 0) return "today";
  return "upcoming";
}

/** Sorts one-off reminders by date, then by the raw time label. */
export function byDue(a: Reminder, b: Reminder): number {
  const da = a.dueDate ?? "";
  const db = b.dueDate ?? "";
  if (da !== db) return da < db ? -1 : 1;
  return (a.time ?? "").localeCompare(b.time ?? "");
}
