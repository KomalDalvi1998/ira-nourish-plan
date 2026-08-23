import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Cake,
  Heart,
  HeartCrack,
  Pencil,
  Scale,
  ShieldCheck,
  Sparkles,
  Target,
  ThumbsUp,
  Wheat,
} from "lucide-react";

import { PageHeader } from "@/components/page-header";
import { Card, SectionTitle, Chip, Disclaimer } from "@/components/kit";
import { StatCard, IraNote } from "@/components/cards";
import { useOpenSidebar } from "./__root";
import { useApp } from "@/lib/store";
import { derivePreferences } from "@/lib/ai/personalization";
import { longAge, prettyDate } from "@/lib/baby";
import { foods, trackingStats } from "@/lib/demo-data";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Profile — Ira" },
      { name: "description", content: "Your baby's profile, stage, likes, dislikes and history." },
      { property: "og:title", content: "Profile — Ira" },
      { property: "og:description", content: "Your baby's profile, stage, likes, dislikes and history." },
    ],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  const openSidebar = useOpenSidebar();
  const { baby, mealLogs } = useApp();
  const prefs = derivePreferences(mealLogs);
  const introduced = foods.filter((f) => f.history && f.history.verdict !== "new");

  return (
    <div>
      <PageHeader
        title="Profile"
        subtitle={`Everything I remember about ${baby.name}`}
        onOpenMenu={openSidebar}
      />

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          {/* Identity header */}
          <Card>
            <div className="flex flex-wrap items-center gap-4">
              <img
                src={baby.avatar}
                alt={baby.name}
                width={512}
                height={512}
                className="size-20 rounded-3xl object-cover shadow-soft"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-extrabold tracking-tight text-foreground">{baby.name}</h2>
                  <Chip tone="sage">{baby.ageLabel}</Chip>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {baby.stage} · {baby.gender}
                  {baby.weightKg ? ` · ${baby.weightKg} kg` : ""}
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {baby.feedingGoals.map((g) => (
                    <Chip key={g} tone="lavender">{g}</Chip>
                  ))}
                </div>
              </div>
              <Link
                to="/settings"
                className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background px-3.5 py-2 text-xs font-semibold text-foreground transition hover:bg-muted"
              >
                <Pencil className="size-3.5" /> Edit
              </Link>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <div className="rounded-xl bg-muted p-3">
                <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">Born</p>
                <p className="mt-0.5 text-xs font-extrabold text-foreground">{prettyDate(baby.birthDate)}</p>
              </div>
              <div className="rounded-xl bg-muted p-3">
                <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">Age today</p>
                <p className="mt-0.5 text-xs font-extrabold text-foreground">{longAge(baby.birthDate)}</p>
              </div>
              <div className="rounded-xl bg-muted p-3">
                <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">Birth weight</p>
                <p className="mt-0.5 text-xs font-extrabold text-foreground">
                  {baby.birthWeightKg ? `${baby.birthWeightKg} kg` : "Not shared"}
                </p>
              </div>
              <div className="rounded-xl bg-muted p-3">
                <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">Foods tried</p>
                <p className="mt-0.5 text-xs font-extrabold text-foreground">{introduced.length} foods</p>
              </div>
            </div>
          </Card>

          {/* About */}
          <Card>
            <SectionTitle icon={Cake} title={`About ${baby.name}`} sub="The summary I plan from" />
            <p className="text-xs leading-relaxed text-muted-foreground">
              {baby.name} is {longAge(baby.birthDate)} old and comfortably into {baby.stage.toLowerCase()}.
              She has tried {introduced.length} foods so far, with breakfasts being her strongest meal.
              {" "}Her plan leans on {baby.likes.slice(0, 2).join(" and ").toLowerCase()} as familiar
              favourites while new foods arrive one at a time, in the morning, wrapped in something
              trusted.
            </p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              <Chip tone="sage"><Wheat className="size-3" /> {baby.stage}</Chip>
              <Chip tone="honey">{trackingStats.foodsIntroduced} foods introduced</Chip>
              <Chip tone="blush">{trackingStats.mealsLogged} meals logged</Chip>
            </div>
          </Card>

          {/* Preferences */}
          <Card>
            <SectionTitle icon={Heart} title={`${baby.name}'s preferences`} sub="Learned from every logged meal" />
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-sage bg-sage/40 p-4">
                <p className="flex items-center gap-1.5 text-xs font-bold text-sage-foreground">
                  <ThumbsUp className="size-3.5" /> Loves
                </p>
                <ul className="mt-2 space-y-1">
                  {[...new Set([...baby.likes, ...prefs.lovedMeals])].slice(0, 5).map((x) => (
                    <li key={x} className="text-xs text-foreground/80">• {x}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-2xl border border-honey/60 bg-honey/30 p-4">
                <p className="flex items-center gap-1.5 text-xs font-bold text-honey-foreground">
                  <Sparkles className="size-3.5" /> Learning to like
                </p>
                <ul className="mt-2 space-y-1">
                  {(prefs.okayMeals.length ? prefs.okayMeals : ["Ragi (plain)", "Carrot (plain)"]).slice(0, 5).map((x) => (
                    <li key={x} className="text-xs text-foreground/80">• {x}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-2xl border border-rose/60 bg-rose/40 p-4">
                <p className="flex items-center gap-1.5 text-xs font-bold text-rose-foreground">
                  <HeartCrack className="size-3.5" /> Not yet
                </p>
                <ul className="mt-2 space-y-1">
                  {[...new Set([...baby.dislikes, ...prefs.dislikedMeals])].slice(0, 5).map((x) => (
                    <li key={x} className="text-xs text-foreground/80">• {x}</li>
                  ))}
                </ul>
                <p className="mt-2 text-[10px] leading-relaxed text-rose-foreground/80">
                  Paused, not banned — I'll reintroduce these gently inside loved foods.
                </p>
              </div>
            </div>
          </Card>

          {/* Health & important info */}
          <Card>
            <SectionTitle icon={ShieldCheck} title="Health & important info" sub="What I watch out for in every plan" />
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3 rounded-xl border border-border bg-background p-3.5">
                <div>
                  <p className="text-xs font-bold text-foreground">Allergies</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {baby.allergies.length
                      ? baby.allergies.join(", ")
                      : "None known — new allergens are still introduced one at a time, in the morning, with you watching."}
                  </p>
                </div>
                <Chip tone={baby.allergies.length ? "rose" : "sage"}>
                  {baby.allergies.length ? "Flagged" : "All clear"}
                </Chip>
              </div>
              <div className="rounded-xl border border-border bg-background p-3.5">
                <p className="text-xs font-bold text-foreground">Introductions in progress</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Peanut powder — 2 tiny supervised tries so far, no reactions. Continuing in small
                  amounts, mornings only.
                </p>
              </div>
            </div>
            <Disclaimer className="mt-4" />
          </Card>
        </div>

        {/* Right rail */}
        <div className="space-y-5">
          <StatCard
            icon={Target}
            tone="lavender"
            value={`${Math.round(prefs.acceptanceRate * 100)}%`}
            label="meal acceptance"
            note="Across logged meals"
          />
          <StatCard
            icon={Scale}
            tone="sky"
            value={baby.weightKg ? `${baby.weightKg} kg` : "—"}
            label="current weight"
            note="For context only — growth checks belong with your pediatrician"
          />

          <Card>
            <SectionTitle title="Quick updates" sub="Keep me current as she grows" />
            <div className="space-y-2">
              {[
                { label: "Update age & stage", to: "/settings" },
                { label: "Adjust feeding goals", to: "/settings" },
                { label: "Review pantry", to: "/grocery" },
                { label: "See feeding journey", to: "/tracking" },
              ].map((a) => (
                <Link
                  key={a.label}
                  to={a.to}
                  className="block rounded-xl border border-border bg-background px-3.5 py-2.5 text-xs font-semibold text-foreground transition hover:bg-muted"
                >
                  {a.label}
                </Link>
              ))}
            </div>
          </Card>

          <IraNote>
            This profile is my memory of {baby.name} — every plan, reminder and answer starts here.
            Keep it current and I'll take care of the rest.
          </IraNote>
        </div>
      </div>
    </div>
  );
}
