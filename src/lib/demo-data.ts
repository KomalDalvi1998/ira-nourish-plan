/**
 * Demo dataset for Ira's first build.
 *
 * Everything here is realistic seed content for the demo baby "Anvi".
 * The app reads through the store + services, so swapping this module for
 * Supabase-backed queries later requires no UI changes.
 */
import type {
  BabyProfile,
  ChatMessage,
  DailyTip,
  DayPlan,
  Food,
  IraInsight,
  IraNotification,
  KnowledgeArticle,
  Meal,
  MealLog,
  PantryItem,
  Reminder,
  ShoppingItem,
} from "./types";
import { isoDay } from "./reminders";


import anviAvatar from "@/assets/brand/anvi-avatar.png";

import ragiPorridge from "@/assets/meals/ragi-porridge.jpg";
import moongDalKhichdi from "@/assets/meals/moong-dal-khichdi.jpg";
import sweetPotatoMash from "@/assets/meals/sweet-potato-mash.jpg";
import appleSweetPotatoMash from "@/assets/meals/apple-sweet-potato-mash.jpg";
import carrotMoongSoup from "@/assets/meals/carrot-moong-soup.jpg";
import moongChilla from "@/assets/meals/moong-chilla.jpg";

import bananaImg from "@/assets/foods/banana.jpg";
import moongDalImg from "@/assets/foods/moong-dal.jpg";
import carrotImg from "@/assets/foods/carrot.jpg";
import oatsImg from "@/assets/foods/oats.jpg";
import riceImg from "@/assets/foods/rice.jpg";
import appleImg from "@/assets/foods/apple.jpg";
import pumpkinImg from "@/assets/foods/pumpkin.jpg";
import sujiImg from "@/assets/foods/suji.jpg";
import masoorDalImg from "@/assets/foods/masoor-dal.jpg";
import greenPeasImg from "@/assets/foods/green-peas.jpg";
import curdImg from "@/assets/foods/curd.jpg";
import spinachImg from "@/assets/foods/spinach.jpg";
import sweetPotatoImg from "@/assets/foods/sweet-potato.jpg";
import peanutPowderImg from "@/assets/foods/peanut-powder.jpg";
import bottleGourdImg from "@/assets/foods/bottle-gourd.jpg";

/* ---------------------------------- baby --------------------------------- */

export const demoBaby: BabyProfile = {
  id: "baby-anvi",
  name: "Anvi",
  parentName: "Komal",
  // Chosen so the derived age matches the demo copy ("7m 15d", "7 months")
  // around the demo's "today" — the label updates itself as real time passes.
  birthDate: "2026-01-08",
  ageLabel: "7m 15d", // derived from birthDate in the store — kept as a fallback
  stage: "Stage 2 · Soft mashes & tiny lumps",
  avatar: anviAvatar,
  gender: "Girl",
  weightKg: 7.4,
  birthWeightKg: 2.9,
  likes: ["Banana", "Sweet potato", "Moong dal khichdi"],
  dislikes: ["Plain bottle gourd"],
  allergies: [],
  feedingGoals: ["Build iron-rich meals", "Gentle texture progression", "Broad food variety"],
};

/* --------------------------------- foods --------------------------------- */

export const foods: Food[] = [
  {
    id: "banana",
    name: "Banana",
    category: "Fruits",
    ageFrom: "6m+",
    image: bananaImg,
    tagline: "Naturally sweet, gentle on tiny tummies",
    tags: [
      { label: "6m+", tone: "sage" },
      { label: "Energy", tone: "honey" },
      { label: "No cook", tone: "lavender" },
    ],
    benefits: [
      { title: "Quick energy", note: "Natural sugars and carbs keep little ones active between milk feeds." },
      { title: "Gentle digestion", note: "Soft fiber is usually easy on young stomachs." },
      { title: "Potassium", note: "Supports normal muscle and nerve function as babies grow." },
    ],
    nutrition: [
      { label: "Energy", value: "Good source", bar: 0.8 },
      { label: "Potassium", value: "Rich", bar: 0.85 },
      { label: "Vitamin B6", value: "Good", bar: 0.7 },
      { label: "Fiber", value: "Gentle", bar: 0.5 },
    ],
    serving: [
      { age: "6–7 months", guidance: "2–3 tbsp smooth puree, or a soft spear for self-feeding practice." },
      { age: "8–9 months", guidance: "Small soft pieces or mashed with tiny lumps, about ¼–½ banana." },
      { age: "10–12 months", guidance: "Finger slices, pancakes, or mixed into porridge — up to ½–1 banana." },
    ],
    prep: [
      "Choose ripe bananas with brown speckles — sweetest and softest.",
      "Mash with a fork until smooth, or leave tiny lumps for Stage 2.",
      "Mix into ragi or oat porridge for natural sweetness.",
    ],
    storage: [
      "Keep at room temperature away from direct sun.",
      "Once cut, mash and refrigerate in a covered bowl and use the same day.",
      "Overripe bananas freeze well for porridges and pancakes.",
    ],
    precautions: [
      "Serve ripe banana — unripe can be harder to digest.",
      "If constipated, balance with water-rich fruits like pear.",
      "As with any new food, introduce during the day and observe.",
    ],
    combos: ["ragi", "oats", "curd", "peanut-powder"],
    history: {
      introducedOn: "12 Apr",
      tries: 9,
      verdict: "loved",
      note: "Anvi lights up for banana — especially mashed into ragi porridge.",
    },
    iraNote:
      "Banana is one of Anvi's safest wins — she has loved it across 9 tries. I often pair it with iron-rich foods like ragi, since its sweetness helps new flavours feel familiar.",
  },
  {
    id: "moong-dal",
    name: "Moong Dal",
    category: "Pulses & Dals",
    ageFrom: "6m+",
    image: moongDalImg,
    tagline: "The gentlest first dal — light, protein-rich",
    tags: [
      { label: "6m+", tone: "sage" },
      { label: "Protein", tone: "lavender" },
      { label: "Iron", tone: "blush" },
    ],
    benefits: [
      { title: "Easy protein", note: "Split yellow moong is considered the lightest dal for little digestions." },
      { title: "Iron support", note: "Contributes iron, important in the second half of the first year." },
      { title: "Versatile base", note: "Works as soup, khichdi, dosa batter or chilla as textures progress." },
    ],
    nutrition: [
      { label: "Protein", value: "Rich", bar: 0.85 },
      { label: "Iron", value: "Good source", bar: 0.7 },
      { label: "Folate", value: "Good", bar: 0.65 },
      { label: "Fiber", value: "Moderate", bar: 0.5 },
    ],
    serving: [
      { age: "6–7 months", guidance: "Thin, well-cooked dal water or smooth puree — 3–4 tbsp." },
      { age: "8–9 months", guidance: "Soft khichdi consistency with rice, mild seasoning, 4–6 tbsp." },
      { age: "10–12 months", guidance: "Chilla strips, thicker khichdi, or dal with soft veggie lumps." },
    ],
    prep: [
      "Rinse 2–3 times; soak 20–30 minutes for faster, softer cooking.",
      "Pressure cook until very soft, then mash or blend to the stage texture.",
      "A pinch of turmeric and a drop of ghee make it comforting and aromatic.",
    ],
    storage: [
      "Dry dal keeps for months in an airtight jar away from moisture.",
      "Cooked dal keeps 1 day refrigerated; reheat thoroughly and thin with warm water.",
      "Soaked dal can be refrigerated for up to a day before cooking.",
    ],
    precautions: [
      "Cook until completely soft — undercooked dal is harder to digest.",
      "Introduce plain first; add spices gradually over weeks.",
      "Skim any froth while cooking for a gentler soup.",
    ],
    combos: ["rice", "carrot", "pumpkin", "spinach"],
    history: {
      introducedOn: "28 Mar",
      tries: 12,
      verdict: "loved",
      note: "Khichdi days are happy days — Anvi finishes most of her bowl.",
    },
    iraNote:
      "Moong dal is Anvi's most reliable protein. Because she accepts it so well, I use it as a base to introduce new vegetables like carrots and pumpkin.",
  },
  {
    id: "sweet-potato",
    name: "Sweet Potato",
    category: "Vegetables",
    ageFrom: "6m+",
    image: sweetPotatoImg,
    tagline: "Creamy, naturally sweet, vitamin-A rich",
    tags: [
      { label: "6m+", tone: "sage" },
      { label: "Vitamin A", tone: "honey" },
      { label: "Comfort food", tone: "blush" },
    ],
    benefits: [
      { title: "Vitamin A", note: "Beta-carotene supports eye health and immunity." },
      { title: "Slow energy", note: "Complex carbs keep energy steady through playtime." },
      { title: "Creamy texture", note: "Mashes beautifully — ideal for early stages." },
    ],
    nutrition: [
      { label: "Vitamin A", value: "Rich", bar: 0.9 },
      { label: "Energy", value: "Good source", bar: 0.7 },
      { label: "Fiber", value: "Good", bar: 0.6 },
      { label: "Vitamin C", value: "Some", bar: 0.4 },
    ],
    serving: [
      { age: "6–7 months", guidance: "Smooth steamed puree, 2–3 tbsp, thinned with water or milk." },
      { age: "8–9 months", guidance: "Fork-mashed with soft lumps, or very soft steamed finger sticks." },
      { age: "10–12 months", guidance: "Soft cubes, patties, or mixed into khichdi and parathas." },
    ],
    prep: [
      "Steam or boil until a fork slides through easily, about 12–15 minutes.",
      "Mash with a little ghee for extra calories and a silky texture.",
      "Pairs beautifully with apple, carrot, or a pinch of cinnamon.",
    ],
    storage: [
      "Store whole in a cool, dark, ventilated spot — not the fridge.",
      "Cooked puree keeps 1–2 days refrigerated, or freeze in small portions.",
      "Discard any pieces with black spots or a sour smell.",
    ],
    precautions: [
      "Steam rather than boil to keep more nutrients.",
      "Very fibrous pieces should be mashed well for young babies.",
      "Introduce in the morning when trying for the first time.",
    ],
    combos: ["apple", "carrot", "moong-dal", "rice"],
    history: {
      introducedOn: "2 Apr",
      tries: 7,
      verdict: "loved",
      note: "One of Anvi's first loves — especially with a tiny bit of ghee.",
    },
    iraNote:
      "Sweet potato is a comfort food for Anvi. I lean on it when introducing something new on the same plate — a familiar favourite lowers the guard.",
  },
  {
    id: "ragi",
    name: "Ragi (Finger Millet)",
    category: "Staples & Grains",
    ageFrom: "6m+",
    image: ragiPorridge,
    tagline: "Tiny grain, mighty calcium and iron",
    tags: [
      { label: "6m+", tone: "sage" },
      { label: "Iron rich", tone: "blush" },
      { label: "Calcium", tone: "sky" },
    ],
    benefits: [
      { title: "Bone-building calcium", note: "One of the richest grain sources of calcium." },
      { title: "Iron support", note: "Helps meet rising iron needs after 6 months." },
      { title: "Sustained energy", note: "Slow-release carbs make it a perfect breakfast base." },
    ],
    nutrition: [
      { label: "Calcium", value: "Rich", bar: 0.9 },
      { label: "Iron", value: "Rich", bar: 0.8 },
      { label: "Fiber", value: "Good", bar: 0.6 },
      { label: "Protein", value: "Moderate", bar: 0.5 },
    ],
    serving: [
      { age: "6–7 months", guidance: "Thin, smooth porridge — start with 2–3 tbsp and build up." },
      { age: "8–9 months", guidance: "Thicker porridge with fruit mash, about 4–5 tbsp." },
      { age: "10–12 months", guidance: "Ragi dosa, idli, or soft ragi-banana pancakes." },
    ],
    prep: [
      "Whisk ragi flour into cold water first to avoid lumps.",
      "Cook on low, stirring, until glossy and thick — 3–4 minutes.",
      "Add mashed banana or apple at the end, off the heat.",
    ],
    storage: [
      "Keep flour airtight and dry; use within a month of opening.",
      "Cooked porridge is best fresh — it thickens quickly as it sits.",
      "Refrigerate flour in humid weather to prevent rancidity.",
    ],
    precautions: [
      "Cook thoroughly — raw ragi flour is hard to digest.",
      "Thin the porridge well for early stages; it thickens as it cools.",
      "Pair with fruit for vitamin C, which helps iron absorption.",
    ],
    combos: ["banana", "apple", "peanut-powder", "curd"],
    history: {
      introducedOn: "18 Apr",
      tries: 6,
      verdict: "okay",
      note: "Accepts it well when banana is mixed in — plain is still a maybe.",
    },
    iraNote:
      "Anvi is warming up to ragi. Banana is my bridge — its sweetness makes the earthy ragi flavour familiar, and the pairing quietly adds iron to her mornings.",
  },
  {
    id: "carrot",
    name: "Carrot",
    category: "Vegetables",
    ageFrom: "6m+",
    image: carrotImg,
    tagline: "Sweet, bright and full of beta-carotene",
    tags: [
      { label: "6m+", tone: "sage" },
      { label: "Vitamin A", tone: "honey" },
    ],
    benefits: [
      { title: "Eye health", note: "Beta-carotene converts to vitamin A, supporting vision." },
      { title: "Naturally sweet", note: "A friendly first vegetable for most babies." },
      { title: "Immune support", note: "Antioxidants lend everyday resilience." },
    ],
    nutrition: [
      { label: "Vitamin A", value: "Rich", bar: 0.9 },
      { label: "Fiber", value: "Good", bar: 0.6 },
      { label: "Vitamin K", value: "Some", bar: 0.4 },
      { label: "Energy", value: "Light", bar: 0.3 },
    ],
    serving: [
      { age: "6–7 months", guidance: "Very smooth steamed puree, 2–3 tbsp." },
      { age: "8–9 months", guidance: "Mashed with soft lumps or well-steamed soft sticks." },
      { age: "10–12 months", guidance: "Soft grated in khichdi, paratha, or soft-cooked coins." },
    ],
    prep: [
      "Peel, chop and steam until very soft — about 10–12 minutes.",
      "Blend with a little cooking water for a silky puree.",
      "Simmer with moong dal for a mild, golden soup.",
    ],
    storage: [
      "Refrigerate in a breathable bag; use within a week.",
      "Cut carrots soften faster — use within 2–3 days.",
      "Puree freezes well in ice-cube trays for quick meals.",
    ],
    precautions: [
      "Always cook until soft — raw carrot is a choking hazard.",
      "Orange palms from lots of carrot are harmless and fade.",
      "Fresh carrots are sweetest; avoid limp or cracked ones.",
    ],
    combos: ["moong-dal", "rice", "sweet-potato", "green-peas"],
    history: {
      introducedOn: "20 Apr",
      tries: 4,
      verdict: "okay",
      note: "Mixed reactions plain — accepted happily inside moong soup.",
    },
    iraNote:
      "Carrot is a 'quiet yes' for Anvi — she prefers it blended into soups and khichdi rather than alone. I keep pairing it with moong dal, and acceptance keeps rising.",
  },
  {
    id: "oats",
    name: "Oats",
    category: "Staples & Grains",
    ageFrom: "6m+",
    image: oatsImg,
    tagline: "Soft, hearty and fibre-friendly",
    tags: [
      { label: "6m+", tone: "sage" },
      { label: "Fiber", tone: "honey" },
    ],
    benefits: [
      { title: "Gentle fiber", note: "Keeps little tummies regular without heaviness." },
      { title: "Sustained energy", note: "A slow-burn breakfast for busy mornings." },
      { title: "Iron & zinc", note: "Contributes minerals babies need more of after 6 months." },
    ],
    nutrition: [
      { label: "Fiber", value: "Rich", bar: 0.8 },
      { label: "Iron", value: "Good source", bar: 0.6 },
      { label: "Protein", value: "Moderate", bar: 0.55 },
      { label: "Energy", value: "Good source", bar: 0.65 },
    ],
    serving: [
      { age: "6–7 months", guidance: "Finely ground, well-cooked thin porridge, 2–3 tbsp." },
      { age: "8–9 months", guidance: "Soft cooked rolled oats with fruit mash, 4–5 tbsp." },
      { age: "10–12 months", guidance: "Oats idli, pancakes, or porridge with soft fruit pieces." },
    ],
    prep: [
      "Use plain rolled or quick oats — no flavoured packets.",
      "Simmer in water or milk until very soft, then mash lightly.",
      "Stir in banana or stewed apple for sweetness.",
    ],
    storage: [
      "Airtight container in a cool dry place for up to 2 months.",
      "Cooked oats keep a day refrigerated; loosen with warm water.",
      "Check for freshness — stale oats taste bitter.",
    ],
    precautions: [
      "Choose plain oats; instant flavoured mixes have added sugar and salt.",
      "Cook softer than adult texture for early stages.",
      "Introduce gradually if baby is new to grains.",
    ],
    combos: ["banana", "apple", "curd", "peanut-powder"],
    history: null,
    iraNote:
      "Oats haven't been introduced to Anvi yet. Given she enjoys ragi porridge, oats are a natural next grain — I'll suggest them for tomorrow's breakfast.",
  },
  {
    id: "rice",
    name: "Rice",
    category: "Staples & Grains",
    ageFrom: "6m+",
    image: riceImg,
    tagline: "The comforting base of so many first meals",
    tags: [
      { label: "6m+", tone: "sage" },
      { label: "Gentle", tone: "sky" },
    ],
    benefits: [
      { title: "Easy energy", note: "Soft rice is among the gentlest foods for new eaters." },
      { title: "Perfect carrier", note: "Carries dals, vegetables and ghee into one soft bite." },
      { title: "Low allergen", note: "Rarely causes reactions — a safe starting grain." },
    ],
    nutrition: [
      { label: "Energy", value: "Good source", bar: 0.7 },
      { label: "Protein", value: "Light", bar: 0.35 },
      { label: "Iron", value: "Light", bar: 0.25 },
      { label: "Fiber", value: "Light", bar: 0.25 },
    ],
    serving: [
      { age: "6–7 months", guidance: "Very soft, mashed rice or thin rice kanji, 3–4 tbsp." },
      { age: "8–9 months", guidance: "Soft khichdi texture with dal and vegetables, 4–6 tbsp." },
      { age: "10–12 months", guidance: "Soft family rice dishes — curd rice, dal chawal." },
    ],
    prep: [
      "Cook with extra water until grains are very soft.",
      "Mash lightly with the back of a ladle for early stages.",
      "Combine with dal in a 2:1 ratio for classic khichdi.",
    ],
    storage: [
      "Keep dry rice airtight; it stores for months.",
      "Cooked rice should be eaten fresh or refrigerated within an hour.",
      "Reheat cooked rice thoroughly, adding a splash of water.",
    ],
    precautions: [
      "Serve soft and slightly mushy for early stages.",
      "Freshly cooked is best; avoid long room-temperature storage.",
      "Balance plain rice meals with dal or vegetables for protein.",
    ],
    combos: ["moong-dal", "carrot", "spinach", "curd"],
    history: {
      introducedOn: "25 Mar",
      tries: 14,
      verdict: "loved",
      note: "Khichdi rice is a daily comfort — no fuss, ever.",
    },
    iraNote:
      "Rice is Anvi's most eaten food. It anchors her khichdi, which means I can rotate vegetables through it almost invisibly.",
  },
  {
    id: "apple",
    name: "Apple",
    category: "Fruits",
    ageFrom: "6m+",
    image: appleImg,
    tagline: "Stewed soft, sweet and tummy-friendly",
    tags: [
      { label: "6m+", tone: "sage" },
      { label: "Vitamin C", tone: "honey" },
    ],
    benefits: [
      { title: "Gentle digestion", note: "Stewed apple is a classic comfort for little stomachs." },
      { title: "Vitamin C", note: "Supports iron absorption from grains like ragi." },
      { title: "Hydration", note: "High water content helps on warm days." },
    ],
    nutrition: [
      { label: "Vitamin C", value: "Good", bar: 0.6 },
      { label: "Fiber", value: "Good", bar: 0.6 },
      { label: "Energy", value: "Moderate", bar: 0.5 },
      { label: "Potassium", value: "Some", bar: 0.35 },
    ],
    serving: [
      { age: "6–7 months", guidance: "Steamed and pureed smooth, 2–3 tbsp." },
      { age: "8–9 months", guidance: "Soft stewed pieces or grated raw in tiny amounts." },
      { age: "10–12 months", guidance: "Thin soft slices to hold, or baked apple fingers." },
    ],
    prep: [
      "Peel, core and steam or simmer until soft — about 8 minutes.",
      "Puree smooth or mash with a fork for Stage 2.",
      "A tiny pinch of cinnamon makes a lovely change.",
    ],
    storage: [
      "Apples keep 1–2 weeks in the fridge crisper.",
      "Stewed apple keeps 1–2 days refrigerated.",
      "Freeze stewed apple puree in portions for up to a month.",
    ],
    precautions: [
      "Always cook or grate finely for babies under 9 months.",
      "Raw hard apple pieces are a choking hazard for early eaters.",
      "Choose sweet varieties — sour apples can be off-putting at first.",
    ],
    combos: ["sweet-potato", "oats", "ragi", "curd"],
    history: {
      introducedOn: "8 Apr",
      tries: 5,
      verdict: "loved",
      note: "Stewed apple disappears fast — especially with sweet potato.",
    },
    iraNote:
      "Apple is a trusted friend in Anvi's bowl. I pair it with iron-rich meals because its vitamin C gently boosts iron absorption.",
  },
  {
    id: "pumpkin",
    name: "Pumpkin",
    category: "Vegetables",
    ageFrom: "6m+",
    image: pumpkinImg,
    tagline: "Silky, mild and wonderfully mashable",
    tags: [
      { label: "6m+", tone: "sage" },
      { label: "Vitamin A", tone: "honey" },
    ],
    benefits: [
      { title: "Vitamin A", note: "Bright orange flesh means plenty of beta-carotene." },
      { title: "Ultra-soft texture", note: "Steams into the smoothest purees." },
      { title: "Mild flavour", note: "A calm base that accepts spices gently later on." },
    ],
    nutrition: [
      { label: "Vitamin A", value: "Rich", bar: 0.85 },
      { label: "Fiber", value: "Good", bar: 0.55 },
      { label: "Potassium", value: "Good", bar: 0.5 },
      { label: "Energy", value: "Light", bar: 0.3 },
    ],
    serving: [
      { age: "6–7 months", guidance: "Smooth steamed puree, 2–3 tbsp." },
      { age: "8–9 months", guidance: "Mashed with khichdi or dal, or very soft cubes." },
      { age: "10–12 months", guidance: "Soft roasted pieces, pumpkin paratha or soup." },
    ],
    prep: [
      "Peel, deseed and cube; steam 10–12 minutes until very soft.",
      "Mash with a little ghee — pumpkin loves it.",
      "Simmer into moong dal for a golden, comforting khichdi.",
    ],
    storage: [
      "Cut pumpkin keeps 2–3 days refrigerated, wrapped.",
      "Puree freezes beautifully in small portions.",
      "Whole pumpkins store for weeks in a cool dry spot.",
    ],
    precautions: [
      "Cook until completely soft for early stages.",
      "Choose sweet cooking pumpkin, not carving varieties.",
      "Introduce plainly before mixing with strong flavours.",
    ],
    combos: ["moong-dal", "rice", "carrot", "curd"],
    history: null,
    iraNote:
      "Pumpkin is next on my list for Anvi — its texture is nearly identical to her beloved sweet potato, so acceptance is likely to be quick.",
  },
  {
    id: "suji",
    name: "Suji (Semolina)",
    category: "Staples & Grains",
    ageFrom: "6m+",
    image: sujiImg,
    tagline: "Quick, soft and endlessly adaptable",
    tags: [
      { label: "6m+", tone: "sage" },
      { label: "Quick cook", tone: "sky" },
    ],
    benefits: [
      { title: "Quick meals", note: "Cooks in minutes — a lifesaver on busy days." },
      { title: "Soft texture", note: "Naturally smooth, easy for early eaters." },
      { title: "Versatile", note: "Sweet kheer or savoury upma from the same jar." },
    ],
    nutrition: [
      { label: "Energy", value: "Good source", bar: 0.7 },
      { label: "Protein", value: "Moderate", bar: 0.45 },
      { label: "Iron", value: "Some", bar: 0.35 },
      { label: "Fiber", value: "Light", bar: 0.3 },
    ],
    serving: [
      { age: "6–7 months", guidance: "Thin, well-cooked suji porridge, 2–3 tbsp." },
      { age: "8–9 months", guidance: "Soft upma with finely grated veggies, 4–5 tbsp." },
      { age: "10–12 months", guidance: "Soft idlis, upma with soft lumps, or kheer." },
    ],
    prep: [
      "Dry roast lightly for a nuttier flavour, then cool.",
      "Add to boiling water slowly, stirring to avoid lumps.",
      "Finish with fruit puree for sweet versions, ghee for savoury.",
    ],
    storage: [
      "Store airtight; roasted suji keeps longer.",
      "Cooked suji dishes are best eaten fresh.",
      "Keep away from moisture to avoid clumping.",
    ],
    precautions: [
      "Suji is wheat-based — introduce after wheat is accepted.",
      "Cook thoroughly; undercooked suji is gritty.",
      "Watch texture — it thickens fast as it cools.",
    ],
    combos: ["banana", "carrot", "green-peas", "curd"],
    history: null,
    iraNote:
      "Suji is a handy quick-cook grain for Anvi's rotation. Since wheat hasn't been introduced yet, I'll flag it gently when we plan her first suji meal.",
  },
  {
    id: "masoor-dal",
    name: "Masoor Dal",
    category: "Pulses & Dals",
    ageFrom: "7m+",
    image: masoorDalImg,
    tagline: "Quick-cooking red lentils, rich in iron",
    tags: [
      { label: "7m+", tone: "sage" },
      { label: "Iron", tone: "blush" },
      { label: "Protein", tone: "lavender" },
    ],
    benefits: [
      { title: "Iron-rich", note: "A strong plant source of iron for growing babies." },
      { title: "Fast cooking", note: "Red lentils soften quickly with no soaking." },
      { title: "Creamy result", note: "Breaks down into a naturally smooth soup." },
    ],
    nutrition: [
      { label: "Iron", value: "Rich", bar: 0.85 },
      { label: "Protein", value: "Rich", bar: 0.8 },
      { label: "Folate", value: "Good", bar: 0.7 },
      { label: "Fiber", value: "Good", bar: 0.6 },
    ],
    serving: [
      { age: "7–8 months", guidance: "Smooth, thin masoor soup, 3–4 tbsp." },
      { age: "9–10 months", guidance: "Soft dal with rice, lightly mashed, 4–6 tbsp." },
      { age: "11–12 months", guidance: "Family-style dal with soft vegetables." },
    ],
    prep: [
      "Rinse well; no soaking needed.",
      "Simmer 15–20 minutes until completely soft and creamy.",
      "Mash or blend to the right texture for the stage.",
    ],
    storage: [
      "Dry lentils keep for months in an airtight jar.",
      "Cooked dal keeps 1 day refrigerated.",
      "Freeze cooked dal in portions for up to a month.",
    ],
    precautions: [
      "Introduce after moong dal is well accepted.",
      "Cook fully soft — firm lentils are hard to digest.",
      "Start with small servings; legumes can cause gas at first.",
    ],
    combos: ["rice", "carrot", "pumpkin", "spinach"],
    history: null,
    iraNote:
      "Masoor dal is a natural step up from moong for Anvi — a little richer, a little earthier, and a lovely iron boost now that she's past 7 months.",
  },
  {
    id: "green-peas",
    name: "Green Peas",
    category: "Vegetables",
    ageFrom: "6m+",
    image: greenPeasImg,
    tagline: "Sweet little protein pods",
    tags: [
      { label: "6m+", tone: "sage" },
      { label: "Protein", tone: "lavender" },
    ],
    benefits: [
      { title: "Plant protein", note: "Surprisingly protein-rich for a vegetable." },
      { title: "Sweet flavour", note: "Naturally sweet — usually an easy yes." },
      { title: "Fiber", note: "Keeps digestion moving comfortably." },
    ],
    nutrition: [
      { label: "Protein", value: "Good", bar: 0.65 },
      { label: "Fiber", value: "Rich", bar: 0.75 },
      { label: "Vitamin C", value: "Good", bar: 0.55 },
      { label: "Iron", value: "Some", bar: 0.4 },
    ],
    serving: [
      { age: "6–7 months", guidance: "Steamed and pureed smooth, 2–3 tbsp." },
      { age: "8–9 months", guidance: "Lightly smashed peas in khichdi or mash." },
      { age: "10–12 months", guidance: "Soft whole peas to pick up — great pincer practice." },
    ],
    prep: [
      "Steam or boil 6–8 minutes until very soft.",
      "Blend smooth for early stages; skins slip off easily when mashed.",
      "Stir into khichdi, soups or mashed potato-style bases.",
    ],
    storage: [
      "Frozen peas are just as nutritious — keep a bag handy.",
      "Fresh peas keep 2–3 days refrigerated in their pods.",
      "Cooked peas keep a day refrigerated.",
    ],
    precautions: [
      "Smash or mash peas for under-9-months — whole peas can be a choking risk.",
      "Frozen peas must be fully cooked before serving.",
      "Introduce in small amounts — legumes can cause gas.",
    ],
    combos: ["rice", "carrot", "sweet-potato", "suji"],
    history: null,
    iraNote:
      "Peas are in the freezer right now, so they'll appear in Anvi's plan this week — lightly smashed into khichdi first, since skins can bother new eaters.",
  },
  {
    id: "curd",
    name: "Curd (Yogurt)",
    category: "Dairy",
    ageFrom: "6m+",
    image: curdImg,
    tagline: "Cool, creamy and probiotic",
    tags: [
      { label: "6m+", tone: "sage" },
      { label: "Probiotic", tone: "sky" },
      { label: "Calcium", tone: "lavender" },
    ],
    benefits: [
      { title: "Gut friendly", note: "Live cultures support a happy little tummy." },
      { title: "Calcium", note: "Supports rapidly growing bones." },
      { title: "Cooling comfort", note: "Soothing on warm days and during teething." },
    ],
    nutrition: [
      { label: "Calcium", value: "Rich", bar: 0.8 },
      { label: "Protein", value: "Good", bar: 0.6 },
      { label: "Vitamin B12", value: "Good", bar: 0.5 },
      { label: "Probiotics", value: "Present", bar: 0.7 },
    ],
    serving: [
      { age: "6–7 months", guidance: "2–3 tbsp plain, fresh curd — not sour." },
      { age: "8–9 months", guidance: "Curd with soft fruit mash, or curd rice, 4–5 tbsp." },
      { age: "10–12 months", guidance: "Small bowl with meals, raita-style with soft veggies." },
    ],
    prep: [
      "Use fresh, plain, homemade-style curd — never sour.",
      "Serve at room temperature, not fridge-cold.",
      "Stir in fruit mash for natural sweetness.",
    ],
    storage: [
      "Refrigerate and use within 1–2 days of setting.",
      "Do not reheat — serve as is, at room temperature.",
      "Discard if it smells sharp or tastes sour.",
    ],
    precautions: [
      "Always choose plain — no added sugar or flavours.",
      "Skip on days when baby has a cold, per family practice.",
      "If dairy is new, introduce in the morning and observe.",
    ],
    combos: ["banana", "rice", "apple", "oats"],
    history: {
      introducedOn: "15 Apr",
      tries: 6,
      verdict: "loved",
      note: "Curd rice is a calm-evening favourite.",
    },
    iraNote:
      "Curd is a quiet hero for Anvi — it cools, it comforts, and it makes rice meals feel complete. I schedule it at lunch or dinner, never straight from the fridge.",
  },
  {
    id: "spinach",
    name: "Spinach",
    category: "Vegetables",
    ageFrom: "7m+",
    image: spinachImg,
    tagline: "Soft-cooked greens for iron and folate",
    tags: [
      { label: "7m+", tone: "sage" },
      { label: "Iron", tone: "blush" },
      { label: "Folate", tone: "lavender" },
    ],
    benefits: [
      { title: "Iron & folate", note: "Leafy greens support blood health and growth." },
      { title: "Vitamin K", note: "Important for bones and normal clotting." },
      { title: "Mild when cooked", note: "Blends invisibly into dals and khichdi." },
    ],
    nutrition: [
      { label: "Iron", value: "Good source", bar: 0.7 },
      { label: "Folate", value: "Rich", bar: 0.8 },
      { label: "Vitamin K", value: "Rich", bar: 0.85 },
      { label: "Vitamin C", value: "Some", bar: 0.4 },
    ],
    serving: [
      { age: "7–8 months", guidance: "Well-cooked, smooth spinach puree mixed into dal, 1–2 tbsp." },
      { age: "9–10 months", guidance: "Finely chopped, soft-cooked in khichdi or soup." },
      { age: "11–12 months", guidance: "Soft palak paratha pieces or dal palak with rice." },
    ],
    prep: [
      "Wash leaves thoroughly; discard thick stems.",
      "Blanch or steam 3–4 minutes, then puree or chop finely.",
      "Always mix into a base — dal, khichdi, potato — never serve alone at first.",
    ],
    storage: [
      "Use fresh leaves within 1–2 days — they wilt fast.",
      "Cooked spinach puree keeps a day refrigerated.",
      "Do not reheat cooked spinach more than once.",
    ],
    precautions: [
      "Always cook — raw spinach isn't for babies.",
      "Serve fresh; avoid keeping cooked spinach too long.",
      "Introduce greens mixed into familiar foods.",
    ],
    combos: ["moong-dal", "rice", "sweet-potato", "curd"],
    history: null,
    iraNote:
      "Greens are the next frontier for Anvi. Spinach hides beautifully inside moong dal — my favourite trick for first leafy introductions.",
  },
  {
    id: "peanut-powder",
    name: "Peanut Powder",
    category: "Nuts & Seeds",
    ageFrom: "6m+",
    image: peanutPowderImg,
    tagline: "Early, safe peanut introduction — finely ground",
    tags: [
      { label: "6m+", tone: "sage" },
      { label: "Allergen intro", tone: "rose" },
      { label: "Protein", tone: "lavender" },
    ],
    benefits: [
      { title: "Early allergen introduction", note: "Guidelines support introducing peanut early in safe forms." },
      { title: "Protein & healthy fats", note: "Dense nutrition in tiny spoonfuls." },
      { title: "Energy boost", note: "A little goes a long way in porridges." },
    ],
    nutrition: [
      { label: "Protein", value: "Rich", bar: 0.85 },
      { label: "Healthy fats", value: "Rich", bar: 0.8 },
      { label: "Energy", value: "Rich", bar: 0.8 },
      { label: "Vitamin E", value: "Good", bar: 0.55 },
    ],
    serving: [
      { age: "6–7 months", guidance: "¼ tsp fine powder stirred into puree or porridge, after a supervised first try." },
      { age: "8–9 months", guidance: "½ tsp mixed into porridge, fruit mash or curd." },
      { age: "10–12 months", guidance: "Up to 1 tsp in porridges, pancakes and chilla batter." },
    ],
    prep: [
      "Use finely ground, unsalted peanut powder only.",
      "First introduction: a tiny amount in the morning, watch for 2 hours.",
      "Never serve spoonfuls of thick nut butter — always thinned or powdered.",
    ],
    storage: [
      "Airtight jar in a cool place; use within a month.",
      "Refrigerate in warm weather — nut oils turn rancid.",
      "Smell before use; fresh peanut powder smells sweet and nutty.",
    ],
    precautions: [
      "Peanut is a common allergen — first tastes should be tiny and supervised.",
      "Introduce only when baby is well, in the morning.",
      "If there's a family history of peanut allergy, speak with your pediatrician first.",
    ],
    combos: ["banana", "oats", "ragi", "curd"],
    history: {
      introducedOn: "2 May",
      tries: 2,
      verdict: "okay",
      note: "Two tiny introductions so far — no reaction, accepted in banana mash.",
    },
    iraNote:
      "Peanut introduction is going smoothly for Anvi — two tiny tries, no reactions. I'll keep it in gentle rotation, always finely powdered, always mornings.",
  },
  {
    id: "bottle-gourd",
    name: "Bottle Gourd (Lauki)",
    category: "Vegetables",
    ageFrom: "6m+",
    image: bottleGourdImg,
    tagline: "Watery, cooling and very gentle",
    tags: [
      { label: "6m+", tone: "sage" },
      { label: "Hydrating", tone: "sky" },
    ],
    benefits: [
      { title: "Hydration", note: "Mostly water — gentle on warm days." },
      { title: "Very light", note: "One of the easiest vegetables to digest." },
      { title: "Neutral base", note: "Takes on the flavour of whatever it joins." },
    ],
    nutrition: [
      { label: "Water", value: "Very high", bar: 0.9 },
      { label: "Fiber", value: "Some", bar: 0.4 },
      { label: "Vitamin C", value: "Some", bar: 0.35 },
      { label: "Energy", value: "Light", bar: 0.2 },
    ],
    serving: [
      { age: "6–7 months", guidance: "Steamed smooth puree, 2–3 tbsp, mixed with dal or rice." },
      { age: "8–9 months", guidance: "Soft mashed in khichdi or soup." },
      { age: "10–12 months", guidance: "Soft-cooked pieces in family-style curries." },
    ],
    prep: [
      "Peel, deseed and steam until very soft.",
      "Always taste a piece first — bitter lauki must be discarded.",
      "Mash into dal or khichdi rather than serving plain.",
    ],
    storage: [
      "Whole gourds keep 3–4 days refrigerated.",
      "Cut pieces should be used within a day.",
      "Cooked puree keeps a day refrigerated.",
    ],
    precautions: [
      "Never use a bitter-tasting gourd — bitterness means it must be thrown away.",
      "Mild flavour means most babies prefer it mixed, not plain.",
      "Cook fully until soft.",
    ],
    combos: ["moong-dal", "rice", "carrot"],
    history: {
      introducedOn: "28 Apr",
      tries: 2,
      verdict: "disliked",
      note: "Pushed the spoon away twice when served plain.",
    },
    iraNote:
      "Anvi has refused plain bottle gourd twice — completely normal. I won't give up on it; I'll reintroduce it mixed into moong dal in a week or two, where its flavour fades into the background.",
  },
];

/* --------------------------------- meals --------------------------------- */

export const meals: Meal[] = [
  {
    id: "ragi-porridge-banana",
    name: "Ragi Porridge with Banana",
    type: "breakfast",
    time: "8:00 AM",
    image: ragiPorridge,
    ageLabel: "6m+",
    texture: "Smooth, spoonable porridge",
    tags: [
      { label: "Iron rich", tone: "blush" },
      { label: "Calcium", tone: "sky" },
      { label: "10 min", tone: "sage" },
    ],
    why: [
      "Ragi brings iron and calcium — nutrients Anvi needs more of at 7 months.",
      "Banana is one of her loved foods, so breakfast starts on a familiar note.",
      "Ragi flour and bananas are already in your pantry.",
    ],
    ingredients: [
      { name: "Ragi flour", qty: "2 tbsp", emoji: "🌾" },
      { name: "Ripe banana", qty: "½ small", emoji: "🍌" },
      { name: "Water", qty: "½ cup", emoji: "💧" },
      { name: "Ghee", qty: "a few drops", emoji: "🧈" },
    ],
    steps: [
      "Whisk the ragi flour into cold water until completely smooth — no lumps.",
      "Cook on low heat, stirring gently, until it turns glossy and thick, about 3–4 minutes.",
      "Take off the heat and stir in the mashed banana and a few drops of ghee.",
      "Cool to lukewarm. Test a dot on your wrist before serving.",
    ],
    benefits: [
      { emoji: "🦴", title: "Bone support", note: "Ragi is one of the richest grain sources of calcium." },
      { emoji: "🩸", title: "Iron for growth", note: "Helps meet the rising iron needs of 6–12 months." },
      { emoji: "⚡", title: "Steady energy", note: "Slow-release carbs plus banana keep her going till lunch." },
    ],
    nutrition: [
      { label: "Energy", value: "Good", bar: 0.7 },
      { label: "Iron", value: "Rich", bar: 0.8 },
      { label: "Calcium", value: "Rich", bar: 0.9 },
      { label: "Fiber", value: "Moderate", bar: 0.5 },
    ],
    serving: "Start with 3–4 tbsp and follow Anvi's cues — she usually asks for a little more.",
    precautions: [
      "Cook the ragi fully — undercooked ragi flour is hard to digest.",
      "The porridge thickens as it cools; loosen with warm water if needed.",
      "Serve lukewarm, never hot.",
    ],
    swaps: [
      { name: "Oats & banana porridge", note: "Same comfort, different grain — good when ragi runs out." },
      { name: "Ragi with stewed apple", note: "Swap banana for apple when you want a change of sweetness." },
    ],
    similar: ["oats-banana-porridge", "apple-sweet-potato-mash", "moong-dal-khichdi"],
    usesPantry: ["Ragi flour", "Bananas"],
  },
  {
    id: "moong-dal-khichdi",
    name: "Moong Dal Khichdi",
    type: "lunch",
    time: "12:30 PM",
    image: moongDalKhichdi,
    ageLabel: "6m+",
    texture: "Soft, moist mash",
    tags: [
      { label: "Protein", tone: "lavender" },
      { label: "One pot", tone: "sage" },
      { label: "20 min", tone: "honey" },
    ],
    why: [
      "Khichdi is Anvi's most accepted meal — a calm, guaranteed lunch.",
      "Soft carrot pieces add vitamin A and tiny lumps for Stage 2 practice.",
      "Moong dal and rice are both stocked in your pantry.",
    ],
    ingredients: [
      { name: "Moong dal", qty: "2 tbsp", emoji: "🫘" },
      { name: "Rice", qty: "2 tbsp", emoji: "🍚" },
      { name: "Carrot", qty: "2 tbsp, tiny cubes", emoji: "🥕" },
      { name: "Turmeric", qty: "a pinch", emoji: "✨" },
      { name: "Ghee", qty: "½ tsp", emoji: "🧈" },
    ],
    steps: [
      "Rinse the dal and rice together until the water runs clear.",
      "Add carrot cubes, turmeric and 1¼ cups water; pressure cook for 3 whistles.",
      "Mash lightly with a ladle — keep the texture soft and moist with tiny lumps.",
      "Stir in the ghee and cool to lukewarm before serving.",
    ],
    benefits: [
      { emoji: "💪", title: "Complete protein", note: "Dal and rice together make a gentle, complete protein." },
      { emoji: "👀", title: "Vitamin A", note: "Carrot brings beta-carotene for eyes and immunity." },
      { emoji: "😌", title: "Easy digestion", note: "Moong is the lightest dal — kind to little tummies." },
    ],
    nutrition: [
      { label: "Protein", value: "Good", bar: 0.75 },
      { label: "Energy", value: "Good", bar: 0.7 },
      { label: "Iron", value: "Moderate", bar: 0.55 },
      { label: "Vitamin A", value: "Good", bar: 0.65 },
    ],
    serving: "About 4–6 tbsp — roughly half a small bowl. Offer water alongside.",
    precautions: [
      "Texture should be soft and moist, not dry or firm.",
      "Mash any larger carrot pieces against the bowl's side.",
      "Serve warm, not hot.",
    ],
    swaps: [
      { name: "Pumpkin khichdi", note: "Swap carrot for pumpkin — sweeter and even softer." },
      { name: "Spinach khichdi", note: "A gentle way to introduce greens." },
    ],
    similar: ["carrot-moong-soup", "ragi-porridge-banana", "sweet-potato-mash"],
    usesPantry: ["Moong dal", "Rice", "Carrots"],
  },
  {
    id: "apple-sweet-potato-mash",
    name: "Apple & Sweet Potato Mash",
    type: "dinner",
    time: "6:00 PM",
    image: appleSweetPotatoMash,
    ageLabel: "6m+",
    texture: "Silky smooth mash",
    tags: [
      { label: "Vitamin A", tone: "honey" },
      { label: "Light dinner", tone: "sky" },
      { label: "15 min", tone: "sage" },
    ],
    why: [
      "Both foods are loved by Anvi — dinner stays calm and easy.",
      "Light and smooth, so it's gentle before bedtime.",
      "Sweet potato and apples are in the pantry right now.",
    ],
    ingredients: [
      { name: "Sweet potato", qty: "½ small", emoji: "🍠" },
      { name: "Apple", qty: "¼, peeled", emoji: "🍎" },
      { name: "Ghee", qty: "a few drops", emoji: "🧈" },
      { name: "Cinnamon", qty: "a tiny pinch (optional)", emoji: "🍂" },
    ],
    steps: [
      "Peel and cube the sweet potato; steam for 12–15 minutes until very soft.",
      "Add the apple pieces for the last 5 minutes of steaming.",
      "Mash together until silky, loosening with a little warm water.",
      "Finish with ghee and the tiniest pinch of cinnamon. Serve lukewarm.",
    ],
    benefits: [
      { emoji: "👀", title: "Vitamin A", note: "Sweet potato's beta-carotene supports eyes and immunity." },
      { emoji: "🍎", title: "Vitamin C", note: "Apple adds freshness and helps iron absorption from the day." },
      { emoji: "🌙", title: "Gentle evening meal", note: "Light and smooth — settles well before sleep." },
    ],
    nutrition: [
      { label: "Vitamin A", value: "Rich", bar: 0.9 },
      { label: "Energy", value: "Good", bar: 0.6 },
      { label: "Fiber", value: "Good", bar: 0.6 },
      { label: "Vitamin C", value: "Moderate", bar: 0.45 },
    ],
    serving: "3–5 tbsp is plenty for dinner — evenings are usually her lighter meal.",
    precautions: [
      "Steam until a fork slides through with no resistance.",
      "Mash completely smooth for a calm evening texture.",
      "Introduce cinnamon only if spices are already accepted.",
    ],
    swaps: [
      { name: "Pumpkin & apple mash", note: "Nearly identical texture with a new vegetable." },
      { name: "Sweet potato & banana", note: "Extra sweet comfort when apples run out." },
    ],
    similar: ["sweet-potato-mash", "ragi-porridge-banana", "moong-dal-khichdi"],
    usesPantry: ["Sweet potato", "Apples"],
  },
  {
    id: "oats-banana-porridge",
    name: "Oats & Banana Porridge",
    type: "breakfast",
    time: "8:00 AM",
    image: oatsImg,
    ageLabel: "6m+",
    texture: "Soft, creamy porridge",
    tags: [
      { label: "New grain", tone: "lavender" },
      { label: "Fiber", tone: "honey" },
      { label: "8 min", tone: "sage" },
    ],
    why: [
      "A gentle first introduction to oats — her fourth grain.",
      "Banana keeps the flavour familiar while the texture is new.",
      "Uses pantry oats and bananas before they over-ripen.",
    ],
    ingredients: [
      { name: "Rolled oats", qty: "2 tbsp", emoji: "🥣" },
      { name: "Ripe banana", qty: "½ small", emoji: "🍌" },
      { name: "Water", qty: "½ cup", emoji: "💧" },
    ],
    steps: [
      "Simmer oats in water for 5–6 minutes until very soft.",
      "Mash lightly with the back of a spoon.",
      "Stir in mashed banana off the heat. Cool to lukewarm.",
    ],
    benefits: [
      { emoji: "🌾", title: "New grain exposure", note: "Rotating grains builds a broad, resilient palate." },
      { emoji: "🚼", title: "Gentle fiber", note: "Keeps digestion comfortable and regular." },
      { emoji: "⚡", title: "Slow energy", note: "A steady start to an active morning." },
    ],
    nutrition: [
      { label: "Fiber", value: "Rich", bar: 0.8 },
      { label: "Energy", value: "Good", bar: 0.7 },
      { label: "Iron", value: "Moderate", bar: 0.5 },
      { label: "Protein", value: "Moderate", bar: 0.5 },
    ],
    serving: "Start with 3–4 tbsp — first oats meal, so watch how it sits.",
    precautions: [
      "First time with oats? Serve in the morning and observe.",
      "Use plain oats only — no flavoured instant mixes.",
      "Cook softer than adult porridge.",
    ],
    swaps: [
      { name: "Ragi & banana porridge", note: "Fall back to the familiar if oats feel too new." },
      { name: "Suji banana porridge", note: "Once wheat is introduced." },
    ],
    similar: ["ragi-porridge-banana", "apple-sweet-potato-mash", "banana-mash-snack"],
    usesPantry: ["Oats", "Bananas"],
  },
  {
    id: "carrot-moong-soup",
    name: "Carrot & Moong Soup",
    type: "lunch",
    time: "12:30 PM",
    image: carrotMoongSoup,
    ageLabel: "6m+",
    texture: "Smooth, warm soup",
    tags: [
      { label: "Vitamin A", tone: "honey" },
      { label: "Uses pantry", tone: "sage" },
      { label: "20 min", tone: "lavender" },
    ],
    why: [
      "Carrots need using soon — this puts them at the center of lunch.",
      "Moong dal makes the soup filling, not just a drink.",
      "Anvi accepts carrot best blended into moong.",
    ],
    ingredients: [
      { name: "Carrot", qty: "1 small, chopped", emoji: "🥕" },
      { name: "Moong dal", qty: "1½ tbsp", emoji: "🫘" },
      { name: "Turmeric", qty: "a pinch", emoji: "✨" },
      { name: "Ghee", qty: "a few drops", emoji: "🧈" },
    ],
    steps: [
      "Simmer carrot, moong dal and turmeric in 1 cup water for 15 minutes.",
      "Blend or mash until smooth and soupy.",
      "Finish with ghee. Serve warm in a small bowl or sippy cup.",
    ],
    benefits: [
      { emoji: "🥕", title: "Vitamin A", note: "A full carrot serving, hidden in a friendly soup." },
      { emoji: "💪", title: "Protein", note: "Moong dal makes it a real meal." },
      { emoji: "🥄", title: "Texture practice", note: "A gentle step between purees and mashes." },
    ],
    nutrition: [
      { label: "Vitamin A", value: "Rich", bar: 0.85 },
      { label: "Protein", value: "Moderate", bar: 0.55 },
      { label: "Energy", value: "Moderate", bar: 0.5 },
      { label: "Iron", value: "Some", bar: 0.4 },
    ],
    serving: "A small bowl — about 5–6 tbsp — plus a few sips of water after.",
    precautions: [
      "Blend until smooth — no carrot chunks at this stage.",
      "Serve warm, not hot.",
      "Great use of carrots before they soften in the fridge.",
    ],
    swaps: [
      { name: "Pumpkin moong soup", note: "Same idea with pumpkin." },
      { name: "Moong dal khichdi", note: "If you prefer a spoonable lunch." },
    ],
    similar: ["moong-dal-khichdi", "sweet-potato-mash", "oats-banana-porridge"],
    usesPantry: ["Carrots", "Moong dal"],
  },
  {
    id: "banana-mash-snack",
    name: "Banana Mash with Peanut Powder",
    type: "snack",
    time: "4:00 PM",
    image: bananaImg,
    ageLabel: "6m+",
    texture: "Soft mash",
    tags: [
      { label: "No cook", tone: "sage" },
      { label: "Energy", tone: "honey" },
      { label: "2 min", tone: "lavender" },
    ],
    why: [
      "A zero-cook snack for the afternoon slump.",
      "Continues Anvi's gentle peanut introduction in a food she loves.",
      "Uses the ripe bananas before they soften further.",
    ],
    ingredients: [
      { name: "Ripe banana", qty: "½ small", emoji: "🍌" },
      { name: "Peanut powder", qty: "¼ tsp", emoji: "🥜" },
      { name: "Curd", qty: "1 tbsp (optional)", emoji: "🍶" },
    ],
    steps: [
      "Mash the banana until smooth with tiny lumps.",
      "Stir in the peanut powder until fully mixed.",
      "Fold in curd if using. Serve fresh.",
    ],
    benefits: [
      { emoji: "⚡", title: "Quick energy", note: "Perfect before evening playtime." },
      { emoji: "🥜", title: "Allergen continuity", note: "Regular tiny exposures keep peanut tolerance building." },
      { emoji: "🍌", title: "Familiar comfort", note: "Her favourite fruit carries the new addition." },
    ],
    nutrition: [
      { label: "Energy", value: "Good", bar: 0.7 },
      { label: "Protein", value: "Moderate", bar: 0.5 },
      { label: "Potassium", value: "Rich", bar: 0.8 },
      { label: "Healthy fats", value: "Some", bar: 0.4 },
    ],
    serving: "2–3 tbsp — a snack, not a meal.",
    precautions: [
      "Only if peanut has already been introduced without reaction.",
      "Serve fresh — mashed banana browns quickly.",
      "Sit her upright while eating, as always.",
    ],
    swaps: [
      { name: "Banana with curd", note: "Skip peanut on days you want it simpler." },
      { name: "Stewed apple", note: "When bananas run out." },
    ],
    similar: ["oats-banana-porridge", "ragi-porridge-banana"],
    usesPantry: ["Bananas", "Peanut powder"],
  },
  {
    id: "moong-chilla-strips",
    name: "Moong Dal Chilla Strips",
    type: "dinner",
    time: "6:00 PM",
    image: moongChilla,
    ageLabel: "8m+",
    texture: "Soft finger food strips",
    tags: [
      { label: "Finger food", tone: "lavender" },
      { label: "Protein", tone: "blush" },
      { label: "Soak ahead", tone: "honey" },
    ],
    why: [
      "A first finger food — soft strips support self-feeding practice.",
      "Soak the dal tonight; dinner takes 10 minutes tomorrow.",
      "Protein-rich but light for the evening.",
    ],
    ingredients: [
      { name: "Moong dal", qty: "3 tbsp, soaked", emoji: "🫘" },
      { name: "Grated carrot", qty: "1 tbsp", emoji: "🥕" },
      { name: "Turmeric", qty: "a pinch", emoji: "✨" },
      { name: "Ghee", qty: "for the pan", emoji: "🧈" },
    ],
    steps: [
      "Soak moong dal for 2 hours (or overnight in the fridge), then blend into a smooth batter.",
      "Stir in grated carrot and turmeric; the batter should pour like pancake batter.",
      "Cook small chillas on a buttered pan, 2 minutes each side, until soft — not crisp.",
      "Cut into two-finger-wide strips and cool to warm before serving.",
    ],
    benefits: [
      { emoji: "🤏", title: "Self-feeding", note: "Strips are sized for her palmar grasp." },
      { emoji: "💪", title: "Protein", note: "A full moong serving in finger-food form." },
      { emoji: "🥕", title: "Hidden veg", note: "Grated carrot melts into the batter." },
    ],
    nutrition: [
      { label: "Protein", value: "Good", bar: 0.75 },
      { label: "Energy", value: "Moderate", bar: 0.55 },
      { label: "Iron", value: "Moderate", bar: 0.5 },
      { label: "Vitamin A", value: "Some", bar: 0.4 },
    ],
    serving: "2–3 soft strips — expect some to be squished and explored. That's the point.",
    precautions: [
      "Cook soft, not crispy — crisp edges are hard to gum.",
      "Stay close while she self-feeds, always.",
      "Soak the dal the night before to make dinner effortless.",
    ],
    swaps: [
      { name: "Moong dal khichdi", note: "If the evening runs late, khichdi is the calm fallback." },
      { name: "Soft suji upma", note: "Once wheat is introduced." },
    ],
    similar: ["moong-dal-khichdi", "carrot-moong-soup"],
    usesPantry: ["Moong dal", "Carrots"],
  },
  {
    id: "sweet-potato-mash",
    name: "Sweet Potato Mash",
    type: "snack",
    time: "11:00 AM",
    image: sweetPotatoMash,
    ageLabel: "6m+",
    texture: "Silky puree",
    tags: [
      { label: "Vitamin A", tone: "honey" },
      { label: "Comfort", tone: "blush" },
      { label: "15 min", tone: "sage" },
    ],
    why: [
      "A trusted favourite for a mid-morning top-up.",
      "Silky texture makes it an easy yes between bigger meals.",
      "Sweet potato is stocked and at its best this week.",
    ],
    ingredients: [
      { name: "Sweet potato", qty: "½ small", emoji: "🍠" },
      { name: "Ghee", qty: "a few drops", emoji: "🧈" },
      { name: "Warm water", qty: "to loosen", emoji: "💧" },
    ],
    steps: [
      "Steam sweet potato cubes for 12–15 minutes until very soft.",
      "Mash silky smooth with ghee, loosening with warm water.",
      "Cool to lukewarm and serve fresh.",
    ],
    benefits: [
      { emoji: "👀", title: "Vitamin A", note: "Beta-carotene for eyes and immunity." },
      { emoji: "😊", title: "Familiar favourite", note: "A guaranteed calm meal." },
      { emoji: "⚡", title: "Steady energy", note: "Complex carbs between breakfast and lunch." },
    ],
    nutrition: [
      { label: "Vitamin A", value: "Rich", bar: 0.9 },
      { label: "Energy", value: "Good", bar: 0.65 },
      { label: "Fiber", value: "Good", bar: 0.55 },
      { label: "Potassium", value: "Moderate", bar: 0.5 },
    ],
    serving: "3–4 tbsp as a mid-morning snack.",
    precautions: [
      "Steam until completely soft.",
      "Serve lukewarm.",
      "Freeze extra portions for quick future snacks.",
    ],
    swaps: [
      { name: "Pumpkin mash", note: "Same silky comfort, a new flavour." },
      { name: "Apple & sweet potato", note: "Add fruit when you want it sweeter." },
    ],
    similar: ["apple-sweet-potato-mash", "ragi-porridge-banana"],
    usesPantry: ["Sweet potato"],
  },
];

/* -------------------------------- day plans ------------------------------- */

export const todayReminders: Reminder[] = [
  { id: "r1", title: "Soak moong dal", sub: "For tomorrow's chilla batter", when: "Today · 9:00 PM", dueDate: isoDay(0), time: "9:00 PM", category: "Meal prep", source: "ira", tone: "honey", done: false },
  { id: "r2", title: "Steam sweet potato", sub: "For tonight's dinner mash", when: "Today · 5:30 PM", dueDate: isoDay(0), time: "5:30 PM", category: "Meal prep", source: "ira", tone: "sage", done: false },
];

export const tomorrowReminders: Reminder[] = [
  { id: "r3", title: "Take out frozen peas", sub: "Move to the fridge shelf", when: "Today · 9:00 PM", dueDate: isoDay(0), time: "9:00 PM", category: "Meal prep", source: "ira", tone: "sky", done: false },
  { id: "r4", title: "Mash bananas early", sub: "They're at peak ripeness", when: "Tomorrow · 7:30 AM", dueDate: isoDay(1), time: "7:30 AM", category: "Meal prep", source: "ira", tone: "sage", done: false },
  { id: "r5", title: "Offer oats at breakfast", sub: "First taste — one new food only", when: "Tomorrow · 8:00 AM", dueDate: isoDay(1), time: "8:00 AM", category: "Food introduction", source: "ira", tone: "lavender", done: false },
  { id: "r6", title: "Pick up curd and carrots", sub: "Both are running low", when: "Sat · 10:00 AM", dueDate: isoDay(2), time: "10:00 AM", category: "Grocery", source: "ira", tone: "blush", done: false },
];


export const todaysPlan: DayPlan = {
  day: "today",
  dateLabel: "Today, 21 May",
  meals: [meals[0]!, meals[1]!, meals[2]!],
  iraNote:
    "Today's plan leans on Anvi's loved foods — banana, moong dal and sweet potato — while ragi quietly adds iron and calcium to her morning. Everything uses what's already in your pantry, so there's nothing to shop for today.",
  reminders: todayReminders,
};

export const tomorrowsPlan: DayPlan = {
  day: "tomorrow",
  dateLabel: "Tomorrow, 22 May",
  meals: [meals[3]!, meals[4]!, meals[5]!, meals[6]!],
  iraNote:
    "Tomorrow is a gentle adventure: oats make their debut at breakfast, wrapped in familiar banana. Carrots get used before they soften, and dinner is her first finger food — soft chilla strips sized for little hands. Soak the dal tonight and tomorrow practically cooks itself.",
  reminders: tomorrowReminders,
};

/* ------------------------------- meal logs ------------------------------- */

export const recentMealLogs: MealLog[] = [
  {
    id: "log-1",
    mealName: "Moong Dal Khichdi",
    image: moongDalKhichdi,
    dateLabel: "Yesterday",
    timeLabel: "12:30 PM",
    amount: "Most of it",
    reaction: "loved",
    feelings: ["Happy & active"],
    notes: "Asked for more twice.",
  },
  {
    id: "log-2",
    mealName: "Banana Mash",
    image: bananaImg,
    dateLabel: "Yesterday",
    timeLabel: "4:00 PM",
    amount: "All of it",
    reaction: "loved",
    feelings: ["Happy & active"],
  },
  {
    id: "log-3",
    mealName: "Carrot Puree",
    image: carrotImg,
    dateLabel: "2 days ago",
    timeLabel: "11:00 AM",
    amount: "Some",
    reaction: "okay",
    feelings: ["A little fussy"],
    notes: "Better when mixed with dal.",
  },
  {
    id: "log-4",
    mealName: "Bottle Gourd Puree",
    image: bottleGourdImg,
    dateLabel: "3 days ago",
    timeLabel: "12:30 PM",
    amount: "A few bites",
    reaction: "disliked",
    feelings: ["Turned away"],
    notes: "Pushed spoon away. Will retry mixed into khichdi.",
  },
];

/* --------------------------------- pantry -------------------------------- */

export const pantryItems: PantryItem[] = [
  { id: "p1", name: "Rice", emoji: "🍚", category: "Staples & Grains", qty: "2 kg", status: "fresh" },
  { id: "p2", name: "Ragi flour", emoji: "🌾", category: "Staples & Grains", qty: "500 g", status: "fresh" },
  { id: "p3", name: "Oats", emoji: "🥣", category: "Staples & Grains", qty: "250 g", status: "fresh" },
  { id: "p4", name: "Suji", emoji: "🍥", category: "Staples & Grains", qty: "200 g", status: "low" },
  { id: "p5", name: "Moong dal", emoji: "🫘", category: "Pulses & Dals", qty: "1 kg", status: "fresh" },
  { id: "p6", name: "Masoor dal", emoji: "🧡", category: "Pulses & Dals", qty: "150 g", status: "low" },
  { id: "p7", name: "Carrots", emoji: "🥕", category: "Vegetables", qty: "4", status: "use-soon", expiresIn: "2 days" },
  { id: "p8", name: "Sweet potato", emoji: "🍠", category: "Vegetables", qty: "3", status: "fresh" },
  { id: "p9", name: "Pumpkin", emoji: "🎃", category: "Vegetables", qty: "1 wedge", status: "fresh" },
  { id: "p10", name: "Green peas", emoji: "🫛", category: "Vegetables", qty: "250 g", status: "use-soon", expiresIn: "3 days" },
  { id: "p11", name: "Spinach", emoji: "🥬", category: "Vegetables", qty: "1 bunch", status: "use-soon", expiresIn: "2 days" },
  { id: "p12", name: "Bananas", emoji: "🍌", category: "Fruits", qty: "6", status: "use-soon", expiresIn: "2 days" },
  { id: "p13", name: "Apples", emoji: "🍎", category: "Fruits", qty: "3", status: "fresh" },
  { id: "p14", name: "Curd", emoji: "🍶", category: "Dairy", qty: "400 g", status: "use-soon", expiresIn: "2 days" },
  { id: "p15", name: "Milk", emoji: "🥛", category: "Dairy", qty: "1 L", status: "fresh" },
  { id: "p16", name: "Almonds", emoji: "🌰", category: "Nuts & Seeds", qty: "100 g", status: "fresh" },
  { id: "p17", name: "Peanut powder", emoji: "🥜", category: "Nuts & Seeds", qty: "150 g", status: "fresh" },
  { id: "p18", name: "Ghee", emoji: "🧈", category: "Other", qty: "500 ml", status: "fresh" },
];

export const shoppingList: ShoppingItem[] = [
  { id: "s1", name: "Carrots", qty: "500 g", note: "Running low — used in 3 planned meals", checked: false },
  { id: "s2", name: "Bananas", qty: "1 dozen", note: "Anvi's favourite — never run out", checked: false },
  { id: "s3", name: "Masoor dal", qty: "500 g", note: "Only 150 g left", checked: false },
  { id: "s4", name: "Curd", qty: "500 g", note: "Expires in 2 days", checked: false },
  { id: "s5", name: "Pear", qty: "3", note: "A new fruit I'd love Anvi to try this week", checked: false },
  { id: "s6", name: "Sweet potato", qty: "4", note: "Restock — 3 left", checked: true },
];

/* ------------------------------ tips & insights --------------------------- */

export const dailyTip: DailyTip = {
  id: "tip-1",
  tag: "Nutrition pairing",
  title: "Iron loves vitamin C",
  body: "Pairing iron-rich foods like ragi and moong dal with fruit helps the body absorb more iron. Today's ragi porridge already does this — the banana isn't just for sweetness.",
};

export const homeInsight: IraInsight = {
  id: "insight-1",
  title: "Ira noticed",
  body: "Anvi has tried 18 foods and accepts 5 new ones each week — a lovely pace. Breakfasts are her strongest meal, so I'll keep placing new foods there, wrapped in familiar favourites.",
};

/* ------------------------------ quick questions --------------------------- */

export const quickQuestions = [
  "What can my baby eat today?",
  "What can I make with what I have?",
  "My baby didn't like this meal. What can I try?",
  "Is this food suitable for my baby's stage?",
  "How can I serve this food?",
  "Give me another meal option.",
];

export const starterChat: ChatMessage[] = [
  {
    id: "m1",
    role: "user",
    text: "What can my baby eat today?",
    time: "9:41 AM",
  },
  {
    id: "m2",
    role: "ira",
    text: "Good morning! For Anvi today, I've planned ragi porridge with banana for breakfast — she's loved banana across 9 tries, and ragi adds the iron she needs at 7 months. Lunch is moong dal khichdi, her calm favourite, and dinner is a light apple & sweet potato mash. Everything is already in your pantry. Want me to walk you through any of these?",
    time: "9:41 AM",
  },
];

/* ------------------------------ tracking data ----------------------------- */

export const trackingStats = {
  mealsLogged: 42,
  foodsIntroduced: 18,
  foodsLoved: 11,
  foodsDisliked: 2,
  varietyScore: 82,
  weeklyVariety: [
    { day: "Thu", foods: 4 },
    { day: "Fri", foods: 3 },
    { day: "Sat", foods: 5 },
    { day: "Sun", foods: 4 },
    { day: "Mon", foods: 5 },
    { day: "Tue", foods: 6 },
    { day: "Wed", foods: 5 },
  ],
  nutritionOverview: [
    { label: "Iron", value: "Good coverage", bar: 0.75, note: "Ragi, moong dal and spinach carry this week." },
    { label: "Protein", value: "Steady", bar: 0.7, note: "Daily dal keeps protein consistent." },
    { label: "Vitamin C", value: "Rising", bar: 0.6, note: "Fruit pairings are becoming a habit." },
    { label: "Calcium", value: "Good coverage", bar: 0.8, note: "Ragi breakfasts and curd do the work." },
    { label: "Fiber", value: "Comfortable", bar: 0.65, note: "Oats this week will nudge it higher." },
  ],
  trends: [
    { emoji: "🌅", title: "Breakfast acceptance is up", note: "New foods introduced at breakfast succeed 8 out of 10 times." },
    { emoji: "🥗", title: "Lunch variety improving", note: "Four different lunches this week, up from two last week." },
    { emoji: "🌙", title: "Dinner is the calmest meal", note: "Light mashes before bed settle best — keeping them simple." },
  ],
  feedingMilestones: [
    { label: "Takes smooth purees", done: true },
    { label: "Enjoys soft mashes", done: true },
    { label: "Practising tiny lumps", done: true },
    { label: "Reaches for the spoon", done: true },
    { label: "First finger foods", done: false },
    { label: "Drinks from an open cup", done: false },
  ],
};

/* ------------------------------ chat history ------------------------------ */

export const chatHistory = [
  { id: "c1", title: "What can I make with bananas?", when: "Today" },
  { id: "c2", title: "Introducing peanut safely", when: "Yesterday" },
  { id: "c3", title: "Bottle gourd refusal — what now?", when: "3 days ago" },
  { id: "c4", title: "First finger foods to try", when: "Last week" },
];

/* --------------------------- repeating reminders -------------------------- */

export const repeatReminders: Reminder[] = [
  { id: "rr1", title: "Morning milk feed before solids", sub: "Milk still leads at this stage", when: "8:00 AM", time: "8:00 AM", category: "Meal time", source: "ira", tone: "sky", done: false, repeat: "Daily" },
  { id: "rr2", title: "Sterilise bowls & spoons", sub: "Evening reset for tomorrow", when: "8:30 PM", time: "8:30 PM", category: "Routine", source: "you", tone: "lavender", done: false, repeat: "Daily" },
  { id: "rr3", title: "Pantry check-in", sub: "Tell Ira what's run out", when: "10:00 AM", time: "10:00 AM", category: "Grocery", source: "ira", tone: "honey", done: false, repeat: "Sundays" },
];

/* ------------------------------- notifications ---------------------------- */

export const notifications: IraNotification[] = [
  {
    id: "n1",
    category: "meals",
    title: "Tomorrow's plan is ready",
    body: "Oats make a gentle debut at breakfast, wrapped in a favourite — banana.",
    detail:
      "I built tomorrow around three things: one small new food at the meal Anvi is most open to, a lunch she already loves, and a dinner that starts soft finger foods. Everything comes from your pantry, so there's nothing to buy. If tomorrow looks busier than usual, tell me and I'll simplify it.",
    actionLabel: "See tomorrow's plan",
    actionTo: "/tomorrows-plan",
    time: "9:15 AM",
    group: "Today",
    read: false,
  },
  {
    id: "n2",
    category: "reminders",
    title: "Soak the moong dal tonight",
    body: "Two hours of soaking makes tomorrow's chilla strips soft and quick.",
    detail:
      "Soaked dal blends smoother and cooks faster, which matters when you're making breakfast with a baby on your hip. Rinse, cover with water and leave it on the counter tonight — I've added it to your reminders for 9:00 PM.",
    actionLabel: "Open reminders",
    actionTo: "/reminders",
    time: "8:30 AM",
    group: "Today",
    read: false,
  },
  {
    id: "n3",
    category: "pantry",
    title: "Bananas are at their peak",
    body: "Best used in the next couple of days — I've planned them into breakfast and snack.",
    detail:
      "Your bananas are ripe now, which is exactly when they mash best. I've placed them in tomorrow's porridge and the afternoon snack. If they soften further, they still work beautifully stirred into a warm porridge rather than served plain.",
    actionLabel: "View pantry",
    actionTo: "/grocery",
    time: "7:45 AM",
    group: "Today",
    read: false,
  },
  {
    id: "n4",
    category: "tips",
    title: "Today's tip: pair iron-rich foods with fruit",
    body: "Serving ragi or dal alongside fruit is a simple, widely recommended habit.",
    detail:
      "Plant sources of iron are generally better absorbed when eaten with vitamin-C-rich foods, so a spoon of fruit alongside ragi or dal is an easy habit to build. This is general guidance, not a prescription — your pediatrician is the right person for anything specific to Anvi.",
    actionLabel: "Read more tips",
    actionTo: "/daily-tips",
    time: "7:00 AM",
    group: "Today",
    read: true,
  },
  {
    id: "n5",
    category: "meals",
    title: "Dinner went beautifully",
    body: "Most of the khichdi finished — I'll keep it in gentle rotation.",
    detail:
      "You logged most of the khichdi eaten with a happy mood. That's now part of Anvi's history, so I'll keep khichdi as a trusted base and use it to carry newer flavours like spinach and pumpkin.",
    actionLabel: "See tracking",
    actionTo: "/tracking",
    time: "6:40 PM",
    group: "Yesterday",
    read: true,
  },
  {
    id: "n6",
    category: "insights",
    title: "Weekly variety report",
    body: "18 foods introduced, 6 new this month. Breakfasts are the strongest meal.",
    detail:
      "Across the last seven days Anvi was offered 4–6 different foods a day, with breakfast showing the highest acceptance. That's why I keep placing first tastes before 9 AM. Two foods are currently paused after refusals; I'll re-offer them gently in about ten days.",
    actionLabel: "Open tracking",
    actionTo: "/tracking",
    time: "9:00 AM",
    group: "Yesterday",
    read: true,
  },
  {
    id: "n7",
    category: "pantry",
    title: "Masoor dal is running low",
    body: "About 150 g left — I've added it to your shopping list.",
    detail:
      "At the rate you've been cooking, the masoor dal covers roughly two more meals. It's on your shopping list now, so you can pick it up whenever you're out. I won't plan more than two masoor meals until it's restocked.",
    actionLabel: "Open shopping list",
    actionTo: "/grocery",
    time: "4:20 PM",
    group: "This week",
    read: true,
  },
  {
    id: "n8",
    category: "reminders",
    title: "Peanut introduction, week 3",
    body: "Two tiny tries so far, no reactions noted. The next supervised taste is planned for Friday.",
    detail:
      "You've logged two small tastes of smooth peanut powder stirred into porridge, both with nothing unusual noted. The usual approach is small, regular exposures in the morning at home. Please keep following your pediatrician's guidance on allergens — I only track what you log.",
    actionLabel: "Log the next taste",
    actionTo: "/log-meal",
    time: "10:05 AM",
    group: "This week",
    read: true,
  },
];

/* ------------------------------ tips library ------------------------------ */

export const tipsLibrary: DailyTip[] = [
  { id: "tip-2", tag: "Textures", title: "Lumps are a skill, not a risk to rush", body: "Move from purees to soft mashes gradually, over weeks. A few tiny, squishable lumps in a familiar mash is the gentlest next step." },
  { id: "tip-3", tag: "New foods", title: "One new food at a time", body: "Introduce new foods singly, in the morning, and wait a day or two before the next. It makes anything unusual easy to spot and trace." },
  { id: "tip-4", tag: "Refusals", title: "A refused food isn't a rejected food", body: "Babies often need many calm exposures before a food feels familiar. Pause, then re-offer mixed into something already loved." },
  { id: "tip-5", tag: "Mealtime rhythm", title: "Milk first, solids second — for now", body: "In the early months of solids, milk feeds still carry most of the nourishment. Offer solids after or between milk, and let appetite lead." },
  { id: "tip-6", tag: "Self-feeding", title: "Let little hands help", body: "Offering a pre-loaded spoon or a soft strip to hold builds coordination and trust — mess is part of the learning." },
  { id: "tip-7", tag: "Hydration", title: "Tiny sips of water with meals", body: "A few sips from an open cup alongside meals is good practice — no need for large amounts yet." },
];

export const knowledgeCorner: KnowledgeArticle[] = [
  {
    id: "k1",
    tag: "Getting started",
    title: "The first 30 days of solids: a calm roadmap",
    minutes: 6,
    intro:
      "The first month of solids is not about how much your baby eats. It's about letting them meet food — the smell, the spoon, the sitting-up, the mess — while milk keeps doing the heavy lifting.",
    sections: [
      {
        heading: "Week 1 — one meal, one food",
        body: "Pick a calm time of day when your baby is alert but not ravenous, usually mid-morning. Offer one or two teaspoons of a single smooth food and stop when they turn away.",
        points: [
          "Sit them upright, well supported, and stay at eye level.",
          "Expect most of it to come back out — that's normal coordination, not refusal.",
          "Keep milk feeds exactly as they were.",
        ],
      },
      {
        heading: "Week 2 — build a small routine",
        body: "Add a second food, still smooth, still one at a time. A gap of a day or two between new foods makes anything unusual easy to trace back.",
      },
      {
        heading: "Weeks 3–4 — texture and rhythm",
        body: "Start thickening. A puree with a few squishable lumps is the natural next step, and most babies handle it sooner than parents expect.",
        points: [
          "Two small meals a day is plenty by the end of the month.",
          "Repeat foods they liked; re-offer ones they didn't, without pressure.",
        ],
      },
      {
        heading: "What Ira does with this",
        body: "Every meal you log tells me which foods are becoming familiar and which need another gentle try, so the plan moves at your baby's pace rather than a calendar's.",
      },
    ],
    askIra: [
      "What should our first week of solids look like?",
      "How much should she actually be eating?",
      "When should I add a second meal?",
    ],
  },
  {
    id: "k2",
    tag: "Safety",
    title: "Serving safely: textures, sizes and supervision",
    minutes: 8,
    intro:
      "Safe serving is mostly about three habits: the right texture, the right shape, and an adult sitting alongside. None of it needs to be complicated.",
    sections: [
      {
        heading: "The squish test",
        body: "If you can flatten a piece easily between your thumb and forefinger, it's soft enough. If it needs real pressure, it needs more cooking.",
      },
      {
        heading: "Shapes to avoid for now",
        body: "Small, hard, round or sticky foods are the ones to keep off the tray at this stage.",
        points: [
          "Whole nuts, popcorn, hard raw vegetable pieces.",
          "Whole grapes and cherry tomatoes — quarter them lengthways instead.",
          "Large spoonfuls of thick nut butters; thin them into porridge instead.",
        ],
      },
      {
        heading: "Always at the table",
        body: "Seat your baby upright and stay with them for the whole meal. No eating in the car seat, in a moving pram, or lying back.",
      },
      {
        heading: "If something worries you",
        body: "Coughing and spluttering is usually gagging, which is a normal protective reflex. Silence with distress is not. Learning infant first aid from a certified local course is genuinely worth the afternoon, and your pediatrician is the right person for any concern about your baby specifically.",
      },
    ],
    askIra: [
      "Is this food the right texture for her stage?",
      "How should I cut soft finger foods?",
      "What's the difference between gagging and choking?",
    ],
  },
  {
    id: "k3",
    tag: "Allergens",
    title: "Introducing common allergens with confidence",
    minutes: 7,
    intro:
      "Current guidance in most countries is to introduce common allergen foods early and keep them in the diet regularly, rather than delaying them. Your pediatrician should guide the specifics for your baby, especially if there's family history or eczema.",
    sections: [
      {
        heading: "One at a time, in the morning",
        body: "Offer a very small amount of a single allergen food at home, earlier in the day, so you have hours of normal waking time afterwards to notice anything unusual.",
      },
      {
        heading: "Make it baby-safe",
        body: "Allergen foods need the same texture rules as everything else: smooth peanut powder stirred into porridge, well-cooked egg mashed soft, plain unsweetened curd.",
      },
      {
        heading: "Keep it in rotation",
        body: "Once a food is tolerated, offering it regularly is generally recommended rather than trying it once and stopping.",
      },
      {
        heading: "When to stop and call",
        body: "Hives, swelling of the face or lips, vomiting, or any breathing difficulty means stop and contact medical help straight away. Ira never assesses symptoms — that's always a clinician's job.",
      },
    ],
    askIra: [
      "How do I introduce peanut safely?",
      "What's our peanut introduction schedule so far?",
      "Which allergens has she already tried?",
    ],
  },
  {
    id: "k4",
    tag: "Textures",
    title: "From puree to finger food: a stage-by-stage guide",
    minutes: 5,
    intro:
      "Texture progress is a skill your baby practises, and practice needs opportunity. Staying on smooth purees for a long time makes the next step harder, not safer.",
    sections: [
      {
        heading: "Smooth",
        body: "Thin, spoon-drop purees. The goal here is accepting the spoon and moving food to the back of the mouth.",
      },
      {
        heading: "Soft mash with lumps",
        body: "Mash with a fork rather than blending. Tiny soft lumps teach the tongue and jaw to work, which supports both eating and speech sounds later.",
      },
      {
        heading: "Soft strips and pre-loaded spoons",
        body: "Strips roughly the length of your finger are easiest for a whole-fist grip. Chilla strips, steamed carrot batons and soft-cooked sweet potato wedges all work.",
      },
      {
        heading: "Lumpier family food",
        body: "Gradually, minus added salt and sugar. This is where your baby joins the table properly.",
      },
    ],
    askIra: [
      "What texture should I be offering now?",
      "Give me finger food ideas from my pantry",
      "She gags on lumps — should I go back to purees?",
    ],
  },
  {
    id: "k5",
    tag: "Nutrition",
    title: "Iron-rich foods in the second half of the first year",
    minutes: 4,
    intro:
      "Iron is one of the few nutrients where solids genuinely start to matter, because a baby's own stores gradually decline over the first year.",
    sections: [
      {
        heading: "Where it comes from",
        body: "Common iron-containing first foods include lentils and dals, ragi, well-cooked minced meats, egg yolk and green leafy vegetables cooked soft.",
      },
      {
        heading: "Pair it with fruit",
        body: "Plant sources are generally better absorbed alongside vitamin-C-rich foods, so a spoon of fruit with a dal or ragi meal is a simple habit.",
      },
      {
        heading: "Little and often",
        body: "One iron-containing food a day, offered consistently, matters more than any single big meal.",
      },
      {
        heading: "A note on supplements",
        body: "Whether your baby needs an iron supplement is a medical decision. Ira will never suggest one — please raise it with your pediatrician.",
      },
    ],
    askIra: [
      "Which iron-rich foods has she had this week?",
      "Plan a meal with dal and fruit",
      "Is she getting enough variety?",
    ],
  },
];


export const seasonalFoods = [
  { emoji: "🥭", name: "Mango" },
  { emoji: "🍉", name: "Watermelon" },
  { emoji: "🥒", name: "Cucumber" },
  { emoji: "🫐", name: "Blueberries" },
];

export const tipCategories = ["All", "New foods", "Textures", "Nutrition", "Refusals", "Safety"];

/* --------------------------- tracking: deeper views ------------------------ */

/** Acceptance pattern by meal slot — drives the "patterns" chart. */
export const acceptanceByMeal = [
  { slot: "Breakfast", accepted: 0.86, note: "Most open-minded meal" },
  { slot: "Lunch", accepted: 0.72, note: "Steady and reliable" },
  { slot: "Snack", accepted: 0.68, note: "Depends on nap timing" },
  { slot: "Dinner", accepted: 0.61, note: "Calmest when kept simple" },
];

/** Foods offered per period, for the Food Journey period selector. */
export const foodJourney: Record<
  "week" | "month" | "all",
  { newFoods: { name: string; emoji: string; when: string; verdict: "loved" | "okay" | "disliked" | "new" }[]; summary: string }
> = {
  week: {
    summary: "Two new foods this week, both introduced at breakfast.",
    newFoods: [
      { name: "Spinach", emoji: "🥬", when: "Monday", verdict: "okay" },
      { name: "Green peas", emoji: "🫛", when: "Wednesday", verdict: "loved" },
    ],
  },
  month: {
    summary: "Six new foods this month — a comfortable pace at this stage.",
    newFoods: [
      { name: "Spinach", emoji: "🥬", when: "This week", verdict: "okay" },
      { name: "Green peas", emoji: "🫛", when: "This week", verdict: "loved" },
      { name: "Curd", emoji: "🥛", when: "2 weeks ago", verdict: "loved" },
      { name: "Peanut powder", emoji: "🥜", when: "3 weeks ago", verdict: "okay" },
      { name: "Bottle gourd", emoji: "🥒", when: "3 weeks ago", verdict: "disliked" },
      { name: "Masoor dal", emoji: "🍲", when: "4 weeks ago", verdict: "loved" },
    ],
  },
  all: {
    summary: "18 foods introduced since solids began — 11 firm favourites.",
    newFoods: [
      { name: "Green peas", emoji: "🫛", when: "This week", verdict: "loved" },
      { name: "Spinach", emoji: "🥬", when: "This week", verdict: "okay" },
      { name: "Curd", emoji: "🥛", when: "2 weeks ago", verdict: "loved" },
      { name: "Peanut powder", emoji: "🥜", when: "3 weeks ago", verdict: "okay" },
      { name: "Bottle gourd", emoji: "🥒", when: "3 weeks ago", verdict: "disliked" },
      { name: "Masoor dal", emoji: "🍲", when: "4 weeks ago", verdict: "loved" },
      { name: "Sweet potato", emoji: "🍠", when: "6 weeks ago", verdict: "loved" },
      { name: "Ragi", emoji: "🌾", when: "7 weeks ago", verdict: "loved" },
      { name: "Banana", emoji: "🍌", when: "8 weeks ago", verdict: "loved" },
      { name: "Moong dal", emoji: "🫘", when: "8 weeks ago", verdict: "loved" },
    ],
  },
};

/** Compact "feeding at a glance" tiles for the tracking page. */
export const feedingAtAGlance = [
  { label: "Meals offered", value: "18", sub: "last 7 days" },
  { label: "Different foods", value: "12", sub: "last 7 days" },
  { label: "Accepted well", value: "14 of 18", sub: "most or all eaten" },
  { label: "New tastes", value: "2", sub: "both at breakfast" },
];
