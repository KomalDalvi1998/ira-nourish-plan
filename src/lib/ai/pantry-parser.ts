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

/** Extracts an optional quantity like "2 kg" / "500g" / "a dozen". */
function extractQty(raw: string): { name: string; qty?: string } {
  const m = raw.match(/(.+?)\s+(\d+(?:\.\d+)?\s*(?:kg|g|gm|grams?|l|ml|litre?s?|dozen|packs?|pieces?|pcs?))\b/i);
  if (m && m[1] && m[2]) return { name: m[1].trim(), qty: m[2].trim().replace(/\s+/g, " ") };
  return { name: raw };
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

export interface ParsedPantryResult {
  items: PantryItem[];
  unrecognized: string[];
}

export function parsePantryText(text: string): ParsedPantryResult {
  const items: PantryItem[] = [];
  const unrecognized: string[] = [];
  const seen = new Set<string>();

  for (const raw of splitInput(text)) {
    const { name, qty } = extractQty(raw);
    if (!name) continue;
    const known = matchFood(name);
    if (known) {
      if (seen.has(known.name)) continue;
      seen.add(known.name);
      items.push({
        id: `p-${Date.now()}-${items.length}`,
        name: known.name,
        emoji: known.emoji,
        category: known.category,
        qty: qty ?? "",
        status: "fresh",
      });
    } else {
      unrecognized.push(name);
    }
  }
  return { items, unrecognized };
}
