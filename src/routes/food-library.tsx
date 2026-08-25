import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { BookOpen, Clock3, Search, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";

import { PageHeader } from "@/components/page-header";
import { Card, Chip, SectionTitle } from "@/components/kit";
import { FoodCard, InsightCard } from "@/components/cards";
import { useOpenSidebar } from "./__root";
import { useApp } from "@/lib/store";
import { foods } from "@/lib/demo-data";
import { cn } from "@/lib/utils";
import type { PantryCategory } from "@/lib/types";

export const Route = createFileRoute("/food-library")({
  head: () => ({
    meta: [
      { title: "Food Library — Ira" },
      {
        name: "description",
        content: "Every first food, organized by age suitability, category and your baby's history with it.",
      },
      { property: "og:title", content: "Food Library — Ira" },
      {
        property: "og:description",
        content: "Every first food, organized by age suitability, category and your baby's history with it.",
      },
    ],
  }),
  component: FoodLibraryPage,
});

const categories: Array<PantryCategory | "All"> = [
  "All",
  "Staples & Grains",
  "Pulses & Dals",
  "Vegetables",
  "Fruits",
  "Dairy",
  "Nuts & Seeds",
];

const ageFilters = ["For her age (7m)", "6–8 months", "8–10 months", "All ages"];

const featuredIds = ["moong-dal", "banana", "sweet-potato"];

function FoodLibraryPage() {
  const openSidebar = useOpenSidebar();
  const navigate = useNavigate();
  const { baby, recentFoodIds } = useApp();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<(typeof categories)[number]>("All");
  const [ageFilter, setAgeFilter] = useState(ageFilters[0]);

  const featured = foods.filter((f) => featuredIds.includes(f.id));
  const recentlyViewed = recentFoodIds
    .map((id) => foods.find((f) => f.id === id))
    .filter((f): f is (typeof foods)[number] => !!f)
    .slice(0, 5);

  const matchesAge = (f: (typeof foods)[number]) =>
    ageFilter === "All ages" ||
    (ageFilter === "For her age (7m)" && (f.ageFrom === "6m+" || f.ageFrom === "7m+")) ||
    (ageFilter === "6–8 months" && (f.ageFrom === "6m+" || f.ageFrom === "7m+" || f.ageFrom === "8m+")) ||
    (ageFilter === "8–10 months" && (f.ageFrom === "8m+" || f.ageFrom === "10m+"));

  /** Result count per category, respecting the active search + age filter. */
  const categoryCounts = useMemo(() => {
    const base = foods.filter(
      (f) => matchesAge(f) && (!query || f.name.toLowerCase().includes(query.toLowerCase()))
    );
    return Object.fromEntries(
      categories.map((c) => [c, c === "All" ? base.length : base.filter((f) => f.category === c).length])
    ) as Record<(typeof categories)[number], number>;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, ageFilter]);

  const filtered = useMemo(() => {
    return foods.filter((f) => {
      if (category !== "All" && f.category !== category) return false;
      if (query && !f.name.toLowerCase().includes(query.toLowerCase())) return false;
      if (!matchesAge(f)) return false;
      return true;
    });
  }, [query, category, ageFilter]);

  return (
    <div>
      <PageHeader
        title="Food Library"
        subtitle={`Every food, checked against ${baby.name}'s age and history`}
        onOpenMenu={openSidebar}
      />

      {/* Search + age filters */}
      <Card className="mb-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search foods — try 'banana' or 'dal'…"
              className="w-full rounded-xl border border-input bg-background py-2.5 pl-10 pr-4 text-sm text-foreground outline-none transition placeholder:text-muted-foreground/70 focus:border-ring"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {ageFilters.map((a) => (
              <button
                key={a}
                onClick={() => setAgeFilter(a)}
                className={cn(
                  "rounded-full px-3 py-1.5 text-[11px] font-bold transition",
                  ageFilter === a
                    ? "bg-primary text-primary-foreground shadow-soft"
                    : "bg-muted text-muted-foreground hover:text-foreground"
                )}
              >
                {a}
              </button>
            ))}
          </div>
        </div>
        <p className="mt-2.5 text-[11px] text-muted-foreground">
          Default view shows foods suitable for {baby.name}'s age — I'll handle the safety filtering.
        </p>
      </Card>

      <div className="grid gap-5 lg:grid-cols-4">
        <div className="space-y-5 lg:col-span-3">
          {/* All foods */}
          <Card>
            <SectionTitle
              icon={BookOpen}
              title={query ? `Results for “${query}”` : "All foods"}
              sub={`${filtered.length} food${filtered.length === 1 ? "" : "s"} · ${
                category !== "All" ? category : "every category"
              } · ${ageFilter}`}
            />
            {filtered.length ? (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {filtered.map((f) => (
                  <FoodCard key={f.id} food={f} />
                ))}
              </div>
            ) : (
              <p className="py-8 text-center text-sm text-muted-foreground">
                Nothing matches that search — try another word, or ask me and I'll find it for you.
              </p>
            )}
          </Card>
          {/* Featured */}
          <Card>
            <SectionTitle
              icon={Sparkles}
              title="Featured for this week"
              sub="Chosen from your pantry and her favourites"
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
            <SectionTitle title="Browse by category" sub="Counts reflect your search and age filter" />
            <div className="flex flex-wrap gap-1.5">
              {categories.map((c) => (
                <button
                  key={c}
                  onClick={() => setCategory(c)}
                  className={cn(
                    "rounded-full px-3 py-1.5 text-[11px] font-bold transition",
                    category === c
                      ? "bg-primary text-primary-foreground shadow-soft"
                      : "bg-muted text-muted-foreground hover:text-foreground"
                  )}
                >
                  {c}
                  <span className="ml-1.5 opacity-70">{categoryCounts[c]}</span>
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
                  onClick={() => navigate({ to: "/food/$foodId", params: { foodId: f.id } })}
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
                    <p className="truncate text-xs font-bold text-foreground">{f.name}</p>
                    <p className="text-[10px] text-muted-foreground">{f.category}</p>
                  </div>
                  <Chip tone="sage">{f.ageFrom}</Chip>
                </button>
              ))}
            </div>
          </Card>

          <InsightCard
            insight={{
              id: "fl-insight",
              title: "Ira noticed",
              body: `${baby.name} has tried 18 foods. The natural next steps are pear (gentle, sweet), pumpkin (same texture as her loved sweet potato) and spinach (hidden into moong dal). I'll suggest each at breakfast, where acceptance is highest.`,
            }}
          />
        </div>
      </div>
    </div>
  );
}
