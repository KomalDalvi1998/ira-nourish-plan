import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpen,
  CalendarCheck,
  ClipboardList,
  MessageCircleHeart,
  ShoppingBasket,
} from "lucide-react";

import { PageHeader } from "@/components/page-header";
import { Card, SectionTitle } from "@/components/kit";
import { InsightCard, MealCard, ReminderRow, TipCard } from "@/components/cards";
import { useOpenSidebar } from "./__root";
import { useApp } from "@/lib/store";
import { dailyTip, homeInsight, todaysPlan, trackingStats } from "@/lib/demo-data";
import { cn } from "@/lib/utils";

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
  const { baby, mealLogs, reminders } = useApp();
  const todaysReminders = reminders.filter((r) => ["r1", "r2"].includes(r.id));

  return (
    <div>
      <PageHeader
        title={`Good morning, ${baby.parentName}!`}
        subtitle={`Here's what I've planned for ${baby.name} · ${todaysPlan.dateLabel}`}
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
            <div className="space-y-3">
              {todaysPlan.meals.map((meal) => (
                <MealCard key={meal.id} meal={meal} />
              ))}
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
              sub={`${trackingStats.foodsIntroduced} foods introduced so far`}
              linkTo="/tracking"
              linkLabel="Tracking"
            />
            <div className="flex items-end justify-between gap-2">
              {trackingStats.weeklyVariety.map((d, i) => (
                <div key={d.day} className="flex flex-1 flex-col items-center gap-1.5">
                  <span className="text-[10px] font-bold text-muted-foreground">{d.foods}</span>
                  <div
                    className={cn(
                      "w-full max-w-9 rounded-t-lg",
                      i === trackingStats.weeklyVariety.length - 2 ? "bg-primary" : "bg-sage"
                    )}
                    style={{ height: `${d.foods * 12 + 10}px` }}
                  />
                  <span className="text-[10px] font-semibold text-muted-foreground">{d.day}</span>
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              Six different foods on Tuesday — a lovely spread. I'll keep rotating so {baby.name}{" "}
              never eats the same day twice.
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
                <ReminderRow key={r.id} reminder={r} />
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
                  <img
                    src={log.image}
                    alt={log.mealName}
                    width={768}
                    height={768}
                    loading="lazy"
                    className="size-10 rounded-xl object-cover"
                  />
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
