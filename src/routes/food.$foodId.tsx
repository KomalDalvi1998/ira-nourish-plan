import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  Baby,
  Boxes,
  History,
  ShieldAlert,
  Sparkles,
  UtensilsCrossed,
} from "lucide-react";

import { PageHeader } from "@/components/page-header";
import { Card, Chip, Disclaimer, ProgressBar, SectionTitle, TagList } from "@/components/kit";
import { FoodCard, IraNote } from "@/components/cards";
import { useOpenSidebar } from "./__root";
import { useApp } from "@/lib/store";
import { foods } from "@/lib/demo-data";
import type { Food } from "@/lib/types";
import { foodContext } from "@/lib/ask-ira-context";
import { useEffect } from "react";

export const Route = createFileRoute("/food/$foodId")({
  head: ({ params }) => {
    const food = foods.find((f) => f.id === params.foodId);
    const title = food ? `${food.name} — Food Library — Ira` : "Food — Ira";
    const desc = food
      ? `${food.name} for babies ${food.ageFrom}: benefits, how to serve by age, storage and precautions.`
      : "Food details from Ira.";
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
      ],
    };
  },
  component: FoodDetailsPage,
  notFoundComponent: FoodNotFound,
});

function FoodNotFound() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="text-center">
        <h1 className="text-xl font-bold text-foreground">I can't find that food</h1>
        <p className="mt-2 text-sm text-muted-foreground">It may not be in the library yet.</p>
        <Link to="/food-library" className="mt-4 inline-block text-sm font-semibold text-primary hover:underline">
          Back to the library
        </Link>
      </div>
    </div>
  );
}

const verdictLabel: Record<
  "loved" | "okay" | "disliked" | "new",
  { emoji: string; text: string; tone: "sage" | "honey" | "rose" }
> = {
  loved: { emoji: "😊", text: "Loved", tone: "sage" },
  okay: { emoji: "😐", text: "Okay so far", tone: "honey" },
  disliked: { emoji: "😕", text: "Refused", tone: "rose" },
  new: { emoji: "🌱", text: "Not tried yet", tone: "honey" },
};

function FoodDetailsPage() {
  const { foodId } = Route.useParams();
  const openSidebar = useOpenSidebar();
  const navigate = useNavigate();
  const { baby, viewFood } = useApp();

  const food = foods.find((f) => f.id === foodId);

  // Browsing history powers "Recently viewed" in the library.
  useEffect(() => {
    if (food) viewFood(food.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [foodId]);

  if (!food) return <FoodNotFound />;

  const combos = food.combos
    .map((id) => foods.find((f) => f.id === id))
    .filter((f): f is Food => Boolean(f))
    .slice(0, 4);

  const verdict = food.history ? verdictLabel[food.history.verdict] : verdictLabel["new"];

  return (
    <div>
      <PageHeader
        title={food.name}
        subtitle={`${food.category} · suitable ${food.ageFrom}`}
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
          <img
            src={food.image}
            alt={food.name}
            width={768}
            height={768}
            className="h-64 w-full object-cover lg:col-span-2 lg:h-full"
          />
          <div className="p-6 lg:col-span-3">
            <div className="flex flex-wrap items-center gap-2">
              <Chip tone="sage">
                <Baby className="size-3" /> {food.ageFrom}
              </Chip>
              <Chip tone={verdict.tone}>
                {verdict.emoji} {verdict.text}
              </Chip>
            </div>
            <h2 className="mt-3 text-xl font-extrabold text-foreground">{food.name}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{food.tagline}</p>
            <div className="mt-3">
              <TagList tags={food.tags} />
            </div>

            <IraNote className="mt-4">{food.iraNote}</IraNote>

            <div className="mt-4 flex flex-wrap gap-2.5">
              <button
                onClick={() => navigate({ to: "/ask-ira", search: foodContext(food.name) })}
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:brightness-110"
              >
                <Sparkles className="size-4" /> Ask Ira about {food.name.toLowerCase()}
              </button>
              <button
                onClick={() => navigate({ to: "/log-meal", search: { food: food.id } })}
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
          <Card>
            <SectionTitle title="Why it's wonderful" sub="Benefits for growing babies" />
            <div className="grid gap-3 sm:grid-cols-3">
              {food.benefits.map((b) => (
                <div key={b.title} className="rounded-xl border border-border bg-background p-3.5">
                  <p className="text-xs font-bold text-foreground">{b.title}</p>
                  <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">{b.note}</p>
                </div>
              ))}
            </div>
          </Card>

          {/* Serving by age */}
          <Card>
            <SectionTitle icon={UtensilsCrossed} title="How to serve, by age" sub={`Texture grows with ${baby.name}`} />
            <div className="space-y-2.5">
              {food.serving.map((s, i) => (
                <div
                  key={s.age}
                  className="flex gap-3 rounded-xl border border-border bg-background p-3.5"
                >
                  <span
                    className={
                      "flex h-fit shrink-0 items-center rounded-full px-2.5 py-1 text-[10px] font-bold " +
                      (i === 0 ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")
                    }
                  >
                    {s.age}
                  </span>
                  <p className="text-xs leading-relaxed text-muted-foreground">{s.guidance}</p>
                </div>
              ))}
            </div>
            {food.prep.length ? (
              <div className="mt-4 rounded-xl bg-primary-soft/60 p-4">
                <p className="text-[11px] font-bold uppercase tracking-wide text-sage-foreground">
                  Preparation notes
                </p>
                <ul className="mt-2 space-y-1.5">
                  {food.prep.map((p) => (
                    <li key={p} className="flex gap-2 text-xs leading-relaxed text-sage-foreground/90">
                      <span className="mt-1.5 size-1 shrink-0 rounded-full bg-primary" />
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </Card>

          {/* Combinations */}
          {combos.length ? (
            <Card>
              <SectionTitle title="Pairs beautifully with" sub="Combinations that work in one bowl" />
              <div className="grid gap-3 sm:grid-cols-2">
                {combos.map((c) => (
                  <FoodCard key={c.id} food={c} />
                ))}
              </div>
            </Card>
          ) : null}
        </div>

        <div className="space-y-5">
          {/* Baby's history */}
          <Card>
            <SectionTitle icon={History} title={`${baby.name}'s history with ${food.name.toLowerCase()}`} />
            {food.history ? (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between rounded-xl border border-border bg-background p-3">
                  <span className="text-xs text-muted-foreground">Verdict</span>
                  <Chip tone={verdict.tone}>
                    {verdict.emoji} {verdict.text}
                  </Chip>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-border bg-background p-3">
                  <span className="text-xs text-muted-foreground">Introduced</span>
                  <span className="text-xs font-bold text-foreground">{food.history.introducedOn}</span>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-border bg-background p-3">
                  <span className="text-xs text-muted-foreground">Times tried</span>
                  <span className="text-xs font-bold text-foreground">{food.history.tries}</span>
                </div>
                <p className="rounded-xl bg-muted p-3 text-[11px] leading-relaxed text-muted-foreground">
                  {food.history.note}
                </p>
              </div>
            ) : (
              <p className="rounded-xl bg-muted p-3.5 text-xs leading-relaxed text-muted-foreground">
                {baby.name} hasn't tried {food.name.toLowerCase()} yet. When you're ready, I'll place
                the first taste at breakfast — her most adventurous meal.
              </p>
            )}
          </Card>

          {/* Nutrition */}
          <Card>
            <SectionTitle title="Nutrition notes" sub="Qualitative guidance" />
            <div className="space-y-3">
              {food.nutrition.map((n) => (
                <div key={n.label}>
                  <div className="mb-1 flex items-center justify-between">
                    <span className="text-xs font-semibold text-foreground">{n.label}</span>
                    <span className="text-[11px] text-muted-foreground">{n.value}</span>
                  </div>
                  <ProgressBar value={n.bar} />
                </div>
              ))}
            </div>
            <Disclaimer className="mt-4" />
          </Card>

          {/* Storage */}
          <Card>
            <SectionTitle icon={Boxes} title="Storage" />
            <ul className="space-y-2">
              {food.storage.map((s) => (
                <li key={s} className="flex gap-2 text-[11px] leading-relaxed text-muted-foreground">
                  <span className="mt-1 size-1 shrink-0 rounded-full bg-sage-foreground" />
                  {s}
                </li>
              ))}
            </ul>
          </Card>

          {/* Precautions */}
          <Card>
            <SectionTitle icon={ShieldAlert} title="Precautions" />
            <ul className="space-y-2">
              {food.precautions.map((p) => (
                <li key={p} className="flex gap-2 text-[11px] leading-relaxed text-muted-foreground">
                  <span className="mt-1 size-1 shrink-0 rounded-full bg-honey-foreground" />
                  {p}
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
