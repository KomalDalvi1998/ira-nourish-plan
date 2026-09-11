import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Check, ClipboardList, ImagePlus, Plus, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { PageHeader } from "@/components/page-header";
import { Card, PrimaryButton, SectionTitle } from "@/components/kit";
import { useOpenSidebar } from "./__root";
import { useApp } from "@/lib/store";
import { loadTodaysPlan } from "@/lib/meal-plans";
import { matchIngredientFood } from "@/lib/food-match";
import {
  householdMeasureHints,
  parseLooseNumber,
  parseQuantityUnit,
} from "@/lib/nutrition";
import { isoDay } from "@/lib/reminders";
import { getSupabaseClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import type {
  Meal,
  MealAmount,
  MealLogIngredient,
  MealReaction,
} from "@/lib/types";

export const Route = createFileRoute("/log-meal")({
  head: () => ({
    meta: [
      { title: "Log Meal — Ira" },
      {
        name: "description",
        content:
          "Record how the meal went — Ira learns from every spoonful and adapts tomorrow's plan.",
      },
      { property: "og:title", content: "Log Meal — Ira" },
      {
        property: "og:description",
        content:
          "Record how the meal went — Ira learns from every spoonful and adapts tomorrow's plan.",
      },
    ],
  }),

  validateSearch: (
    search: Record<string, unknown>,
  ): { food?: string; meal?: string } => ({
    ...(typeof search["food"] === "string"
      ? { food: search["food"] }
      : {}),
    ...(typeof search["meal"] === "string"
      ? { meal: search["meal"] }
      : {}),
  }),

  component: LogMealPage,
});

const amounts: MealAmount[] = [
  "All of it",
  "Most of it",
  "Some",
  "A few bites",
];

const reactions: Array<{
  id: MealReaction;
  emoji: string;
  label: string;
  tone: string;
}> = [
  {
    id: "loved",
    emoji: "😊",
    label: "Loved it",
    tone: "border-primary bg-sage",
  },
  {
    id: "okay",
    emoji: "😐",
    label: "It was okay",
    tone: "border-honey-foreground/40 bg-honey",
  },
  {
    id: "disliked",
    emoji: "😕",
    label: "Didn't like it",
    tone: "border-rose-foreground/40 bg-rose",
  },
];

const feelingOptions = [
  "Happy & active",
  "A little fussy",
  "Sleepy after",
  "Turned away",
  "Played with food",
  "Nothing unusual",
];

const physicalOptions = [
  "None",
  "Rash or irritation",
  "Vomiting",
  "Loose stools",
  "Constipation",
  "Swelling",
];

const concerningPhysical = [
  "Rash or irritation",
  "Vomiting",
  "Loose stools",
  "Swelling",
];

const MANUAL_MEAL_ID = "__manual__";

type DraftIngredient = {
  key: string;
  name: string;
  quantity: string;
  unit: string;
};

function draftFromMeal(meal: Meal): DraftIngredient[] {
  if (!meal.ingredients.length) {
    return [emptyDraftLine()];
  }

  return meal.ingredients.map((ingredient, index) => {
    const parsed = parseQuantityUnit(ingredient.qty);

    return {
      key: `${meal.id}-${index}`,
      name: ingredient.name,
      quantity:
        parsed.quantity != null ? String(parsed.quantity) : "",
      unit:
        parsed.unit ??
        (parsed.quantity == null ? ingredient.qty : ""),
    };
  });
}

function emptyDraftLine(): DraftIngredient {
  return {
    key: `ing-${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 7)}`,
    name: "",
    quantity: "",
    unit: "",
  };
}


type LogMealRow = {
  id: string;
  name: string;
  description: string | null;
  meal_type: string | null;
  texture: string | null;
  prep_time_minutes: number | null;
  image_url: string | null;
  instructions: unknown;
  age_min_months: number | null;
  age_max_months: number | null;
  allergen_notes: string | null;
  serving_notes: string | null;
  tags: string[] | null;
};

type LogMealIngredientRow = {
  id: string;
  name: string;
  food_id: string | null;
  quantity: number | string | null;
  unit: string | null;
  sort_order: number | null;
};

function instructionsToSteps(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map(String).filter(Boolean);
  }

  if (typeof value === "string") {
    try {
      return instructionsToSteps(JSON.parse(value));
    } catch {
      return [];
    }
  }

  if (value && typeof value === "object") {
    const obj = value as Record<string, unknown>;
    const steps = obj["steps"];

    if (Array.isArray(steps)) {
      return steps.map(String).filter(Boolean);
    }
  }

  return [];
}

function toLogMealType(value: string | null): Meal["type"] {
  switch ((value ?? "").toLowerCase()) {
    case "breakfast":
      return "Breakfast" as Meal["type"];
    case "lunch":
      return "Lunch" as Meal["type"];
    case "dinner":
      return "Dinner" as Meal["type"];
    case "snack":
      return "Snack" as Meal["type"];
    default:
      return "Breakfast" as Meal["type"];
  }
}

async function loadMealForLog(mealId: string): Promise<Meal | null> {
  const supabase = getSupabaseClient();

  const { data, error } = await supabase
    .from("meals")
    .select(
      "id,name,description,meal_type,texture,prep_time_minutes,image_url,instructions,age_min_months,age_max_months,allergen_notes,serving_notes,tags,status",
    )
    .eq("id", mealId)
    .neq("status", "archived")
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  const meal = data as unknown as LogMealRow;

  const {
    data: ingredientRows,
    error: ingredientsError,
  } = await supabase
    .from("meal_ingredients")
    .select("id,name,food_id,quantity,unit,sort_order")
    .eq("meal_id", mealId)
    .order("sort_order", { ascending: true });

  if (ingredientsError) throw ingredientsError;

  const rows =
    (ingredientRows ?? []) as unknown as LogMealIngredientRow[];

  return {
    id: meal.id,
    name: meal.name,
    type: toLogMealType(meal.meal_type),
    time: "",
    image: meal.image_url ?? "",
    ageLabel:
      meal.age_min_months !== null && meal.age_max_months !== null
        ? `${meal.age_min_months}–${meal.age_max_months} months`
        : "Age-appropriate",
    texture: meal.texture ?? "",
    tags: (meal.tags ?? []) as unknown as Meal["tags"],
    why: [],
    ingredients: rows.map((row) => ({
      name: row.name,
      qty:
        row.quantity !== null
          ? `${row.quantity} ${row.unit ?? ""}`.trim()
          : row.unit ?? "",
      emoji: "🥣",
    })),
    steps: instructionsToSteps(meal.instructions),
    benefits: [],
    nutrition: [],
    serving: meal.serving_notes ?? "",
    precautions: meal.allergen_notes
      ? [meal.allergen_notes]
      : [],
    swaps: [],
    similar: [],
    usesPantry: [],
  };
}

function LogMealPage() {
  const openSidebar = useOpenSidebar();
  const navigate = useNavigate();

  const {
    baby,
    mealLogs,
    addMealLog,
    foodCatalog,
    userId,
  } = useApp();

  const { food: foodId, meal: mealParam } =
    Route.useSearch();

  const [mealOptions, setMealOptions] = useState<Meal[]>([]);
  const [planLoading, setPlanLoading] = useState(true);

  const [mealId, setMealId] = useState("");
  const [manualName, setManualName] = useState("");

  const [ingredientLines, setIngredientLines] =
    useState<DraftIngredient[]>([emptyDraftLine()]);

  const [amount, setAmount] =
    useState<MealAmount>("Most of it");

  const [reaction, setReaction] =
    useState<MealReaction>("loved");

  const [feelings, setFeelings] = useState<string[]>([]);
  const [physical, setPhysical] = useState<string[]>([]);
  const [notes, setNotes] = useState("");
  const [photo, setPhoto] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const fileRef = useRef<HTMLInputElement>(null);

  const isManual = mealId === MANUAL_MEAL_ID;

  const selected = isManual
    ? undefined
    : mealOptions.find(
        (meal) => meal.id === mealId,
      );

  const loggedToday = mealLogs.filter(
    (log) => log.dateLabel === "Today",
  ).length;

  /*
   * Load today's planned meals. If Log Meal was opened
   * from a specific Meal Library item, load that exact
   * meal too and make it the selected meal.
   */
  useEffect(() => {
    let cancelled = false;

    const loadMeals = async () => {
      setPlanLoading(true);

      try {
        if (!userId || !baby.id) {
          if (!cancelled) {
            setMealOptions([]);
            setMealId(MANUAL_MEAL_ID);
            setIngredientLines([emptyDraftLine()]);
          }
          return;
        }

        const { meals: todaysMeals } = await loadTodaysPlan(
          userId,
          baby.id,
          isoDay(0),
        );

        if (cancelled) return;

        let options = [...todaysMeals];
        let requestedMeal: Meal | undefined;

        if (mealParam) {
          requestedMeal =
            options.find((meal) => meal.id === mealParam);

          if (!requestedMeal) {
            const libraryMeal =
              await loadMealForLog(mealParam);

            if (cancelled) return;

            if (libraryMeal) {
              requestedMeal = libraryMeal;
              options = [
                libraryMeal,
                ...options,
              ];
            }
          }
        }

        const prefillFood = foodId
          ? foodCatalog.foods.find(
              (food) => food.id === foodId,
            )
          : undefined;

        const mealFromFood = prefillFood
          ? options.find((meal) => {
              const needle =
                prefillFood.name.toLowerCase();

              return (
                meal.name
                  .toLowerCase()
                  .includes(needle) ||
                meal.ingredients.some(
                  (ingredient) =>
                    ingredient.name
                      .toLowerCase()
                      .includes(needle),
                )
              );
            })
          : undefined;

        const initialMeal =
          requestedMeal ??
          mealFromFood ??
          options[0];

        if (cancelled) return;

        setMealOptions(options);

        if (initialMeal) {
          setMealId(initialMeal.id);
          setIngredientLines(
            draftFromMeal(initialMeal),
          );
        } else {
          setMealId(MANUAL_MEAL_ID);
          setIngredientLines([emptyDraftLine()]);
        }
      } catch (error) {
        if (!cancelled) {
          console.error(
            "Couldn't load meals for logging.",
            error,
          );

          setMealOptions([]);
          setMealId(MANUAL_MEAL_ID);
          setIngredientLines([emptyDraftLine()]);

          toast.error(
            "I couldn't load today's planned meals. You can still log a meal manually.",
          );
        }
      } finally {
        if (!cancelled) {
          setPlanLoading(false);
        }
      }
    };

    void loadMeals();

    return () => {
      cancelled = true;
    };
  }, [
    baby.id,
    foodId,
    mealParam,
    userId,
    foodCatalog.foods,
  ]);

  const prefillFood = foodId
    ? foodCatalog.foods.find(
        (food) => food.id === foodId,
      )
    : undefined;

  const prefillMeal = mealParam
    ? mealOptions.find(
        (meal) => meal.id === mealParam,
      )
    : undefined;

  const catalogNames = foodCatalog.foods.map(
    (food) => ({
      id: food.id,
      name: food.name,
    }),
  );

  const chooseMeal = (id: string) => {
    setMealId(id);

    if (id === MANUAL_MEAL_ID) {
      setIngredientLines([emptyDraftLine()]);
      return;
    }

    const meal = mealOptions.find(
      (item) => item.id === id,
    );

    setIngredientLines(
      meal
        ? draftFromMeal(meal)
        : [emptyDraftLine()],
    );
  };

  const updateLine = (
    key: string,
    patch: Partial<DraftIngredient>,
  ) => {
    setIngredientLines((previous) =>
      previous.map((line) =>
        line.key === key
          ? { ...line, ...patch }
          : line,
      ),
    );
  };

  const toggleFeeling = (feeling: string) =>
    setFeelings((previous) =>
      previous.includes(feeling)
        ? previous.filter(
            (value) => value !== feeling,
          )
        : [...previous, feeling],
    );

  const togglePhysical = (
    physicalReaction: string,
  ) =>
    setPhysical((previous) => {
      if (physicalReaction === "None") {
        return previous.includes("None")
          ? []
          : ["None"];
      }

      const withoutNone = previous.filter(
        (value) => value !== "None",
      );

      return withoutNone.includes(
        physicalReaction,
      )
        ? withoutNone.filter(
            (value) =>
              value !== physicalReaction,
          )
        : [
            ...withoutNone,
            physicalReaction,
          ];
    });

  const hasConcerningReaction =
    physical.some((value) =>
      concerningPhysical.includes(value),
    );

  const onPhoto = (file: File | undefined) => {
    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
      setPhoto(String(reader.result));
    };

    reader.readAsDataURL(file);
  };

  const save = async () => {
    const mealName = isManual
      ? manualName.trim()
      : selected?.name.trim() ?? "";

    if (!mealName) {
      toast.error(
        isManual
          ? "Give this meal a name."
          : "Pick a meal to log.",
      );
      return;
    }

    const ingredients: MealLogIngredient[] =
      ingredientLines
        .filter((line) => line.name.trim())
        .map((line, index) => ({
          name: line.name.trim(),
          quantity: parseLooseNumber(
            line.quantity,
          ),
          unit: line.unit.trim() || null,
          grams: null,
          foodId: null,
          sortOrder: index,
          includedInNutrition: false,
        }));

    if (
      isManual &&
      ingredients.length === 0
    ) {
      toast.error(
        "Add at least one ingredient.",
      );
      return;
    }

    setSaving(true);

    try {
      const saved = await addMealLog({
        mealId: isManual
          ? null
          : selected?.id ?? null,

        mealName,

        image: selected?.image ?? "",

        dateLabel: "Today",

        timeLabel:
          selected?.time ??
          new Date().toLocaleTimeString(
            "en-US",
            {
              hour: "numeric",
              minute: "2-digit",
            },
          ),

        amount,
        reaction,
        feelings,
        ingredients,

        ...(physical.length &&
        !physical.includes("None")
          ? {
              physicalReactions: physical,
            }
          : {}),

        ...(notes.trim()
          ? {
              notes: notes.trim(),
            }
          : {}),
      });

      navigate({
        to: "/tracking",
        search: {
          logged: saved.id,
        },
      });
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Couldn't save that meal log.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Log Meal"
        subtitle="Ten seconds now, smarter plans tomorrow — I learn from every spoonful"
        onOpenMenu={openSidebar}
      />

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <Card>
            <SectionTitle
              icon={ClipboardList}
              title="Which meal was it?"
              sub="Pick from the plan, or add a meal you made"
            />

            {prefillFood ? (
              <p className="mb-3 rounded-xl bg-primary-soft/60 px-3 py-2 text-[11px] font-semibold text-sage-foreground">
                Logging around{" "}
                <strong>
                  {prefillFood.name}
                </strong>
                {prefillMeal
                  ? ` — I've pre-selected ${prefillMeal.name}.`
                  : " — pick the closest meal below."}
              </p>
            ) : null}

            {planLoading ? (
              <div className="rounded-xl border border-border bg-muted/40 p-4 text-xs text-muted-foreground">
                Loading today's planned meals…
              </div>
            ) : mealOptions.length > 0 ? (
              <div className="grid gap-2.5 sm:grid-cols-2">
                {mealOptions.map((meal) => (
                  <button
                    key={meal.id}
                    type="button"
                    onClick={() =>
                      chooseMeal(meal.id)
                    }
                    className={cn(
                      "flex items-center gap-3 rounded-xl border p-2.5 text-left transition",
                      mealId === meal.id
                        ? "border-primary bg-sage/60 shadow-soft"
                        : "border-border bg-background hover:bg-muted",
                    )}
                  >
                    {meal.image ? (
                      <img
                        src={meal.image}
                        alt={meal.name}
                        width={768}
                        height={768}
                        loading="lazy"
                        className="size-11 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-muted text-lg">
                        🥣
                      </div>
                    )}

                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-foreground">
                        {meal.name}
                      </p>
                      <p className="text-[10px] capitalize text-muted-foreground">
                        {meal.type} · {meal.time}
                      </p>
                    </div>

                    {mealId === meal.id ? (
                      <Check className="ml-auto size-4 shrink-0 text-primary" />
                    ) : null}
                  </button>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-border bg-muted/30 p-4 text-xs text-muted-foreground">
                No planned meals are available yet. You can
                still log something you made manually.
              </div>
            )}

            <button
              type="button"
              onClick={() =>
                chooseMeal(MANUAL_MEAL_ID)
              }
              className={cn(
                "mt-3 flex w-full items-center justify-between rounded-xl border p-3 text-left transition",
                isManual
                  ? "border-primary bg-sage/60 shadow-soft"
                  : "border-dashed border-border bg-background hover:bg-muted",
              )}
            >
              <span>
                <span className="block text-xs font-bold text-foreground">
                  Add a meal manually
                </span>
                <span className="text-[10px] text-muted-foreground">
                  Name, ingredients, and portions you
                  actually served
                </span>
              </span>

              {isManual ? (
                <Check className="size-4 shrink-0 text-primary" />
              ) : null}
            </button>

            {isManual ? (
              <label className="mt-4 block">
                <span className="mb-1.5 block text-[11px] font-bold text-foreground">
                  Meal name
                </span>

                <input
                  value={manualName}
                  onChange={(event) =>
                    setManualName(
                      event.target.value,
                    )
                  }
                  placeholder="e.g. Moong Dal Khichdi"
                  className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition placeholder:text-muted-foreground/70 focus:border-ring"
                />
              </label>
            ) : null}
          </Card>

          <Card>
            <SectionTitle
              title="Ingredients"
              sub={
                isManual
                  ? "Add what went into the bowl. Grams are optional."
                  : "From Ira's suggestion — edit if you changed the recipe"
              }
            />

            <div className="space-y-3">
              {ingredientLines.map((line) => {
                const match = line.name.trim()
                  ? matchIngredientFood(
                      line.name,
                      catalogNames,
                    )
                  : null;

                const measures = match
                  ? foodCatalog.measures.filter(
                      (row) =>
                        row.food_id ===
                        match.foodId,
                    )
                  : [];

                const measureHints =
                  householdMeasureHints(
                    measures,
                  );

                return (
                  <div
                    key={line.key}
                    className="rounded-xl border border-border bg-background p-3"
                  >
                    <div className="flex items-start gap-2">
                      <input
                        value={line.name}
                        onChange={(event) =>
                          updateLine(
                            line.key,
                            {
                              name: event.target
                                .value,
                            },
                          )
                        }
                        list="ira-food-catalog"
                        placeholder="Ingredient"
                        className="min-w-0 flex-1 rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:border-ring"
                      />

                      <button
                        type="button"
                        onClick={() =>
                          setIngredientLines(
                            (previous) =>
                              previous.length ===
                              1
                                ? [
                                    emptyDraftLine(),
                                  ]
                                : previous.filter(
                                    (item) =>
                                      item.key !==
                                      line.key,
                                  ),
                          )
                        }
                        className="mt-1 rounded-full p-1 text-muted-foreground hover:text-foreground"
                        aria-label="Remove ingredient"
                      >
                        <X className="size-4" />
                      </button>
                    </div>

                    {match ? (
                      <p className="mt-1.5 text-[10px] font-semibold text-sage-foreground">
                        Matched to{" "}
                        {match.catalogName}
                        {measureHints.length
                          ? ` · try ${measureHints.join(", ")}`
                          : ""}
                      </p>
                    ) : line.name.trim() ? (
                      <p className="mt-1.5 text-[10px] text-muted-foreground">
                        Not in Ira's catalog yet — I'll
                        still save the name.
                      </p>
                    ) : null}

                    <div className="mt-2 grid grid-cols-2 gap-2">
                      <input
                        value={line.quantity}
                        onChange={(event) =>
                          updateLine(
                            line.key,
                            {
                              quantity:
                                event.target.value,
                            },
                          )
                        }
                        placeholder="Quantity"
                        inputMode="decimal"
                        className="rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:border-ring"
                      />

                      <input
                        value={line.unit}
                        onChange={(event) =>
                          updateLine(
                            line.key,
                            {
                              unit: event.target.value,
                            },
                          )
                        }
                        list={`ira-units-${line.key}`}
                        placeholder="Unit (g, cup…)"
                        className="rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:border-ring"
                      />

                      <datalist
                        id={`ira-units-${line.key}`}
                      >
                        <option value="g" />

                        {measureHints.map(
                          (hint) => (
                            <option
                              key={`hint-${hint}`}
                              value={hint}
                            />
                          ),
                        )}

                        {measures.map(
                          (row) => (
                            <option
                              key={row.label}
                              value={row.label}
                            />
                          ),
                        )}
                      </datalist>
                    </div>
                  </div>
                );
              })}
            </div>

            <datalist id="ira-food-catalog">
              {foodCatalog.foods.map(
                (food) => (
                  <option
                    key={food.id}
                    value={food.name}
                  />
                ),
              )}
            </datalist>

            <button
              type="button"
              onClick={() =>
                setIngredientLines(
                  (previous) => [
                    ...previous,
                    emptyDraftLine(),
                  ],
                )
              }
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-primary"
            >
              <Plus className="size-3.5" /> Add
              ingredient
            </button>
          </Card>

          <Card>
            <SectionTitle
              title={`How much did ${baby.name} eat?`}
            />

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {amounts.map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() =>
                    setAmount(value)
                  }
                  className={cn(
                    "rounded-xl border px-3 py-2.5 text-xs font-bold transition",
                    amount === value
                      ? "border-primary bg-primary text-primary-foreground shadow-soft"
                      : "border-border bg-background text-muted-foreground hover:text-foreground",
                  )}
                >
                  {value}
                </button>
              ))}
            </div>
          </Card>

          <Card>
            <SectionTitle
              title="How did it go?"
              sub="Your quick read is enough — no essays needed"
            />

            <div className="grid grid-cols-3 gap-2.5">
              {reactions.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    setReaction(item.id)
                  }
                  className={cn(
                    "flex flex-col items-center gap-1.5 rounded-2xl border-2 py-4 transition",
                    reaction === item.id
                      ? item.tone
                      : "border-border bg-background hover:bg-muted",
                  )}
                >
                  <span className="text-2xl">
                    {item.emoji}
                  </span>
                  <span className="text-xs font-bold text-foreground">
                    {item.label}
                  </span>
                </button>
              ))}
            </div>

            <p className="mb-2 mt-5 text-xs font-bold text-foreground">
              How did {baby.name} seem?
            </p>

            <div className="flex flex-wrap gap-1.5">
              {feelingOptions.map(
                (feeling) => (
                  <button
                    key={feeling}
                    type="button"
                    onClick={() =>
                      toggleFeeling(
                        feeling,
                      )
                    }
                    className={cn(
                      "rounded-full px-3 py-1.5 text-[11px] font-bold transition",
                      feelings.includes(
                        feeling,
                      )
                        ? "bg-lavender text-lavender-foreground shadow-soft"
                        : "bg-muted text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {feeling}
                  </button>
                ),
              )}
            </div>

            <p className="mb-2 mt-5 text-xs font-bold text-foreground">
              Any physical reactions?{" "}
              <span className="font-medium text-muted-foreground">
                (tracked separately — for safety, not taste)
              </span>
            </p>

            <div className="flex flex-wrap gap-1.5">
              {physicalOptions.map(
                (value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() =>
                      togglePhysical(
                        value,
                      )
                    }
                    className={cn(
                      "rounded-full px-3 py-1.5 text-[11px] font-bold transition",
                      physical.includes(
                        value,
                      )
                        ? value === "None"
                          ? "bg-sage text-sage-foreground shadow-soft"
                          : "bg-rose text-rose-foreground shadow-soft"
                        : "bg-muted text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {value}
                  </button>
                ),
              )}
            </div>

            {hasConcerningReaction ? (
              <div className="mt-4 rounded-xl border border-rose/70 bg-rose/40 p-3.5">
                <p className="text-xs leading-relaxed text-rose-foreground">
                  <strong>
                    I've flagged this.
                  </strong>{" "}
                  I'll pause this meal's
                  ingredients in future plans
                  until you're confident. If{" "}
                  {baby.name} shows hives,
                  swelling, vomiting or breathing
                  difficulty, please contact your
                  pediatrician promptly — that's
                  always the right first step, and
                  I can never replace it.
                </p>
              </div>
            ) : null}
          </Card>

          <Card>
            <SectionTitle
              title="Notes & photo"
              sub="Optional — I read every word"
            />

            <textarea
              value={notes}
              onChange={(event) =>
                setNotes(
                  event.target.value,
                )
              }
              rows={3}
              placeholder="e.g. Loved the banana on top but pushed the plain spoonfuls away…"
              className="w-full resize-none rounded-xl border border-input bg-background p-3.5 text-sm text-foreground outline-none transition placeholder:text-muted-foreground/70 focus:border-ring"
            />

            <div className="mt-3">
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(event) =>
                  onPhoto(
                    event.target.files?.[0],
                  )
                }
              />

              {photo ? (
                <div className="relative w-fit">
                  <img
                    src={photo}
                    alt="Meal"
                    className="h-24 w-32 rounded-xl object-cover"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setPhoto(null)
                    }
                    className="absolute -right-2 -top-2 rounded-full bg-foreground p-1 text-background"
                    aria-label="Remove photo"
                  >
                    <X className="size-3" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    fileRef.current?.click()
                  }
                  className="inline-flex items-center gap-2 rounded-xl border border-dashed border-border bg-background px-4 py-2.5 text-xs font-semibold text-muted-foreground transition hover:text-foreground"
                >
                  <ImagePlus className="size-4" /> Add
                  a photo (optional)
                </button>
              )}
            </div>
          </Card>

          <PrimaryButton
            onClick={() => void save()}
            className="w-full sm:w-auto"
            disabled={
              saving || planLoading
            }
          >
            <Check className="size-4" />
            {saving
              ? "Saving…"
              : "Save log — let Ira learn"}
          </PrimaryButton>
        </div>

        <div className="space-y-5">
          <Card>
            <SectionTitle
              title="Today's progress"
              sub={`${loggedToday} of ${
                mealOptions.length || 3
              } meals logged`}
            />

            <div className="space-y-2.5">
              {mealOptions.map(
                (meal) => {
                  const logged =
                    mealLogs.some(
                      (log) =>
                        log.dateLabel ===
                          "Today" &&
                        (log.mealId ===
                          meal.id ||
                          log.mealName ===
                            meal.name),
                    );

                  return (
                    <div
                      key={meal.id}
                      className="flex items-center gap-3 rounded-xl border border-border bg-background p-3"
                    >
                      <span
                        className={cn(
                          "flex size-6 items-center justify-center rounded-full text-[10px] font-bold",
                          logged
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted text-muted-foreground",
                        )}
                      >
                        {logged ? (
                          <Check className="size-3" />
                        ) : null}
                      </span>

                      <div>
                        <p className="text-xs font-bold text-foreground">
                          {meal.name}
                        </p>

                        <p className="text-[10px] capitalize text-muted-foreground">
                          {meal.type} ·{" "}
                          {meal.time}
                        </p>
                      </div>
                    </div>
                  );
                },
              )}
            </div>
          </Card>

          <Card>
            <SectionTitle
              title="Recent logs"
              sub="What I've learned lately"
              linkTo="/tracking"
              linkLabel="Tracking"
            />

            <div className="space-y-3">
              {mealLogs
                .slice(0, 4)
                .map((log) => (
                  <div
                    key={log.id}
                    className="flex items-center gap-3"
                  >
                    {log.image ? (
                      <img
                        src={log.image}
                        alt={log.mealName}
                        width={768}
                        height={768}
                        loading="lazy"
                        className="size-10 rounded-xl object-cover"
                      />
                    ) : (
                      <div className="flex size-10 items-center justify-center rounded-xl bg-muted text-base">
                        🥣
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-foreground">
                        {log.mealName}
                      </p>

                      <p className="text-[11px] text-muted-foreground">
                        {log.dateLabel} ·{" "}
                        {log.amount.toLowerCase()}
                      </p>
                    </div>

                    <span className="text-base">
                      {log.reaction ===
                      "loved"
                        ? "😊"
                        : log.reaction ===
                            "okay"
                          ? "😐"
                          : "😕"}
                    </span>
                  </div>
                ))}
            </div>
          </Card>

          <div className="rounded-2xl border border-lavender/70 bg-lavender/50 p-4">
            <p className="text-xs leading-relaxed text-lavender-foreground">
              <strong>
                Why logging matters:
              </strong>{" "}
              every log teaches me what{" "}
              {baby.name} loves, what to pause,
              and what to try next — so each day's
              plan fits her a little better.
            </p>
          </div>

          <Link
            to="/ask-ira"
            className="block rounded-2xl border border-border bg-card p-4 text-center text-xs font-semibold text-primary shadow-soft transition hover:shadow-lift"
          >
            Not sure how to read her reaction? Ask
            Ira →
          </Link>
        </div>
      </div>
    </div>
  );
}