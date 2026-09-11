import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { BookOpen, Clock3, Search, Utensils } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { PageHeader } from "@/components/page-header";
import { Card, Chip, SectionTitle } from "@/components/kit";
import { useOpenSidebar } from "./__root";
import { getSupabaseClient } from "@/lib/supabase/client";
import { useApp } from "@/lib/store";
import { cn } from "@/lib/utils";

type Meal = {
  id: string;
  name: string;
  description: string | null;
  meal_type: string | null;
  texture: string | null;
  prep_time_minutes: number | null;
  age_min_months: number | null;
  age_max_months: number | null;
  source: string | null;
  status: string | null;
};

const mealTypes = ["All", "Breakfast", "Lunch", "Dinner", "Snack"];

const ageFilters = [
  "All ages",
  "6–8 months",
  "9–11 months",
  "12–24 months",
  "24–36 months",
  "36–48 months",
];

export const Route = createFileRoute("/meal-library")({
  head: () => ({
    meta: [
      { title: "Meal Library — Ira" },
      {
        name: "description",
        content:
          "Ira's curated library of age-appropriate baby meals and recipes.",
      },
      {
        property: "og:title",
        content: "Meal Library — Ira",
      },
      {
        property: "og:description",
        content:
          "Browse Ira's curated library of baby meals and recipes.",
      },
    ],
  }),
  component: MealLibraryPage,
});

function ageMatches(
  meal: Meal,
  ageFilter: string,
): boolean {
  if (ageFilter === "All ages") return true;

  const min = meal.age_min_months ?? 0;
  const max = meal.age_max_months ?? 999;

  const ranges: Record<string, [number, number]> = {
    "6–8 months": [6, 8],
    "9–11 months": [9, 11],
    "12–24 months": [12, 24],
    "24–36 months": [24, 36],
    "36–48 months": [36, 48],
  };

  const range = ranges[ageFilter];
  if (!range) return true;

  const [rangeMin, rangeMax] = range;
  return min <= rangeMax && max >= rangeMin;
}

function MealLibraryPage() {
  const openSidebar = useOpenSidebar();
  const navigate = useNavigate();
  const { baby } = useApp();

  const [meals, setMeals] = useState<Meal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [query, setQuery] = useState("");
  const [mealType, setMealType] = useState("All");
  const [ageFilter, setAgeFilter] = useState("All ages");

  useEffect(() => {
    let cancelled = false;

    async function loadMeals() {
      try {
        setLoading(true);
        setError(null);

        const supabase = getSupabaseClient();

        const { data, error: mealsError } = await supabase
          .from("meals")
          .select(
            [
              "id",
              "name",
              "description",
              "meal_type",
              "texture",
              "prep_time_minutes",
              "age_min_months",
              "age_max_months",
              "source",
              "status",
            ].join(","),
          )
          .eq("source", "curated")
          .in("status", ["draft", "published"])
          .order("name", { ascending: true });

        if (mealsError) {
          console.error("Meal Library load failed:", mealsError);
          throw new Error("Unable to load the meal library.");
        }

        if (!cancelled) {
          setMeals((data ?? []) as unknown as Meal[]);
        }
      } catch (err) {
        console.error("Meal Library error:", err);

        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load the meal library.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadMeals();

    return () => {
      cancelled = true;
    };
  }, []);

  const filteredMeals = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return meals.filter((meal) => {
      if (
        mealType !== "All" &&
        meal.meal_type?.toLowerCase() !== mealType.toLowerCase()
      ) {
        return false;
      }

      if (!ageMatches(meal, ageFilter)) {
        return false;
      }

      if (normalizedQuery) {
        const searchableText = [
          meal.name,
          meal.description ?? "",
          meal.meal_type ?? "",
          meal.texture ?? "",
        ]
          .join(" ")
          .toLowerCase();

        if (!searchableText.includes(normalizedQuery)) {
          return false;
        }
      }

      return true;
    });
  }, [meals, query, mealType, ageFilter]);

  return (
    <div>
      <PageHeader
        title="Meal Library"
        subtitle={`Browse Ira's curated meals for ${baby.name}`}
        onOpenMenu={openSidebar}
      />

      <Card className="mb-5">
        <div className="flex flex-col gap-4">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search meals — try 'khichdi' or 'porridge'…"
              className="w-full rounded-xl border border-input bg-background py-2.5 pl-10 pr-4 text-sm text-foreground outline-none transition placeholder:text-muted-foreground/70 focus:border-ring"
            />
          </div>

          <div>
            <p className="mb-2 text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
              Meal type
            </p>

            <div className="flex flex-wrap gap-1.5">
              {mealTypes.map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setMealType(type)}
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

          <div>
            <p className="mb-2 text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
              Age
            </p>

            <div className="flex flex-wrap gap-1.5">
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
          </div>

          {(query || mealType !== "All" || ageFilter !== "All ages") ? (
            <div className="flex items-center justify-between gap-3 border-t border-border pt-3">
              <p className="text-[11px] text-muted-foreground">
                Filters are applied instantly.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setMealType("All");
                  setAgeFilter("All ages");
                }}
                className="text-[11px] font-bold text-primary hover:underline"
              >
                Clear filters
              </button>
            </div>
          ) : null}
        </div>

        <p className="mt-3 text-[11px] text-muted-foreground">
          Ira's curated recipes are filtered by age, meal type and search.
          Open any recipe for ingredients, preparation and serving guidance.
        </p>
      </Card>

      <Card>
        <SectionTitle
          icon={BookOpen}
          title={
            query
              ? `Results for “${query}”`
              : "All curated meals"
          }
          sub={
            loading
              ? "Loading meals…"
              : `${filteredMeals.length} of ${meals.length} meals`
          }
        />

        {loading ? (
          <div className="py-12 text-center text-sm text-muted-foreground">
            Loading Ira's Meal Library…
          </div>
        ) : error ? (
          <div className="py-12 text-center">
            <p className="text-sm font-semibold text-foreground">
              {error}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Try refreshing the page.
            </p>
          </div>
        ) : filteredMeals.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-sm font-semibold text-foreground">
              No meals found.
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Try changing the search or filters.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filteredMeals.map((meal) => (
              <button
                key={meal.id}
                type="button"
                onClick={() =>
                  navigate({
                    to: "/meal/$mealId",
                    params: { mealId: meal.id },
                  })
                }
                className="group rounded-2xl border border-border bg-background p-4 text-left shadow-soft transition hover:-translate-y-0.5 hover:shadow-lift"
              >
                <div className="mb-3 flex items-start justify-between gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-sage text-sage-foreground">
                    <Utensils className="size-5" />
                  </span>

                  {meal.prep_time_minutes ? (
                    <Chip tone="lavender">
                      <Clock3 className="mr-1 inline size-3" />
                      {meal.prep_time_minutes} min
                    </Chip>
                  ) : null}
                </div>

                <h3 className="text-sm font-extrabold text-foreground group-hover:text-primary">
                  {meal.name}
                </h3>

                <div className="mt-2 flex flex-wrap gap-1.5">
                  {meal.meal_type ? (
                    <Chip tone="sky">
                      {meal.meal_type}
                    </Chip>
                  ) : null}

                  {meal.age_min_months !== null &&
                  meal.age_max_months !== null ? (
                    <Chip tone="sage">
                      {meal.age_min_months}–{meal.age_max_months} months
                    </Chip>
                  ) : null}
                </div>

                {meal.texture ? (
                  <p className="mt-3 text-[11px] text-muted-foreground">
                    <span className="font-bold text-foreground">
                      Texture:
                    </span>{" "}
                    {meal.texture}
                  </p>
                ) : null}

                {meal.description ? (
                  <p className="mt-3 line-clamp-3 text-xs leading-5 text-muted-foreground">
                    {meal.description}
                  </p>
                ) : null}

                <p className="mt-4 text-xs font-bold text-primary">
                  View recipe →
                </p>
              </button>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}