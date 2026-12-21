import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  CalendarCheck,
  ClipboardList,
  MessageCircleHeart,
  ShoppingBasket,
  Utensils,
} from "lucide-react";

import { PageHeader } from "@/components/page-header";
import { Card, SectionTitle } from "@/components/kit";
import { InsightCard, MealCard, ReminderRow, TipCard } from "@/components/cards";
import { useOpenSidebar } from "./__root";
import { useApp } from "@/lib/store";
import { loadTodaysPlan } from "@/lib/meal-plans";
import { dailyTip } from "@/lib/demo-data";
import type { Meal } from "@/lib/types";
import { cn } from "@/lib/utils";
import { bucketOf, byDue, isoDay } from "@/lib/reminders";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Ira — Today's plan for Anvi" },
      {
        name: "description",
        content:
          "Good morning! See what Ira has planned for your baby today — meals, prep reminders and gentle insights, all from your pantry.",
      },
      { property: "og:title", content: "Ira — Today's plan for Anvi" },
      {
        property: "og:description",
        content: "Meals planned from your pantry, prep reminders and gentle insights for your baby's day.",
      },
    ],
  }),
  component: HomePage,
});

const reactionEmoji: Record<string, string> = {
  loved: "😊",
  okay: "😐",
  disliked: "😕",
};

const quickActions = [
  { label: "Log a meal", to: "/log-meal", icon: ClipboardList, tone: "bg-sage text-sage-foreground" },
  { label: "Ask Ira", to: "/ask-ira", icon: MessageCircleHeart, tone: "bg-lavender text-lavender-foreground" },
  { label: "Update pantry", to: "/grocery", icon: ShoppingBasket, tone: "bg-honey text-honey-foreground" },
  { label: "Food library", to: "/food-library", icon: BookOpen, tone: "bg-blush text-blush-foreground" },
];

function HomePage() {
  const openSidebar = useOpenSidebar();
  const { baby, mealLogs, introductions, reminders, toggleReminder, userId } = useApp();

const weeklyVariety = useMemo(() => {
  const today = new Date();

  // Start the week on Monday.
  const mondayOffset = today.getDay() === 0 ? -6 : 1 - today.getDay();

  const monday = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate() + mondayOffset
  );

  const toDateKey = (date: Date) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

  const todayKey = toDateKey(today);
  const weeklyFoods = new Set<string>();

  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + index);

    const dateKey = toDateKey(date);
    const dailyFoods = new Set<string>();

    mealLogs.forEach((log) => {
      if (!log.loggedAt) return;

      const loggedDate = new Date(log.loggedAt);

      if (Number.isNaN(loggedDate.getTime())) return;
      if (toDateKey(loggedDate) !== dateKey) return;

      (log.ingredients ?? []).forEach((ingredient) => {
        const name = ingredient.name.trim();
        if (!name) return;

        const foodKey = ingredient.foodId?.trim() || name.toLowerCase();

        dailyFoods.add(foodKey);
        weeklyFoods.add(foodKey);
      });
    });

    return {
      day: date.toLocaleDateString("en-US", { weekday: "short" }),
      foods: dailyFoods.size,
      isToday: dateKey === todayKey,
    };
  });

  return {
    days,
    totalFoods: weeklyFoods.size,
  };
}, [mealLogs]);
const homeInsight = useMemo(() => {
  const totalFoods = new Set(
    introductions.map((food) =>
      food.foodId || food.name.trim().toLowerCase()
    )
  ).size;

  if (totalFoods === 0) {
    return {
      id: "home-insight",
      title: "Ira noticed",
      body: `Let's begin recording ${baby.name}'s food journey. Every new food is a little discovery.`,
    };
  }

  return {
    id: "home-insight",
    title: "Ira noticed",
    body: `${baby.name} has ${totalFoods} different food introductions recorded so far. Keep exploring new flavours at a comfortable pace.`,
  };
}, [introductions, baby.name]);

  const [hidingReminders, setHidingReminders] = useState<Set<string>>(new Set());
  const [todayMeals, setTodayMeals] = useState<Meal[]>([]);
  const [planLoading, setPlanLoading] = useState(true);
  const [planError, setPlanError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadPlan() {
      if (!userId || !baby.id) {
        setTodayMeals([]);
        setPlanLoading(false);
        return;
      }

      setPlanLoading(true);
      setPlanError(null);

      try {
        const { meals } = await loadTodaysPlan(userId, baby.id, isoDay(0));
        if (!cancelled) setTodayMeals(meals);
      } catch (error) {
        console.error("[Ira] Failed to load today's plan:", error);
        if (!cancelled) {
          setTodayMeals([]);
          setPlanError("Unable to load today's plan right now.");
        }
      } finally {
        if (!cancelled) setPlanLoading(false);
      }
    }

    void loadPlan();
    return () => { cancelled = true; };
  }, [baby.id, userId]);

const handleReminderToggle = async (id: string) => {
  setHidingReminders((prev) => {
    const next = new Set(prev);
    next.add(id);
    return next;
  });

  try {
    await toggleReminder(id);

    window.setTimeout(() => {
      setHidingReminders((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }, 100);
  } catch (error) {
    setHidingReminders((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });

    console.error("[Ira] Failed to complete reminder:", error);
  }
};
  const todaysReminders = reminders
  .filter((r) => bucketOf(r) !== "past")
  .filter((r) => !r.done || hidingReminders.has(r.id))
  .sort(byDue)
  .slice(0, 3);

  return (
    <div>
      <PageHeader
        title={`Good morning, ${baby.parentName}!`}
        subtitle={`Here's what I've planned for ${baby.name} · ${new Date().toLocaleDateString("en-US", { day: "numeric", month: "short" })}`}
        onOpenMenu={openSidebar}
      />

      <div className="grid gap-5 lg:grid-cols-3">
        {/* Main column */}
        <div className="space-y-5 lg:col-span-2">
          {/* Quick actions */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {quickActions.map((a) => (
              <Link
                key={a.to}
                to={a.to}
                className="flex items-center gap-2.5 rounded-2xl border border-border bg-card p-3 shadow-soft transition hover:-translate-y-0.5 hover:shadow-lift"
              >
                <span className={cn("flex size-8 items-center justify-center rounded-lg", a.tone)}>
                  <a.icon className="size-4" />
                </span>
                <span className="text-xs font-bold text-foreground">{a.label}</span>
              </Link>
            ))}
          </div>

          {/* Today's plan */}
          <Card>
            <SectionTitle
              icon={CalendarCheck}
              title={`Today's plan for ${baby.name}`}
              sub="Balanced across her stage, favourites and pantry"
              linkTo="/todays-plan"
              linkLabel="Full plan"
            />
            <div className="grid grid-cols-1 gap-4">
              {planLoading ? (
                <p className="py-6 text-center text-sm text-muted-foreground">Loading today&apos;s plan…</p>
              ) : planError ? (
                <p className="py-6 text-center text-sm text-muted-foreground">{planError}</p>
              ) : todayMeals.length ? (
                todayMeals.map((meal) => (
                  <MealCard
                    key={meal.id}
                    meal={meal}
                    className="w-full"
                    showWhy
                  />
                ))
              ) : (
                <p className="py-6 text-center text-sm text-muted-foreground">No meals are planned for today yet.</p>
              )}
            </div>
          </Card>

          {/* Insight + tip */}
          <div className="grid gap-5 sm:grid-cols-2">
            <InsightCard insight={homeInsight} />
            <TipCard tip={dailyTip} />
          </div>

          {/* Weekly variety */}
          <Card>
  <SectionTitle
    title="This week's food variety"
    sub={`${weeklyVariety.totalFoods} different foods logged this week`}
    linkTo="/tracking"
    linkLabel="Tracking"
  />

  <div className="flex items-end justify-between gap-2">
    {weeklyVariety.days.map((d) => (
      <div
        key={d.day}
        className="flex flex-1 flex-col items-center gap-1.5"
      >
        <span className="text-[10px] font-bold text-muted-foreground">
          {d.foods}
        </span>

        <div
          className={cn(
            "w-full max-w-9 rounded-t-lg",
            d.isToday ? "bg-primary" : "bg-sage"
          )}
          style={{
            height: `${d.foods * 12 + 10}px`,
          }}
        />

        <span className="text-[10px] font-semibold text-muted-foreground">
          {d.day}
        </span>
      </div>
    ))}
  </div>

  <p className="mt-3 text-xs text-muted-foreground">
    {weeklyVariety.totalFoods > 0
      ? "Foods are counted from your logged meals. Each food is counted once per day."
      : "No foods have been logged this week yet. Log a meal to start tracking food variety."}
  </p>
</Card>
        </div>

        {/* Right rail */}
        <div className="space-y-5">
          {/* Baby card */}
          <Card className="flex items-center gap-3">
            <img
              src={baby.avatar}
              alt={baby.name}
              width={512}
              height={512}
              className="size-14 rounded-2xl object-cover"
            />
            <div>
              <p className="text-sm font-extrabold text-foreground">{baby.name}</p>
              <p className="text-xs text-muted-foreground">{baby.ageLabel}</p>
              <span className="mt-1 inline-block rounded-full bg-sage px-2 py-0.5 text-[10px] font-bold text-sage-foreground">
                {baby.stage}
              </span>
            </div>
          </Card>

          {/* Prep reminders */}
          <Card>
            <SectionTitle title="Upcoming prep" sub="Small things, timed for you" />
            <div className="space-y-2">
              {todaysReminders.map((r) => (
  <div
    key={r.id}
    className={cn(
      "transition-all duration-500 ease-out",
      hidingReminders.has(r.id) && "translate-x-6 opacity-0"
    )}
  >
    <ReminderRow
      reminder={r}
      onToggle={handleReminderToggle}
    />
  </div>
))}
            </div>
          </Card>

          {/* Recently logged */}
          <Card>
            <SectionTitle
              title="Recently logged"
              sub="What happened at mealtimes"
              linkTo="/tracking"
              linkLabel="All"
            />
            <div className="space-y-3">
              {mealLogs.slice(0, 3).map((log) => (
                <div key={log.id} className="flex items-center gap-3">
                  <div
                    className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-sage/35 text-sage-foreground"
                    aria-hidden="true"
                  >
                    <Utensils className="size-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-foreground">{log.mealName}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {log.dateLabel} · {log.amount.toLowerCase()}
                    </p>
                  </div>
                  <span className="text-base" title={log.reaction}>
                    {reactionEmoji[log.reaction]}
                  </span>
                </div>
              ))}
            </div>
            <Link
              to="/log-meal"
              className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline underline-offset-2"
            >
              Log the latest meal <ArrowRight className="size-3" />
            </Link>
          </Card>
        </div>
      </div>
    </div>
  );
}
