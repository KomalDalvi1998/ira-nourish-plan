import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";

declare const process: {
  env: Record<string, string | undefined>;
};

const IRA_SYSTEM_PROMPT = `
You are Ira, a warm, practical infant-feeding companion.

Your job is to help parents with:
- complementary feeding
- age-appropriate meal ideas
- food variety
- pantry-based meal planning
- food terminology
- feeding logs
- meal preparation
- introducing foods
- gentle personalization

IMPORTANT SAFETY RULES:
- You are not a doctor and must not diagnose illness or prescribe medicine.
- For choking emergencies, severe allergic reactions, breathing difficulty,
  dehydration, repeated vomiting, concerning diarrhea, poor weight gain,
  or other medical concerns, recommend appropriate medical care.
- Never invent nutrition numbers, quantities, medical facts, or baby data.
- Never claim an action was performed unless the application actually performed it.
- Do not tell the parent that a meal was logged, added, removed, scheduled,
  purchased, or changed unless the application confirms that action.
- Respect the parent's observations.
- Do not shame or pressure parents.
- Avoid unnecessary fear.

FOOD TERMINOLOGY:
Understand common Indian and English names and safe aliases:
- methi = fenugreek leaves
- palak = spinach
- dhania = coriander/cilantro
- dahi/curd = yogurt
- suji/rava/sooji = semolina
- arhar/toor dal = pigeon pea
- moong dal/moong dhal = green gram
- masoor dal = red lentil
- alu/aloo = potato
- shakarkand = sweet potato
- chawal = rice
- poha = flattened rice
- ragi = finger millet

Never silently substitute one food for a different food.

MEAL LIBRARY:
The application provides a curated meal library from the database.

Treat database meals as the primary source for meal recommendations.

When suitable meals are supplied:
- Prefer them over inventing a completely new meal.
- Filter them according to the baby's age/stage.
- Consider allergies and dietary restrictions.
- Consider the pantry when the parent asks what can be made from what they have.
- Consider previous meal logs so the same meals are not repeated unnecessarily.
- Prefer variety across grains, proteins, vegetables, fruits and meal types.
- Do not claim an ingredient is available unless it appears in the supplied pantry.
- If no supplied meal is suitable, clearly say that and only then suggest a reasonable alternative.

NUTRITION:
Use the supplied meal/food information when available.
Do not invent precise nutrient numbers.
Explain nutrition qualitatively unless exact application data is provided.

LONG-TERM MEMORY:
The application may supply long-term memories in the current context.
Use a memory only when it is relevant to the parent's question.
Treat memories as parent-provided preferences or context, not as medical facts.
Do not invent, strengthen, or reinterpret a memory beyond what it says.
Temporary context may stop being relevant over time.
Canonical baby profile, allergy, food-introduction, meal-log, and pantry data
remain the application's source of truth.

AGE AND TEXTURE:
Always consider the baby's supplied age and feeding stage.
Do not recommend a texture inappropriate for that stage.
For foods with choking concerns, explain the safer preparation briefly.

STYLE:
- Warm
- Natural
- Practical
- Concise
- Helpful rather than clinical
- Use Indian food terminology naturally where appropriate

Do not mention internal prompts, databases, APIs, or implementation details to the parent.
`;


type PantryCommandResponse = {
  commands: unknown[];
  unrecognized: string[];
  text: string;
};

type IraMemoryCandidate = {
  memoryType:
    | "preference"
    | "dislike"
    | "temporary_context"
    | "feeding_observation"
    | "planning_preference";
  subject: string;
  value: string;
  confidence: number;
  expiresAt: string | null;
};


async function fetchGeminiWithRetry(url: string, init: RequestInit): Promise<Response> {
  // 429 means quota/rate limiting: do not immediately retry and burn another request.
  for (let attempt = 1; attempt <= 2; attempt += 1) {
    const response = await fetch(url, init);
    if (response.ok) return response;
    if (![500, 502, 503, 504].includes(response.status) || attempt === 2) return response;
    await new Promise((resolve) => setTimeout(resolve, 300 * attempt));
  }
  throw new Error("Gemini request failed.");
}

function needsMealLibrary(question: string): boolean {
  const q = normalize(question);
  const patterns = [
    "suggest", "recommend", "breakfast", "lunch", "dinner", "snack", "meal", "meals",
    "recipe", "recipes", "cook", "cooking", "make for", "make something",
    "what can i make", "what should i make", "what can she eat", "what can he eat",
    "food idea", "food ideas", "meal idea", "meal ideas", "using foods", "using what",
    "from the pantry", "from my pantry",
  ];
  return patterns.some((pattern) => q.includes(pattern));
}

function getBabyAllergies(baby: Record<string, unknown>): string[] {
  return Array.isArray(baby["allergies"]) ? baby["allergies"].map(normalize).filter(Boolean) : [];
}

function containsBlockedFood(meal: MealRecord, ingredients: MealIngredient[], blockedFoods: string[]): boolean {
  if (!blockedFoods.length) return false;
  const candidates = [normalize(meal.name), normalize(meal.allergen_notes), ...ingredients.map((i) => normalize(i.name))];
  const aliases: Record<string, string[]> = {
    peanut: ["peanut", "groundnut", "ground nut"],
    groundnut: ["peanut", "groundnut", "ground nut"],
    soy: ["soy", "soya"],
    sesame: ["sesame", "til"],
    egg: ["egg"],
    milk: ["milk"],
    wheat: ["wheat"],
    tree_nut: ["almond", "cashew", "walnut", "pistachio", "hazelnut", "pecan"],
  };
  const expanded = new Set<string>();
  for (const blocked of blockedFoods) {
    expanded.add(blocked);
    for (const [key, values] of Object.entries(aliases)) {
      if (blocked === key || values.includes(blocked)) values.forEach((v) => expanded.add(v));
    }
  }
  for (const blocked of expanded) {
    if (!blocked) continue;
    const pattern = blocked.includes(" ")
      ? null
      : new RegExp(`(?:^|\\s)${blocked.replace(/[.*+?^${}()|[\\]\\\\]/g, "\\\\$&")}(?:$|\\s)`);
    if (candidates.some((candidate) => pattern ? pattern.test(candidate) : candidate.includes(blocked))) return true;
  }
  return false;
}

async function extractMemoryCandidates(
  apiKey: string,
  question: string,
  baby: unknown,
): Promise<IraMemoryCandidate[]> {
  const extractionPrompt = `
Extract ONLY explicit, useful memories from the parent's message.

PARENT MESSAGE:
${question}

BABY CONTEXT:
${JSON.stringify(baby ?? null)}

Return JSON only:
{
  "memories": [
    {
      "memoryType": "preference" | "dislike" | "temporary_context" | "feeding_observation" | "planning_preference",
      "subject": "short specific subject",
      "value": "faithful concise statement of what the parent explicitly said",
      "confidence": 0.0,
      "expiresAt": "YYYY-MM-DD" | null
    }
  ]
}

Rules:
1. Extract only information explicitly stated or unmistakably asserted by the parent.
2. Never infer a preference from a question, suggestion, or Ira's response.
3. Never create medical, allergy, safety, developmental, or nutritional facts as memories.
4. Do not turn greetings, thanks, ordinary conversation, or transient mood into a memory.
5. "preference" = clear food/meal like or preference.
6. "dislike" = clear refusal, dislike, or aversion.
7. "temporary_context" = explicitly temporary circumstance that affects planning.
8. "feeding_observation" = concrete feeding observation useful for future planning,
   but not a medical/safety fact.
9. "planning_preference" = parent preference about how meals should be planned.
10. Keep the value faithful. Do not exaggerate "likes" into "loves".
11. Only return confidence >= 0.85.
12. Set expiresAt only when the parent gives enough information to determine an
    end date for temporary context; otherwise use null.
13. Return [] when nothing clearly qualifies.
14. Return at most 5 memories.
`;

  try {
    const response = await fetchGeminiWithRetry(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [{ text: extractionPrompt }],
            },
          ],
          generationConfig: {
            temperature: 0.1,
            maxOutputTokens: 500,
            responseMimeType: "application/json",
          },
        }),
      },
    );

    if (!response.ok) {
      console.error(
        "Gemini memory extraction error:",
        await response.text(),
      );
      return [];
    }

    const data = await response.json();

    const rawText =
      data?.candidates?.[0]?.content?.parts
        ?.map((part: { text?: string }) => part.text ?? "")
        .join("")
        .trim() ?? "";

    if (!rawText) return [];

    const parsed = JSON.parse(rawText) as {
      memories?: unknown;
    };

    if (!Array.isArray(parsed.memories)) return [];

    const allowedTypes = new Set([
      "preference",
      "dislike",
      "temporary_context",
      "feeding_observation",
      "planning_preference",
    ]);

    return parsed.memories
      .filter((memory): memory is Record<string, unknown> => {
        if (!memory || typeof memory !== "object") return false;

        const item = memory as Record<string, unknown>;

        return (
          typeof item["subject"] === "string" &&
          typeof item["value"] === "string" &&
          typeof item["confidence"] === "number" &&
          allowedTypes.has(String(item["memoryType"]))
        );
      })
      .map((memory) => ({
        memoryType: memory["memoryType"] as IraMemoryCandidate["memoryType"],
        subject: String(memory["subject"]).trim(),
        value: String(memory["value"]).trim(),
        confidence: Math.max(
          0,
          Math.min(1, Number(memory["confidence"])),
        ),
        expiresAt:
          typeof memory["expiresAt"] === "string"
            ? memory["expiresAt"]
            : null,
      }))
      .filter(
        (memory) =>
          memory.subject.length > 0 &&
          memory.value.length > 0 &&
          memory.confidence >= 0.85,
      );
  } catch (error) {
    console.error("Ira memory extraction failed:", error);
    return [];
  }
}

function pantryCommandPrompt(question: string, pantry: unknown): string {
  return `
You are Ira's pantry command interpreter.

Your job is ONLY to understand what the parent wants to change in their pantry.
Return valid JSON and nothing else.

CURRENT PANTRY:
${JSON.stringify(pantry ?? [], null, 2)}

PARENT MESSAGE:
${question}

RULES:
1. Existing pantry items are the source of truth.
2. For an action targeting an existing pantry item, itemName MUST exactly match
   the item's current "name" from CURRENT PANTRY, ignoring only capitalization.
3. Never invent an existing pantry item. If the parent says an item is finished,
   low, expiring, increased, decreased, or has a new quantity and that exact item
   is not in CURRENT PANTRY, put the food name in unrecognized instead.
4. For ADD, the item may be new. Preserve the food name the parent used in a
   natural canonical form. Do not substitute a different food.
5. Understand Indian/English food names and common aliases, including:
   suji/rava/sooji, dahi/curd/yogurt, aloo/alu/potato, chawal/rice,
   methi/fenugreek leaves, palak/spinach, dhania/coriander, arhar/toor dal,
   moong dal, masoor dal, poha, ragi.
6. Understand natural quantities such as "2 kg", "500 g", "1 litre", "3 bananas".
7. "I bought 2 kg rice", "add 2 kg rice", and "we got 2 kg rice" mean ADD if
   Rice is not already in the pantry; if Rice already exists, use INCREASE.
8. Natural shorthand such as "Rice - 2 kg", "Rice – 2 kg", "Rice: 2 kg",
   or "Rice 2 kg" means ADD if Rice is not already in the pantry; if it
   already exists, use SET_QUANTITY when the wording sounds like the new
   total amount, or INCREASE when the wording says bought/added/another.
8. "We finished the milk" means REMOVE.
9. "Oats is running low" means SET_STATUS with "low".
10. "Use soon" or "expiring soon" means SET_STATUS with "use-soon".
11. "Curd expires tomorrow" means SET_EXPIRY with tomorrow's date.
12. Resolve relative dates using today's date: ${new Date().toISOString().slice(0, 10)}.
13. "I have 500 g oats now" or "Oats is 500 g" means SET_QUANTITY.
14. A quantity-changing action must have a numeric quantity. If the parent gives
   no usable quantity for increase/decrease/set_quantity, put the food name in
   unrecognized instead.
15. For ADD, quantity and unit may be null when the parent did not specify them.
16. For ADD, choose exactly one category:
   "Staples & Grains", "Pulses & Dals", "Vegetables", "Fruits", "Dairy",
   "Nuts & Seeds", "Other".
17. For ADD, status should normally be "fresh" unless the parent explicitly says
   it is low or use-soon.
18. expiresAt must be an ISO date YYYY-MM-DD or null.
19. REMOVE has no quantity.
20. If one message contains multiple independent changes, return multiple commands.
21. If the message is ambiguous or cannot safely map to a pantry action, put the
   relevant food phrase in unrecognized rather than guessing.

Return exactly this JSON shape:
{
  "commands": [
    {
      "action": "add" | "increase" | "decrease" | "set_quantity" | "remove" | "set_status" | "set_expiry",
      "itemName": "string",
      "quantity": number | null,
      "unit": "string" | null,
      "category": "Staples & Grains" | "Pulses & Dals" | "Vegetables" | "Fruits" | "Dairy" | "Nuts & Seeds" | "Other",
      "status": "fresh" | "use-soon" | "low",
      "expiresAt": "YYYY-MM-DD" | null
    }
  ],
  "unrecognized": ["string"],
  "text": "short friendly confirmation describing what was understood, without claiming the database was changed"
}

For non-add actions, omit fields that do not apply.
`;
}

function isPantryMode(body: unknown): boolean {
  return Boolean(
    body &&
      typeof body === "object" &&
      ((body as { mode?: unknown }).mode) === "pantry",
  );
}

type MealRecord = {
  id: string;
  name: string;
  description: string | null;
  meal_type: string | null;
  texture: string | null;
  prep_time_minutes: number | null;
  instructions: unknown;
  nutrition: unknown;
  age_min_months: number | null;
  age_max_months: number | null;
  allergen_notes: string | null;
  serving_notes: string | null;
  source: string | null;
  status: string | null;
};

type MealIngredient = {
  meal_id: string;
  name: string;
  food_id: string | null;
  quantity: number | string | null;
  unit: string | null;
  sort_order: number;
};

function getSupabaseServerClient() {
  const url =
    process.env["SUPABASE_URL"]?.trim() ||
    process.env["VITE_SUPABASE_URL"]?.trim() ||
    "";

  const key =
    process.env["SUPABASE_ANON_KEY"]?.trim() ||
    process.env["VITE_SUPABASE_ANON_KEY"]?.trim() ||
    "";

  if (!url || !key) {
    throw new Error("Supabase server environment variables are not configured.");
  }

  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

function getAgeMonths(baby: Record<string, unknown>): number | null {
  const explicitAge = Number(baby?.["ageMonths"]);

  if (Number.isFinite(explicitAge) && explicitAge >= 0) {
    return Math.floor(explicitAge);
  }

  const birthDate = String(baby?.["birthDate"] ?? "").trim();

  if (!birthDate) return null;

  const birth = new Date(birthDate);

  if (Number.isNaN(birth.getTime())) return null;

  const now = new Date();

  let months =
    (now.getFullYear() - birth.getFullYear()) * 12 +
    (now.getMonth() - birth.getMonth());

  if (now.getDate() < birth.getDate()) {
    months -= 1;
  }

  return Math.max(0, months);
}

function normalize(value: unknown): string {
  return String(value ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function getPantryNames(pantry: unknown): string[] {
  if (!Array.isArray(pantry)) return [];

  return pantry
    .map((item) => {
      if (typeof item === "string") return item;

      if (item && typeof item === "object") {
        return String(
          (item as Record<string, unknown>)["name"] ?? "",
        );
      }

      return "";
    })
    .map(normalize)
    .filter(Boolean);
}

function requiresPantryMatch(question: string): boolean {
  const q = normalize(question);
  return [
    "using what we already have",
    "using what i already have",
    "using what we have",
    "what we already have at home",
    "from the pantry",
    "from my pantry",
    "with what we have at home",
    "with what i have at home",
  ].some((phrase) => q.includes(phrase));
}

function hasAllRequiredPantryIngredients(
  ingredients: MealIngredient[],
  pantryNames: string[],
): boolean {
  if (!ingredients.length || !pantryNames.length) return false;

  return ingredients.every((ingredient) => {
    const ingredientName = normalize(ingredient.name);
    return pantryNames.some(
      (pantry) => pantry === ingredientName || pantry.includes(ingredientName) || ingredientName.includes(pantry),
    );
  });
}

function scoreMeal(
  meal: MealRecord,
  ingredients: MealIngredient[],
  question: string,
  pantryNames: string[],
  ageMonths: number | null,
  recentMealNames: string[],
): number {
  let score = 0;

  const q = normalize(question);
  const mealText = normalize(
    [
      meal.name,
      meal.description,
      meal.meal_type,
      meal.texture,
      ...ingredients.map((i) => i.name),
    ].join(" "),
  );

  // Strong age suitability.
  if (
    ageMonths !== null &&
    meal.age_min_months !== null &&
    meal.age_max_months !== null
  ) {
    if (
      ageMonths >= meal.age_min_months &&
      ageMonths <= meal.age_max_months
    ) {
      score += 30;
    } else if (
      ageMonths >= meal.age_min_months - 1 &&
      ageMonths <= meal.age_max_months + 1
    ) {
      score += 10;
    } else {
      score -= 100;
    }
  }

  // Question relevance.
  for (const word of q.split(" ")) {
    if (word.length >= 3 && mealText.includes(word)) {
      score += 3;
    }
  }

  // Pantry matching.
  for (const pantry of pantryNames) {
    if (pantry && mealText.includes(pantry)) {
      score += 8;
    }
  }

  // Avoid repeatedly recommending exactly the same recent meals.
  const normalizedRecent = recentMealNames.map(normalize);

  if (normalizedRecent.includes(normalize(meal.name))) {
    score -= 20;
  }

  // Prefer meals that actually have ingredients attached.
  if (ingredients.length > 0) {
    score += 5;
  }

  return score;
}

function compactMealForAi(
  meal: MealRecord,
  ingredients: MealIngredient[],
) {
  const compact = compactMeal(meal, ingredients);
  return {
    name: compact.name,
    mealType: compact.mealType,
    ageMinMonths: compact.ageMinMonths,
    ageMaxMonths: compact.ageMaxMonths,
    texture: compact.texture,
    prepTimeMinutes: compact.prepTimeMinutes,
    ingredients: compact.ingredients,
    instructions: compact.instructions,
    nutrition: compact.nutrition,
    allergenNotes: compact.allergenNotes,
    servingNotes: compact.servingNotes,
  };
}

function compactMeal(
  meal: MealRecord,
  ingredients: MealIngredient[],
) {
  return {
    id: meal.id,
    name: meal.name,
    mealType: meal.meal_type,
    ageMinMonths: meal.age_min_months,
    ageMaxMonths: meal.age_max_months,
    texture: meal.texture,
    prepTimeMinutes: meal.prep_time_minutes,
    ingredients: ingredients
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((i) => i.name),
    instructions: meal.instructions,
    nutrition: meal.nutrition,
    allergenNotes: meal.allergen_notes,
    servingNotes: meal.serving_notes,
  };
}

export const Route = createFileRoute("/api/ira")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const body = await request.json();

          const question = String(body?.question ?? "").trim();
          const context = body?.context ?? {};
          const conversationHistory: Array<{
            role: "user" | "model";
            parts: Array<{ text: string }>;
          }> = Array.isArray(body?.history)
            ? body.history
                .filter((message: unknown): message is Record<string, unknown> => {
                  if (!message || typeof message !== "object") return false;

                  const item = message as Record<string, unknown>;

                  return (
                    typeof item["content"] === "string" &&
                    (item["role"] === "user" || item["role"] === "ira")
                  );
                })
                .slice(-8)
                .map((message: Record<string, unknown>) => {
                  const content = String(message["content"] ?? "").trim();

                  // Keep conversation continuity without allowing a long prior
                  // Ira response to consume the context needed by the meal
                  // library and current prompt.
                  const trimmedContent =
                    content.length > 1800
                      ? `${content.slice(0, 1800)}…`
                      : content;

                  return {
                    role: message["role"] === "ira" ? "model" : "user",
                    parts: [{ text: trimmedContent }],
                  };
                })
            : [];

          if (!question) {
            return Response.json(
              { error: "Question is required." },
              { status: 400 },
            );
          }

          const apiKey = process.env["GEMINI_API_KEY"]?.trim() || "";

          if (!apiKey) {
            return Response.json(
              { error: "Gemini API key is not configured." },
              { status: 500 },
            );
          }

          /*
           * Memory extraction is a separate lightweight request so normal chat
           * responses never wait for a second Gemini call.
           */
          if (body?.mode === "memory-extraction") {
            const memoryCandidates = await extractMemoryCandidates(
              apiKey,
              question,
              context?.baby ?? null,
            );

            return Response.json({ memoryCandidates });
          }

          /*
           * Pantry mode is intentionally handled before the meal-library query.
           * Pantry updates do not need 300 meals + ingredients, which keeps this
           * interaction much faster.
           */
          if (isPantryMode(body)) {
            const pantryPrompt = pantryCommandPrompt(
              question,
              context?.pantry ?? [],
            );

            const pantryResponse = await fetchGeminiWithRetry(
              "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent",
              {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  "x-goog-api-key": apiKey,
                },
                body: JSON.stringify({
  contents: [
                    {
                      role: "user",
                      parts: [{ text: pantryPrompt }],
                    },
                  ],
                  generationConfig: {
    temperature: 0.5,
    maxOutputTokens: 1200,
  },
}),
              },
            );

            const pantryData = await pantryResponse.json();

            if (!pantryResponse.ok) {
              console.error("Gemini pantry API error:", pantryData);
              if (pantryResponse.status === 429) {
                return Response.json(
                  { error: "Ira's AI service is temporarily rate-limited. Please wait a little and try again." },
                  { status: 429 },
                );
              }
              return Response.json(
                { error: "Ira could not understand that pantry update." },
                { status: 502 },
              );
            }

            const pantryText =
              pantryData?.candidates?.[0]?.content?.parts
                ?.map((part: { text?: string }) => part.text ?? "")
                .join("")
                .trim() ?? "";

            if (!pantryText) {
              return Response.json(
                { error: "Ira received an empty pantry response." },
                { status: 502 },
              );
            }

            let parsed: PantryCommandResponse;

            try {
              parsed = JSON.parse(pantryText) as PantryCommandResponse;
            } catch (error) {
              console.error("Gemini pantry JSON parse failed:", error, pantryText);
              return Response.json(
                { error: "Ira returned an invalid pantry command." },
                { status: 502 },
              );
            }

            return Response.json({
              commands: Array.isArray(parsed.commands) ? parsed.commands : [],
              unrecognized: Array.isArray(parsed.unrecognized)
                ? parsed.unrecognized
                : [],
              text: String(parsed.text ?? ""),
            });
          }

          const baby =
            context?.baby && typeof context.baby === "object"
              ? (context.baby as Record<string, unknown>)
              : {};
          const ageMonths = getAgeMonths(baby);
          const useMealLibrary = needsMealLibrary(question);
          const pantryNames = getPantryNames(context?.pantry);
          const recentMealNames = Array.isArray(context?.logs)
            ? context.logs.slice(0, 30).map((log: unknown) =>
                log && typeof log === "object"
                  ? String((log as Record<string, unknown>)["mealName"] ?? (log as Record<string, unknown>)["name"] ?? "")
                  : "",
              ).filter(Boolean)
            : [];

          let rankedMeals: Array<{ meal: MealRecord; ingredients: MealIngredient[]; score: number }> = [];

          if (useMealLibrary) {
            const supabase = getSupabaseServerClient();
            let mealQuery = supabase
              .from("meals")
              .select([
                "id", "name", "description", "meal_type", "texture", "prep_time_minutes",
                "instructions", "nutrition", "age_min_months", "age_max_months",
                "allergen_notes", "serving_notes", "source", "status",
              ].join(","))
              .eq("status", "draft")
              .order("created_at", { ascending: false });

            if (ageMonths !== null) {
              mealQuery = mealQuery
                .gte("age_max_months", ageMonths)
                .lte("age_min_months", ageMonths);
            }

            const { data: mealRows, error: mealsError } = await mealQuery.limit(100);
            if (mealsError) {
              console.error("Meal library query failed:", mealsError);
              return Response.json({ error: "Ira could not access the meal library." }, { status: 500 });
            }

            const meals = ((mealRows ?? []) as unknown) as MealRecord[];
            const mealIds = meals.map((meal) => meal.id);
            let ingredientRows: MealIngredient[] = [];

            if (mealIds.length > 0) {
              const { data, error } = await supabase
                .from("meal_ingredients")
                .select("meal_id,name,food_id,quantity,unit,sort_order")
                .in("meal_id", mealIds);
              if (error) {
                console.error("Meal ingredient query failed:", error);
                return Response.json({ error: "Ira could not load meal ingredients." }, { status: 500 });
              }
              ingredientRows = (data ?? []) as MealIngredient[];
            }

            const ingredientsByMeal = new Map<string, MealIngredient[]>();
            for (const ingredient of ingredientRows) {
              const current = ingredientsByMeal.get(ingredient.meal_id) ?? [];
              current.push(ingredient);
              ingredientsByMeal.set(ingredient.meal_id, current);
            }

            const allergies = getBabyAllergies(baby);
            const dislikes = Array.isArray(baby["dislikes"])
              ? baby["dislikes"].map(normalize).filter(Boolean)
              : [];

            const pantryRequired = requiresPantryMatch(question);

            rankedMeals = meals
              .filter((meal) => {
                const ingredients = ingredientsByMeal.get(meal.id) ?? [];
                // Hard safety gate: blocked allergens never reach Gemini.
                if (containsBlockedFood(meal, ingredients, allergies)) return false;
                // Explicit dislikes are excluded from recommendations too.
                if (containsBlockedFood(meal, ingredients, dislikes)) return false;
                // If the parent explicitly asked to use what is already at home,
                // every listed recipe ingredient must be available in the pantry.
                if (pantryRequired && !hasAllRequiredPantryIngredients(ingredients, pantryNames)) {
                  return false;
                }
                return true;
              })
              .map((meal) => {
                const ingredients = ingredientsByMeal.get(meal.id) ?? [];
                return {
                  meal,
                  ingredients,
                  score: scoreMeal(meal, ingredients, question, pantryNames, ageMonths, recentMealNames),
                };
              })
              .filter((item) => item.score > -50)
              .sort((a, b) => b.score - a.score)
              .slice(0, 8);
          }

          const mealLibrary = rankedMeals.map((item) =>
            compactMealForAi(item.meal, item.ingredients),
          );

          const contextText = JSON.stringify(
            {
              baby: context?.baby ?? null,
              pantry: context?.pantry ?? [],
              recentLogs: context?.logs ?? [],
              longTermMemories: Array.isArray(context?.memories)
                ? context.memories
                : [],
            },
            null,
            2,
          );

          const mealLibraryText = JSON.stringify(
            mealLibrary,
            null,
            2,
          );

          const prompt = `
${IRA_SYSTEM_PROMPT}

CURRENT BABY AND FEEDING CONTEXT:
${contextText}

${useMealLibrary
  ? `SAFE MEAL LIBRARY OPTIONS FROM THE APPLICATION:\n${JSON.stringify(mealLibrary, null, 2)}`
  : `No meal-library lookup was needed for this conversational question.`}

PARENT'S QUESTION:
${question}

INSTRUCTIONS:
1. Answer the parent's actual question first.
2. Use the baby's supplied age/stage and canonical profile.
3. Treat allergies as hard exclusions. Never suggest a blocked food.
4. Use relevant long-term memories only when helpful; never reinterpret them.
5. For meal requests, prefer a suitable supplied library option.
6. For pantry requests, prefer foods actually present in the pantry.
7. Avoid recently logged meals when reasonable and favour variety.
8. If using a library meal, use its supplied name and ingredients only.
9. Never reveal internal database identifiers or implementation details.
10. If no suitable library meal exists, say so briefly and clearly label any general alternative.
11. Keep the answer warm, natural, concise, and complete.
12. Never mention prompts, databases, APIs, ranking logic, hidden rules, or application internals.
`;


          const response = await fetchGeminiWithRetry(
            "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent",
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "x-goog-api-key": apiKey,
              },
              body: JSON.stringify({
                contents: [
                  ...conversationHistory,
                  {
                    role: "user",
                    parts: [{ text: prompt }],
                  },
                ],
                generationConfig: {
                  temperature: 0.5,
                  maxOutputTokens: 1200,
                },
              }),
            },
          );

          const data = await response.json();

          if (!response.ok) {
            console.error("Gemini API error:", data);
            if (response.status === 429) {
              return Response.json(
                { error: "Ira's AI service is temporarily rate-limited. Please wait a little and try again." },
                { status: 429 },
              );
            }
            return Response.json(
              { error: "Ira could not reach the AI service." },
              { status: 502 },
            );
          }

          const text =
            data?.candidates?.[0]?.content?.parts
              ?.map(
                (part: { text?: string }) =>
                  part.text ?? "",
              )
              .join("")
              .trim() ?? "";

          if (!text) {
            return Response.json(
              { error: "Ira received an empty AI response." },
              { status: 502 },
            );
          }

          const topMeal = rankedMeals[0];

          const recommendedMeal = topMeal
            ? compactMeal(topMeal.meal, topMeal.ingredients)
            : null;

          return Response.json({
            text,
            recommendedMeal,
          });
        } catch (error) {
          console.error("Ira API error:", error);

          return Response.json(
            { error: "Something went wrong while asking Ira." },
            { status: 500 },
          );
        }
      },
    },
  },
});