import { createFileRoute } from "@tanstack/react-router";
import { CalendarClock, ShoppingBasket, Sparkles } from "lucide-react";
import { useState } from "react";

import { PageHeader } from "@/components/page-header";
import { Card, Chip, SectionTitle } from "@/components/kit";
import { IraNote, MealCard, ReminderRow } from "@/components/cards";
import { useOpenSidebar } from "./__root";
import { useApp } from "@/lib/store";
import { tomorrowsPlan } from "@/lib/demo-data";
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
  const { baby, reminders } = useApp();
  const [changing, setChanging] = useState<Meal | null>(null);
  const [reworking, setReworking] = useState(false);
  const planReminders = reminders.filter((r) => ["r3", "r4", "r5"].includes(r.id));
  const pantryUsed = [...new Set(tomorrowsPlan.meals.flatMap((m) => m.usesPantry))];

  return (
    <div>
      <PageHeader
        title="Tomorrow's Plan"
        subtitle={`${tomorrowsPlan.dateLabel} · ready before you sleep tonight`}
        onOpenMenu={openSidebar}
      />

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <IraNote>{tomorrowsPlan.iraNote}</IraNote>

          <Card>
            <SectionTitle
              icon={Sparkles}
              title="Why these meals"
              sub={`How I chose tomorrow's menu for ${baby.name}`}
            />
            <ul className="space-y-2.5">
              <li className="flex gap-2.5 text-xs leading-relaxed text-muted-foreground">
                <span className="mt-1 size-1.5 shrink-0 rounded-full bg-primary" />
                <span>
                  <strong className="text-foreground">A gentle first:</strong> oats debut at breakfast —
                  {baby.name}'s strongest meal — wrapped in banana, a food she loves.
                </span>
              </li>
              <li className="flex gap-2.5 text-xs leading-relaxed text-muted-foreground">
                <span className="mt-1 size-1.5 shrink-0 rounded-full bg-primary" />
                <span>
                  <strong className="text-foreground">Pantry-smart:</strong> carrots, peas and ripe bananas
                  are at their best right now, so they're woven through the day.
                </span>
              </li>
              <li className="flex gap-2.5 text-xs leading-relaxed text-muted-foreground">
                <span className="mt-1 size-1.5 shrink-0 rounded-full bg-primary" />
                <span>
                  <strong className="text-foreground">Texture progress:</strong> dinner is her first soft
                  finger food — chilla strips sized for little hands learning to self-feed.
                </span>
              </li>
              <li className="flex gap-2.5 text-xs leading-relaxed text-muted-foreground">
                <span className="mt-1 size-1.5 shrink-0 rounded-full bg-primary" />
                <span>
                  <strong className="text-foreground">Variety:</strong> four meals, four different bases —
                  no repeats from today.
                </span>
              </li>
            </ul>
          </Card>

          <Card>
            <SectionTitle
              icon={CalendarClock}
              title="Tomorrow's meals"
              sub="Breakfast, lunch, snack and dinner"
            />
            <div className="space-y-3">
              {tomorrowsPlan.meals.map((meal) => (
                <MealCard
                  key={meal.id}
                  meal={meal}
                  showWhy
                  onChange={() => setChanging(meal)}
                />
              ))}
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
