import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen, Clock3, Lightbulb, Sprout } from "lucide-react";
import { useState } from "react";

import { PageHeader } from "@/components/page-header";
import { Card, SectionTitle, Chip, IconBadge } from "@/components/kit";
import { TipCard, IraNote } from "@/components/cards";
import { useOpenSidebar } from "./__root";
import { useApp } from "@/lib/store";
import { dailyTip, tipsLibrary, knowledgeCorner, seasonalFoods, tipCategories } from "@/lib/demo-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/daily-tips")({
  head: () => ({
    meta: [
      { title: "Daily Tips — Ira" },
      { name: "description", content: "One gentle feeding insight a day, personalized for your baby." },
      { property: "og:title", content: "Daily Tips — Ira" },
      { property: "og:description", content: "One gentle feeding insight a day, personalized for your baby." },
    ],
  }),
  component: DailyTipsPage,
});

function DailyTipsPage() {
  const openSidebar = useOpenSidebar();
  const { baby } = useApp();
  const [category, setCategory] = useState("All");

  const filtered =
    category === "All" ? tipsLibrary : tipsLibrary.filter((t) => t.tag === category);

  return (
    <div>
      <PageHeader
        title="Daily Tips"
        subtitle="Small learnings, one day at a time"
        onOpenMenu={openSidebar}
      />

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          {/* Today's focus hero */}
          <Card className="relative overflow-hidden border-sage bg-primary-soft/50">
            <div className="flex items-start gap-4">
              <IconBadge tone="sage" icon={Sprout} className="size-11 rounded-2xl" />
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wide text-sage-foreground/70">
                  Today's focus
                </p>
                <h2 className="mt-1 text-lg font-extrabold tracking-tight text-foreground">
                  Variety is {baby.name}'s quiet superpower
                </h2>
                <p className="mt-1.5 max-w-lg text-xs leading-relaxed text-muted-foreground">
                  At {baby.ageLabel}, every new texture and flavour is building a flexible eater for
                  life. This week's plan rotates six different foods — no pressure, no force-feeding,
                  just gentle, repeated exposure wrapped in things she already loves.
                </p>
                <Link
                  to="/todays-plan"
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline underline-offset-2"
                >
                  See today's plan <ArrowRight className="size-3" />
                </Link>
              </div>
            </div>
          </Card>

          {/* Tip of the day */}
          <TipCard tip={dailyTip} />

          {/* Feeding tips grid */}
          <Card>
            <SectionTitle icon={Lightbulb} title="Feeding tips" sub="Bite-sized guidance for this stage" />
            <div className="mb-4 flex flex-wrap gap-1.5">
              {tipCategories.map((c) => (
                <button
                  key={c}
                  onClick={() => setCategory(c)}
                  className={cn(
                    "rounded-full px-3 py-1.5 text-[11px] font-bold transition",
                    category === c
                      ? "bg-primary text-primary-foreground shadow-soft"
                      : "bg-muted text-muted-foreground hover:text-foreground"
                  )}
                >
                  {c}
                </button>
              ))}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {filtered.map((t) => (
                <div key={t.id} className="rounded-2xl border border-border bg-background p-4">
                  <Chip tone="honey" className="mb-2">{t.tag}</Chip>
                  <h3 className="text-sm font-bold text-foreground">{t.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{t.body}</p>
                </div>
              ))}
              {!filtered.length ? (
                <p className="col-span-full text-xs text-muted-foreground">
                  No tips in this category yet — more arrive as {baby.name} grows.
                </p>
              ) : null}
            </div>
          </Card>

          {/* Knowledge corner */}
          <Card>
            <SectionTitle icon={BookOpen} title="Knowledge corner" sub="Deeper reads for quiet moments" />
            <div className="space-y-2">
              {knowledgeCorner.map((a) => (
                <Link
                  key={a.id}
                  to="/daily-tips/$articleId"
                  params={{ articleId: a.id }}
                  className="flex items-center gap-3 rounded-xl border border-border bg-background p-3.5 transition hover:bg-muted"
                >
                  <IconBadge tone="lavender" icon={BookOpen} className="size-8" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-foreground">{a.title}</p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-muted-foreground">
                      <span>{a.tag}</span>
                      <span aria-hidden>·</span>
                      <Clock3 className="size-3" /> {a.minutes} min read
                    </p>
                  </div>
                  <ArrowRight className="size-4 shrink-0 text-muted-foreground" />
                </Link>
              ))}
            </div>
          </Card>
        </div>

        {/* Right rail */}
        <div className="space-y-5">
          <IraNote>
            I pick each day's tip from where {baby.name} actually is — her stage, this week's new
            foods, and what you've logged. Nothing generic, nothing overwhelming: one small idea at a
            time.
          </IraNote>

          <Card>
            <SectionTitle title="In season now" sub="Lovely first foods this time of year" />
            <div className="grid grid-cols-2 gap-2">
              {seasonalFoods.map((f) => (
                <div
                  key={f.name}
                  className="flex items-center gap-2 rounded-xl border border-border bg-background p-3"
                >
                  <span className="text-xl">{f.emoji}</span>
                  <span className="text-xs font-bold text-foreground">{f.name}</span>
                </div>
              ))}
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
              Ask me before trying any of these — I'll check them against {baby.name}'s stage and
              history first.
            </p>
          </Card>

          <Link
            to="/ask-ira"
            className="block rounded-2xl border border-border bg-card p-4 text-center text-xs font-semibold text-primary shadow-soft transition hover:shadow-lift"
          >
            Have a specific question? Ask Ira →
          </Link>
        </div>
      </div>
    </div>
  );
}
