import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Check, ClipboardList, ImagePlus, PartyPopper, X } from "lucide-react";
import { useMemo, useRef, useState } from "react";

import { PageHeader } from "@/components/page-header";
import { Card, PrimaryButton, SectionTitle } from "@/components/kit";
import { useOpenSidebar } from "./__root";
import { useApp } from "@/lib/store";
import { foods, todaysPlan, tomorrowsPlan } from "@/lib/demo-data";
import { cn } from "@/lib/utils";
import type { MealAmount, MealReaction } from "@/lib/types";

export const Route = createFileRoute("/log-meal")({
  head: () => ({
    meta: [
      { title: "Log Meal — Ira" },
      {
        name: "description",
        content: "Record how the meal went — Ira learns from every spoonful and adapts tomorrow's plan.",
      },
      { property: "og:title", content: "Log Meal — Ira" },
      {
        property: "og:description",
        content: "Record how the meal went — Ira learns from every spoonful and adapts tomorrow's plan.",
      },
    ],
  }),
  validateSearch: (search: Record<string, unknown>): { food?: string; meal?: string } => ({
    ...(typeof search["food"] === "string" ? { food: search["food"] } : {}),
    ...(typeof search["meal"] === "string" ? { meal: search["meal"] } : {}),
  }),
  component: LogMealPage,
});

const amounts: MealAmount[] = ["All of it", "Most of it", "Some", "A few bites"];

const reactions: Array<{ id: MealReaction; emoji: string; label: string; tone: string }> = [
  { id: "loved", emoji: "😊", label: "Loved it", tone: "border-primary bg-sage" },
  { id: "okay", emoji: "😐", label: "It was okay", tone: "border-honey-foreground/40 bg-honey" },
  { id: "disliked", emoji: "😕", label: "Didn't like it", tone: "border-rose-foreground/40 bg-rose" },
];

const feelingOptions = ["Happy & active", "A little fussy", "Sleepy after", "Turned away", "Played with food", "Nothing unusual"];

// Physical observations are tracked separately from mood — they feed the
// safety reviewer, not the taste profile.
const physicalOptions = ["None", "Rash or irritation", "Vomiting", "Loose stools", "Constipation", "Swelling"];

const concerningPhysical = physicalOptions.filter((o) => o !== "None");

function LogMealPage() {
  const openSidebar = useOpenSidebar();
  const navigate = useNavigate();
  const { baby, mealLogs, addMealLog } = useApp();
  const { food: foodId, meal: mealParam } = Route.useSearch();

  const mealOptions = useMemo(
    () => [...todaysPlan.meals, ...tomorrowsPlan.meals],
    []
  );

  /** Coming from a food or meal page, the right entry is pre-selected. */
  const prefillFood = foodId ? foods.find((f) => f.id === foodId) : undefined;
  const prefillMeal = useMemo(() => {
    if (mealParam) return mealOptions.find((m) => m.id === mealParam);
    if (!prefillFood) return undefined;
    const needle = prefillFood.name.toLowerCase();
    return mealOptions.find(
      (m) =>
        m.name.toLowerCase().includes(needle) ||
        m.ingredients.some((i) => i.name.toLowerCase().includes(needle))
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mealParam, foodId]);

  const [mealId, setMealId] = useState(prefillMeal?.id ?? mealOptions[0]?.id ?? "");
  const [amount, setAmount] = useState<MealAmount>("Most of it");
  const [reaction, setReaction] = useState<MealReaction>("loved");
  const [feelings, setFeelings] = useState<string[]>([]);
  const [physical, setPhysical] = useState<string[]>([]);
  const [notes, setNotes] = useState("");
  const [photo, setPhoto] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const selected = mealOptions.find((m) => m.id === mealId);
  const loggedToday = mealLogs.filter((l) => l.dateLabel === "Today").length;

  const toggleFeeling = (f: string) =>
    setFeelings((prev) => (prev.includes(f) ? prev.filter((x) => x !== f) : [...prev, f]));

  const togglePhysical = (p: string) =>
    setPhysical((prev) => {
      if (p === "None") return prev.includes("None") ? [] : ["None"];
      const withoutNone = prev.filter((x) => x !== "None");
      return withoutNone.includes(p)
        ? withoutNone.filter((x) => x !== p)
        : [...withoutNone, p];
    });

  const hasConcerningReaction = physical.some((p) => concerningPhysical.includes(p));

  const onPhoto = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPhoto(String(reader.result));
    reader.readAsDataURL(file);
  };

  const save = () => {
    if (!selected) return;
    addMealLog({
      id: `log-${Date.now()}`,
      mealName: selected.name,
      image: selected.image,
      dateLabel: "Today",
      timeLabel: selected.time,
      amount,
      reaction,
      feelings,
      ...(physical.length && !physical.includes("None") ? { physicalReactions: physical } : {}),
      ...(notes.trim() ? { notes: notes.trim() } : {}),
    });
    setSaved(true);
  };

  if (saved && selected) {
    return (
      <div>
        <PageHeader title="Log Meal" subtitle="Saved — thank you" onOpenMenu={openSidebar} />
        <Card className="flex flex-col items-center gap-4 py-12 text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-sage text-sage-foreground">
            <PartyPopper className="size-6" />
          </span>
          <div>
            <h2 className="text-lg font-bold text-foreground">Logged — I've made a note of it</h2>
            <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
              {reaction === "loved"
                ? `${baby.name} loved the ${selected.name.toLowerCase()} — I'll keep it in rotation and use it to carry new flavours.`
                : reaction === "okay"
                  ? `A quiet okay is useful too. I'll offer the ${selected.name.toLowerCase()} again in a slightly different form.`
                  : `Noted that the ${selected.name.toLowerCase()} didn't land. I'll pause it, and when it's time, reintroduce it hidden inside something ${baby.name} loves.`}
            </p>
          </div>

          {/* Summary of what was recorded */}
          <div className="w-full max-w-md space-y-2 rounded-2xl border border-border bg-background p-4 text-left">
            <div className="flex items-center gap-3">
              <img
                src={selected.image}
                alt={selected.name}
                width={768}
                height={768}
                className="size-10 rounded-xl object-cover"
              />
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-foreground">{selected.name}</p>
                <p className="text-[11px] text-muted-foreground">Today · {selected.time}</p>
              </div>
            </div>
            {[
              { label: "Acceptance", value: `${amount} · ${reactions.find((r) => r.id === reaction)?.label}` },
              { label: "How she seemed", value: feelings.length ? feelings.join(", ") : "Nothing noted" },
              {
                label: "Physical signs",
                value: physical.length && !physical.includes("None") ? physical.join(", ") : "None",
              },
              { label: "Your notes", value: notes.trim() || "—" },
            ].map((row) => (
              <div key={row.label} className="flex gap-3 border-t border-border pt-2 first:border-0">
                <span className="w-28 shrink-0 text-[11px] font-bold text-muted-foreground">
                  {row.label}
                </span>
                <span className="min-w-0 flex-1 text-[11px] text-foreground">{row.value}</span>
              </div>
            ))}
            <p className="flex items-center gap-1.5 rounded-xl bg-sage/50 px-3 py-2 text-[11px] font-semibold text-sage-foreground">
              <Check className="size-3.5 shrink-0" /> Ira has added this to {baby.name}'s history.
            </p>
          </div>

          <div className="flex gap-2.5">
            <PrimaryButton onClick={() => navigate({ to: "/" })}>Back to today</PrimaryButton>
            <button
              onClick={() => {
                setSaved(false);
                setNotes("");
                setFeelings([]);
                setPhysical([]);
                setPhoto(null);
              }}
              className="inline-flex items-center rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-semibold text-foreground transition hover:bg-muted"
            >
              Log another
            </button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Log Meal"
        subtitle={`Ten seconds now, smarter plans tomorrow — I learn from every spoonful`}
        onOpenMenu={openSidebar}
      />

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          {/* Which meal */}
          <Card>
            <SectionTitle icon={ClipboardList} title="Which meal was it?" sub="Pick from the plan, or the closest thing" />
            {prefillFood ? (
              <p className="mb-3 rounded-xl bg-primary-soft/60 px-3 py-2 text-[11px] font-semibold text-sage-foreground">
                Logging around <strong>{prefillFood.name}</strong>
                {prefillMeal ? ` — I've pre-selected ${prefillMeal.name}.` : " — pick the closest meal below."}
              </p>
            ) : null}
            <div className="grid gap-2.5 sm:grid-cols-2">
              {mealOptions.map((m) => (
                <button
                  key={m.id}
                  onClick={() => setMealId(m.id)}
                  className={cn(
                    "flex items-center gap-3 rounded-xl border p-2.5 text-left transition",
                    mealId === m.id
                      ? "border-primary bg-sage/60 shadow-soft"
                      : "border-border bg-background hover:bg-muted"
                  )}
                >
                  <img
                    src={m.image}
                    alt={m.name}
                    width={768}
                    height={768}
                    loading="lazy"
                    className="size-11 rounded-lg object-cover"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-foreground">{m.name}</p>
                    <p className="text-[10px] capitalize text-muted-foreground">
                      {m.type} · {m.time}
                    </p>
                  </div>
                  {mealId === m.id ? (
                    <Check className="ml-auto size-4 shrink-0 text-primary" />
                  ) : null}
                </button>
              ))}
            </div>
          </Card>

          {/* How much */}
          <Card>
            <SectionTitle title={`How much did ${baby.name} eat?`} />
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {amounts.map((a) => (
                <button
                  key={a}
                  onClick={() => setAmount(a)}
                  className={cn(
                    "rounded-xl border px-3 py-2.5 text-xs font-bold transition",
                    amount === a
                      ? "border-primary bg-primary text-primary-foreground shadow-soft"
                      : "border-border bg-background text-muted-foreground hover:text-foreground"
                  )}
                >
                  {a}
                </button>
              ))}
            </div>
          </Card>

          {/* Reaction */}
          <Card>
            <SectionTitle title="How did it go?" sub="Your quick read is enough — no essays needed" />
            <div className="grid grid-cols-3 gap-2.5">
              {reactions.map((r) => (
                <button
                  key={r.id}
                  onClick={() => setReaction(r.id)}
                  className={cn(
                    "flex flex-col items-center gap-1.5 rounded-2xl border-2 py-4 transition",
                    reaction === r.id ? r.tone : "border-border bg-background hover:bg-muted"
                  )}
                >
                  <span className="text-2xl">{r.emoji}</span>
                  <span className="text-xs font-bold text-foreground">{r.label}</span>
                </button>
              ))}
            </div>

            <p className="mb-2 mt-5 text-xs font-bold text-foreground">How did {baby.name} seem?</p>
            <div className="flex flex-wrap gap-1.5">
              {feelingOptions.map((f) => (
                <button
                  key={f}
                  onClick={() => toggleFeeling(f)}
                  className={cn(
                    "rounded-full px-3 py-1.5 text-[11px] font-bold transition",
                    feelings.includes(f)
                      ? "bg-lavender text-lavender-foreground shadow-soft"
                      : "bg-muted text-muted-foreground hover:text-foreground"
                  )}
                >
                  {f}
                </button>
              ))}
            </div>

            <p className="mb-2 mt-5 text-xs font-bold text-foreground">
              Any physical reactions? <span className="font-medium text-muted-foreground">(tracked separately — for safety, not taste)</span>
            </p>
            <div className="flex flex-wrap gap-1.5">
              {physicalOptions.map((p) => (
                <button
                  key={p}
                  onClick={() => togglePhysical(p)}
                  className={cn(
                    "rounded-full px-3 py-1.5 text-[11px] font-bold transition",
                    physical.includes(p)
                      ? p === "None"
                        ? "bg-sage text-sage-foreground shadow-soft"
                        : "bg-rose text-rose-foreground shadow-soft"
                      : "bg-muted text-muted-foreground hover:text-foreground"
                  )}
                >
                  {p}
                </button>
              ))}
            </div>

            {hasConcerningReaction ? (
              <div className="mt-4 rounded-xl border border-rose/70 bg-rose/40 p-3.5">
                <p className="text-xs leading-relaxed text-rose-foreground">
                  <strong>I've flagged this.</strong> I'll pause this meal's ingredients in future
                  plans until you're confident. If {baby.name} shows hives, swelling, vomiting or
                  breathing difficulty, please contact your pediatrician promptly — that's always
                  the right first step, and I can never replace it.
                </p>
              </div>
            ) : null}
          </Card>

          {/* Notes + photo */}
          <Card>
            <SectionTitle title="Notes & photo" sub="Optional — I read every word" />
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              placeholder="e.g. Loved the banana on top but pushed the plain spoonfuls away…"
              className="w-full resize-none rounded-xl border border-input bg-background p-3.5 text-sm text-foreground outline-none transition placeholder:text-muted-foreground/70 focus:border-ring"
            />
            <div className="mt-3">
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => onPhoto(e.target.files?.[0])}
              />
              {photo ? (
                <div className="relative w-fit">
                  <img src={photo} alt="Meal" className="h-24 w-32 rounded-xl object-cover" />
                  <button
                    onClick={() => setPhoto(null)}
                    className="absolute -right-2 -top-2 rounded-full bg-foreground p-1 text-background"
                    aria-label="Remove photo"
                  >
                    <X className="size-3" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => fileRef.current?.click()}
                  className="inline-flex items-center gap-2 rounded-xl border border-dashed border-border bg-background px-4 py-2.5 text-xs font-semibold text-muted-foreground transition hover:text-foreground"
                >
                  <ImagePlus className="size-4" /> Add a photo (optional)
                </button>
              )}
            </div>
          </Card>

          <PrimaryButton onClick={save} className="w-full sm:w-auto">
            <Check className="size-4" /> Save log — let Ira learn
          </PrimaryButton>
        </div>

        {/* Right rail */}
        <div className="space-y-5">
          <Card>
            <SectionTitle title="Today's progress" sub={`${loggedToday} of 3 meals logged`} />
            <div className="space-y-2.5">
              {todaysPlan.meals.map((m) => {
                const logged = mealLogs.some((l) => l.dateLabel === "Today" && l.mealName === m.name);
                return (
                  <div
                    key={m.id}
                    className="flex items-center gap-3 rounded-xl border border-border bg-background p-3"
                  >
                    <span
                      className={cn(
                        "flex size-6 items-center justify-center rounded-full text-[10px] font-bold",
                        logged ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                      )}
                    >
                      {logged ? <Check className="size-3" /> : null}
                    </span>
                    <div>
                      <p className="text-xs font-bold text-foreground">{m.name}</p>
                      <p className="text-[10px] capitalize text-muted-foreground">
                        {m.type} · {m.time}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          <Card>
            <SectionTitle title="Recent logs" sub="What I've learned lately" linkTo="/tracking" linkLabel="Tracking" />
            <div className="space-y-3">
              {mealLogs.slice(0, 4).map((log) => (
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
                  <span className="text-base">
                    {log.reaction === "loved" ? "😊" : log.reaction === "okay" ? "😐" : "😕"}
                  </span>
                </div>
              ))}
            </div>
          </Card>

          <div className="rounded-2xl border border-lavender/70 bg-lavender/50 p-4">
            <p className="text-xs leading-relaxed text-lavender-foreground">
              <strong>Why logging matters:</strong> every log teaches me what {baby.name} loves, what to
              pause, and what to try next — so each day's plan fits her a little better.
            </p>
          </div>

          <Link
            to="/ask-ira"
            className="block rounded-2xl border border-border bg-card p-4 text-center text-xs font-semibold text-primary shadow-soft transition hover:shadow-lift"
          >
            Not sure how to read her reaction? Ask Ira →
          </Link>
        </div>
      </div>
    </div>
  );
}
