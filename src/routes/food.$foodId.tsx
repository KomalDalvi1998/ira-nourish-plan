import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  Baby,
  History,
  ShieldAlert,
  Sparkles,
  UtensilsCrossed,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { PageHeader } from "@/components/page-header";
import { Card, Chip, Disclaimer, SectionTitle } from "@/components/kit";
import { useOpenSidebar } from "./__root";
import { useApp } from "@/lib/store";
import { getSupabaseClient } from "@/lib/supabase/client";
import { foodContext } from "@/lib/ask-ira-context";
import type { MealLog } from "@/lib/types";

type FoodRow = {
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

type Benefit = {
  title: string;
  note: string;
};

type NutritionData = {
  energy_kcal?: number;
  protein_g?: number;
  carbohydrate_g?: number;
  fat_g?: number;
  fiber_g?: number;
  iron_mg?: number;
  calcium_mg?: number;
  source?: string;
  basis?: string;
  form?: string;
  form_note?: string;
};

export const Route = createFileRoute("/food/$foodId")({
  head: () => ({
    meta: [
      { title: "Food — Ira" },
      {
        name: "description",
        content: "Food details from Ira.",
      },
    ],
  }),
  component: FoodDetailsPage,
  notFoundComponent: SplitNotFoundComponent,
});

export function SplitNotFoundComponent() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="text-center">
        <h1 className="text-xl font-bold text-foreground">
          I can't find that food
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          It may not be in the library yet.
        </p>
        <Link
          to="/food-library"
          className="mt-4 inline-block text-sm font-semibold text-primary hover:underline"
        >
          Back to the library
        </Link>
      </div>
    </div>
  );
}

function parseBenefits(value: unknown): Benefit[] {
  if (!Array.isArray(value)) return [];

  return value.flatMap((item): Benefit[] => {
    if (typeof item === "string") {
      return item.trim() ? [{ title: "Benefit", note: item.trim() }] : [];
    }

    if (!item || typeof item !== "object") return [];

    const benefit = item as {
      title?: unknown;
      note?: unknown;
      description?: unknown;
    };

    const title =
      typeof benefit.title === "string" ? benefit.title.trim() : "";

    const note =
      typeof benefit.note === "string"
        ? benefit.note.trim()
        : typeof benefit.description === "string"
          ? benefit.description.trim()
          : "";

    if (!title && !note) return [];

    return [
      {
        title: title || "Benefit",
        note,
      },
    ];
  });
}

function parseNutrition(value: unknown): NutritionData {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return {};
  }

  return value as NutritionData;
}

function formatAgeRange(
  minMonths: number | null,
  maxMonths: number | null,
): string | null {
  if (minMonths == null && maxMonths == null) return null;

  if (minMonths != null && maxMonths != null) {
    return `${minMonths}–${maxMonths} months`;
  }

  if (minMonths != null) return `${minMonths}+ months`;
  return `up to ${maxMonths} months`;
}

function latestFoodLog(
  mealLogs: MealLog[],
  foodName: string,
): MealLog | undefined {
  const target = foodName.trim().toLowerCase();

  return mealLogs.find((log) => {
    if (log.mealName.trim().toLowerCase() === target) return true;

    return (log.ingredients ?? []).some(
      (ingredient) => ingredient.name.trim().toLowerCase() === target,
    );
  });
}

function FoodDetailsPage() {
  const { foodId } = Route.useParams();
  const openSidebar = useOpenSidebar();
  const navigate = useNavigate();
  const { baby, mealLogs, introductions, viewFood, userId } = useApp();

  const [food, setFood] = useState<FoodRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
  let cancelled = false;

  const loadFood = async () => {
    setLoading(true);
    setError(null);

    try {
      const supabase = getSupabaseClient();

      // First try the global Food Library.
      const { data: catalogFood, error: catalogError } = await supabase
        .from("foods")
        .select(
          "id, name, description, category, image_url, benefits, nutrition, age_min_months, age_max_months, texture_guidance, allergen, allergen_type",
        )
        .eq("id", foodId)
        .eq("is_active", true)
        .maybeSingle();

      if (catalogError) throw catalogError;

      if (catalogFood) {
        if (!cancelled) {
          setFood(catalogFood as FoodRow);
        }
        return;
      }

      // If it isn't a catalog food, it may be a baby-specific
      // introduction whose food_id is null.
      if (!userId || !baby.id) {
        if (!cancelled) setFood(null);
        return;
      }

      const { data: introduction, error: introductionError } =
        await supabase
          .from("food_introductions")
          .select("id, food_id, name, introduced_at, status")
          .eq("id", foodId)
          .eq("user_id", userId)
          .eq("baby_id", baby.id)
          .maybeSingle();

      if (introductionError) throw introductionError;

      if (!introduction) {
        if (!cancelled) setFood(null);
        return;
      }

      const customFood: FoodRow = {
        id: introduction.id,
        name: introduction.name,
        description: null,
        category: "Custom food",
        image_url: null,
        benefits: [],
        nutrition: {},
        age_min_months: null,
        age_max_months: null,
        texture_guidance: null,
        allergen: false,
        allergen_type: null,
      };

      if (!cancelled) {
        setFood(customFood);
      }
    } catch (loadError) {
      console.error("[Ira] Failed to load food:", loadError);

      if (!cancelled) {
        setError("I couldn't load this food right now.");
        setFood(null);
      }
    } finally {
      if (!cancelled) setLoading(false);
    }
  };

  void loadFood();

  return () => {
    cancelled = true;
  };
}, [foodId, userId, baby.id]);

  useEffect(() => {
  if (food && introductions.some((item) => item.foodId === food.id)) {
    viewFood(food.id);
  }
}, [food, introductions, viewFood]);

  const benefits = useMemo(
    () => parseBenefits(food?.benefits),
    [food?.benefits],
  );

  const nutrition = useMemo(
    () => parseNutrition(food?.nutrition),
    [food?.nutrition],
  );

  const ageRange = food
    ? formatAgeRange(food.age_min_months, food.age_max_months)
    : null;

  const introduced = food
    ? introductions.find(
        (item) =>
          item.foodId === food.id ||
          item.name.trim().toLowerCase() === food.name.trim().toLowerCase(),
      )
    : undefined;

  const latestLog = food ? latestFoodLog(mealLogs, food.name) : undefined;

  if (loading) {
    return (
      <div>
        <PageHeader
          title="Food"
          subtitle="Loading food details…"
          onOpenMenu={openSidebar}
        />
        <Card>
          <div className="space-y-3 animate-pulse">
            <div className="h-5 w-40 rounded bg-muted" />
            <div className="h-3 w-64 rounded bg-muted" />
            <div className="h-20 rounded-xl bg-muted" />
          </div>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <PageHeader
          title="Food"
          subtitle="Something went wrong"
          onOpenMenu={openSidebar}
        />
        <Card>
          <p className="text-sm font-semibold text-foreground">{error}</p>
          <Link
            to="/food-library"
            className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
          >
            <ArrowLeft className="size-3.5" /> Back to library
          </Link>
        </Card>
      </div>
    );
  }

  if (!food) return <FoodNotFound />;

  return (
    <div>
      <PageHeader
        title={food.name}
        subtitle={`${food.category ?? "Food"}${ageRange ? ` · suitable ${ageRange}` : ""}`}
        showHeart={false}
        onOpenMenu={openSidebar}
      />

      <Link
        to="/food-library"
        className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground transition hover:text-primary"
      >
        <ArrowLeft className="size-3.5" /> Back to library
      </Link>

      {/* Hero */}
      <Card className="overflow-hidden p-0">
        <div className="grid lg:grid-cols-5">
          {food.image_url ? (
            <img
              src={food.image_url}
              alt={food.name}
              width={768}
              height={768}
              className="h-64 w-full object-cover lg:col-span-2 lg:h-full"
            />
          ) : (
            <div className="flex h-64 w-full items-center justify-center bg-muted text-5xl lg:col-span-2 lg:h-full">
              {food.name.trim().slice(0, 1).toUpperCase() || "F"}
            </div>
          )}

          <div className="p-6 lg:col-span-3">
            <div className="flex flex-wrap items-center gap-2">
              {ageRange ? (
                <Chip tone="sage">
                  <Baby className="size-3" /> {ageRange}
                </Chip>
              ) : null}

              {food.allergen ? (
                <Chip tone="rose">
                  <ShieldAlert className="size-3" />
                  {food.allergen_type
                    ? `Allergen: ${food.allergen_type}`
                    : "Allergen"}
                </Chip>
              ) : (
                <Chip tone="honey">Not marked as an allergen</Chip>
              )}
            </div>

            <h2 className="mt-3 text-xl font-extrabold text-foreground">
              {food.name}
            </h2>

            {food.description ? (
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {food.description}
              </p>
            ) : null}

            <div className="mt-4 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() =>
                  navigate({
                    to: "/ask-ira",
                    search: foodContext(food.name),
                  })
                }
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:brightness-110"
              >
                <Sparkles className="size-4" /> Ask Ira about{" "}
                {food.name.toLowerCase()}
              </button>

              <button
                type="button"
                onClick={() =>
                  navigate({
                    to: "/log-meal",
                    search: { food: food.id },
                  })
                }
                className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-semibold text-foreground transition hover:bg-muted"
              >
                Log a meal with this
              </button>
            </div>
          </div>
        </div>
      </Card>

      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          {/* Benefits */}
          {benefits.length > 0 ? (
            <Card>
              <SectionTitle
                title="Why it's wonderful"
                sub="Benefits recorded in Ira's food catalog"
              />
              <div className="grid gap-3 sm:grid-cols-3">
                {benefits.map((benefit, index) => (
                  <div
                    key={`${benefit.title}-${index}`}
                    className="rounded-xl border border-border bg-background p-3.5"
                  >
                    <p className="text-xs font-bold text-foreground">
                      {benefit.title}
                    </p>
                    {benefit.note ? (
                      <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
                        {benefit.note}
                      </p>
                    ) : null}
                  </div>
                ))}
              </div>
            </Card>
          ) : null}

          {/* Serving / texture */}
          <Card>
            <SectionTitle
              icon={UtensilsCrossed}
              title="Serving & texture"
              sub="Guidance currently stored for this food"
            />

            {food.texture_guidance ? (
              <div className="rounded-xl border border-border bg-background p-3.5">
                <p className="text-[11px] font-bold uppercase tracking-wide text-foreground">
                  Texture guidance
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                  {food.texture_guidance}
                </p>
              </div>
            ) : (
              <p className="rounded-xl bg-muted p-3.5 text-xs leading-relaxed text-muted-foreground">
                No texture guidance has been recorded for this food yet.
              </p>
            )}

            {ageRange ? (
              <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
                The food catalog currently lists this food as suitable for{" "}
                <strong className="text-foreground">{ageRange}</strong>.
              </p>
            ) : (
              <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
                No specific age range has been recorded for this food yet.
              </p>
            )}
          </Card>

          {/* Nutrition */}
          <Card>
            <SectionTitle
              title="Nutrition"
              sub={
                nutrition.basis === "per_100g"
                  ? "Values recorded per 100 g"
                  : "Nutrition data recorded in Ira's food catalog"
              }
            />

            {Object.keys(nutrition).length > 0 ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {[
                  ["Energy", nutrition.energy_kcal, "kcal"],
                  ["Protein", nutrition.protein_g, "g"],
                  ["Carbohydrates", nutrition.carbohydrate_g, "g"],
                  ["Fat", nutrition.fat_g, "g"],
                  ["Fibre", nutrition.fiber_g, "g"],
                  ["Iron", nutrition.iron_mg, "mg"],
                  ["Calcium", nutrition.calcium_mg, "mg"],
                ].map(([label, value, unit]) =>
                  typeof value === "number" ? (
                    <div
                      key={String(label)}
                      className="rounded-xl bg-muted p-3.5"
                    >
                      <p className="text-lg font-extrabold text-foreground">
                        {value}
                        <span className="ml-1 text-[10px] font-semibold text-muted-foreground">
                          {unit}
                        </span>
                      </p>
                      <p className="text-[11px] font-bold text-foreground">
                        {label}
                      </p>
                    </div>
                  ) : null,
                )}
              </div>
            ) : (
              <p className="rounded-xl bg-muted p-3.5 text-xs text-muted-foreground">
                No nutrition data has been recorded for this food yet.
              </p>
            )}

            {nutrition.form_note ? (
              <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
                {nutrition.form_note}
              </p>
            ) : null}

            {nutrition.source ? (
              <p className="mt-2 text-[10px] text-muted-foreground">
                Source: {nutrition.source}
                {nutrition.basis ? ` · ${nutrition.basis}` : ""}
              </p>
            ) : null}

            <Disclaimer className="mt-4" />
          </Card>
        </div>

        <div className="space-y-5">
          {/* Baby history */}
          <Card>
            <SectionTitle
              icon={History}
              title={`${baby.name}'s history`}
              sub={`What Ira has recorded for ${food.name.toLowerCase()}`}
            />

            {introduced ? (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between rounded-xl border border-border bg-background p-3">
                  <span className="text-xs text-muted-foreground">
                    Introduction
                  </span>
                  <span className="text-xs font-bold text-foreground">
                    {introduced.introducedAt
                      ? new Date(
                          introduced.introducedAt,
                        ).toLocaleDateString()
                      : "Recorded"}
                  </span>
                </div>

                {introduced.status ? (
                  <div className="flex items-center justify-between rounded-xl border border-border bg-background p-3">
                    <span className="text-xs text-muted-foreground">
                      Status
                    </span>
                    <span className="text-xs font-bold text-foreground">
                      {introduced.status}
                    </span>
                  </div>
                ) : null}
              </div>
            ) : latestLog ? (
              <div className="rounded-xl bg-muted p-3.5">
                <p className="text-xs font-bold text-foreground">
                  Seen in a meal log
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
                  {latestLog.dateLabel} · {latestLog.timeLabel} · Ate{" "}
                  {latestLog.amount.toLowerCase()} ·{" "}
                  {latestLog.reaction}
                </p>
              </div>
            ) : (
              <p className="rounded-xl bg-muted p-3.5 text-xs leading-relaxed text-muted-foreground">
                {baby.name} has no recorded introduction for this food yet.
              </p>
            )}
          </Card>

          {/* Allergen */}
          <Card>
            <SectionTitle icon={ShieldAlert} title="Allergen information" />

            {food.allergen ? (
              <div className="rounded-xl bg-honey/50 p-3.5">
                <p className="text-xs font-bold text-foreground">
                  This food is marked as an allergen.
                </p>
                {food.allergen_type ? (
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    Type: {food.allergen_type}
                  </p>
                ) : null}
              </div>
            ) : (
              <p className="rounded-xl bg-muted p-3.5 text-xs leading-relaxed text-muted-foreground">
                This food is not marked as an allergen in Ira's catalog.
              </p>
            )}

            <Disclaimer className="mt-4" />
          </Card>
        </div>
      </div>
    </div>
  );
}

function FoodNotFound() {
  return <SplitNotFoundComponent />;
}