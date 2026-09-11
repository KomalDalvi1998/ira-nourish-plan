const GENERIC_DESCRIPTORS = new Set([
  "flour",
  "ripe",
  "raw",
  "fresh",
  "small",
  "big",
  "dry",
  "mashed",
  "cooked",
  "boiled",
  "steamed",
  "organic",
  "whole",
  "the",
  "a",
  "an",
]);

/** Safe aliases only — never map across different foods (rice ≠ poha, potato ≠ sweet potato). */
const INGREDIENT_ALIASES: Record<string, string> = {
  "ragi flour": "ragi",
  "finger millet": "ragi",
  "rice flakes": "poha",
  "ragi finger millet": "ragi",
  "suji semolina": "suji",
  semolina: "suji",
  rava: "suji",
  sooji: "suji",
  dahi: "curd",
  yogurt: "curd",
  yoghurt: "curd",
  lauki: "bottle gourd",
  doodhi: "bottle gourd",
  "green gram dal": "moong dal",
  "mung dal": "moong dal",
  "moong dhal": "moong dal",
  "masoor dhal": "masoor dal",
  palak: "spinach",
  "green pea": "green peas",
  carrots: "carrot",
  bananas: "banana",
  "ripe banana": "banana",
  potatoes: "potato",
  "sweet potatoes": "sweet potato",
  almonds: "almonds",
  walnuts: "walnuts",
  dates: "dates",
  "cow milk": "milk",
  "ground nut": "peanut powder",
  groundnut: "peanut powder",
};

export function normalizeFoodName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[()[\],./_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function singularizeToken(token: string): string {
  if (token.endsWith("ies") && token.length > 4) return `${token.slice(0, -3)}y`;
  if (token.endsWith("oes") && token.length > 4) return token.slice(0, -2);
  if (token.endsWith("s") && !token.endsWith("ss") && token.length > 3) return token.slice(0, -1);
  return token;
}

function contentTokens(name: string): string[] {
  return normalizeFoodName(name)
    .split(" ")
    .filter((token) => token && !GENERIC_DESCRIPTORS.has(token))
    .map(singularizeToken);
}

function aliasTarget(normalized: string): string {
  return INGREDIENT_ALIASES[normalized] ?? normalized;
}

export function matchCatalogFoods(
  selectedNames: string[],
  catalog: { id: string; name: string }[],
): { matched: { foodId: string; name: string }[]; unmatched: string[] } {
  const byExact = new Map<string, { id: string; name: string }>();
  const byNormalized = new Map<string, { id: string; name: string }>();

  for (const food of catalog) {
    byExact.set(food.name.trim().toLowerCase(), food);
    const normalized = aliasTarget(normalizeFoodName(food.name));
    if (normalized && !byNormalized.has(normalized)) {
      byNormalized.set(normalized, food);
    }
  }

  const matched: { foodId: string; name: string }[] = [];
  const unmatched: string[] = [];
  const usedIds = new Set<string>();

  for (const selected of selectedNames) {
    const trimmed = selected.trim();
    if (!trimmed) continue;

    const exact = byExact.get(trimmed.toLowerCase());
    const normalized = byNormalized.get(
  aliasTarget(normalizeFoodName(trimmed)),
);
    const hit = exact ?? normalized;

    if (!hit || usedIds.has(hit.id)) {
      unmatched.push(trimmed);
      continue;
    }

    usedIds.add(hit.id);
    matched.push({ foodId: hit.id, name: hit.name });
  }

  return { matched, unmatched };
}

export function matchIngredientFood(
  enteredName: string,
  catalog: { id: string; name: string }[],
): { foodId: string; catalogName: string } | null {
  const trimmed = enteredName.trim();
  if (!trimmed || catalog.length === 0) return null;

  const normalized = aliasTarget(normalizeFoodName(trimmed));
  const enteredTokens = contentTokens(normalized);
  if (enteredTokens.length === 0) return null;

  const exactHits: { id: string; name: string }[] = [];
  const tokenHits: { id: string; name: string }[] = [];

  for (const food of catalog) {
    const foodNorm = normalizeFoodName(food.name);
    if (foodNorm === normalized || foodNorm === normalizeFoodName(trimmed)) {
      exactHits.push(food);
      continue;
    }
    const foodTokens = contentTokens(food.name);
    if (foodTokens.length === 0) continue;
    if (foodTokens.length === enteredTokens.length && foodTokens.every((token, i) => token === enteredTokens[i])) {
      tokenHits.push(food);
    }
  }

  const hits = exactHits.length ? exactHits : tokenHits;
  if (hits.length !== 1) return null;
  const hit = hits[0];
  if (!hit) return null;
  return { foodId: hit.id, catalogName: hit.name };
}
export function canonicalFoodName(name: string): string {
  return aliasTarget(normalizeFoodName(name));
}
