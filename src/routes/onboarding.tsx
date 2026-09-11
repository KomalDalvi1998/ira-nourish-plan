/**
 * First-time setup — a 7-step wizard that builds the baby's central profile.
 *
 * Everything collected here lands in the store via `completeOnboarding`,
 * which mirrors the future baby_profiles / preferences / pantry inserts.
 * The flow is deliberately warm and calm — this is the parent's first
 * conversation with Ira, not a form.
 */
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import {
  ArrowLeft,
  ArrowRight,
  Baby,
  Check,
  Heart,
  Salad,
  ShieldAlert,
  ShoppingBasket,
  SlidersHorizontal,
  Sparkles,
  Wheat,
} from "lucide-react";
import { useMemo, useState } from "react";

import { Card, Chip, Field, inputClass, PrimaryButton, Disclaimer } from "@/components/kit";
import { useApp } from "@/lib/store";
import { longAge, stageForAge } from "@/lib/baby";
import { parsePantryText } from "@/lib/ai/pantry-parser";
import { foods as foodLibrary } from "@/lib/demo-data";
import { cn } from "@/lib/utils";
import type { BabyGender, OnboardingDraft } from "@/lib/types";
import iraLogo from "@/assets/brand/ira-logo.png";
import iraMascot from "@/assets/brand/ira-mascot.png";

export const Route = createFileRoute("/onboarding")({
  head: () => ({
    meta: [
      { title: "Welcome to Ira — First-time setup" },
      {
        name: "description",
        content: "Tell Ira about your baby once — she remembers, plans and adapts from then on.",
      },
      { property: "og:title", content: "Welcome to Ira — First-time setup" },
      {
        property: "og:description",
        content: "Tell Ira about your baby once — she remembers, plans and adapts from then on.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: OnboardingPage,
});

const steps = [
  { id: "about", label: "About baby", icon: Baby },
  { id: "stage", label: "Feeding Stage", icon: SlidersHorizontal },
  { id: "foods", label: "Foods Introduced", icon: Salad },
  { id: "allergies", label: "Allergies & Reactions", icon: ShieldAlert },
  { id: "preferences", label: "Preferences", icon: Heart },
  { id: "pantry", label: "Pantry", icon: ShoppingBasket },
  { id: "done", label: "All Set!", icon: Sparkles },
] as const;

const stageOptions = [
  {
    id: "Stage 1 · Smooth purees",
    title: "Just starting out",
    sub: "Smooth, runny purees · usually around 6 months",
  },
  {
    id: "Stage 2 · Soft mashes & tiny lumps",
    title: "Soft mashes",
    sub: "Thicker mashes with tiny soft lumps · around 6–8 months",
  },
  {
    id: "Stage 3 · Mashes & soft finger foods",
    title: "Mashes & first finger foods",
    sub: "Soft pieces to squish and hold · around 8–10 months",
  },
  {
    id: "Stage 4 · Family foods, soft textures",
    title: "Family foods",
    sub: "Soft versions of what you eat · from about 10–11 months",
  },
];

const commonAllergens = ["Peanut", "Egg", "Dairy", "Wheat", "Soy", "Tree nuts", "Sesame", "Fish"];

const goalOptions = [
  "Build iron-rich meals",
  "Gentle texture progression",
  "Broad food variety",
  "Encourage self-feeding",
  "Introduce allergens safely",
  "Use what I already have at home",
];

const initialDraft: OnboardingDraft = {
  babyName: "",
  parentName: "",
  birthDate: "",
  gender: "Not shared",
  weightKg: null,
  birthWeightKg: null,
  stage: "",
  foodsIntroduced: [],
  allergies: [],
  likes: [],
  dislikes: [],
  feedingGoals: [],
  pantryText: "",
};

function toggle(list: string[], item: string): string[] {
  return list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
}

function OnboardingPage() {
  const navigate = useNavigate();
  const { completeOnboarding, onboardingBusy } = useApp();
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<OnboardingDraft>(initialDraft);
  const [saveError, setSaveError] = useState<string | null>(null);

  const patch = (p: Partial<OnboardingDraft>) => setDraft((prev) => ({ ...prev, ...p }));

  const suggestedStage = draft.birthDate ? stageForAge(draft.birthDate) : null;
  const effectiveStage = draft.stage || suggestedStage || "";
  const pantryPreview = useMemo(
    () => (draft.pantryText.trim() ? parsePantryText(draft.pantryText) : null),
    [draft.pantryText]
  );

  const stepValid = (() => {
    if (step === 0) return draft.babyName.trim().length > 0 && draft.birthDate.length > 0;
    return true;
  })();

  const next = () => setStep((s) => Math.min(s + 1, steps.length - 1));
  const back = () => setStep((s) => Math.max(s - 1, 0));
  const finish = async () => {
    setSaveError(null);
    try {
      const result = await completeOnboarding({ ...draft, stage: effectiveStage });
      if (result.unmatchedFoods.length > 0) {
        toast.message("I saved the foods you selected", {
          description:
            result.savedIntroductions > 0
              ? `Matched ${result.savedIntroductions} catalog foods. These weren't in the catalog yet: ${result.unmatchedFoods.join(", ")}.`
              : `The food catalog didn't have a safe match for: ${result.unmatchedFoods.join(", ")}. Your selection is still remembered on this profile.`,
        });
      }
      navigate({ to: "/" });
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Couldn't save your baby's profile.");
    }
  };

  const displayName = draft.babyName.trim() || "your little one";

  return (
    <div className="min-h-screen bg-background px-4 py-6 sm:py-10">
      <div className="mx-auto max-w-2xl">
        {/* Brand */}
        <div className="mb-6 flex items-center gap-2.5">
          <img
            src={iraLogo}
            alt="Ira logo"
            width={512}
            height={512}
            className="size-9 rounded-xl bg-primary-soft object-contain p-1"
          />
          <div>
            <p className="text-lg font-extrabold leading-none text-primary">Ira</p>
            <p className="mt-0.5 text-[10px] font-medium text-muted-foreground">
              Nourishing little ones
            </p>
          </div>
        </div>

        {/* Progress tracker */}
        <nav aria-label="Setup progress" className="mb-6">
          <ol className="flex items-center gap-1 overflow-x-auto pb-1">
            {steps.map((s, i) => (
              <li key={s.id} className="flex shrink-0 items-center">
                <button
                  onClick={() => i < step && setStep(i)}
                  disabled={i >= step}
                  className={cn(
                    "flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] font-bold transition",
                    i === step
                      ? "bg-primary text-primary-foreground shadow-soft"
                      : i < step
                        ? "bg-sage text-sage-foreground"
                        : "bg-muted text-muted-foreground"
                  )}
                >
                  {i < step ? <Check className="size-3" /> : <s.icon className="size-3" />}
                  <span className={cn(i === step ? "inline" : "hidden sm:inline")}>{s.label}</span>
                </button>
                {i < steps.length - 1 ? <span className="mx-1 h-px w-3 bg-border" /> : null}
              </li>
            ))}
          </ol>
        </nav>

        <Card className="p-6 sm:p-8">
          {/* Step 1 — About */}
          {step === 0 ? (
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-foreground">
                Let's get to know {draft.babyName.trim() || "your baby"}
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Tell me the essentials once — I'll remember them from here on.
              </p>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <Field label="Baby's name">
                  <input
                    className={inputClass}
                    value={draft.babyName}
                    onChange={(e) => patch({ babyName: e.target.value })}
                    placeholder="e.g. Anvi"
                    maxLength={40}
                  />
                </Field>
                <Field label="Your name">
                  <input
                    className={inputClass}
                    value={draft.parentName}
                    onChange={(e) => patch({ parentName: e.target.value })}
                    placeholder="e.g. Komal"
                    maxLength={40}
                  />
                </Field>
                <Field
                  label="Date of birth"
                  hint={
                    draft.birthDate
                      ? `That makes ${displayName} ${longAge(draft.birthDate)} old.`
                      : "I'll calculate age and stage from this."
                  }
                >
                  <input
                    type="date"
                    className={inputClass}
                    value={draft.birthDate}
                    max={new Date().toISOString().slice(0, 10)}
                    onChange={(e) => patch({ birthDate: e.target.value })}
                  />
                </Field>
                <Field label="Gender">
                  <div className="flex gap-2">
                    {(["Girl", "Boy", "Not shared"] as BabyGender[]).map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => patch({ gender: g })}
                        className={cn(
                          "flex-1 rounded-xl border px-2 py-2.5 text-xs font-bold transition",
                          draft.gender === g
                            ? "border-primary bg-sage text-sage-foreground"
                            : "border-border bg-background text-muted-foreground hover:text-foreground"
                        )}
                      >
                        {g === "Not shared" ? "Rather not say" : g}
                      </button>
                    ))}
                  </div>
                </Field>
                <Field label="Current weight (kg)" hint="Optional — used only for gentle context.">
                  <input
                    type="number"
                    min={1}
                    max={30}
                    step="0.1"
                    className={inputClass}
                    value={draft.weightKg ?? ""}
                    onChange={(e) =>
                      patch({ weightKg: e.target.value ? Number(e.target.value) : null })
                    }
                    placeholder="e.g. 7.4"
                  />
                </Field>
                <Field label="Birth weight (kg)" hint="Optional.">
                  <input
                    type="number"
                    min={0.5}
                    max={8}
                    step="0.1"
                    className={inputClass}
                    value={draft.birthWeightKg ?? ""}
                    onChange={(e) =>
                      patch({ birthWeightKg: e.target.value ? Number(e.target.value) : null })
                    }
                    placeholder="e.g. 2.9"
                  />
                </Field>
              </div>
            </div>
          ) : null}

          {/* Step 2 — Feeding stage */}
          {step === 1 ? (
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-foreground">
                Where is {displayName} with textures?
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                {suggestedStage
                  ? `Based on ${longAge(draft.birthDate)}, I'd suggest “${suggestedStage}” — but you know best.`
                  : "Pick what feels closest — I'll adjust meal textures and serving advice to match."}
              </p>
              <div className="mt-6 space-y-2.5">
                {stageOptions.map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() => patch({ stage: o.id })}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-2xl border p-4 text-left transition",
                      effectiveStage === o.id
                        ? "border-primary bg-sage/60 shadow-soft"
                        : "border-border bg-background hover:bg-muted"
                    )}
                  >
                    <Wheat className="size-5 shrink-0 text-primary" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-foreground">{o.title}</p>
                      <p className="text-xs text-muted-foreground">{o.sub}</p>
                    </div>
                    {effectiveStage === o.id ? <Check className="size-4 shrink-0 text-primary" /> : null}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {/* Step 3 — Foods introduced */}
          {step === 2 ? (
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-foreground">
                Which foods has {displayName} already tried?
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Tap everything you've introduced — I'll build on these instead of starting over.
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                {foodLibrary.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => patch({ foodsIntroduced: toggle(draft.foodsIntroduced, f.name) })}
                    className={cn(
                      "rounded-full border px-3.5 py-2 text-xs font-bold transition",
                      draft.foodsIntroduced.includes(f.name)
                        ? "border-primary bg-primary text-primary-foreground shadow-soft"
                        : "border-border bg-background text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {f.name}
                  </button>
                ))}
              </div>
              <p className="mt-4 text-xs text-muted-foreground">
                {draft.foodsIntroduced.length
                  ? `${draft.foodsIntroduced.length} foods selected — lovely start.`
                  : "Just starting out? Skip this — I'll plan gentle first foods."}
              </p>
            </div>
          ) : null}

          {/* Step 4 — Allergies & reactions */}
          {step === 3 ? (
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-foreground">
                Any allergies or reactions I should know about?
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                I'll keep these out of every plan and double-check anything similar.
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                {commonAllergens.map((a) => (
                  <button
                    key={a}
                    type="button"
                    onClick={() => patch({ allergies: toggle(draft.allergies, a) })}
                    className={cn(
                      "rounded-full border px-3.5 py-2 text-xs font-bold transition",
                      draft.allergies.includes(a)
                        ? "border-rose-foreground/50 bg-rose text-rose-foreground shadow-soft"
                        : "border-border bg-background text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {a}
                  </button>
                ))}
              </div>
              <div
                className={cn(
                  "mt-5 rounded-2xl border p-4",
                  draft.allergies.length
                    ? "border-rose/70 bg-rose/40"
                    : "border-sage bg-sage/50"
                )}
              >
                <p className="text-xs leading-relaxed text-foreground/80">
                  {draft.allergies.length
                    ? `Noted: ${draft.allergies.join(", ")}. I'll exclude these from every plan and flag related foods for a careful, supervised introduction.`
                    : `No known allergies — that's what most families start with. If you ever notice a rash, swelling or tummy upset after a food, tell me or log it and I'll pause that food. Anything concerning is always a question for your pediatrician first.`}
                </p>
              </div>
            </div>
          ) : null}

          {/* Step 5 — Preferences */}
          {step === 4 ? (
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-foreground">
                What does {displayName} love so far?
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Optional, but it helps me wrap new foods inside familiar favourites.
              </p>
              <p className="mb-2 mt-5 text-xs font-bold text-foreground">Loved foods</p>
              <div className="flex flex-wrap gap-2">
                {foodLibrary.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => patch({ likes: toggle(draft.likes, f.name) })}
                    className={cn(
                      "rounded-full border px-3.5 py-2 text-xs font-bold transition",
                      draft.likes.includes(f.name)
                        ? "border-primary bg-sage text-sage-foreground shadow-soft"
                        : "border-border bg-background text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {f.name}
                  </button>
                ))}
              </div>
              <p className="mb-2 mt-5 text-xs font-bold text-foreground">Not a fan (yet)</p>
              <div className="flex flex-wrap gap-2">
                {foodLibrary.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => patch({ dislikes: toggle(draft.dislikes, f.name) })}
                    className={cn(
                      "rounded-full border px-3.5 py-2 text-xs font-bold transition",
                      draft.dislikes.includes(f.name)
                        ? "border-rose-foreground/50 bg-rose text-rose-foreground shadow-soft"
                        : "border-border bg-background text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {f.name}
                  </button>
                ))}
              </div>
              <p className="mb-2 mt-5 text-xs font-bold text-foreground">Feeding goals</p>
              <div className="flex flex-wrap gap-2">
                {goalOptions.map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => patch({ feedingGoals: toggle(draft.feedingGoals, g) })}
                    className={cn(
                      "rounded-full border px-3.5 py-2 text-xs font-bold transition",
                      draft.feedingGoals.includes(g)
                        ? "border-lavender-foreground/40 bg-lavender text-lavender-foreground shadow-soft"
                        : "border-border bg-background text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {/* Step 6 — Pantry */}
          {step === 5 ? (
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-foreground">
                What do you have at home right now?
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Just type it naturally — I'll organize everything myself.
              </p>
              <textarea
                value={draft.pantryText}
                onChange={(e) => patch({ pantryText: e.target.value })}
                rows={4}
                maxLength={600}
                placeholder="e.g. Rice 2 kg, moong dal 1 kg, carrots, bananas, ragi flour, almonds and green peas"
                className={cn(inputClass, "mt-5 resize-none")}
              />
              {pantryPreview ? (
                <div className="mt-4 rounded-2xl border border-sage bg-sage/40 p-4">
                  <p className="mb-2 text-xs font-bold text-sage-foreground">
                    {pantryPreview.items.length
                      ? `Got it — I found ${pantryPreview.items.length} items:`
                      : "I didn't recognize those yet — you can add them later from Grocery & Pantry."}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {pantryPreview.items.map((i) => (
                      <Chip key={i.id} tone="sage">
                        {i.emoji} {i.name}
                        {i.qty ? ` · ${i.qty}` : ""}
                      </Chip>
                    ))}
                  </div>
                  {pantryPreview.unrecognized.length ? (
                    <p className="mt-2 text-[11px] text-muted-foreground">
                      I couldn't place: {pantryPreview.unrecognized.join(", ")} — no worries, you can
                      teach me later.
                    </p>
                  ) : null}
                </div>
              ) : null}
              <p className="mt-4 text-xs text-muted-foreground">
                This powers the best part: I plan meals from what's actually in your kitchen. You can
                update it any time — just tell me what's run out.
              </p>
            </div>
          ) : null}

          {/* Step 7 — All set */}
          {step === 6 ? (
            <div className="text-center">
              <img
                src={iraMascot}
                alt="Ira"
                width={512}
                height={512}
                className="mx-auto size-20 rounded-full bg-sage object-cover p-1.5"
              />
              <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-foreground">
                All set — I've got it from here
              </h1>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
                I'll remember {displayName}'s stage, foods, preferences and pantry, and have a calm
                meal plan ready every morning. You just feed, tell me how it went, and I'll keep
                adapting.
              </p>

              <div className="mx-auto mt-6 grid max-w-md gap-2 text-left">
                {[
                  { label: "Baby", value: `${displayName} · ${draft.birthDate ? longAge(draft.birthDate) : ""}` },
                  { label: "Stage", value: effectiveStage || "We'll discover it together" },
                  {
                    label: "Foods introduced",
                    value: draft.foodsIntroduced.length ? `${draft.foodsIntroduced.length} foods` : "Starting fresh",
                  },
                  {
                    label: "Allergies",
                    value: draft.allergies.length ? draft.allergies.join(", ") : "None known",
                  },
                  {
                    label: "Pantry",
                    value: pantryPreview?.items.length
                      ? `${pantryPreview.items.length} items noted`
                      : "Add later, any time",
                  },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background px-4 py-2.5"
                  >
                    <span className="text-xs font-bold text-muted-foreground">{row.label}</span>
                    <span className="text-right text-xs font-semibold text-foreground">{row.value}</span>
                  </div>
                ))}
              </div>

              {saveError ? (
                <p className="mt-5 rounded-xl border border-rose/70 bg-rose/40 px-3 py-2 text-xs font-semibold text-rose-foreground">
                  {saveError}
                </p>
              ) : null}
              <PrimaryButton
                onClick={() => void finish()}
                disabled={onboardingBusy}
                className="mt-7 w-full sm:w-auto sm:px-10"
              >
                <Sparkles className="size-4" /> {onboardingBusy ? "Saving…" : "Start using Ira"}
              </PrimaryButton>
              <Disclaimer className="mx-auto mt-4 max-w-md" />
            </div>
          ) : null}

          {/* Footer nav */}
          {step < 6 ? (
            <div className="mt-8 flex items-center justify-between gap-3 border-t border-border pt-5">
              <button
                type="button"
                onClick={back}
                disabled={step === 0}
                className={cn(
                  "inline-flex items-center gap-1.5 text-sm font-semibold transition",
                  step === 0
                    ? "cursor-not-allowed text-muted-foreground/40"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <ArrowLeft className="size-4" /> Back
              </button>
              {step > 0 ? (
                <button
                  type="button"
                  onClick={next}
                  className="text-xs font-semibold text-muted-foreground underline-offset-2 hover:underline"
                >
                  Skip for now
                </button>
              ) : null}
              <PrimaryButton onClick={next} className={cn(!stepValid && "pointer-events-none opacity-40")}>
                Continue <ArrowRight className="size-4" />
              </PrimaryButton>
            </div>
          ) : null}
        </Card>

        {step < 6 ? (
          <p className="mt-4 text-center text-[11px] text-muted-foreground">
            Everything you enter stays editable later in Profile and Settings.
          </p>
        ) : null}
      </div>
    </div>
  );
}
