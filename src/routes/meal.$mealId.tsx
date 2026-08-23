import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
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
import { Card, Chip, Disclaimer, PrimaryButton, ProgressBar, SectionTitle, TagList } from "@/components/kit";
import { IraNote, MealCard } from "@/components/cards";
import { useOpenSidebar } from "./__root";
import { useApp } from "@/lib/store";
import { meals } from "@/lib/demo-data";
import type { Meal } from "@/lib/types";

export const Route = createFileRoute("/meal/$mealId")({
  head: ({ params }) => {
    const meal = meals.find((m) => m.id === params.mealId);
    const title = meal ? `${meal.name} — Ira` : "Meal — Ira";
    const desc = meal
      ? `${meal.name}: ingredients, preparation, texture and serving guidance for your baby's stage.`
      : "Meal details from Ira.";
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
      ],
    };
  },
  component: MealDetailsPage,
  notFoundComponent: MealNotFound,
});

function MealNotFound() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="text-center">
        <h1 className="text-xl font-bold text-foreground">I can't find that meal</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          It may have been swapped out of the plan.
        </p>
        <Link to="/todays-plan" className="mt-4 inline-block text-sm font-semibold text-primary hover:underline">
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
  const meal = meals.find((m) => m.id === mealId);

  if (!meal) return <MealNotFound />;

  const similar = meal.similar
    .map((id) => meals.find((m) => m.id === id))
    .filter((m): m is Meal => Boolean(m))
    .slice(0, 2);

  return (
    <div>
      <PageHeader
        title={meal.name}
        subtitle={`${capitalize(meal.type)} · ${meal.time} · for ${baby.name}`}
        showHeart={false}
        onOpenMenu={openSidebar}
      />

      <Link
        to="/todays-plan"
        className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground transition hover:text-primary"
      >
        <ArrowLeft className="size-3.5" /> Back to plan
      </Link>

      {/* Hero */}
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
                <Baby className="size-3" /> {meal.ageLabel}
              </Chip>
              <Chip tone="sky">
                <Clock3 className="size-3" /> {meal.time}
              </Chip>
              <Chip tone="lavender">
                <Soup className="size-3" /> {meal.texture}
              </Chip>
            </div>

            <h2 className="mt-3 text-xl font-extrabold text-foreground">{meal.name}</h2>
            <p className="mt-1 text-xs text-muted-foreground">Serving: {meal.serving}</p>

            <div className="mt-3">
              <TagList tags={meal.tags} />
            </div>

            <div className="mt-4 rounded-2xl bg-primary-soft/60 p-4">
              <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-sage-foreground">
                <Sparkles className="size-3.5" /> Why I chose this for {baby.name}
              </p>
              <ul className="mt-2 space-y-1.5">
                {meal.why.map((w) => (
                  <li key={w} className="flex gap-2 text-xs leading-relaxed text-sage-foreground/90">
                    <span className="mt-1.5 size-1 shrink-0 rounded-full bg-primary" />
                    {w}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-4 flex flex-wrap gap-2.5">
              <PrimaryButton onClick={() => navigate({ to: "/log-meal" })}>
                <ClipboardList className="size-4" /> Log this meal
              </PrimaryButton>
              <button
                onClick={() => navigate({ to: "/ask-ira" })}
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
          {/* Ingredients */}
          <Card>
            <SectionTitle icon={UtensilsCrossed} title="Ingredients" sub="Measured for one little serving" />
            <ul className="grid gap-2 sm:grid-cols-2">
              {meal.ingredients.map((ing) => (
                <li
                  key={ing.name}
                  className="flex items-center gap-3 rounded-xl border border-border bg-background p-3"
                >
                  <span className="text-lg">{ing.emoji}</span>
                  <div>
                    <p className="text-xs font-bold text-foreground">{ing.name}</p>
                    <p className="text-[11px] text-muted-foreground">{ing.qty}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Card>

          {/* Preparation */}
          <Card>
            <SectionTitle title="Preparation" sub="Four calm steps" />
            <ol className="space-y-3">
              {meal.steps.map((step, i) => (
                <li key={i} className="flex gap-3">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-sage text-[11px] font-bold text-sage-foreground">
                    {i + 1}
                  </span>
                  <p className="text-xs leading-relaxed text-muted-foreground">{step}</p>
                </li>
              ))}
            </ol>
          </Card>

          {/* Benefits */}
          <Card>
            <SectionTitle title={`What it gives ${baby.name}`} />
            <div className="grid gap-3 sm:grid-cols-3">
              {meal.benefits.map((b) => (
                <div key={b.title} className="rounded-xl border border-border bg-background p-3.5">
                  <span className="text-xl">{b.emoji}</span>
                  <p className="mt-1.5 text-xs font-bold text-foreground">{b.title}</p>
                  <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">{b.note}</p>
                </div>
              ))}
            </div>
          </Card>

          {/* Similar meals */}
          {similar.length ? (
            <Card>
              <SectionTitle title="Similar meals" sub="If you'd like a change" />
              <div className="grid gap-3 sm:grid-cols-2">
                {similar.map((m) => (
                  <MealCard key={m.id} meal={m} />
                ))}
              </div>
            </Card>
          ) : null}
        </div>

        <div className="space-y-5">
          {/* Nutrition */}
          <Card>
            <SectionTitle title="Nutrition notes" sub="Qualitative guidance, not measurements" />
            <div className="space-y-3">
              {meal.nutrition.map((n) => (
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

          {/* Swaps */}
          <Card>
            <SectionTitle icon={Repeat2} title="Swaps & alternatives" />
            <div className="space-y-2.5">
              {meal.swaps.map((s) => (
                <div key={s.name} className="rounded-xl border border-border bg-background p-3">
                  <p className="text-xs font-bold text-foreground">{s.name}</p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">{s.note}</p>
                </div>
              ))}
            </div>
          </Card>

          {/* Precautions */}
          <Card>
            <SectionTitle icon={ShieldAlert} title="Precautions" />
            <ul className="space-y-2">
              {meal.precautions.map((p) => (
                <li key={p} className="flex gap-2 text-[11px] leading-relaxed text-muted-foreground">
                  <span className="mt-1 size-1 shrink-0 rounded-full bg-honey-foreground" />
                  {p}
                </li>
              ))}
            </ul>
          </Card>

          <IraNote>
            {baby.name} has accepted similar textures well. Serve this one fresh and warm, offer water
            alongside, and log how it goes — I'll use it to shape tomorrow.
          </IraNote>
        </div>
      </div>
    </div>
  );
}

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
