/**
 * PantryPlanner (demo) — parses free-text pantry input into categorized items.
 *
 * Parent types: "Rice 2 kg, moong dal 1 kg, carrots, bananas, ragi flour and
 * almonds" and Ira organizes it. Replace the dictionary with the real NLP
 * agent later; the signature stays the same.
 */
import type { PantryCategory, PantryItem } from "../types";

interface KnownFood {
  name: string;
  category: PantryCategory;
  emoji: string;
  aliases: string[];
}

const KNOWN_FOODS: KnownFood[] = [
  { name: "Rice", category: "Staples & Grains", emoji: "🍚", aliases: ["rice", "chawal"] },
  { name: "Ragi flour", category: "Staples & Grains", emoji: "🌾", aliases: ["ragi", "ragi flour", "finger millet"] },
  { name: "Oats", category: "Staples & Grains", emoji: "🥣", aliases: ["oats", "oat"] },
  { name: "Suji", category: "Staples & Grains", emoji: "🍥", aliases: ["suji", "semolina", "rava", "sooji"] },
  { name: "Wheat flour", category: "Staples & Grains", emoji: "🌾", aliases: ["wheat", "atta", "wheat flour"] },
  { name: "Poha", category: "Staples & Grains", emoji: "🍚", aliases: ["poha", "flattened rice"] },
  { name: "Moong dal", category: "Pulses & Dals", emoji: "🫘", aliases: ["moong", "moong dal", "mung"] },
  { name: "Masoor dal", category: "Pulses & Dals", emoji: "🧡", aliases: ["masoor", "masoor dal", "red lentils"] },
  { name: "Toor dal", category: "Pulses & Dals", emoji: "🫘", aliases: ["toor", "arhar", "toor dal"] },
  { name: "Chana dal", category: "Pulses & Dals", emoji: "🫘", aliases: ["chana", "chana dal", "chickpea"] },
  { name: "Carrots", category: "Vegetables", emoji: "🥕", aliases: ["carrot", "carrots", "gajar"] },
  { name: "Sweet potato", category: "Vegetables", emoji: "🍠", aliases: ["sweet potato", "shakarkandi"] },
  { name: "Potato", category: "Vegetables", emoji: "🥔", aliases: ["potato", "aloo"] },
  { name: "Pumpkin", category: "Vegetables", emoji: "🎃", aliases: ["pumpkin", "kaddu"] },
  { name: "Green peas", category: "Vegetables", emoji: "🫛", aliases: ["peas", "green peas", "matar"] },
  { name: "Spinach", category: "Vegetables", emoji: "🥬", aliases: ["spinach", "palak"] },
  { name: "Bottle gourd", category: "Vegetables", emoji: "🥒", aliases: ["bottle gourd", "lauki", "ghiya"] },
  { name: "Tomato", category: "Vegetables", emoji: "🍅", aliases: ["tomato", "tomatoes"] },
  { name: "Bananas", category: "Fruits", emoji: "🍌", aliases: ["banana", "bananas", "kela"] },
  { name: "Apples", category: "Fruits", emoji: "🍎", aliases: ["apple", "apples", "seb"] },
  { name: "Pear", category: "Fruits", emoji: "🍐", aliases: ["pear", "pears", "nashpati"] },
  { name: "Papaya", category: "Fruits", emoji: "🥭", aliases: ["papaya"] },
  { name: "Mango", category: "Fruits", emoji: "🥭", aliases: ["mango", "aam"] },
  { name: "Avocado", category: "Fruits", emoji: "🥑", aliases: ["avocado"] },
  { name: "Curd", category: "Dairy", emoji: "🍶", aliases: ["curd", "yogurt", "dahi"] },
  { name: "Milk", category: "Dairy", emoji: "🥛", aliases: ["milk", "doodh"] },
  { name: "Paneer", category: "Dairy", emoji: "🧀", aliases: ["paneer"] },
  { name: "Butter", category: "Dairy", emoji: "🧈", aliases: ["butter", "makhan"] },
  { name: "Almonds", category: "Nuts & Seeds", emoji: "🌰", aliases: ["almond", "almonds", "badam"] },
  { name: "Peanut powder", category: "Nuts & Seeds", emoji: "🥜", aliases: ["peanut", "peanuts", "peanut powder", "groundnut"] },
  { name: "Cashews", category: "Nuts & Seeds", emoji: "🌰", aliases: ["cashew", "cashews", "kaju"] },
  { name: "Walnuts", category: "Nuts & Seeds", emoji: "🌰", aliases: ["walnut", "walnuts", "akhrot"] },
  { name: "Ghee", category: "Other", emoji: "🧈", aliases: ["ghee"] },
  { name: "Jaggery", category: "Other", emoji: "🍯", aliases: ["jaggery", "gur"] },
  { name: "Dates", category: "Other", emoji: "🌴", aliases: ["dates", "khajoor"] },
];

/** Splits "Rice 2 kg, moong dal and bananas" into raw item strings. */
function splitInput(text: string): string[] {
  return text
    .replace(/\band\b/gi, ",")
    .split(/[,;\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/** Extracts an optional quantity like "2 kg" / "500g" / "6 bananas". */
function extractQty(raw: string): { name: string; qty?: string } {
  const leadingWithUnit = raw.match(
    /^(\d+(?:\.\d+)?)\s*(kg|g|gm|grams?|l|ml|litre?s?|dozen|packs?|pieces?|pcs?)\s+(.+)$/i,
  );
  if (leadingWithUnit?.[1] && leadingWithUnit[2] && leadingWithUnit[3]) {
    return {
      name: leadingWithUnit[3].trim(),
      qty: `${leadingWithUnit[1]} ${leadingWithUnit[2]}`.replace(/\s+/g, " "),
    };
  }

  const withUnit = raw.match(
    /(.+?)\s+(\d+(?:\.\d+)?\s*(?:kg|g|gm|grams?|l|ml|litre?s?|dozen|packs?|pieces?|pcs?))\b/i,
  );
  if (withUnit?.[1] && withUnit[2]) {
    return { name: withUnit[1].trim(), qty: withUnit[2].trim().replace(/\s+/g, " ") };
  }
  const leadingCount = raw.match(/^(\d+(?:\.\d+)?)\s+(.+)$/);
  if (leadingCount?.[1] && leadingCount[2]) {
    return { name: leadingCount[2].trim(), qty: leadingCount[1] };
  }
  const trailingCount = raw.match(/^(.+?)\s+(\d+(?:\.\d+)?)$/);
  if (trailingCount?.[1] && trailingCount[2]) {
    return { name: trailingCount[1].trim(), qty: trailingCount[2] };
  }
  return { name: raw };
}

export function pantryItemMeta(name: string): { emoji: string; category: PantryCategory } {
  const known = matchFood(name);
  if (known) return { emoji: known.emoji, category: known.category };
  return { emoji: "🧺", category: "Other" };
}

function matchFood(name: string): KnownFood | undefined {
  const n = name.toLowerCase();
  // Longest alias first so "ragi flour" wins over "ragi".
  let best: KnownFood | undefined;
  let bestLen = 0;
  for (const f of KNOWN_FOODS) {
    for (const a of f.aliases) {
      if ((n === a || n.includes(a)) && a.length > bestLen) {
        best = f;
        bestLen = a.length;
      }
    }
  }
  return best;
}

export type PantryCommand =
  | {
      type: "add";
      item: PantryItem;
    }
  | {
      type: "increase";
      name: string;
      qty?: string;
    }
  | {
      type: "decrease";
      name: string;
      qty?: string;
    }
  | {
      type: "set-status";
      name: string;
      status: "fresh" | "use-soon" | "low";
    }
  | {
      type: "remove";
      name: string;
    }
  | {
      type: "set-expiry";
      name: string;
      expiresAt: string | null;
    };

export interface ParsedPantryResult {
  items: PantryItem[];
  commands: PantryCommand[];
  unrecognized: string[];
}

function commandName(rawName: string): string {
  const known = matchFood(rawName);
  return known?.name ?? rawName.replace(/\s+/g, " ").trim();
}

function dateOnly(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function expiryFromText(text: string): string | null | undefined {
  const lower = text.toLowerCase();

  if (/\b(?:doesn't|does not|dont|don't|no longer)\s+expire\b/.test(lower)) {
    return null;
  }

  if (/\bexpires?\s+today\b/.test(lower)) {
    return dateOnly(new Date());
  }

  if (/\bexpires?\s+tomorrow\b/.test(lower)) {
    const date = new Date();
    date.setDate(date.getDate() + 1);
    return dateOnly(date);
  }

  const inDays = lower.match(/\bexpires?\s+(?:in\s+)?(\d+)\s+days?\b/);
  if (inDays?.[1]) {
    const date = new Date();
    date.setDate(date.getDate() + Number(inDays[1]));
    return dateOnly(date);
  }

  const explicit = lower.match(
    /\bexpires?\s+(?:on\s+)?(\d{4}-\d{1,2}-\d{1,2})\b/,
  );
  if (explicit?.[1]) {
    const parts = explicit[1].split("-").map(Number);

if (parts.length === 3) {
  const year = parts[0]!;
  const month = parts[1]!;
  const day = parts[2]!;

  const date = new Date(year, month - 1, day);

  if (!Number.isNaN(date.getTime())) {
    return dateOnly(date);
  }
}
  }

  return undefined;
}

function makeAddedItem(name: string, qty?: string): PantryItem | null {
  const cleanName = name.replace(/\s+/g, " ").trim();
  if (!cleanName) return null;

  const known = matchFood(cleanName);
  if (known) {
    return {
      id: `p-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name: known.name,
      emoji: known.emoji,
      category: known.category,
      ...(qty ? { qty } : {}),
      status: "fresh",
    };
  }

  return {
    id: `p-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name: cleanName,
    emoji: "🧺",
    category: "Other",
    ...(qty ? { qty } : {}),
    status: "fresh",
  };
}

/**
 * Parses both ordinary pantry additions and simple pantry commands.
 *
 * Examples:
 *   "2 kg rice"                  -> add Rice
 *   "Oats is running low"       -> set Oats to low
 *   "We finished the milk"      -> remove Milk
 *   "I bought 2 kg rice"        -> increase Rice by 2 kg
 *   "Curd expires tomorrow"     -> set Curd expiry
 */
export function parsePantryText(text: string): ParsedPantryResult {
  const items: PantryItem[] = [];
  const commands: PantryCommand[] = [];
  const unrecognized: string[] = [];
  const seen = new Set<string>();

  for (const rawInput of splitInput(text)) {
    const raw = rawInput.replace(/\s+/g, " ").trim();
    if (!raw) continue;

    const expiry = expiryFromText(raw);
    if (expiry !== undefined) {
      const withoutExpiry = raw
        .replace(/\bexpires?\s+(?:today|tomorrow)\b/i, "")
        .replace(/\bexpires?\s+(?:in\s+)?\d+\s+days?\b/i, "")
        .replace(/\bexpires?\s+(?:on\s+)?\d{4}-\d{1,2}-\d{1,2}\b/i, "")
        .trim();

      const name = withoutExpiry
        .replace(/^(?:the|our)\s+/i, "")
        .replace(/\b(?:is|are)\s*$/i, "")
        .trim();

      const known = matchFood(name);
      if (known) {
        commands.push({
          type: "set-expiry",
          name: known.name,
          expiresAt: expiry,
        });
      } else {
        unrecognized.push(name || raw);
      }
      continue;
    }

    const lower = raw.toLowerCase();

    const finished = raw.match(
      /^(?:we\s+)?(?:finished|used\s+up|ran\s+out\s+of|are\s+out\s+of|out\s+of)\s+(.+)$/i,
    );
    if (finished?.[1]) {
      const name = commandName(finished[1]);
      if (matchFood(finished[1])) {
        commands.push({ type: "remove", name });
      } else {
        unrecognized.push(finished[1].trim());
      }
      continue;
    }

    const low = raw.match(
      /^(.+?)\s+(?:is|are)\s+(?:running\s+)?low$/i,
    );
    if (low?.[1]) {
      const known = matchFood(low[1]);
      if (known) {
        commands.push({ type: "set-status", name: known.name, status: "low" });
      } else {
        unrecognized.push(low[1].trim());
      }
      continue;
    }

    const useSoon = raw.match(
      /^(.+?)\s+(?:is|are)\s+(?:expiring\s+soon|use\s+soon)$/i,
    );
    if (useSoon?.[1]) {
      const known = matchFood(useSoon[1]);
      if (known) {
        commands.push({
          type: "set-status",
          name: known.name,
          status: "use-soon",
        });
      } else {
        unrecognized.push(useSoon[1].trim());
      }
      continue;
    }

    const bought = raw.match(
      /^(?:i\s+)?(?:bought|got|purchased|added|add)\s+(.+)$/i,
    );
    if (bought?.[1]) {
      const { name, qty } = extractQty(bought[1]);
      const known = matchFood(name);
      if (known) {
        commands.push({
          type: "increase",
          name: known.name,
          ...(qty ? { qty } : {}),
        });
      } else {
        const item = makeAddedItem(name, qty);
        if (item) {
          commands.push({ type: "add", item });
        } else {
          unrecognized.push(name);
        }
      }
      continue;
    }

    const decrease = raw.match(
      /^(?:use|used|remove|take)\s+(.+)$/i,
    );
    if (decrease?.[1]) {
      const { name, qty } = extractQty(decrease[1]);
      const known = matchFood(name);
      if (known) {
        commands.push({
          type: "decrease",
          name: known.name,
          ...(qty ? { qty } : {}),
        });
      } else {
        unrecognized.push(name);
      }
      continue;
    }

    const { name, qty } = extractQty(raw);
    if (!name) continue;

    const known = matchFood(name);
    if (known) {
      if (seen.has(known.name.toLowerCase())) continue;
      seen.add(known.name.toLowerCase());

      const item = makeAddedItem(known.name, qty);
      if (item) items.push(item);
    } else {
      const display = name.replace(/\s+/g, " ").trim();
      const key = display.toLowerCase();
      if (!display || seen.has(key)) continue;
      seen.add(key);

      const item = makeAddedItem(display, qty);
      if (item) {
        items.push(item);
      } else {
        unrecognized.push(display);
      }
    }
  }

  return { items, commands, unrecognized };
}
