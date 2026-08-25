/**
 * Contextual dialogs shared across the plan screens.
 *
 * Both dialogs end the same way: either the parent edits the plan themselves,
 * or the decision is handed to Ira with the context attached (see
 * src/lib/ask-ira-context.ts).
 */
import { useNavigate } from "@tanstack/react-router";
import { Pencil, RefreshCw, Sparkles } from "lucide-react";
import { useState } from "react";

import { Modal, ChoiceRow, SoftButton, PrimaryButton } from "./kit";
import { mealContext, planContext } from "@/lib/ask-ira-context";
import { cn } from "@/lib/utils";
import type { Meal } from "@/lib/types";

/* ------------------------------ Change a meal ----------------------------- */

export function ChangeMealDialog({
  meal,
  day,
  onClose,
}: {
  meal: Meal | null;
  day: "today" | "tomorrow";
  onClose: () => void;
}) {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"choose" | "myself">("choose");

  const close = () => {
    setMode("choose");
    onClose();
  };

  if (!meal) return null;

  const swapTo = (name: string) => {
    close();
    navigate({
      to: "/ask-ira",
      search: {
        ...mealContext(meal.name),
        ask: `Swap ${meal.name.toLowerCase()} for ${name.toLowerCase()} in ${day}'s plan.`,
      },
    });
  };

  return (
    <Modal
      open
      onClose={close}
      title={mode === "choose" ? `Change ${meal.name}?` : "Pick a replacement"}
      subtitle={
        mode === "choose"
          ? `${day === "today" ? "Today" : "Tomorrow"} · ${meal.time} · ${meal.type}`
          : "Swaps I'd suggest with what's already at home"
      }
    >
      {mode === "choose" ? (
        <div className="space-y-2">
          <ChoiceRow
            icon={Pencil}
            title="Change it myself"
            sub="Pick from swaps that suit her stage and your pantry"
            onClick={() => setMode("myself")}
          />
          <ChoiceRow
            icon={Sparkles}
            title="Ask Ira"
            sub={`Talk it through — I'll bring ${meal.name.toLowerCase()} along as context`}
            onClick={() => {
              close();
              navigate({ to: "/ask-ira", search: mealContext(meal.name) });
            }}
          />
          <button
            onClick={close}
            className="w-full rounded-xl px-3 py-2.5 text-xs font-semibold text-muted-foreground transition hover:text-foreground"
          >
            Cancel
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          {meal.swaps.map((s) => (
            <ChoiceRow key={s.name} title={s.name} sub={s.note} onClick={() => swapTo(s.name)} />
          ))}
          <div className="flex justify-between gap-2 pt-1">
            <SoftButton onClick={() => setMode("choose")}>Back</SoftButton>
            <PrimaryButton
              onClick={() => {
                close();
                navigate({ to: "/ask-ira", search: mealContext(meal.name) });
              }}
            >
              <Sparkles className="size-4" /> Ask Ira instead
            </PrimaryButton>
          </div>
        </div>
      )}
    </Modal>
  );
}

/* ------------------------------- Rework plan ------------------------------ */

const reworkReasons = [
  "Different meals, please",
  "Something simpler to cook",
  "Use up what's about to spoil",
  "She refused something today",
  "We're out of an ingredient",
  "Try one new food",
];

export function ReworkPlanDialog({
  open,
  day,
  onClose,
}: {
  open: boolean;
  day: "today" | "tomorrow";
  onClose: () => void;
}) {
  const navigate = useNavigate();
  const [picked, setPicked] = useState<string[]>([]);
  const [note, setNote] = useState("");

  const toggle = (r: string) =>
    setPicked((prev) => (prev.includes(r) ? prev.filter((x) => x !== r) : [...prev, r]));

  const close = () => {
    setPicked([]);
    setNote("");
    onClose();
  };

  const submit = () => {
    const reasons = [...picked, note.trim()].filter(Boolean);
    const ask = reasons.length
      ? `Please rework ${day}'s plan — ${reasons.join("; ").toLowerCase()}.`
      : `Please rework ${day}'s plan for me.`;
    close();
    navigate({ to: "/ask-ira", search: { ...planContext(day), ask } });
  };

  return (
    <Modal
      open={open}
      onClose={close}
      title={`Rework ${day}'s plan`}
      subtitle="Tell me what changed — I'll rebuild around it"
      footer={
        <>
          <SoftButton onClick={close}>Cancel</SoftButton>
          <PrimaryButton onClick={submit}>
            <RefreshCw className="size-4" /> Rework with Ira
          </PrimaryButton>
        </>
      }
    >
      <div className="flex flex-wrap gap-1.5">
        {reworkReasons.map((r) => (
          <button
            key={r}
            onClick={() => toggle(r)}
            className={cn(
              "rounded-full px-3 py-1.5 text-[11px] font-bold transition",
              picked.includes(r)
                ? "bg-primary text-primary-foreground shadow-soft"
                : "bg-muted text-muted-foreground hover:text-foreground"
            )}
          >
            {r}
          </button>
        ))}
      </div>
      <textarea
        value={note}
        onChange={(e) => setNote(e.target.value)}
        rows={3}
        placeholder="Anything else? e.g. we're out of carrots, and dinner needs to be quick."
        className="mt-3 w-full resize-none rounded-xl border border-input bg-background p-3.5 text-sm text-foreground outline-none transition placeholder:text-muted-foreground/70 focus:border-ring"
      />
    </Modal>
  );
}
