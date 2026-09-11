/**
 * Shared content cards: meals, foods, tips, insights, reminders, stats.
 */
import { Link } from "@tanstack/react-router";
import { ArrowRight, Check, Clock3, HeartHandshake, Lightbulb, Sparkles, Utensils} from "lucide-react";
import type { ComponentType } from "react";

import { cn } from "@/lib/utils";
import type { DailyTip, Food, IraInsight, Meal, Reminder } from "@/lib/types";
import { reminderWhen } from "@/lib/reminders";
import { Card, Chip, IconBadge, TagList } from "./kit";
import { useApp } from "@/lib/store";
import babyMealIllustration from "@/assets/meal-cards/baby-meal-illustration.png";
import chefBadgeIllustration from "@/assets/meal-cards/chef-badge.png";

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
  const mealSource =
    (meal as Meal & { source?: "ira" | "you" }).source === "you"
      ? "you"
      : "ira";

  const isUserAdded = mealSource === "you";
  const sourceLabel = isUserAdded ? "Added by you" : "From Ira's Meal Library";

  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-[26px] border bg-card shadow-soft transition duration-200 hover:-translate-y-0.5 hover:shadow-lift",
        isUserAdded ? "border-blush/70" : "border-sage/60",
        className,
      )}
    >
      <Link
        to="/meal/$mealId"
        params={{ mealId: meal.id }}
        className="grid min-h-[230px] grid-cols-[36%_64%] overflow-hidden sm:min-h-[245px]"
      >
        {/* Illustration panel */}
        <div
          className={cn(
            "relative flex min-h-full items-end justify-center overflow-hidden px-2",
            isUserAdded ? "bg-blush/35" : "bg-sage/35",
          )}
        >
          <img
            src={babyMealIllustration}
            alt=""
            aria-hidden="true"
            width={1277}
            height={1231}
            className="absolute bottom-0 left-1/2 h-[92%] w-auto max-w-[96%] -translate-x-1/2 object-contain object-bottom mix-blend-multiply"
          />
        </div>

        {/* Recipe information */}
        <div className="relative flex min-w-0 flex-col justify-between p-4 sm:p-5">
          <div>
            <div className="flex items-start justify-between gap-2">
              <span
                className={cn(
                  "inline-flex max-w-full items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-extrabold leading-none",
                  isUserAdded
                    ? "bg-blush text-blush-foreground"
                    : "bg-sage text-sage-foreground",
                )}
              >
                <span aria-hidden="true" className="text-sm leading-none">
                  {isUserAdded ? "★" : "🍃"}
                </span>
                <span className="truncate">{sourceLabel}</span>
              </span>

              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-card/95 px-2.5 py-1.5 text-[10px] font-bold text-muted-foreground shadow-soft">
                <Clock3 className="size-3" />
                {meal.time}
              </span>
            </div>

            <img
              src={chefBadgeIllustration}
              alt=""
              aria-hidden="true"
              width={1254}
              height={1254}
              className="pointer-events-none absolute right-3 top-12 size-14 object-contain opacity-95 sm:size-16"
            />

            <div className="pr-12 pt-5 sm:pt-6">
              <h3 className="text-[18px] font-extrabold leading-tight text-foreground sm:text-[20px]">
                {meal.name}
              </h3>

              <p className="mt-1.5 text-xs font-semibold text-primary">
                {meal.ageLabel} <span className="mx-1.5">•</span> {meal.type}
              </p>

              {meal.tags.length > 0 ? (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {meal.tags.slice(0, 2).map((tag) => (
                    <Chip key={`${meal.id}-${tag.label}`} tone={tag.tone}>
                      {tag.label}
                    </Chip>
                  ))}
                </div>
              ) : null}

              {showWhy && meal.why[0] ? (
                <div className="mt-3 rounded-2xl bg-cream/70 p-2.5">
                  <p className="text-[10px] leading-relaxed text-cream-foreground">
                    <span className="font-extrabold">Why Ira chose this: </span>
                    {meal.why[0]}
                  </p>
                </div>
              ) : null}
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 text-xs font-extrabold text-primary">
              View recipe <ArrowRight className="size-3.5" />
            </span>

            {onChange ? (
              <button
                type="button"
                onClick={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  onChange();
                }}
                className="text-[11px] font-semibold text-muted-foreground transition hover:text-foreground"
              >
                Change meal
              </button>
            ) : null}
          </div>
        </div>
      </Link>
    </div>
  );
}

/* -------------------------------- Food card ------------------------------- */

export function FoodCard({
  food,
  featured = false,
}: {
  food: Food;
  featured?: boolean;
}) {
  const historyLabel = food.history
    ? food.history.verdict === "loved"
      ? "Loved"
      : food.history.verdict === "disliked"
        ? "Needs another try"
        : "Tried"
    : "Not tried yet";

  const historyTone =
    food.history?.verdict === "loved"
      ? "sage"
      : food.history?.verdict === "disliked"
        ? "blush"
        : "lavender";

  return (
    <Link
      to="/food/$foodId"
      params={{ foodId: food.id }}
      className={cn(
        "group block overflow-hidden rounded-[28px] border border-border bg-card shadow-soft transition duration-200 hover:-translate-y-0.5 hover:shadow-lift",
        featured && "sm:flex",
      )}
    >
      {/* Image / visual area */}
      <div
        className={cn(
          "relative overflow-hidden bg-cream/55",
          featured ? "sm:w-2/5" : "",
        )}
      >
        <div
          className={cn(
            "flex items-center justify-center",
            featured ? "h-52 sm:h-full" : "h-52",
          )}
        >
          {food.image ? (
            <img
              src={food.image}
              alt={food.name}
              width={768}
              height={768}
              loading="lazy"
              className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
            />
          ) : (
            <div className="flex size-24 items-center justify-center rounded-full bg-sage/25 text-sage-foreground">
              <Utensils className="size-9" />
            </div>
          )}
        </div>

        <span className="absolute right-4 top-4 rounded-full bg-sage px-3.5 py-2 text-[11px] font-extrabold text-sage-foreground shadow-soft">
          {food.ageFrom}
        </span>
      </div>

      {/* Information area */}
      <div className="min-w-0 flex-1 bg-card p-5 sm:p-6">
        <h3 className="text-lg font-extrabold leading-tight text-foreground group-hover:text-primary">
          {food.name}
        </h3>

        <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">
          {food.tagline}
        </p>

        <p className="mt-4 text-sm font-bold text-muted-foreground">
          {food.category}
        </p>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {food.history ? (
            <Chip tone={historyTone}>{historyLabel}</Chip>
          ) : null}

          {food.tags.slice(0, 2).map((tag) => (
            <Chip key={`${food.id}-${tag.label}`} tone={tag.tone}>
              {tag.label}
            </Chip>
          ))}
        </div>

        <div className="mt-6 flex items-center justify-between gap-3">
          <span className="text-sm font-extrabold text-primary">
            Explore food
          </span>
          <ArrowRight className="size-4 text-primary transition group-hover:translate-x-0.5" />
        </div>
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

export function ReminderRow({
  reminder,
  onToggle,
}: {
  reminder: Reminder;
  onToggle?: (id: string) => void;
}) {
  const { toggleReminder } = useApp();
  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-xl border border-border bg-card p-3 transition",
        reminder.done && "opacity-60"
      )}
    >
      <button
        onClick={() => {
  if (onToggle) {
    onToggle(reminder.id);
  } else {
    void toggleReminder(reminder.id);
  }
}}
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
