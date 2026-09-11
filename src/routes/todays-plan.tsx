import { createFileRoute } from "@tanstack/react-router";
import { CalendarCheck, Clock3, Salad } from "lucide-react";
import { useEffect, useState } from "react";

import { PageHeader } from "@/components/page-header";
import { Card, Disclaimer, ProgressBar, SectionTitle } from "@/components/kit";
import { IraNote, MealCard, ReminderRow } from "@/components/cards";
import { useOpenSidebar } from "./__root";
import { useApp } from "@/lib/store";
import { loadTodaysPlan } from "@/lib/meal-plans";
import { isoDay } from "@/lib/reminders";
import { ChangeMealDialog, ReworkPlanDialog } from "@/components/dialogs";
import type { Meal } from "@/lib/types";
import iraMascot from "@/assets/brand/ira-mascot.png";

export const Route = createFileRoute("/todays-plan")({
  head: () => ({
    meta: [
      { title: "Today's Plan — Ira" },
      {
        name: "description",
        content:
          "Breakfast, lunch and dinner planned around your baby's stage, favourites and pantry.",
      },
      { property: "og:title", content: "Today's Plan — Ira" },
      {
        property: "og:description",
        content:
          "Breakfast, lunch and dinner planned around your baby's stage, favourites and pantry.",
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
  const { baby, reminders, userId } = useApp();

  const [changing, setChanging] = useState<Meal | null>(null);
  const [reworking, setReworking] = useState(false);
  const [planMeals, setPlanMeals] = useState<Meal[]>([]);
  const [planLoading, setPlanLoading] = useState(true);
  const [planError, setPlanError] = useState<string | null>(null);

  const todaysReminders = reminders.filter((r) =>
    ["r1", "r2"].includes(r.id),
  );

  useEffect(() => {
    let cancelled = false;

    async function loadPlan() {
      if (!userId || !baby?.id) {
        setPlanMeals([]);
        setPlanLoading(false);
        return;
      }

      try {
        setPlanLoading(true);
        setPlanError(null);

        // Plans are created during AppProvider session hydration. This page
        // only reads the already-saved plan, so opening it never triggers the
        // planner or waits for meal selection logic.
        const result = await loadTodaysPlan(
          userId,
          baby.id,
          isoDay(0),
        );

        if (!cancelled) {
          setPlanMeals(result.meals);
        }
      } catch (error) {
        console.error(
          "[Ira] Failed to load today's plan:",
          error,
        );

        if (!cancelled) {
          setPlanError(
            "Unable to load today's plan right now.",
          );
        }
      } finally {
        if (!cancelled) {
          setPlanLoading(false);
        }
      }
    }

    void loadPlan();

    return () => {
      cancelled = true;
    };
  }, [baby?.id, userId]);

  return (
    <div>
      <PageHeader
        title="Today's Plan"
        subtitle={`Today · planned around ${baby.name}'s stage and your pantry`}
        onOpenMenu={openSidebar}
      />

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <IraNote>
            {planLoading
              ? "Ira is preparing today's plan..."
              : planError
                ? planError
                : `Today's meals were selected for ${baby.name}'s stage, preferences and available pantry foods.`}
          </IraNote>

          <Card>
            <SectionTitle
              icon={CalendarCheck}
              title="Today's meals"
              sub="Three calm, familiar-anchored meals"
            />

            {planLoading ? (
              <div className="py-8 text-center text-sm text-muted-foreground">
                Preparing today's meals...
              </div>
            ) : planMeals.length > 0 ? (
              <div className="grid grid-cols-1 gap-4">
                {planMeals.map((meal) => (
                  <MealCard
                    key={meal.id}
                    meal={meal}
                    showWhy
                    onChange={() => setChanging(meal)}
                  />
                ))}
              </div>
            ) : (
              <div className="py-8 text-center text-sm text-muted-foreground">
                No meals are available for today's plan yet.
              </div>
            )}
          </Card>

          <Card>
            <SectionTitle
              icon={Salad}
              title="Today's nutrition at a glance"
              sub="Qualitative coverage across the three meals"
            />

            <div className="space-y-3">
              {nutritionGlance.map((n) => (
                <div
                  key={n.label}
                  className="flex items-center gap-3"
                >
                  <span className="w-20 shrink-0 text-xs font-semibold text-foreground">
                    {n.label}
                  </span>

                  <ProgressBar
                    value={n.bar}
                    className="flex-1"
                  />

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
            <SectionTitle
              icon={Clock3}
              title="Prep reminders"
              sub="I'll nudge you at the right time"
            />

            <div className="space-y-2">
              {todaysReminders.map((r) => (
                <ReminderRow
                  key={r.id}
                  reminder={r}
                />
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

              <h3 className="text-sm font-bold text-sage-foreground">
                Not feeling today's plan?
              </h3>
            </div>

            <p className="mt-2 text-xs leading-relaxed text-sage-foreground/80">
              Tell me what changed — an empty pantry shelf, a
              refused meal, a busy evening — and I'll rework the
              day around it.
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

      <ChangeMealDialog
        meal={changing}
        day="today"
        onClose={() => setChanging(null)}
      />

      <ReworkPlanDialog
        open={reworking}
        day="today"
        onClose={() => setReworking(false)}
      />
    </div>
  );
}