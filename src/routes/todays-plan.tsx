import { createFileRoute } from "@tanstack/react-router";
import { CalendarCheck, Clock3, Salad } from "lucide-react";
import { useState } from "react";

import { PageHeader } from "@/components/page-header";
import { Card, Disclaimer, ProgressBar, SectionTitle } from "@/components/kit";
import { IraNote, MealCard, ReminderRow } from "@/components/cards";
import { useOpenSidebar } from "./__root";
import { useApp } from "@/lib/store";
import { todaysPlan } from "@/lib/demo-data";
import { ChangeMealDialog, ReworkPlanDialog } from "@/components/dialogs";
import type { Meal } from "@/lib/types";
import iraMascot from "@/assets/brand/ira-mascot.png";

export const Route = createFileRoute("/todays-plan")({
  head: () => ({
    meta: [
      { title: "Today's Plan — Ira" },
      {
        name: "description",
        content: "Breakfast, lunch and dinner planned around your baby's stage, favourites and pantry.",
      },
      { property: "og:title", content: "Today's Plan — Ira" },
      {
        property: "og:description",
        content: "Breakfast, lunch and dinner planned around your baby's stage, favourites and pantry.",
      },
    ],
  }),
  component: TodaysPlanPage,
});

const nutritionGlance = [
  { label: "Energy", value: "Well covered", bar: 0.8 },
  { label: "Protein", value: "Good", bar: 0.75 },
  { label: "Iron", value: "Strong", bar: 0.85 },
  { label: "Calcium", value: "Strong", bar: 0.85 },
  { label: "Vitamin C", value: "Moderate", bar: 0.55 },
];

function TodaysPlanPage() {
  const openSidebar = useOpenSidebar();
  const { baby, reminders } = useApp();
  const todaysReminders = reminders.filter((r) => ["r1", "r2"].includes(r.id));
  const [changing, setChanging] = useState<Meal | null>(null);
  const [reworking, setReworking] = useState(false);

  return (
    <div>
      <PageHeader
        title="Today's Plan"
        subtitle={`${todaysPlan.dateLabel} · planned around ${baby.name}'s stage and your pantry`}
        onOpenMenu={openSidebar}
      />

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <IraNote>{todaysPlan.iraNote}</IraNote>

          <Card>
            <SectionTitle
              icon={CalendarCheck}
              title="Today's meals"
              sub="Three calm, familiar-anchored meals"
            />
            <div className="space-y-3">
              {todaysPlan.meals.map((meal) => (
                <MealCard
                  key={meal.id}
                  meal={meal}
                  showWhy
                  onChange={() => setChanging(meal)}
                />
              ))}
            </div>
          </Card>

          <Card>
            <SectionTitle
              icon={Salad}
              title="Today's nutrition at a glance"
              sub="Qualitative coverage across the three meals"
            />
            <div className="space-y-3">
              {nutritionGlance.map((n) => (
                <div key={n.label} className="flex items-center gap-3">
                  <span className="w-20 shrink-0 text-xs font-semibold text-foreground">
                    {n.label}
                  </span>
                  <ProgressBar value={n.bar} className="flex-1" />
                  <span className="w-24 shrink-0 text-right text-[11px] font-medium text-muted-foreground">
                    {n.value}
                  </span>
                </div>
              ))}
            </div>
            <Disclaimer className="mt-4" />
          </Card>
        </div>

        <div className="space-y-5">
          <Card>
            <SectionTitle icon={Clock3} title="Prep reminders" sub="I'll nudge you at the right time" />
            <div className="space-y-2">
              {todaysReminders.map((r) => (
                <ReminderRow key={r.id} reminder={r} />
              ))}
            </div>
          </Card>

          <Card className="bg-primary-soft/50">
            <div className="flex items-center gap-3">
              <img
                src={iraMascot}
                alt="Ira"
                width={512}
                height={512}
                loading="lazy"
                className="size-10 rounded-full bg-card object-cover p-0.5"
              />
              <h3 className="text-sm font-bold text-sage-foreground">Not feeling today's plan?</h3>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-sage-foreground/80">
              Tell me what changed — an empty pantry shelf, a refused meal, a busy evening — and I'll
              rework the day around it.
            </p>
            <button
              onClick={() => setReworking(true)}
              className="mt-3 inline-flex w-full items-center justify-center rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground transition hover:brightness-110"
            >
              Rework today with Ira
            </button>
          </Card>
        </div>
      </div>

      <ChangeMealDialog meal={changing} day="today" onClose={() => setChanging(null)} />
      <ReworkPlanDialog open={reworking} day="today" onClose={() => setReworking(false)} />
    </div>
  );
}
