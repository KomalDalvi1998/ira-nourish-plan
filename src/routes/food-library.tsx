import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { BookOpen, Clock3, Search, Sparkles, Utensils } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { PageHeader } from "@/components/page-header";
import { Card, Chip, SectionTitle } from "@/components/kit";
import { FoodCard } from "@/components/cards";
import { useOpenSidebar } from "./__root";
import { getSupabaseClient } from "@/lib/supabase/client";
import { useApp } from "@/lib/store";
import type { Food, PantryCategory } from "@/lib/types";
import { cn } from "@/lib/utils";

type Meal = {
  id: string;
  name: string;
  description: string | null;
  meal_type: string | null;
  texture: string | null;
  prep_time_minutes: number | null;
  image_url: string | null;
  age_min_months: number | null;
  age_max_months: number | null;
  source: string | null;
  status: string | null;
};

const categories: Array<PantryCategory | "All"> = [
  "All",
  "Staples & Grains",
  "Pulses & Dals",
  "Vegetables",
  "Fruits",
  "Dairy",
  "Nuts & Seeds",
];

const ageBands = [
  { label: "6–8 months", min: 6, max: 8 },
  { label: "9–11 months", min: 9, max: 11 },
  { label: "12–24 months", min: 12, max: 24 },
  { label: "24–36 months", min: 24, max: 36 },
  { label: "36–48 months", min: 36, max: 48 },
] as const;

const ageFilters = [
  "For her age",
  ...ageBands.map((band) => band.label),
  "All ages",
] as const;
type AgeFilter = (typeof ageFilters)[number];
const mealTypes = ["All", "Breakfast", "Lunch", "Dinner", "Snack"];

type CatalogFoodRow = {
  id: string;
  name: string;
  description: string | null;
  category: string | null;
  image_url: string | null;
  benefits: unknown;
  nutrition: unknown;
  age_min_months: number | null;
  age_max_months: number | null;
  texture_guidance: string | null;
  allergen: boolean;
  allergen_type: string | null;
};

function foodAgeMatches(
  food: CatalogFoodRow,
  ageFilter: AgeFilter,
  babyAgeMonths: number,
): boolean {
  const min = food.age_min_months ?? 0;
  const max = food.age_max_months ?? 999;

  if (ageFilter === "All ages") return true;

  if (ageFilter === "For her age") {
    return min <= babyAgeMonths && max >= babyAgeMonths;
  }

  const band = ageBands.find((item) => item.label === ageFilter);
  if (!band) return true;

  return min <= band.max && max >= band.min;
}

function toFoodCard(row: CatalogFoodRow): Food {
  return {
    id: row.id,
    name: row.name,
    category: (row.category as PantryCategory) || "Other",
    ageFrom: row.age_min_months == null ? "All ages" : `${row.age_min_months}m+`,
    image: row.image_url || "",
    tagline: row.description || row.texture_guidance || "Food from Ira's catalogue",
    tags: [],
    benefits: [],
    nutrition: [],
    serving: [],
    prep: [],
    storage: [],
    precautions: row.allergen && row.allergen_type ? [`Allergen: ${row.allergen_type}`] : [],
    combos: [],
    history: null,
    iraNote: "",
  };
}

function mealAgeMatches(
  meal: Meal,
  ageFilter: AgeFilter,
  babyAgeMonths: number,
): boolean {
  if (ageFilter === "All ages") return true;

  const min = meal.age_min_months ?? 0;
  const max = meal.age_max_months ?? 999;

  if (ageFilter === "For her age") {
    return min <= babyAgeMonths && max >= babyAgeMonths;
  }

  const band = ageBands.find((item) => item.label === ageFilter);
  if (!band) return true;

  return min <= band.max && max >= band.min;
}

export const Route = createFileRoute("/food-library")({
  head: () => ({
    meta: [
      { title: "Food Library — Ira" },
      {
        name: "description",
        content:
          "Browse Ira's curated meals and food library, organized by age suitability and category.",
      },
      { property: "og:title", content: "Food Library — Ira" },
      {
        property: "og:description",
        content:
          "Browse Ira's curated meals and food library, organized by age suitability and category.",
      },
    ],
  }),
  component: FoodLibraryPage,
});

function FoodLibraryPage() {
  const openSidebar = useOpenSidebar();
  const navigate = useNavigate();
  const { baby, recentFoodIds } = useApp();

  const [foodRows, setFoodRows] = useState<CatalogFoodRow[]>([]);
  const [foodsLoading, setFoodsLoading] = useState(true);
  const [foodsError, setFoodsError] = useState<string | null>(null);

  const [foodQuery, setFoodQuery] = useState("");
  const [category, setCategory] =
    useState<(typeof categories)[number]>("All");
  const [ageFilter, setAgeFilter] = useState<AgeFilter>(ageFilters[0]);

  const [mealQuery, setMealQuery] = useState("");
const [mealType, setMealType] = useState("All");
const [mealPage, setMealPage] = useState(1);
const [meals, setMeals] = useState<Meal[]>([]);
  const [mealsLoading, setMealsLoading] = useState(true);
  const [mealsError, setMealsError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadFoods() {
      try {
        setFoodsLoading(true);
        setFoodsError(null);
        const supabase = getSupabaseClient();
        const { data, error } = await supabase
          .from("foods")
          .select("id,name,description,category,image_url,benefits,nutrition,age_min_months,age_max_months,texture_guidance,allergen,allergen_type")
          .eq("is_active", true)
          .order("name", { ascending: true });
        if (error) throw error;
        if (!cancelled) setFoodRows((data ?? []) as unknown as CatalogFoodRow[]);
      } catch (error) {
        console.error("Food Library food load failed:", error);
        if (!cancelled) setFoodsError("Unable to load Ira&apos;s food catalogue.");
      } finally {
        if (!cancelled) setFoodsLoading(false);
      }
    }

    void loadFoods();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadMeals() {
      try {
        setMealsLoading(true);
        setMealsError(null);

        const supabase = getSupabaseClient();

        const { data, error } = await supabase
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
              "age_min_months",
              "age_max_months",
              "source",
              "status",
            ].join(","),
          )
          .in("source", ["curated", "user"])
          .in("status", ["draft", "published"])
          .order("name", { ascending: true });

        if (error) {
          console.error("Food Library meal load failed:", error);
          throw new Error("Unable to load Ira's meal library.");
        }

        if (!cancelled) {
          setMeals((data ?? []) as unknown as Meal[]);
        }
      } catch (error) {
        console.error("Food Library meal error:", error);

        if (!cancelled) {
          setMealsError(
            error instanceof Error
              ? error.message
              : "Unable to load Ira's meal library.",
          );
        }
      } finally {
        if (!cancelled) {
          setMealsLoading(false);
        }
      }
    }

    void loadMeals();

    return () => {
      cancelled = true;
    };
  }, []);

  const featured = foodRows.slice(0, 3).map(toFoodCard);

  const recentlyViewed = recentFoodIds
    .map((id) => foodRows.find((f) => f.id === id))
    .filter((f): f is CatalogFoodRow => !!f)
    .slice(0, 5)
    .map(toFoodCard);

  const babyAgeMonths = Math.max(0, Math.floor((Date.now() - new Date(baby.birthDate).getTime()) / (1000 * 60 * 60 * 24 * 30.4375)));

  const categoryCounts = useMemo(() => {
    const normalizedQuery = foodQuery.trim().toLowerCase();
    const base = foodRows.filter((f) => foodAgeMatches(f, ageFilter, babyAgeMonths) && (!normalizedQuery || f.name.toLowerCase().includes(normalizedQuery)));
    return Object.fromEntries(categories.map((c) => [c, c === "All" ? base.length : base.filter((f) => String(f.category || "Other") === String(c)).length])) as Record<(typeof categories)[number], number>;
  }, [foodQuery, ageFilter, foodRows, babyAgeMonths]);

  const filteredFoods = useMemo(() => {
    const normalizedQuery = foodQuery.trim().toLowerCase();
    return foodRows
      .filter((f) => {
        if (category !== "All" && String(f.category || "Other") !== String(category)) return false;
        if (normalizedQuery && !f.name.toLowerCase().includes(normalizedQuery)) return false;
        return foodAgeMatches(f, ageFilter, babyAgeMonths);
      })
      .map(toFoodCard);
  }, [foodQuery, category, ageFilter, foodRows, babyAgeMonths]);

  const filteredMeals = useMemo(() => {
    const normalizedQuery = mealQuery.trim().toLowerCase();

    return meals.filter((meal) => {
      if (
        mealType !== "All" &&
        meal.meal_type?.toLowerCase() !== mealType.toLowerCase()
      ) {
        return false;
      }

      if (!mealAgeMatches(meal, ageFilter, babyAgeMonths)) return false;

      if (
        normalizedQuery &&
        !meal.name.toLowerCase().includes(normalizedQuery)
      ) {
        return false;
      }

      return true;
    });
    }, [meals, mealQuery, mealType, ageFilter, babyAgeMonths]);

  const MEALS_PER_PAGE = 24;

  useEffect(() => {
    setMealPage(1);
  }, [mealQuery, mealType, ageFilter]);

  const mealPageCount = Math.max(
    1,
    Math.ceil(filteredMeals.length / MEALS_PER_PAGE),
  );

  const safeMealPage = Math.min(mealPage, mealPageCount);

  const paginatedMeals = useMemo(() => {
    const start = (safeMealPage - 1) * MEALS_PER_PAGE;
    return filteredMeals.slice(start, start + MEALS_PER_PAGE);
  }, [filteredMeals, safeMealPage]);

  const mealStart =
    filteredMeals.length === 0
      ? 0
      : (safeMealPage - 1) * MEALS_PER_PAGE + 1;

  const mealEnd = Math.min(
    safeMealPage * MEALS_PER_PAGE,
    filteredMeals.length,
  );


  return (
    <div>
      <PageHeader
        title="Food Library"
        subtitle={`Foods and recipes, checked against ${baby.name}'s age and history`}
        onOpenMenu={openSidebar}
      />

      {/* Shared age filter */}
      <Card className="mb-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
            Age
          </span>

          {ageFilters.map((age) => (
            <button
              key={age}
              type="button"
              onClick={() => setAgeFilter(age)}
              className={cn(
                "rounded-full px-3 py-1.5 text-[11px] font-bold transition",
                ageFilter === age
                  ? "bg-primary text-primary-foreground shadow-soft"
                  : "bg-muted text-muted-foreground hover:text-foreground",
              )}
            >
              {age}
            </button>
          ))}
        </div>

        <p className="mt-2.5 text-[11px] text-muted-foreground">
          Explore individual foods and recipes in one place, with age guidance built into the filters.
        </p>
      </Card>

      <div className="grid gap-5 lg:grid-cols-4">
        <div className="space-y-5 lg:col-span-3">
          {/* Recipes */}
          <Card>
            <SectionTitle
              icon={Utensils}
              title="Recipes"
              sub={
                mealsLoading
                  ? "Loading Ira's curated meals…"
                  : `${filteredMeals.length} of ${meals.length} recipes`
              }
            />
            {mealPageCount > 1 ? (
  <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
    <p className="text-xs text-muted-foreground">
      Showing{" "}
      <span className="font-bold text-foreground">
        {mealStart}–{mealEnd}
      </span>{" "}
      of{" "}
      <span className="font-bold text-foreground">
        {filteredMeals.length}
      </span>{" "}
      meals
    </p>

    <div className="flex flex-wrap items-center justify-center gap-1.5 sm:justify-end">
      <button
        type="button"
        onClick={() =>
          setMealPage((page) => Math.max(1, page - 1))
        }
        disabled={safeMealPage === 1}
        className="rounded-xl border border-border bg-background px-3 py-2 text-xs font-bold text-foreground transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
      >
        ← Previous
      </button>

      {Array.from(
        { length: mealPageCount },
        (_, index) => index + 1,
      ).map((page) => (
        <button
          key={page}
          type="button"
          onClick={() => setMealPage(page)}
          className={cn(
            "size-9 rounded-xl text-xs font-bold transition",
            safeMealPage === page
              ? "bg-primary text-primary-foreground shadow-soft"
              : "bg-muted text-muted-foreground hover:text-foreground",
          )}
        >
          {page}
        </button>
      ))}

      <button
        type="button"
        onClick={() =>
          setMealPage((page) =>
            Math.min(mealPageCount, page + 1),
          )
        }
        disabled={safeMealPage === mealPageCount}
        className="rounded-xl border border-border bg-background px-3 py-2 text-xs font-bold text-foreground transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
      >
        Next →
      </button>
    </div>
  </div>
) : null}

            <div className="mb-4 flex flex-col gap-3 lg:flex-row">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  value={mealQuery}
                  onChange={(e) => {
  setMealQuery(e.target.value);
  setMealPage(1);
}}
                  placeholder="Search recipes — try 'khichdi' or 'porridge'…"
                  className="w-full rounded-xl border border-input bg-background py-2.5 pl-10 pr-4 text-sm text-foreground outline-none transition placeholder:text-muted-foreground/70 focus:border-ring"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {mealTypes.map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => {
  setMealType(type);
  setMealPage(1);
}}
                    className={cn(
                      "rounded-full px-3 py-1.5 text-[11px] font-bold transition",
                      mealType === type
                        ? "bg-primary text-primary-foreground shadow-soft"
                        : "bg-muted text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            {mealsLoading ? (
              <div className="py-10 text-center text-sm text-muted-foreground">
                Loading recipes…
              </div>
            ) : mealsError ? (
              <div className="py-10 text-center">
                <p className="text-sm font-semibold text-foreground">
                  {mealsError}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Try refreshing the page.
                </p>
              </div>
            ) : filteredMeals.length === 0 ? (
              <div className="py-10 text-center">
                <p className="text-sm font-semibold text-foreground">
                  No recipes found.
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Try changing the recipe search, type, or age filter.
                </p>
              </div>
            ) : (
              <div className="grid gap-5 md:grid-cols-2">
                {paginatedMeals.map((meal) => {
                  const userAdded = meal.source !== "curated";
                  const ageLabel =
                    meal.age_min_months !== null && meal.age_max_months !== null
                      ? `${meal.age_min_months}–${meal.age_max_months} months`
                      : "Age guidance available";

                  return (
                    <button
                      key={meal.id}
                      type="button"
                      onClick={() =>
                        navigate({
                          to: "/meal/$mealId",
                          params: { mealId: meal.id },
                        })
                      }
                      className={cn(
                        "group flex min-h-[250px] w-full overflow-hidden rounded-[28px] border text-left shadow-soft transition hover:-translate-y-0.5 hover:shadow-lift",
                        userAdded
                          ? "border-blush-foreground/20 bg-blush/20"
                          : "border-sage-foreground/20 bg-sage/20",
                      )}
                    >
                      <div
                        className={cn(
                          "relative hidden w-[34%] min-h-[250px] shrink-0 overflow-hidden sm:block",
                          userAdded ? "bg-blush/35" : "bg-sage/35",
                        )}
                      >
                        {meal.image_url ? (
                          <img
                            src={meal.image_url}
                            alt={meal.name}
                            width={768}
                            height={768}
                            loading="lazy"
                            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.025]"
                          />
                        ) : (
                          <div className="flex h-full min-h-[210px] items-center justify-center">
                            <div
                              className={cn(
                                "flex size-24 items-center justify-center rounded-full border-2 bg-card/75 shadow-soft",
                                userAdded
                                  ? "border-blush-foreground/25 text-blush-foreground"
                                  : "border-sage-foreground/25 text-sage-foreground",
                              )}
                            >
                              <Utensils className="size-8" />
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1 p-3.5">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <span
                            className={cn(
                              "inline-flex items-center gap-2 rounded-2xl px-3.5 py-2 text-xs font-extrabold",
                              userAdded
                                ? "bg-blush text-blush-foreground"
                                : "bg-sage text-sage-foreground",
                            )}
                          >
                            <span aria-hidden="true">
                              {userAdded ? "★" : "🍃"}
                            </span>
                            {userAdded
                              ? "Added by you"
                              : "From Ira's Meal Library"}
                          </span>

                          {meal.prep_time_minutes ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-card/90 px-3 py-1.5 text-xs font-bold text-muted-foreground shadow-soft">
                              <Clock3 className="size-3.5" />
                              {meal.prep_time_minutes} min
                            </span>
                          ) : null}
                        </div>

                        <h3 className="mt-3 text-base font-extrabold leading-tight text-foreground">
                          {meal.name}
                        </h3>

                        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-bold text-sage-foreground">
                          <span>{ageLabel}</span>
                          {meal.meal_type ? (
                            <>
                              <span aria-hidden="true">•</span>
                              <span className="capitalize">{meal.meal_type}</span>
                            </>
                          ) : null}
                        </div>

                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {meal.texture ? (
                            <span
                              className={cn(
                                "rounded-full px-3 py-1.5 text-[11px] font-extrabold",
                                userAdded
                                  ? "bg-blush text-blush-foreground"
                                  : "bg-cream text-cream-foreground",
                              )}
                            >
                              {meal.texture}
                            </span>
                          ) : null}

                          {meal.prep_time_minutes ? (
                            <span
                              className={cn(
                                "rounded-full px-3 py-1.5 text-[11px] font-extrabold",
                                userAdded
                                  ? "bg-lavender text-lavender-foreground"
                                  : "bg-sage text-sage-foreground",
                              )}
                            >
                              Quick to prepare
                            </span>
                          ) : null}
                        </div>

                        {meal.description ? (
                          <p className="mt-2 line-clamp-1 max-w-3xl text-xs leading-5 text-muted-foreground">
                            {meal.description}
                          </p>
                        ) : null}

                        <div className="mt-3 flex items-center justify-between gap-2">
                          <span className="text-sm font-extrabold text-primary">
                            View recipe →
                          </span>
                          <span
                            className={cn(
                              "hidden text-xs font-semibold sm:inline",
                              userAdded
                                ? "text-blush-foreground"
                                : "text-sage-foreground",
                            )}
                          >
                            {userAdded
                              ? "Your recipe"
                              : "Curated by Ira"}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </Card>

          {/* Food catalogue */}
          <Card>
            <SectionTitle
              icon={BookOpen}
              title={foodQuery ? `Foods for “${foodQuery}”` : "Foods"}
              sub={`${filteredFoods.length} food${
                filteredFoods.length === 1 ? "" : "s"
              } · ${
                category !== "All" ? category : "every category"
              } · ${ageFilter}`}
            />

            <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  value={foodQuery}
                  onChange={(e) => setFoodQuery(e.target.value)}
                  placeholder="Search foods — try 'banana' or 'dal'…"
                  className="w-full rounded-xl border border-input bg-background py-2.5 pl-10 pr-4 text-sm text-foreground outline-none transition placeholder:text-muted-foreground/70 focus:border-ring"
                />
              </div>
            </div>

            {foodsLoading ? (
              <p className="py-8 text-center text-sm text-muted-foreground">Loading Ira&apos;s food catalogue…</p>
            ) : foodsError ? (
              <p className="py-8 text-center text-sm text-muted-foreground">{foodsError}</p>
            ) : filteredFoods.length ? (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {filteredFoods.map((f) => (
                  <FoodCard key={f.id} food={f} />
                ))}
              </div>
            ) : (
              <p className="py-8 text-center text-sm text-muted-foreground">Nothing matches that food search — try another word.</p>
            )}
          </Card>

          {/* Featured */}
          <Card>
            <SectionTitle
              icon={Sparkles}
              title="Featured for this age"
              sub="A few useful foods to explore at this stage"
            />
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {featured.map((f) => (
                <FoodCard key={f.id} food={f} />
              ))}
            </div>
          </Card>
        </div>

        {/* Right rail */}
        <div className="space-y-5">
          <Card>
            <SectionTitle
              title="Browse foods by category"
              sub="Counts reflect your search and age filter"
            />
            <div className="flex flex-wrap gap-1.5">
              {categories.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCategory(c)}
                  className={cn(
                    "rounded-full px-3 py-1.5 text-[11px] font-bold transition",
                    category === c
                      ? "bg-primary text-primary-foreground shadow-soft"
                      : "bg-muted text-muted-foreground hover:text-foreground",
                  )}
                >
                  {c}
                  <span className="ml-1.5 opacity-70">
                    {categoryCounts[c]}
                  </span>
                </button>
              ))}
            </div>
          </Card>

          <Card>
            <SectionTitle icon={Clock3} title="Recently viewed" />
            <div className="space-y-2.5">
              {!recentlyViewed.length ? (
                <p className="text-xs text-muted-foreground">
                  Foods you open will show up here for quick access.
                </p>
              ) : null}

              {recentlyViewed.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() =>
                    navigate({
                      to: "/food/$foodId",
                      params: { foodId: f.id },
                    })
                  }
                  className="flex w-full items-center gap-3 rounded-xl border border-border bg-background p-2 text-left transition hover:bg-muted"
                >
                  <img
                    src={f.image}
                    alt={f.name}
                    width={768}
                    height={768}
                    loading="lazy"
                    className="size-9 rounded-lg object-cover"
                  />

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-foreground">
                      {f.name}
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      {f.category}
                    </p>
                  </div>

                  <Chip tone="sage">{f.ageFrom}</Chip>
                </button>
              ))}
            </div>
          </Card>



        </div>
      </div>
    </div>
    
  );
}
