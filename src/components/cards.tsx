/**
 * Shared content cards: meals, foods, tips, insights, reminders, stats.
 */
import { Link } from "@tanstack/react-router";
import { ArrowRight, Check, Clock3, HeartHandshake, Lightbulb, Sparkles } from "lucide-react";
import type { ComponentType } from "react";

import { cn } from "@/lib/utils";
import type { DailyTip, Food, IraInsight, Meal, Reminder } from "@/lib/types";
import { reminderWhen } from "@/lib/reminders";
import { Card, Chip, IconBadge, TagList } from "./kit";
import { useApp } from "@/lib/store";

/* -------------------------------- Meal card ------------------------------- */

export function MealCard({
  meal,
  showWhy = false,
  onChange,
  className,
}: {
  meal: Meal;
  showWhy?: boolean;
  onChange?: () => void;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex gap-4 rounded-2xl border border-border bg-card p-4 shadow-soft transition hover:shadow-lift",
        className
      )}
    >
      <Link
        to="/meal/$mealId"
        params={{ mealId: meal.id }}
        className="relative shrink-0 overflow-hidden rounded-xl"
      >
        <img
          src={meal.image}
          alt={meal.name}
          width={768}
          height={768}
          loading="lazy"
          className="size-24 rounded-xl object-cover sm:size-28"
        />
        <span className="absolute left-1.5 top-1.5 rounded-full bg-card/90 px-2 py-0.5 text-[10px] font-bold capitalize text-foreground">
          {meal.type}
        </span>
      </Link>

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div>
            <Link
              to="/meal/$mealId"
              params={{ mealId: meal.id }}
              className="text-sm font-bold text-foreground hover:text-primary"
            >
              {meal.name}
            </Link>
            <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
              <Clock3 className="size-3" /> {meal.time} · {meal.texture}
            </p>
          </div>
        </div>

        <div className="mt-2">
          <TagList tags={meal.tags} />
        </div>

        {showWhy ? (
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
            <span className="font-semibold text-sage-foreground">Why this: </span>
            {meal.why[0]}
          </p>
        ) : null}

        <div className="mt-3 flex items-center gap-3">
          <Link
            to="/meal/$mealId"
            params={{ mealId: meal.id }}
            className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline underline-offset-2"
          >
            Meal details <ArrowRight className="size-3" />
          </Link>
          {onChange ? (
            <button
              onClick={onChange}
              className="text-xs font-semibold text-muted-foreground transition hover:text-foreground"
            >
              Change meal
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------- Food card ------------------------------- */

export function FoodCard({ food, featured = false }: { food: Food; featured?: boolean }) {
  return (
    <Link
      to="/food/$foodId"
      params={{ foodId: food.id }}
      className={cn(
        "group overflow-hidden rounded-2xl border border-border bg-card shadow-soft transition hover:-translate-y-0.5 hover:shadow-lift",
        featured && "sm:flex"
      )}
    >
      <div className={cn("overflow-hidden", featured ? "sm:w-2/5" : "")}>
        <img
          src={food.image}
          alt={food.name}
          width={768}
          height={768}
          loading="lazy"
          className={cn(
            "w-full object-cover transition duration-300 group-hover:scale-105",
            featured ? "h-40 sm:h-full" : "h-36"
          )}
        />
      </div>
      <div className="p-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-foreground">{food.name}</h3>
          <Chip tone="sage">{food.ageFrom}</Chip>
        </div>
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
          {food.tagline}
        </p>
        <p className="mt-2 text-[11px] font-semibold text-muted-foreground">{food.category}</p>
      </div>
    </Link>
  );
}

/* -------------------------------- Tip card -------------------------------- */

export function TipCard({ tip, className }: { tip: DailyTip; className?: string }) {
  return (
    <div className={cn("rounded-2xl border border-honey/60 bg-cream p-5", className)}>
      <div className="flex items-center gap-2">
        <IconBadge tone="honey" icon={Lightbulb} />
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wide text-cream-foreground/70">
            Ira's tip · {tip.tag}
          </p>
          <h3 className="text-sm font-bold text-cream-foreground">{tip.title}</h3>
        </div>
      </div>
      <p className="mt-3 text-xs leading-relaxed text-cream-foreground/90">{tip.body}</p>
    </div>
  );
}

/* ------------------------------ Insight card ------------------------------ */

export function InsightCard({
  insight,
  className,
}: {
  insight: IraInsight;
  className?: string;
}) {
  return (
    <div className={cn("rounded-2xl border border-lavender/70 bg-lavender/50 p-5", className)}>
      <div className="flex items-center gap-2">
        <IconBadge tone="lavender" icon={Sparkles} />
        <h3 className="text-sm font-bold text-lavender-foreground">{insight.title}</h3>
      </div>
      <p className="mt-3 text-xs leading-relaxed text-lavender-foreground/90">{insight.body}</p>
    </div>
  );
}

/* ------------------------------ Reminder row ------------------------------ */

const reminderTones: Record<string, string> = {
  sage: "bg-sage text-sage-foreground",
  honey: "bg-honey text-honey-foreground",
  lavender: "bg-lavender text-lavender-foreground",
  sky: "bg-sky text-sky-foreground",
  blush: "bg-blush text-blush-foreground",
  cream: "bg-cream text-cream-foreground",
  rose: "bg-rose text-rose-foreground",
};

export function ReminderRow({ reminder }: { reminder: Reminder }) {
  const { toggleReminder } = useApp();
  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-xl border border-border bg-card p-3 transition",
        reminder.done && "opacity-60"
      )}
    >
      <button
        onClick={() => toggleReminder(reminder.id)}
        aria-label={reminder.done ? "Mark not done" : "Mark done"}
        className={cn(
          "flex size-5 shrink-0 items-center justify-center rounded-md border border-border transition",
          reminder.done ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:bg-muted"
        )}
      >
        {reminder.done ? <Check className="size-3" /> : null}
      </button>
      <div className="min-w-0 flex-1">
        <p
          className={cn(
            "text-xs font-semibold text-foreground",
            reminder.done && "line-through"
          )}
        >
          {reminder.title}
        </p>
        <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
          {reminder.source === "ira" ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-lavender px-1.5 py-0.5 text-[9px] font-bold text-lavender-foreground">
              <Sparkles className="size-2.5" /> Ira suggested
            </span>
          ) : null}
          <span className="truncate">{reminder.sub}</span>
        </p>
      </div>
      <span
        className={cn(
          "shrink-0 rounded-full px-2 py-1 text-[10px] font-bold",
          reminderTones[reminder.tone] ?? reminderTones["sage"]
        )}
      >
        {reminderWhen(reminder)}
      </span>
    </div>
  );
}

/* -------------------------------- Stat card ------------------------------- */

export function StatCard({
  icon: Icon,
  tone,
  value,
  label,
  note,
  onClick,
  actionLabel = "View details",
}: {
  icon: ComponentType<{ className?: string }>;
  tone: "sage" | "honey" | "lavender" | "blush" | "sky" | "rose" | "cream";
  value: string | number;
  label: string;
  note?: string;
  onClick?: () => void;
  actionLabel?: string;
}) {
  const body = (
    <>
      <IconBadge tone={tone} icon={Icon} />
      <div className="min-w-0 text-left">
        <p className="text-lg font-extrabold leading-tight text-foreground">{value}</p>
        <p className="text-[11px] font-medium text-muted-foreground">{label}</p>
        {note ? <p className="text-[10px] text-muted-foreground/80">{note}</p> : null}
        {onClick ? (
          <p className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold text-primary">
            {actionLabel} <ArrowRight className="size-2.5 transition group-hover:translate-x-0.5" />
          </p>
        ) : null}
      </div>
    </>
  );

  if (!onClick) {
    return <Card className="flex items-center gap-3 p-4">{body}</Card>;
  }

  return (
    <button type="button" onClick={onClick} className="group text-left">
      <Card className="flex h-full cursor-pointer items-center gap-3 p-4 transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lift group-focus-visible:outline group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-primary">
        {body}
      </Card>
    </button>
  );
}


/* ----------------------------- Ira note (inline) --------------------------- */

export function IraNote({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex gap-3 rounded-2xl border border-lavender/70 bg-lavender/50 p-4", className)}>
      <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-lavender text-lavender-foreground">
        <HeartHandshake className="size-4" />
      </span>
      <p className="text-xs leading-relaxed text-lavender-foreground">{children}</p>
    </div>
  );
}
