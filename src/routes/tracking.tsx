import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Heart,
  LineChart,
  Route as RouteIcon,
  Salad,
  Plus,
  Sparkles,
  ThumbsDown,
  UtensilsCrossed,
  X,
} from "lucide-react";

import { PageHeader } from "@/components/page-header";
import { Card, Chip, Disclaimer, ProgressBar, SectionTitle } from "@/components/kit";
import { StatCard } from "@/components/cards";
import { useOpenSidebar } from "./__root";
import { useApp } from "@/lib/store";
import { acceptanceByMeal, foodJourney, trackingStats } from "@/lib/demo-data";
import { buildObservations } from "@/lib/ai/personalization";
import {
  derivedGlance,
  derivedStats,
  exploringRecords,
  foodRecords,
  lovedRecords,
  mealSlot,
  reactionLabel,
  varietyBreakdown,
  type FoodRecord,
} from "@/lib/tracking-details";
import type { MealLog } from "@/lib/types";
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
  validateSearch: (search: Record<string, unknown>): { logged?: string } =>
    typeof search["logged"] === "string" ? { logged: search["logged"] } : {},
  component: TrackingPage,
});

type DetailView = "meals" | "introduced" | "loved" | "exploring" | "variety";

const detailTitles: Record<DetailView, { title: string; sub: string }> = {
  meals: { title: "Meal History", sub: "Every meal you've logged, newest first" },
  introduced: { title: "Foods Introduced", sub: "Everything that has met a spoon so far" },
  loved: { title: "Loved Foods", sub: "The ones that reliably land" },
  exploring: { title: "Foods Still Exploring", sub: "Not a favourite yet — we'll try again gently" },
  variety: { title: "Variety Breakdown", sub: "What the variety indicator is made of" },
};

function BackToTracking({ onBack }: { onBack: () => void }) {
  return (
    <button
      type="button"
      onClick={onBack}
      className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5 text-[11px] font-bold text-muted-foreground transition hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      <ArrowLeft className="size-3" /> Back to Tracking
    </button>
  );
}

function FoodRow({ record, extra }: { record: FoodRecord; extra?: React.ReactNode }) {
  return (
    <Link
      to="/food/$foodId"
      params={{ foodId: record.food.id }}
      className="flex items-center gap-3 rounded-xl border border-border bg-background p-3 transition hover:-translate-y-0.5 hover:shadow-soft"
    >
      <img
        src={record.food.image}
        alt={record.food.name}
        loading="lazy"
        className="size-12 shrink-0 rounded-lg object-cover"
      />
      <span className="min-w-0 flex-1">
        <span className="block text-xs font-bold text-foreground">{record.food.name}</span>
        <span className="block text-[10px] text-muted-foreground">
          First offered {record.introducedOn} · offered {record.tries}{" "}
          {record.tries === 1 ? "time" : "times"}
        </span>
        {extra}
        <span className="mt-0.5 block text-[10px] leading-relaxed text-muted-foreground/90">
          {record.note}
        </span>
      </span>
      <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
    </Link>
  );
}

function MealLogDetail({ log, onBack }: { log: MealLog; onBack: () => void }) {
  return (
    <Card>
      <button
        type="button"
        onClick={onBack}
        className="mb-4 inline-flex items-center gap-1.5 text-[11px] font-bold text-muted-foreground transition hover:text-foreground"
      >
        <ArrowLeft className="size-3" /> Back to Meal History
      </button>
      <div className="flex gap-4">
        <img src={log.image} alt={log.mealName} className="size-24 rounded-xl object-cover" />
        <div className="min-w-0">
          <h2 className="text-base font-extrabold text-foreground">{log.mealName}</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {log.dateLabel} · {log.timeLabel} · {mealSlot(log.timeLabel)}
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <Chip tone="sage">{log.amount}</Chip>
            <Chip tone={log.reaction === "loved" ? "blush" : log.reaction === "okay" ? "honey" : "lavender"}>
              {reactionLabel[log.reaction] ?? log.reaction}
            </Chip>
          </div>
        </div>
      </div>
      <div className="mt-4 space-y-3">
        <div>
          <p className="text-[11px] font-bold text-foreground">Observations</p>
          <p className="text-xs text-muted-foreground">
            {log.feelings.length ? log.feelings.join(", ") : "Nothing noted"}
          </p>
        </div>
        {log.physicalReactions?.length ? (
          <div>
            <p className="text-[11px] font-bold text-foreground">Physical reactions</p>
            <p className="text-xs text-muted-foreground">{log.physicalReactions.join(", ")}</p>
          </div>
        ) : null}
        {log.notes ? (
          <div>
            <p className="text-[11px] font-bold text-foreground">Your notes</p>
            <p className="text-xs leading-relaxed text-muted-foreground">{log.notes}</p>
          </div>
        ) : null}
      </div>
      <Disclaimer className="mt-4" />
    </Card>
  );
}

function DetailPanel({
  view,
  onBack,
  openSidebar,
  initialLog,
}: {
  view: DetailView;
  onBack: () => void;
  openSidebar: () => void;
  initialLog?: MealLog | null;
}) {
  const { mealLogs } = useApp();
  const [openLog, setOpenLog] = useState<MealLog | null>(initialLog ?? null);
  const meta = detailTitles[view];
  const stats = derivedStats(mealLogs);
  const variety = varietyBreakdown(stats.weeklyVariety);

  return (
    <div>
      <PageHeader title={meta.title} subtitle={meta.sub} onOpenMenu={openSidebar} />
      <BackToTracking onBack={onBack} />

      {view === "meals" ? (
        openLog ? (
          <MealLogDetail log={openLog} onBack={() => setOpenLog(null)} />
        ) : (
          <Card>
            <SectionTitle
              icon={UtensilsCrossed}
              title="Logged meals"
              sub={`${mealLogs.length} recent records · ${stats.mealsLogged} logged in total`}
            />
            <div className="space-y-2.5">
              {mealLogs.map((log) => (
                <button
                  key={log.id}
                  type="button"
                  onClick={() => setOpenLog(log)}
                  className="flex w-full items-center gap-3 rounded-xl border border-border bg-background p-3 text-left transition hover:-translate-y-0.5 hover:shadow-soft"
                >
                  <img src={log.image} alt="" className="size-12 shrink-0 rounded-lg object-cover" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-bold text-foreground">{log.mealName}</span>
                    <span className="block text-[10px] text-muted-foreground">
                      {log.dateLabel} · {log.timeLabel} · {mealSlot(log.timeLabel)}
                    </span>
                    <span className="block text-[10px] text-muted-foreground">
                      Ate {log.amount.toLowerCase()} · {reactionLabel[log.reaction] ?? log.reaction}
                      {log.feelings.length ? ` · ${log.feelings.join(", ")}` : ""}
                    </span>
                    {log.notes ? (
                      <span className="mt-0.5 block text-[10px] italic text-muted-foreground/90">
                        “{log.notes}”
                      </span>
                    ) : null}
                  </span>
                  <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
                </button>
              ))}
            </div>
          </Card>
        )
      ) : null}

      {view === "introduced" || view === "loved" || view === "exploring" ? (
        <Card>
          <SectionTitle
            icon={view === "loved" ? Heart : view === "exploring" ? Sparkles : Salad}
            title={
              view === "loved"
                ? "Foods marked “Loved it”"
                : view === "exploring"
                  ? "Still warming up to these"
                  : "Foods offered so far"
            }
            sub={
              view === "exploring"
                ? "Paused, not abandoned — most babies accept a food within 8–10 calm exposures."
                : "Tap any food to open its full details"
            }
          />
          <div className="grid gap-2.5 sm:grid-cols-2">
            {(view === "loved"
              ? lovedRecords(mealLogs)
              : view === "exploring"
                ? exploringRecords(mealLogs)
                : foodRecords(mealLogs)
            ).map((r) => (
              <FoodRow
                key={r.food.id}
                record={r}
                extra={
                  <span className="mt-0.5 block text-[10px] font-semibold text-sage-foreground">
                    {view === "loved"
                      ? `Loved on ${Math.max(1, Math.round(r.tries * 0.8))} of ${r.tries} offers`
                      : view === "exploring"
                        ? `Latest: ${r.latestLog ? `${r.latestLog.dateLabel} — not a favourite yet` : "Not a favourite yet"}`
                        : `Latest response: ${r.latestLog ? (reactionLabel[r.latestLog.reaction] ?? r.latestLog.reaction) : (reactionLabel[r.verdict] ?? "Newly introduced")}`}
                  </span>
                }
              />
            ))}
          </div>
          <Disclaimer className="mt-4" />
        </Card>
      ) : null}

      {view === "variety" ? (
        <div className="space-y-5">
          <Card>
            <SectionTitle
              icon={Sparkles}
              title={`Variety score · ${stats.varietyScore}%`}
              sub="This is a simple feeding-variety indicator based on the foods logged in this period."
            />
            <p className="text-xs leading-relaxed text-muted-foreground">
              It simply compares how many different foods were offered this week against a gentle
              aim of about six different foods a day. A lower number isn't a problem — it just
              means the week leaned on a few reliable favourites.
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: "Foods offered", value: variety.offered, sub: "across the week" },
                { label: "Different foods", value: variety.distinct, sub: "unique this period" },
                { label: "Repeat servings", value: variety.repeated, sub: "familiar favourites" },
                { label: "Newly introduced", value: foodJourney.week.newFoods.length, sub: "this week" },
              ].map((s) => (
                <div key={s.label} className="rounded-xl bg-muted p-3.5">
                  <p className="text-lg font-extrabold text-foreground">{s.value}</p>
                  <p className="text-[11px] font-bold text-foreground">{s.label}</p>
                  <p className="text-[10px] text-muted-foreground">{s.sub}</p>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <SectionTitle icon={LineChart} title="Day by day" sub="Different foods offered each day" />
            <div className="flex items-end justify-between gap-2">
              {stats.weeklyVariety.map((d) => (
                <div key={d.day} className="flex flex-1 flex-col items-center gap-1.5">
                  <span className="text-[10px] font-bold text-muted-foreground">{d.foods}</span>
                  <div
                    className={cn(
                      "w-full max-w-12 rounded-t-lg",
                      d.foods >= 5 ? "bg-primary" : "bg-sage"
                    )}
                    style={{ height: `${d.foods * 16 + 12}px` }}
                  />
                  <span className="text-[10px] font-semibold text-muted-foreground">{d.day}</span>
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
              Busiest day: {variety.peak.day} with {variety.peak.foods} foods. Quietest:{" "}
              {variety.quietest.day} with {variety.quietest.foods}.
            </p>
          </Card>

          <Card>
            <SectionTitle title="How this demo score was worked out" />
            <p className="text-xs leading-relaxed text-muted-foreground">
              {variety.offered} food servings were logged this week against a gentle aim of{" "}
              {variety.target} ({stats.weeklyVariety.length} days × 6 foods), which lands at{" "}
              {stats.varietyScore}%. It is an everyday feeding indicator, not a nutritional
              or medical assessment.
            </p>
            <Disclaimer className="mt-4" />
          </Card>
        </div>
      ) : null}
    </div>
  );
}

function TrackingPage() {
  const openSidebar = useOpenSidebar();
  const navigate = useNavigate();
  const { baby, mealLogs } = useApp();
  const { logged } = Route.useSearch();
  const observations = buildObservations(mealLogs);
  const [period, setPeriod] = useState<"week" | "month" | "all">("week");
  const [detail, setDetail] = useState<DetailView | null>(null);
  const [openLog, setOpenLog] = useState<MealLog | null>(null);
  const [bannerFor, setBannerFor] = useState<string | undefined>(logged);
  const journey = foodJourney[period];

  // All numbers below are recalculated from the meal-log collection.
  const stats = derivedStats(mealLogs);
  const glance = derivedGlance(mealLogs);
  const justLogged = useMemo(
    () => (logged ? mealLogs.find((l) => l.id === logged) : undefined),
    [logged, mealLogs]
  );

  useEffect(() => setBannerFor(logged), [logged]);

  const dismissBanner = () => {
    setBannerFor(undefined);
    navigate({ to: "/tracking", search: {}, replace: true });
  };

  const showLog = (log: MealLog) => {
    setOpenLog(log);
    setDetail("meals");
  };

  if (detail) {
    return (
      <DetailPanel
        view={detail}
        onBack={() => {
          setDetail(null);
          setOpenLog(null);
        }}
        openSidebar={openSidebar}
        initialLog={openLog}
      />
    );
  }

  return (
    <div>
      <PageHeader
        title="Tracking"
        subtitle={`${baby.name}'s feeding journey — the calm, big-picture view`}
        onOpenMenu={openSidebar}
      />

      {/* Save confirmation — temporary and dismissible */}
      {bannerFor && justLogged ? (
        <div className="mb-5 flex items-start gap-3 rounded-2xl border border-primary/40 bg-sage/60 p-4">
          <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Check className="size-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-extrabold text-sage-foreground">
              Meal logged &amp; tracking updated
            </p>
            <p className="mt-0.5 text-[11px] leading-relaxed text-sage-foreground/90">
              {justLogged.mealName} was added to {baby.name}'s feeding history.
            </p>
            <p className="mt-1 text-[11px] font-bold text-sage-foreground">
              {justLogged.amount} · {reactionLabel[justLogged.reaction] ?? justLogged.reaction}
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => showLog(justLogged)}
                className="rounded-full bg-primary px-3 py-1.5 text-[11px] font-bold text-primary-foreground transition hover:opacity-90"
              >
                View details
              </button>
              <Link
                to="/log-meal"
                className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-3 py-1.5 text-[11px] font-bold text-foreground transition hover:bg-muted"
              >
                <Plus className="size-3" /> Log another
              </Link>
            </div>
          </div>
          <button
            type="button"
            onClick={dismissBanner}
            aria-label="Dismiss"
            className="rounded-full p-1 text-sage-foreground/70 transition hover:text-sage-foreground"
          >
            <X className="size-3.5" />
          </button>
        </div>
      ) : null}

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
        <StatCard
          icon={UtensilsCrossed}
          tone="sage"
          value={stats.mealsLogged}
          label="Meals logged"
          onClick={() => setDetail("meals")}
        />
        <StatCard
          icon={Salad}
          tone="honey"
          value={stats.foodsIntroduced}
          label="Foods introduced"
          onClick={() => setDetail("introduced")}
        />
        <StatCard
          icon={Heart}
          tone="blush"
          value={stats.foodsLoved}
          label="Foods loved"
          onClick={() => setDetail("loved")}
        />
        <StatCard
          icon={ThumbsDown}
          tone="lavender"
          value={stats.foodsDisliked}
          label="Refused (for now)"
          actionLabel="Still exploring"
          onClick={() => setDetail("exploring")}
        />
        <StatCard
          icon={Sparkles}
          tone="sky"
          value={`${stats.varietyScore}%`}
          label="Variety score"
          onClick={() => setDetail("variety")}
        />
      </div>


      {/* Feeding at a glance */}
      <Card className="mt-5">
        <SectionTitle title="Feeding at a glance" sub="The week in four numbers" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {glance.map((g) => (
            <div key={g.label} className="rounded-xl bg-muted p-3.5">
              <p className="text-lg font-extrabold text-foreground">{g.value}</p>
              <p className="text-[11px] font-bold text-foreground">{g.label}</p>
              <p className="text-[10px] text-muted-foreground">{g.sub}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* Recent meal logs */}
      <Card className="mt-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <SectionTitle
            icon={UtensilsCrossed}
            title="Recent meal logs"
            sub="Newest first — tap any log for the full record"
            className="mb-0"
          />
          <Link
            to="/log-meal"
            className="inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1.5 text-[11px] font-bold text-primary-foreground transition hover:opacity-90"
          >
            <Plus className="size-3" /> Log another
          </Link>
        </div>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {mealLogs.slice(0, 6).map((log) => (
            <button
              key={log.id}
              type="button"
              onClick={() => showLog(log)}
              className={cn(
                "flex w-full items-center gap-3 rounded-xl border p-3 text-left transition hover:-translate-y-0.5 hover:shadow-soft",
                log.id === logged ? "border-primary bg-sage/50" : "border-border bg-background"
              )}
            >
              <img src={log.image} alt="" className="size-12 shrink-0 rounded-lg object-cover" />
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1.5">
                  <span className="truncate text-xs font-bold text-foreground">{log.mealName}</span>
                  {log.id === logged ? (
                    <span className="shrink-0 rounded-full bg-primary px-1.5 py-0.5 text-[9px] font-bold text-primary-foreground">
                      Just added
                    </span>
                  ) : null}
                </span>
                <span className="block text-[10px] text-muted-foreground">
                  {log.dateLabel} · {log.timeLabel} · {mealSlot(log.timeLabel)}
                </span>
                <span className="block text-[10px] text-muted-foreground">
                  Ate {log.amount.toLowerCase()} · {reactionLabel[log.reaction] ?? log.reaction}
                  {log.feelings.length ? ` · ${log.feelings.join(", ")}` : ""}
                </span>
              </span>
              <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
            </button>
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
              {stats.weeklyVariety.map((d, i) => (
                <div key={d.day} className="flex flex-1 flex-col items-center gap-1.5">
                  <span className="text-[10px] font-bold text-muted-foreground">{d.foods}</span>
                  <div
                    className={cn(
                      "w-full max-w-12 rounded-t-lg",
                      i === stats.weeklyVariety.length - 1 && stats.sessionCount > 0
                        ? "bg-primary"
                        : i === stats.weeklyVariety.length - 2
                          ? "bg-primary"
                          : "bg-sage"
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
