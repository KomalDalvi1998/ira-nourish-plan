import { createFileRoute } from "@tanstack/react-router";
import { BellRing, CalendarDays, ClipboardCheck, Plus, Repeat } from "lucide-react";
import { useState } from "react";

import { PageHeader } from "@/components/page-header";
import { Card, SectionTitle, inputClass, PrimaryButton } from "@/components/kit";
import { ReminderRow, StatCard, IraNote } from "@/components/cards";
import { useOpenSidebar } from "./__root";
import { useApp } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/reminders")({
  head: () => ({
    meta: [
      { title: "Reminders — Ira" },
      {
        name: "description",
        content: "Gentle prep reminders for your baby's meals — soak, thaw and steam, timed around the plan.",
      },
      { property: "og:title", content: "Reminders — Ira" },
      {
        property: "og:description",
        content: "Gentle prep reminders for your baby's meals — soak, thaw and steam, timed around the plan.",
      },
    ],
  }),
  component: RemindersPage,
});

function dateStrip() {
  const days: Array<{ label: string; num: number; today: boolean }> = [];
  const now = new Date();
  for (let i = 0; i < 7; i++) {
    const d = new Date(now);
    d.setDate(now.getDate() + i);
    days.push({
      label: d.toLocaleDateString("en-US", { weekday: "short" }),
      num: d.getDate(),
      today: i === 0,
    });
  }
  return days;
}

function RemindersPage() {
  const openSidebar = useOpenSidebar();
  const { baby, reminders, toggleReminder, addReminder } = useApp();
  const [newTitle, setNewTitle] = useState("");

  const upcoming = reminders.filter((r) => !r.repeat);
  const repeating = reminders.filter((r) => r.repeat);

  // Group one-off reminders by their "Today ·" / "Tonight ·" / "Tomorrow ·" prefix.
  const groupOf = (r: (typeof upcoming)[number]) => r.when.split("·")[0]?.trim() ?? "Soon";
  const groupOrder = ["Today", "Tonight", "Tomorrow"];
  const grouped = groupOrder
    .map((g) => ({ label: g, items: upcoming.filter((r) => groupOf(r) === g) }))
    .filter((g) => g.items.length);

  const doneCount = upcoming.filter((r) => r.done).length;
  const prepAhead = upcoming.filter((r) => groupOf(r) !== "Today");

  const submit = () => {
    const title = newTitle.trim();
    if (!title) return;
    addReminder({ title, sub: "Added by you", when: "Today · Anytime", tone: "sage", done: false });
    setNewTitle("");
  };

  return (
    <div>
      <PageHeader
        title="Reminders"
        subtitle="Soak, thaw, steam — small things, timed around your plan"
        onOpenMenu={openSidebar}
      />

      {/* Date strip */}
      <div className="mb-5 flex gap-2 overflow-x-auto pb-1">
        {dateStrip().map((d) => (
          <div
            key={`${d.label}-${d.num}`}
            className={cn(
              "flex w-14 shrink-0 flex-col items-center rounded-2xl border px-2 py-3",
              d.today
                ? "border-primary bg-primary text-primary-foreground shadow-soft"
                : "border-border bg-card text-muted-foreground"
            )}
          >
            <span className="text-[10px] font-bold uppercase tracking-wide">{d.label}</span>
            <span className="mt-0.5 text-lg font-extrabold">{d.num}</span>
          </div>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          {/* Upcoming timeline */}
          {grouped.map((g) => (
            <Card key={g.label}>
              <SectionTitle
                icon={CalendarDays}
                title={g.label}
                sub={`${g.items.filter((r) => !r.done).length} pending`}
              />
              <div className="relative space-y-2 before:absolute before:bottom-3 before:left-[9px] before:top-3 before:w-px before:bg-border">
                {g.items.map((r) => (
                  <div key={r.id} className="relative pl-7">
                    <span
                      className={cn(
                        "absolute left-1 top-4 size-2.5 rounded-full border-2 border-card",
                        r.done ? "bg-primary" : "bg-muted-foreground/40"
                      )}
                    />
                    <ReminderRow reminder={r} />
                  </div>
                ))}
              </div>
            </Card>
          ))}

          {/* Add your own */}
          <Card>
            <SectionTitle icon={Plus} title="Add a reminder" sub="Anything you don't want to hold in your head" />
            <div className="flex gap-2">
              <input
                className={inputClass}
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && submit()}
                placeholder="e.g. Thaw the spinach puree cubes"
                maxLength={80}
              />
              <PrimaryButton onClick={submit} className="shrink-0">
                <Plus className="size-4" /> Add
              </PrimaryButton>
            </div>
          </Card>

          {/* Repeating */}
          <Card>
            <SectionTitle icon={Repeat} title="Repeating reminders" sub="The quiet routines that keep days smooth" />
            <div className="space-y-2">
              {repeating.map((r) => (
                <div key={r.id} className="relative">
                  <ReminderRow reminder={r} />
                  <span className="absolute -top-1.5 right-2 rounded-full bg-lavender px-2 py-0.5 text-[9px] font-bold text-lavender-foreground shadow-soft">
                    {r.repeat}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Right rail */}
        <div className="space-y-5">
          <Card>
            <SectionTitle icon={ClipboardCheck} title="What to prep in advance" sub="Future-you says thanks" />
            <div className="space-y-2">
              {prepAhead.map((r) => (
                <button
                  key={r.id}
                  onClick={() => toggleReminder(r.id)}
                  className="flex w-full items-center gap-3 rounded-xl border border-border bg-background p-3 text-left transition hover:bg-muted"
                >
                  <span
                    className={cn(
                      "size-2 shrink-0 rounded-full",
                      r.done ? "bg-primary" : "bg-muted-foreground/30"
                    )}
                  />
                  <span className="min-w-0">
                    <span className={cn("block text-xs font-bold text-foreground", r.done && "line-through opacity-60")}>
                      {r.title}
                    </span>
                    <span className="block text-[11px] text-muted-foreground">{r.sub}</span>
                  </span>
                </button>
              ))}
              {!prepAhead.length ? (
                <p className="text-xs text-muted-foreground">Nothing to prep ahead — the next couple of days are simple.</p>
              ) : null}
            </div>
          </Card>

          <StatCard
            icon={BellRing}
            tone="honey"
            value={`${doneCount}/${upcoming.length}`}
            label="prep tasks done"
            note={doneCount === upcoming.length && upcoming.length > 0 ? "All caught up — lovely" : "Small steps, no rush"}
          />

          <IraNote>
            I only remind you about things that change tomorrow's cooking — like soaking the moong
            dal tonight so {baby.name}'s chilla strips take ten minutes instead of forty.
          </IraNote>
        </div>
      </div>
    </div>
  );
}
