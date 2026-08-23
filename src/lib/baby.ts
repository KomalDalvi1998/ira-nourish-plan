/**
 * Baby age + stage helpers.
 *
 * `birthDate` is the single source of truth for a baby's age — every label in
 * the app (sidebar, header, plans, Ira's wording) is derived from it here, so
 * age updates itself over time and never drifts out of sync between screens.
 */

export interface AgeParts {
  months: number;
  days: number;
  totalMonths: number;
}

export function ageParts(birthDateISO: string, now: Date = new Date()): AgeParts {
  const birth = new Date(`${birthDateISO}T00:00:00`);
  if (Number.isNaN(birth.getTime()) || birth > now) {
    return { months: 0, days: 0, totalMonths: 0 };
  }
  let months = (now.getFullYear() - birth.getFullYear()) * 12 + (now.getMonth() - birth.getMonth());
  let days = now.getDate() - birth.getDate();
  if (days < 0) {
    months -= 1;
    const prevMonth = new Date(now.getFullYear(), now.getMonth(), 0);
    days += prevMonth.getDate();
  }
  const totalMonths = Math.max(0, months + days / 30);
  return { months: Math.max(0, months), days, totalMonths };
}

/** "7m 15d" — compact label for header and cards. */
export function shortAge(birthDateISO: string, now?: Date): string {
  const { months, days } = ageParts(birthDateISO, now);
  if (months === 0) return `${days}d old`;
  return `${months}m ${days}d`;
}

/** "7 months 15 days" — full label for onboarding and profile. */
export function longAge(birthDateISO: string, now?: Date): string {
  const { months, days } = ageParts(birthDateISO, now);
  const m = months === 1 ? "1 month" : `${months} months`;
  const d = days === 1 ? "1 day" : `${days} days`;
  if (months === 0) return d;
  return `${m} ${d}`;
}

/** Suggested feeding stage label from age — a starting point parents confirm. */
export function stageForAge(birthDateISO: string): string {
  const { totalMonths } = ageParts(birthDateISO);
  if (totalMonths < 6) return "Pre-solids · Milk feeds only";
  if (totalMonths < 7) return "Stage 1 · Smooth purees";
  if (totalMonths < 9) return "Stage 2 · Soft mashes & tiny lumps";
  if (totalMonths < 11) return "Stage 3 · Mashes & soft finger foods";
  return "Stage 4 · Family foods, soft textures";
}

/** Friendly date label, e.g. "6 Oct 2025". */
export function prettyDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}
