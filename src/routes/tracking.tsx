import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  Check,
  Heart,
  LineChart,
  Route as RouteIcon,
  Salad,
  Sparkles,
  ThumbsDown,
  UtensilsCrossed,
} from "lucide-react";

import { PageHeader } from "@/components/page-header";
import { Card, Disclaimer, ProgressBar, SectionTitle } from "@/components/kit";
import { StatCard } from "@/components/cards";
import { useOpenSidebar } from "./__root";
import { useApp } from "@/lib/store";
import { acceptanceByMeal, feedingAtAGlance, foodJourney, trackingStats } from "@/lib/demo-data";
import { buildObservations } from "@/lib/ai/personalization";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/tracking")({
  head: () => ({
    meta: [
      { title: "Tracking — Ira" },
      {
        name: "description",
        content: "Your baby's feeding journey at a glance — foods tried, favourites found and gentle trends.",
      },
      { property: "og:title", content: "Tracking — Ira" },
      {
        property: "og:description",
        content: "Your baby's feeding journey at a glance — foods tried, favourites found and gentle trends.",
      },
    ],
  }),
  component: TrackingPage,
});

function TrackingPage() {
  const openSidebar = useOpenSidebar();
  const { baby, mealLogs } = useApp();
  const observations = buildObservations(mealLogs);
  const [period, setPeriod] = useState<"week" | "month" | "all">("week");
  const journey = foodJourney[period];

  return (
    <div>
      <PageHeader
        title="Tracking"
        subtitle={`${baby.name}'s feeding journey — the calm, big-picture view`}
        onOpenMenu={openSidebar}
      />

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
        <StatCard icon={UtensilsCrossed} tone="sage" value={trackingStats.mealsLogged} label="Meals logged" />
        <StatCard icon={Salad} tone="honey" value={trackingStats.foodsIntroduced} label="Foods introduced" />
        <StatCard icon={Heart} tone="blush" value={trackingStats.foodsLoved} label="Foods loved" />
        <StatCard icon={ThumbsDown} tone="lavender" value={trackingStats.foodsDisliked} label="Refused (for now)" />
        <StatCard icon={Sparkles} tone="sky" value={`${trackingStats.varietyScore}%`} label="Variety score" />
      </div>

      {/* Feeding at a glance */}
      <Card className="mt-5">
        <SectionTitle title="Feeding at a glance" sub="The week in four numbers" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {feedingAtAGlance.map((g) => (
            <div key={g.label} className="rounded-xl bg-muted p-3.5">
              <p className="text-lg font-extrabold text-foreground">{g.value}</p>
              <p className="text-[11px] font-bold text-foreground">{g.label}</p>
              <p className="text-[10px] text-muted-foreground">{g.sub}</p>
            </div>
          ))}
        </div>
      </Card>

      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          {/* Weekly variety */}
          <Card>
            <SectionTitle
              icon={LineChart}
              title="Food variety this week"
              sub="Different foods offered each day"
            />
            <div className="flex items-end justify-between gap-2">
              {trackingStats.weeklyVariety.map((d, i) => (
                <div key={d.day} className="flex flex-1 flex-col items-center gap-1.5">
                  <span className="text-[10px] font-bold text-muted-foreground">{d.foods}</span>
                  <div
                    className={cn(
                      "w-full max-w-12 rounded-t-lg",
                      i === trackingStats.weeklyVariety.length - 2 ? "bg-primary" : "bg-sage"
                    )}
                    style={{ height: `${d.foods * 16 + 12}px` }}
                  />
                  <span className="text-[10px] font-semibold text-muted-foreground">{d.day}</span>
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
              A healthy spread. I aim for 4–6 different foods a day — enough variety without
              overwhelming her.
            </p>
          </Card>

          {/* Nutrition overview */}
          <Card>
            <SectionTitle
              title="Nutrition overview"
              sub="Qualitative coverage across the last two weeks"
            />
            <div className="space-y-4">
              {trackingStats.nutritionOverview.map((n) => (
                <div key={n.label}>
                  <div className="mb-1 flex items-center justify-between">
                    <span className="text-xs font-bold text-foreground">{n.label}</span>
                    <span className="text-[11px] font-semibold text-sage-foreground">{n.value}</span>
                  </div>
                  <ProgressBar value={n.bar} />
                  <p className="mt-1 text-[11px] text-muted-foreground">{n.note}</p>
                </div>
              ))}
            </div>
            <Disclaimer className="mt-4" />
          </Card>

          {/* Acceptance patterns */}
          <Card>
            <SectionTitle
              icon={LineChart}
              title="Patterns by meal"
              sub="How much lands, slot by slot"
            />
            <div className="space-y-3.5">
              {acceptanceByMeal.map((a) => (
                <div key={a.slot}>
                  <div className="mb-1 flex items-center justify-between">
                    <span className="text-xs font-bold text-foreground">{a.slot}</span>
                    <span className="text-[11px] font-semibold text-sage-foreground">
                      {Math.round(a.accepted * 100)}% accepted
                    </span>
                  </div>
                  <ProgressBar value={a.accepted} />
                  <p className="mt-1 text-[11px] text-muted-foreground">{a.note}</p>
                </div>
              ))}
            </div>
          </Card>

          {/* Food journey */}
          <Card>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <SectionTitle
                icon={RouteIcon}
                title="Food journey"
                sub={journey.summary}
                className="mb-0"
              />
              <div className="flex gap-1.5">
                {(["week", "month", "all"] as const).map((p) => (
                  <button
                    key={p}
                    onClick={() => setPeriod(p)}
                    className={cn(
                      "rounded-full px-3 py-1.5 text-[11px] font-bold transition",
                      period === p
                        ? "bg-primary text-primary-foreground shadow-soft"
                        : "bg-muted text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {p === "week" ? "This week" : p === "month" ? "This month" : "All time"}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {journey.newFoods.map((f) => (
                <div
                  key={`${f.name}-${f.when}`}
                  className="flex items-center gap-3 rounded-xl border border-border bg-background p-3"
                >
                  <span className="text-xl">{f.emoji}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-bold text-foreground">{f.name}</span>
                    <span className="block text-[10px] text-muted-foreground">{f.when}</span>
                  </span>
                  <span
                    className={cn(
                      "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold",
                      f.verdict === "loved"
                        ? "bg-sage text-sage-foreground"
                        : f.verdict === "okay"
                          ? "bg-honey text-honey-foreground"
                          : f.verdict === "disliked"
                            ? "bg-rose text-rose-foreground"
                            : "bg-muted text-muted-foreground"
                    )}
                  >
                    {f.verdict === "loved"
                      ? "Loved"
                      : f.verdict === "okay"
                        ? "Okay"
                        : f.verdict === "disliked"
                          ? "Paused"
                          : "New"}
                  </span>
                </div>
              ))}
            </div>
          </Card>

          {/* Trends */}
          <Card>
            <SectionTitle icon={Sparkles} title="Trends I'm seeing" sub="Patterns from your logs" />
            <div className="grid gap-3 sm:grid-cols-3">
              {trackingStats.trends.map((t) => (
                <div key={t.title} className="rounded-xl border border-border bg-background p-3.5">
                  <span className="text-xl">{t.emoji}</span>
                  <p className="mt-1.5 text-xs font-bold text-foreground">{t.title}</p>
                  <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">{t.note}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Right rail */}
        <div className="space-y-5">
          <Card>
            <SectionTitle title="Feeding milestones" sub="Texture and skill progress" />
            <div className="space-y-2.5">
              {trackingStats.feedingMilestones.map((m) => (
                <div key={m.label} className="flex items-center gap-2.5">
                  <span
                    className={cn(
                      "flex size-5 items-center justify-center rounded-full",
                      m.done ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                    )}
                  >
                    {m.done ? <Check className="size-3" /> : null}
                  </span>
                  <p
                    className={cn(
                      "text-xs",
                      m.done ? "font-semibold text-foreground" : "text-muted-foreground"
                    )}
                  >
                    {m.label}
                  </p>
                </div>
              ))}
            </div>
            <p className="mt-3 rounded-xl bg-muted p-3 text-[11px] leading-relaxed text-muted-foreground">
              Next up: first finger foods — tomorrow's soft chilla strips begin the adventure.
            </p>
          </Card>

          <Card className="bg-lavender/50">
            <SectionTitle icon={Sparkles} title="Ira observed" />
            <ul className="space-y-2.5">
              {observations.map((o) => (
                <li key={o} className="flex gap-2 text-xs leading-relaxed text-lavender-foreground">
                  <span className="mt-1.5 size-1 shrink-0 rounded-full bg-lavender-foreground" />
                  {o}
                </li>
              ))}
              <li className="flex gap-2 text-xs leading-relaxed text-lavender-foreground">
                <span className="mt-1.5 size-1 shrink-0 rounded-full bg-lavender-foreground" />
                Breakfast is {baby.name}'s most open-minded meal — new foods land best before 9 AM.
              </li>
            </ul>
          </Card>

          <Card>
            <SectionTitle title="Refusals, gently" sub="Paused, not abandoned" />
            <p className="text-xs leading-relaxed text-muted-foreground">
              <strong className="text-foreground">Plain bottle gourd</strong> has been refused twice.
              I'll reintroduce it mixed into khichdi in about ten days — most babies accept a food
              within 8–10 calm exposures.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}
