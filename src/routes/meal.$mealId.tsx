import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { getSupabaseClient } from "@/lib/supabase/client";
import {
  estimateMealLibraryNutrition,
  type CatalogFood,
  type MealLibraryIngredient,
} from "@/lib/nutrition";
import {
  ArrowLeft,
  Baby,
  ClipboardList,
  Clock3,
  Repeat2,
  ShieldAlert,
  Soup,
  Sparkles,
  UtensilsCrossed,
} from "lucide-react";

import { PageHeader } from "@/components/page-header";
import {
  Card,
  Chip,
  Disclaimer,
  PrimaryButton,
  ProgressBar,
  SectionTitle,
  TagList,
} from "@/components/kit";
import { IraNote, MealCard } from "@/components/cards";
import { useOpenSidebar } from "./__root";
import { useApp } from "@/lib/store";
import { meals } from "@/lib/demo-data";
import type { Meal } from "@/lib/types";

type LibraryMeal = {
  id: string;
  name: string;
  description: string | null;
  meal_type: string | null;
  texture: string | null;
  prep_time_minutes: number | null;
  image_url: string | null;
  instructions: unknown;
  nutrition: unknown;
  age_min_months: number | null;
  age_max_months: number | null;
  allergen_notes: string | null;
  serving_notes: string | null;
  source: string | null;
  status: string | null;
};

type LibraryFood = CatalogFood;

type RecipeInstructions = {
  ingredients_prep: string[];
  steps: string[];
  night_before: string[];
  serving: string[];
};

function parseInstructions(value: unknown): RecipeInstructions {
  const empty: RecipeInstructions = {
    ingredients_prep: [],
    steps: [],
    night_before: [],
    serving: [],
  };

  let parsed = value;

  if (typeof value === "string") {
    try {
      parsed = JSON.parse(value);
    } catch {
      return empty;
    }
  }

  if (Array.isArray(parsed)) {
    return {
      ...empty,
      steps: parsed.map(String).filter(Boolean),
    };
  }

  if (parsed && typeof parsed === "object") {
    const obj = parsed as Record<string, unknown>;

    const toStringArray = (
      input: unknown,
    ): string[] =>
      Array.isArray(input)
        ? input.map(String).filter(Boolean)
        : [];

    return {
      ingredients_prep: toStringArray(
        obj["ingredients_prep"],
      ),
      steps: toStringArray(obj["steps"]),
      night_before: toStringArray(
        obj["night_before"],
      ),
      serving: toStringArray(
        obj["serving"],
      ),
    };
  }

  return empty;
}

function formatNutrient(
  value: number | null | undefined,
  unit: string,
): string {
  if (
    value === null ||
    value === undefined ||
    !Number.isFinite(value)
  ) {
    return "—";
  }

  return `${value.toFixed(2)} ${unit}`;
}

export const Route = createFileRoute("/meal/$mealId")({
  head: ({ params }) => {
    const demoMeal = meals.find(
      (item) => item.id === params.mealId,
    );

    const title = demoMeal
      ? `${demoMeal.name} — Ira`
      : "Meal — Ira";

    const desc = demoMeal
      ? `${demoMeal.name}: ingredients, preparation, texture and serving guidance for your baby's stage.`
      : "Meal details from Ira.";

    return {
      meta: [
        { title },
        {
          name: "description",
          content: desc,
        },
        {
          property: "og:title",
          content: title,
        },
        {
          property: "og:description",
          content: desc,
        },
      ],
    };
  },

  component: MealDetailsPage,

  notFoundComponent:
    SplitNotFoundComponent,
});

export function SplitNotFoundComponent() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="text-center">
        <h1 className="text-xl font-bold text-foreground">
          I can't find that meal
        </h1>

        <p className="mt-2 text-sm text-muted-foreground">
          It may have been swapped out of the plan.
        </p>

        <Link
          to="/todays-plan"
          className="mt-4 inline-block text-sm font-semibold text-primary hover:underline"
        >
          Back to today's plan
        </Link>
      </div>
    </div>
  );
}

function MealDetailsPage() {
  const { mealId } = Route.useParams();
  const openSidebar = useOpenSidebar();
  const navigate = useNavigate();
  const { baby } = useApp();

  const [
    libraryMeal,
    setLibraryMeal,
  ] = useState<LibraryMeal | null>(null);

  const [
    libraryIngredients,
    setLibraryIngredients,
  ] = useState<MealLibraryIngredient[]>(
    [],
  );

  const [
    libraryFoods,
    setLibraryFoods,
  ] = useState<LibraryFood[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [loadError, setLoadError] =
    useState<string | null>(null);

  const demoMeal = meals.find(
    (item) => item.id === mealId,
  );

  useEffect(() => {
    let cancelled = false;

    async function loadMeal() {
      setLoading(true);
      setLoadError(null);

      try {
        const supabase =
          getSupabaseClient();

        const {
          data,
          error,
        } = await supabase
          .from("meals")
          .select(
            [
              "id",
              "name",
              "description",
              "meal_type",
              "texture",
              "prep_time_minutes",
              "image_url",
              "instructions",
              "nutrition",
              "age_min_months",
              "age_max_months",
              "allergen_notes",
              "serving_notes",
              "source",
              "status",
            ].join(","),
          )
          .eq("id", mealId)
          .eq("source", "curated")
          .maybeSingle();

        if (error) {
          throw error;
        }

        if (!data) {
          if (!cancelled) {
            setLibraryMeal(null);
            setLibraryIngredients([]);
            setLibraryFoods([]);
          }

          return;
        }

        const meal =
  data as unknown as LibraryMeal;

        const {
          data: ingredientRows,
          error: ingredientsError,
        } = await supabase
          .from("meal_ingredients")
          .select(
            "id,name,food_id,quantity,unit,sort_order",
          )
          .eq("meal_id", mealId)
          .order("sort_order", {
            ascending: true,
          });

        if (ingredientsError) {
          throw ingredientsError;
        }

        const ingredients =
          (ingredientRows ??
            []) as MealLibraryIngredient[];

        const foodIds = ingredients
          .map(
            (ingredient) =>
              ingredient.food_id,
          )
          .filter(
            (
              id,
            ): id is string =>
              Boolean(id),
          );

        let foods: LibraryFood[] =
          [];

        if (foodIds.length > 0) {
          const {
            data: foodRows,
            error: foodsError,
          } = await supabase
            .from("foods")
            .select(
              "id,name,nutrition",
            )
            .in("id", foodIds);

          if (foodsError) {
            throw foodsError;
          }

          const foods =
  (foodRows ?? []) as unknown as LibraryFood[];
        }

        if (!cancelled) {
          setLibraryMeal(meal);
          setLibraryIngredients(
            ingredients,
          );
          setLibraryFoods(foods);
        }
      } catch (error) {
        console.error(
          "Meal library load failed:",
          error,
        );

        if (!cancelled) {
          setLoadError(
            "Unable to load this meal right now.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadMeal();

    return () => {
      cancelled = true;
    };
  }, [mealId]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-sm text-muted-foreground">
          Loading meal…
        </p>
      </div>
    );
  }

  if (libraryMeal) {
    return (
      <LibraryMealDetails
        meal={libraryMeal}
        ingredients={
          libraryIngredients
        }
        foods={libraryFoods}
        babyName={baby.name}
        onOpenSidebar={
          openSidebar
        }
        onNavigateToLog={() =>
          navigate({
            to: "/log-meal",
            search: {
              meal: libraryMeal.id,
            },
          })
        }
        onAskIra={() =>
          navigate({
            to: "/ask-ira",
          })
        }
      />
    );
  }

  if (loadError) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <h1 className="text-xl font-bold text-foreground">
            Couldn't load this meal
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            {loadError}
          </p>

          <Link
            to="/todays-plan"
            className="mt-4 inline-block text-sm font-semibold text-primary hover:underline"
          >
            Back to today's plan
          </Link>
        </div>
      </div>
    );
  }

  /*
   * Existing demo meals continue to work
   * as a fallback.
   */
  const meal = demoMeal;

  if (!meal) {
    return (
      <SplitNotFoundComponent />
    );
  }

  const similar = meal.similar
    .map((id) =>
      meals.find(
        (item) => item.id === id,
      ),
    )
    .filter(
      (item): item is Meal =>
        Boolean(item),
    )
    .slice(0, 2);

  return (
    <div>
      <PageHeader
        title={meal.name}
        subtitle={`${capitalize(
          meal.type,
        )} · ${meal.time} · for ${
          baby.name
        }`}
        showHeart={false}
        onOpenMenu={openSidebar}
      />

      <Link
        to="/todays-plan"
        className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground transition hover:text-primary"
      >
        <ArrowLeft className="size-3.5" />
        Back to plan
      </Link>

      <Card className="overflow-hidden p-0">
        <div className="grid lg:grid-cols-5">
          <div className="relative lg:col-span-2">
            <img
              src={meal.image}
              alt={meal.name}
              width={768}
              height={768}
              className="h-64 w-full object-cover lg:h-full"
            />

            <span className="absolute left-4 top-4 rounded-full bg-card/95 px-3 py-1 text-[11px] font-bold capitalize text-foreground shadow-soft">
              {meal.type}
            </span>
          </div>

          <div className="p-6 lg:col-span-3">
            <div className="flex flex-wrap items-center gap-2">
              <Chip tone="sage">
                <Baby className="size-3" />
                {meal.ageLabel}
              </Chip>

              <Chip tone="sky">
                <Clock3 className="size-3" />
                {meal.time}
              </Chip>

              <Chip tone="lavender">
                <Soup className="size-3" />
                {meal.texture}
              </Chip>
            </div>

            <h2 className="mt-3 text-xl font-extrabold text-foreground">
              {meal.name}
            </h2>

            <p className="mt-1 text-xs text-muted-foreground">
              Serving: {meal.serving}
            </p>

            <div className="mt-3">
              <TagList tags={meal.tags} />
            </div>

            <div className="mt-4 rounded-2xl bg-primary-soft/60 p-4">
              <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-sage-foreground">
                <Sparkles className="size-3.5" />
                Why I chose this for{" "}
                {baby.name}
              </p>

              <ul className="mt-2 space-y-1.5">
                {meal.why.map((why) => (
                  <li
                    key={why}
                    className="flex gap-2 text-xs leading-relaxed text-sage-foreground/90"
                  >
                    <span className="mt-1.5 size-1 shrink-0 rounded-full bg-primary" />
                    {why}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-4 flex flex-wrap gap-2.5">
              <PrimaryButton
                onClick={() =>
                  navigate({
                    to: "/log-meal",
                    search: {
                      meal: meal.id,
                    },
                  })
                }
              >
                <ClipboardList className="size-4" />
                Log this meal
              </PrimaryButton>

              <button
                type="button"
                onClick={() =>
                  navigate({
                    to: "/ask-ira",
                  })
                }
                className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-semibold text-foreground transition hover:bg-muted"
              >
                Ask Ira about this meal
              </button>
            </div>
          </div>
        </div>
      </Card>

      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <Card>
            <SectionTitle
              icon={UtensilsCrossed}
              title="Ingredients"
              sub="Measured for one little serving"
            />

            <ul className="grid gap-2 sm:grid-cols-2">
              {meal.ingredients.map(
                (ingredient) => (
                  <li
                    key={
                      ingredient.name
                    }
                    className="flex items-center gap-3 rounded-xl border border-border bg-background p-3"
                  >
                    <span className="text-lg">
                      {
                        ingredient.emoji
                      }
                    </span>

                    <div>
                      <p className="text-xs font-bold text-foreground">
                        {
                          ingredient.name
                        }
                      </p>

                      <p className="text-[11px] text-muted-foreground">
                        {
                          ingredient.qty
                        }
                      </p>
                    </div>
                  </li>
                ),
              )}
            </ul>
          </Card>

          <Card>
            <SectionTitle
              title="Preparation"
              sub="Four calm steps"
            />

            <ol className="space-y-3">
              {meal.steps.map(
                (step, index) => (
                  <li
                    key={index}
                    className="flex gap-3"
                  >
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-sage text-[11px] font-bold text-sage-foreground">
                      {index + 1}
                    </span>

                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {step}
                    </p>
                  </li>
                ),
              )}
            </ol>
          </Card>

          <Card>
            <SectionTitle
              title={`What it gives ${baby.name}`}
            />

            <div className="grid gap-3 sm:grid-cols-3">
              {meal.benefits.map(
                (benefit) => (
                  <div
                    key={
                      benefit.title
                    }
                    className="rounded-xl border border-border bg-background p-3.5"
                  >
                    <span className="text-xl">
                      {
                        benefit.emoji
                      }
                    </span>

                    <p className="mt-1.5 text-xs font-bold text-foreground">
                      {
                        benefit.title
                      }
                    </p>

                    <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
                      {
                        benefit.note
                      }
                    </p>
                  </div>
                ),
              )}
            </div>
          </Card>

          {similar.length > 0 ? (
            <Card>
              <SectionTitle
                title="Similar meals"
                sub="If you'd like a change"
              />

              <div className="grid gap-3 sm:grid-cols-2">
                {similar.map(
                  (similarMeal) => (
                    <MealCard
                      key={
                        similarMeal.id
                      }
                      meal={
                        similarMeal
                      }
                    />
                  ),
                )}
              </div>
            </Card>
          ) : null}
        </div>

        <div className="space-y-5">
          <Card>
            <SectionTitle
              title="Nutrition notes"
              sub="Qualitative guidance, not measurements"
            />

            <div className="space-y-3">
              {meal.nutrition.map(
                (nutrition) => (
                  <div
                    key={
                      nutrition.label
                    }
                  >
                    <div className="mb-1 flex items-center justify-between">
                      <span className="text-xs font-semibold text-foreground">
                        {
                          nutrition.label
                        }
                      </span>

                      <span className="text-[11px] text-muted-foreground">
                        {
                          nutrition.value
                        }
                      </span>
                    </div>

                    <ProgressBar
                      value={
                        nutrition.bar
                      }
                    />
                  </div>
                ),
              )}
            </div>

            <Disclaimer className="mt-4" />
          </Card>

          <Card>
            <SectionTitle
              icon={Repeat2}
              title="Swaps & alternatives"
            />

            <div className="space-y-2.5">
              {meal.swaps.map(
                (swap) => (
                  <div
                    key={
                      swap.name
                    }
                    className="rounded-xl border border-border bg-background p-3"
                  >
                    <p className="text-xs font-bold text-foreground">
                      {swap.name}
                    </p>

                    <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
                      {swap.note}
                    </p>
                  </div>
                ),
              )}
            </div>
          </Card>

          <Card>
            <SectionTitle
              icon={ShieldAlert}
              title="Precautions"
            />

            <ul className="space-y-2">
              {meal.precautions.map(
                (precaution) => (
                  <li
                    key={precaution}
                    className="flex gap-2 text-[11px] leading-relaxed text-muted-foreground"
                  >
                    <span className="mt-1 size-1 shrink-0 rounded-full bg-honey-foreground" />
                    {precaution}
                  </li>
                ),
              )}
            </ul>
          </Card>

          <IraNote>
            {baby.name} has accepted similar
            textures well. Serve this one fresh
            and warm, offer water alongside, and
            log how it goes — I'll use it to shape
            tomorrow.
          </IraNote>
        </div>
      </div>
    </div>
  );
}

function NutritionStat({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-background p-3">
      <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
        {label}
      </p>

      <p className="mt-1 text-sm font-extrabold text-foreground">
        {value}
      </p>
    </div>
  );
}

function capitalize(
  value: string,
): string {
  return (
    value.charAt(0).toUpperCase() +
    value.slice(1)
  );
}

function LibraryMealDetails({
  meal,
  ingredients,
  foods,
  babyName,
  onOpenSidebar,
  onNavigateToLog,
  onAskIra,
}: {
  meal: LibraryMeal;
  ingredients: MealLibraryIngredient[];
  foods: LibraryFood[];
  babyName: string;
  onOpenSidebar: () => void;
  onNavigateToLog: () => void;
  onAskIra: () => void;
}) {
  const instructions =
    parseInstructions(
      meal.instructions,
    );

  const nutritionResult =
    estimateMealLibraryNutrition(
      ingredients,
      foods,
      [],
    );

  const ageLabel =
    meal.age_min_months !== null &&
    meal.age_max_months !== null
      ? `${meal.age_min_months}–${meal.age_max_months} months`
      : "Age-appropriate";

  return (
    <div>
      <PageHeader
        title={meal.name}
        subtitle={`${capitalize(
          meal.meal_type ?? "Meal",
        )} · for ${babyName}`}
        showHeart={false}
        onOpenMenu={onOpenSidebar}
      />

      <Link
  to="/food-library"
  className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground transition hover:text-primary"
>
  <ArrowLeft className="size-3.5" /> Back to Food Library
</Link>

      <Card className="overflow-hidden p-0">
        <div className="grid lg:grid-cols-5">
          <div className="relative flex min-h-64 items-center justify-center bg-primary-soft lg:col-span-2">
            {meal.image_url ? (
              <img
                src={meal.image_url}
                alt={meal.name}
                width={768}
                height={768}
                className="h-64 w-full object-cover lg:h-full"
              />
            ) : (
              <div className="flex flex-col items-center justify-center p-8 text-center">
                <div className="flex size-24 items-center justify-center rounded-3xl bg-card text-5xl shadow-soft">
                  🥣
                </div>

                <p className="mt-3 text-xs font-semibold text-muted-foreground">
                  From Ira's Meal Library
                </p>
              </div>
            )}
          </div>

          <div className="p-6 lg:col-span-3">
            <div className="flex flex-wrap items-center gap-2">
              <Chip tone="sage">
                <Baby className="size-3" />
                {ageLabel}
              </Chip>

              {meal.meal_type ? (
                <Chip tone="sky">
                  <UtensilsCrossed className="size-3" />
                  {meal.meal_type}
                </Chip>
              ) : null}

              {meal.prep_time_minutes !==
              null ? (
                <Chip tone="lavender">
                  <Clock3 className="size-3" />
                  {
                    meal.prep_time_minutes
                  }{" "}
                  min
                </Chip>
              ) : null}
            </div>

            <h2 className="mt-3 text-xl font-extrabold text-foreground">
              {meal.name}
            </h2>

            {meal.description ? (
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {meal.description}
              </p>
            ) : null}

            {meal.texture ? (
              <div className="mt-4 rounded-2xl bg-primary-soft/60 p-4">
                <p className="text-[11px] font-bold uppercase tracking-wide text-sage-foreground">
                  Texture
                </p>

                <p className="mt-1 text-xs text-sage-foreground/90">
                  {meal.texture}
                </p>
              </div>
            ) : null}

            {meal.serving_notes ? (
              <p className="mt-3 text-xs text-muted-foreground">
                <strong>
                  Serving:
                </strong>{" "}
                {meal.serving_notes}
              </p>
            ) : null}

            <div className="mt-4 flex flex-wrap gap-2.5">
              <PrimaryButton
                onClick={
                  onNavigateToLog
                }
              >
                <ClipboardList className="size-4" />
                Log this meal
              </PrimaryButton>

              <button
                type="button"
                onClick={onAskIra}
                className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-semibold text-foreground transition hover:bg-muted"
              >
                Ask Ira about this meal
              </button>
            </div>
          </div>
        </div>
      </Card>

      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <Card>
            <SectionTitle
              icon={UtensilsCrossed}
              title="Ingredients"
              sub="For one little serving"
            />

            <div className="grid gap-2 sm:grid-cols-2">
              {ingredients.length > 0 ? (
                ingredients.map(
                  (ingredient) => (
                    <div
                      key={
                        ingredient.id
                      }
                      className="flex items-center gap-3 rounded-xl border border-border bg-background p-3"
                    >
                      <span className="flex size-9 items-center justify-center rounded-xl bg-primary-soft text-lg">
                        🥣
                      </span>

                      <div>
                        <p className="text-xs font-bold text-foreground">
                          {
                            ingredient.name
                          }
                        </p>

                        <p className="text-[11px] text-muted-foreground">
                          {ingredient.quantity !==
                          null
                            ? `${ingredient.quantity} ${
                                ingredient.unit ??
                                ""
                              }`.trim()
                            : "Amount not specified"}
                        </p>
                      </div>
                    </div>
                  ),
                )
              ) : (
                <p className="text-xs text-muted-foreground">
                  Ingredients are not available
                  yet.
                </p>
              )}
            </div>
          </Card>

          <Card>
            <SectionTitle
              title="Preparation"
              sub="Everything you need to prepare and serve it"
            />

            {instructions.ingredients_prep
              .length > 0 ? (
              <div>
                <h3 className="text-xs font-bold text-foreground">
                  Before you start
                </h3>

                <ul className="mt-2 space-y-2">
                  {instructions.ingredients_prep.map(
                    (item, index) => (
                      <li
                        key={index}
                        className="flex gap-2 text-xs leading-relaxed text-muted-foreground"
                      >
                        <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
                        {item}
                      </li>
                    ),
                  )}
                </ul>
              </div>
            ) : null}

            {instructions.night_before
              .length > 0 ? (
              <div className="mt-5 rounded-xl bg-primary-soft/60 p-4">
                <h3 className="text-xs font-bold text-sage-foreground">
                  Night before
                </h3>

                <ul className="mt-2 space-y-2">
                  {instructions.night_before.map(
                    (item, index) => (
                      <li
                        key={index}
                        className="flex gap-2 text-xs leading-relaxed text-sage-foreground/90"
                      >
                        <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
                        {item}
                      </li>
                    ),
                  )}
                </ul>
              </div>
            ) : null}

            {instructions.steps.length >
            0 ? (
              <div className="mt-5">
                <h3 className="text-xs font-bold text-foreground">
                  Cooking steps
                </h3>

                <ol className="mt-3 space-y-3">
                  {instructions.steps.map(
                    (step, index) => (
                      <li
                        key={index}
                        className="flex gap-3"
                      >
                        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-sage text-[11px] font-bold text-sage-foreground">
                          {index + 1}
                        </span>

                        <p className="text-xs leading-relaxed text-muted-foreground">
                          {step}
                        </p>
                      </li>
                    ),
                  )}
                </ol>
              </div>
            ) : null}

            {instructions.serving.length >
            0 ? (
              <div className="mt-5">
                <h3 className="text-xs font-bold text-foreground">
                  Serving
                </h3>

                <ul className="mt-2 space-y-2">
                  {instructions.serving.map(
                    (item, index) => (
                      <li
                        key={index}
                        className="flex gap-2 text-xs leading-relaxed text-muted-foreground"
                      >
                        <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
                        {item}
                      </li>
                    ),
                  )}
                </ul>
              </div>
            ) : null}

            {!instructions.ingredients_prep
              .length &&
            !instructions.night_before
              .length &&
            !instructions.steps.length &&
            !instructions.serving
              .length ? (
              <p className="text-xs text-muted-foreground">
                Preparation instructions are not
                available yet.
              </p>
            ) : null}
          </Card>

          <Card>
            <SectionTitle
              title={`Nutrition for ${babyName}`}
              sub="Estimated from the recipe ingredients and food catalog"
            />

            {nutritionResult.status ===
              "estimated" &&
            nutritionResult.estimated ? (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <NutritionStat
                    label="Energy"
                    value={formatNutrient(
                      nutritionResult
                        .estimated
                        .energy_kcal,
                      "kcal",
                    )}
                  />

                  <NutritionStat
                    label="Protein"
                    value={formatNutrient(
                      nutritionResult
                        .estimated
                        .protein_g,
                      "g",
                    )}
                  />

                  <NutritionStat
                    label="Carbohydrates"
                    value={formatNutrient(
                      nutritionResult
                        .estimated
                        .carbohydrate_g,
                      "g",
                    )}
                  />

                  <NutritionStat
                    label="Fat"
                    value={formatNutrient(
                      nutritionResult
                        .estimated
                        .fat_g,
                      "g",
                    )}
                  />

                  <NutritionStat
                    label="Fibre"
                    value={formatNutrient(
                      nutritionResult
                        .estimated
                        .fiber_g,
                      "g",
                    )}
                  />

                  <NutritionStat
                    label="Iron"
                    value={formatNutrient(
                      nutritionResult
                        .estimated
                        .iron_mg,
                      "mg",
                    )}
                  />

                  <NutritionStat
                    label="Calcium"
                    value={formatNutrient(
                      nutritionResult
                        .estimated
                        .calcium_mg,
                      "mg",
                    )}
                  />
                </div>

                {nutritionResult
                  .excluded.length >
                0 ? (
                  <p className="text-[11px] leading-relaxed text-muted-foreground">
                    Some ingredients could not
                    be included in the calculation
                    yet:{" "}
                    {nutritionResult.excluded
                      .map(
                        (item) =>
                          item.name,
                      )
                      .join(", ")}
                    .
                  </p>
                ) : null}
              </div>
            ) : (
              <p className="text-xs text-muted-foreground">
                Nutrition cannot be calculated
                until enough ingredient information
                is available in the food catalog.
              </p>
            )}

            <Disclaimer className="mt-4" />
          </Card>
        </div>

        <div className="space-y-5">
          <Card>
            <SectionTitle
              icon={Baby}
              title="Age & texture"
            />

            <div className="space-y-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
                  Recommended age
                </p>

                <p className="mt-1 text-sm font-bold text-foreground">
                  {ageLabel}
                </p>
              </div>

              {meal.texture ? (
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
                    Texture
                  </p>

                  <p className="mt-1 text-xs text-foreground">
                    {meal.texture}
                  </p>
                </div>
              ) : null}
            </div>
          </Card>

          <Card>
            <SectionTitle
              icon={ShieldAlert}
              title="Precautions"
            />

            <ul className="space-y-2">
              <li className="flex gap-2 text-[11px] leading-relaxed text-muted-foreground">
                <span className="mt-1 size-1 shrink-0 rounded-full bg-honey-foreground" />
                Serve according to your baby's
                current feeding stage and texture
                abilities.
              </li>

              {meal.allergen_notes ? (
                <li className="flex gap-2 text-[11px] leading-relaxed text-muted-foreground">
                  <span className="mt-1 size-1 shrink-0 rounded-full bg-honey-foreground" />
                  {meal.allergen_notes}
                </li>
              ) : null}
            </ul>
          </Card>

          <IraNote>
            This meal comes from Ira's curated Meal
            Library. If you'd like, ask Ira whether
            it fits {babyName}'s current stage and
            today's pantry.
          </IraNote>
        </div>
      </div>
    </div>
  );
}