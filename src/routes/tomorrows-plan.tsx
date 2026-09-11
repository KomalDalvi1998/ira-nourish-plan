import { createFileRoute } from "@tanstack/react-router";
import { CalendarClock, ShoppingBasket, Sparkles } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { PageHeader } from "@/components/page-header";
import { Card, Chip, SectionTitle } from "@/components/kit";
import { IraNote, MealCard, ReminderRow } from "@/components/cards";
import { useOpenSidebar } from "./__root";
import { useApp } from "@/lib/store";
import { loadTodaysPlan } from "@/lib/meal-plans";
import { isoDay } from "@/lib/reminders";
import { ChangeMealDialog, ReworkPlanDialog } from "@/components/dialogs";
import type { Meal } from "@/lib/types";

export const Route = createFileRoute("/tomorrows-plan")({
  head: () => ({
    meta: [
      { title: "Tomorrow's Plan — Ira" },
      {
        name: "description",
        content: "Tomorrow's meals, planned tonight — with prep reminders so the day runs itself.",
      },
      { property: "og:title", content: "Tomorrow's Plan — Ira" },
      {
        property: "og:description",
        content: "Tomorrow's meals, planned tonight — with prep reminders so the day runs itself.",
      },
    ],
  }),
  component: TomorrowsPlanPage,
});

function TomorrowsPlanPage() {
  const openSidebar = useOpenSidebar();
  const { baby, reminders, userId } = useApp();
  const [changing, setChanging] = useState<Meal | null>(null);
  const [tomorrowMeals, setTomorrowMeals] = useState<Meal[]>([]);
  const [planLoading, setPlanLoading] = useState(true);
  const [planError, setPlanError] = useState<string | null>(null);

  const tomorrowDate = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d;
  }, []);

  const tomorrowIso = useMemo(() => {
    const d = tomorrowDate;
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }, [tomorrowDate]);

  useEffect(() => {
    let cancelled = false;

    async function loadPlan() {
      if (!userId || !baby.id) {
        setTomorrowMeals([]);
        setPlanLoading(false);
        return;
      }

      setPlanLoading(true);
      setPlanError(null);

      try {
        const { meals } = await loadTodaysPlan(userId, baby.id, tomorrowIso);
        if (!cancelled) setTomorrowMeals(meals);
      } catch (error) {
        console.error("[Ira] Failed to load tomorrow's plan:", error);
        if (!cancelled) {
          setTomorrowMeals([]);
          setPlanError("Unable to load tomorrow's plan right now.");
        }
      } finally {
        if (!cancelled) setPlanLoading(false);
      }
    }

    void loadPlan();
    return () => { cancelled = true; };
  }, [baby.id, tomorrowIso, userId]);
  const [reworking, setReworking] = useState(false);
  const planReminders = reminders.filter((r) => r.dueDate === tomorrowIso && !r.done);
  const pantryUsed = [...new Set(tomorrowMeals.flatMap((m) => m.usesPantry))];

  return (
    <div>
      <PageHeader
        title="Tomorrow's Plan"
        subtitle={`${tomorrowDate.toLocaleDateString("en-US", { weekday: "long", day: "numeric", month: "long" })} · ready before you sleep tonight`}
        onOpenMenu={openSidebar}
      />

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <IraNote>{tomorrowMeals.length ? `I&apos;ve lined up ${tomorrowMeals.length} age-appropriate meals for ${baby.name}.` : `Tomorrow&apos;s plan is not ready yet.`}</IraNote>

          <Card>
            <SectionTitle
              icon={Sparkles}
              title="Why these meals"
              sub={`How I chose tomorrow's menu for ${baby.name}`}
            />
            <ul className="space-y-2.5">
              <li className="flex gap-2.5 text-xs leading-relaxed text-muted-foreground">
                <span className="mt-1 size-1.5 shrink-0 rounded-full bg-primary" />
                <span><strong className="text-foreground">Age-appropriate:</strong> meals are loaded from the saved plan for {baby.name}&apos;s current stage.</span>
              </li>
              <li className="flex gap-2.5 text-xs leading-relaxed text-muted-foreground">
                <span className="mt-1 size-1.5 shrink-0 rounded-full bg-primary" />
                <span><strong className="text-foreground">Pantry-aware:</strong> the reasons saved with the plan explain why each meal was chosen.</span>
              </li>
              <li className="flex gap-2.5 text-xs leading-relaxed text-muted-foreground">
                <span className="mt-1 size-1.5 shrink-0 rounded-full bg-primary" />
                <span><strong className="text-foreground">Variety:</strong> this page reflects the actual meals stored for tomorrow, not a demo menu.</span>
              </li>
            </ul>
          </Card>

          <Card>
            <SectionTitle
              icon={CalendarClock}
              title="Tomorrow's meals"
              sub="Breakfast, lunch, snack and dinner"
            />
            <div className="grid grid-cols-1 gap-4">
              {planLoading ? (
                <p className="py-8 text-center text-sm text-muted-foreground">Loading tomorrow&apos;s plan…</p>
              ) : planError ? (
                <p className="py-8 text-center text-sm text-muted-foreground">{planError}</p>
              ) : tomorrowMeals.length ? (
                tomorrowMeals.map((meal) => (
                  <MealCard key={meal.id} meal={meal} showWhy onChange={() => setChanging(meal)} />
                ))
              ) : (
                <p className="py-8 text-center text-sm text-muted-foreground">No plan has been created for tomorrow yet.</p>
              )}
            </div>
          </Card>
        </div>

        <div className="space-y-5">
          <Card>
            <SectionTitle
              icon={ShoppingBasket}
              title="From your pantry"
              sub="Everything tomorrow needs is already home"
            />
            <div className="flex flex-wrap gap-1.5">
              {pantryUsed.map((p) => (
                <Chip key={p} tone="sage">
                  {p}
                </Chip>
              ))}
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
              Nothing to buy for tomorrow. Your shopping list only covers the days after.
            </p>
          </Card>

          <Card>
            <SectionTitle title="Tonight's prep" sub="Three small things, then rest" />
            <div className="space-y-2">
              {planReminders.map((r) => (
                <ReminderRow key={r.id} reminder={r} />
              ))}
            </div>
          </Card>

          <Card className="bg-primary-soft/50">
            <h3 className="text-sm font-bold text-sage-foreground">Want a different tomorrow?</h3>
            <p className="mt-2 text-xs leading-relaxed text-sage-foreground/80">
              Tell me what's on your mind — a new food to try, an ingredient to use up, a busier day —
              and I'll regenerate the plan.
            </p>
            <button
              onClick={() => setReworking(true)}
              className="mt-3 inline-flex w-full items-center justify-center rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground transition hover:brightness-110"
            >
              Regenerate with Ira
            </button>
          </Card>
        </div>
      </div>

      <ChangeMealDialog meal={changing} day="tomorrow" onClose={() => setChanging(null)} />
      <ReworkPlanDialog open={reworking} day="tomorrow" onClose={() => setReworking(false)} />
    </div>
  );
}
