import { createFileRoute } from "@tanstack/react-router";
import { BellRing, CalendarDays, ClipboardCheck, Pencil, Plus, Repeat } from "lucide-react";
import { useMemo, useState } from "react";

import { PageHeader } from "@/components/page-header";
import {
  Card,
  SectionTitle,
  inputClass,
  PrimaryButton,
  SoftButton,
  Modal,
} from "@/components/kit";
import { ReminderRow, StatCard, IraNote } from "@/components/cards";
import { useOpenSidebar } from "./__root";
import { useApp } from "@/lib/store";
import { bucketOf, byDue, dayLabel, isoDay } from "@/lib/reminders";
import { cn } from "@/lib/utils";
import type { Reminder, ReminderCategory } from "@/lib/types";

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

const categories: ReminderCategory[] = [
  "Meal prep",
  "Meal time",
  "Grocery",
  "Food introduction",
  "Routine",
];

function dateStrip() {
  const days: Array<{ label: string; num: number; today: boolean; iso: string }> = [];
  const now = new Date();
  for (let i = 0; i < 7; i++) {
    const d = new Date(now);
    d.setDate(now.getDate() + i);
    days.push({
  label: d.toLocaleDateString("en-US", { weekday: "short" }),
  num: d.getDate(),
  today: i === 0,
  iso: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`,
});
  }
  return days;
}

const emptyDraft = {
  title: "",
  sub: "",
  category: "Meal prep" as ReminderCategory,
  dueDate: isoDay(0),
  selectedDates: [isoDay(0)],
  time: "8:00 PM",
};

function RemindersPage() {
  const openSidebar = useOpenSidebar();
  const { baby, reminders, toggleReminder, addReminder, updateReminder, removeReminder } = useApp();
  const [filter, setFilter] = useState<ReminderCategory | "All">("All");
  const [selectedDate, setSelectedDate] = useState(isoDay(0));
const [editing, setEditing] = useState<Reminder | null>(null);
const [adding, setAdding] = useState(false);
const [draft, setDraft] = useState(emptyDraft);
const [hidingReminders, setHidingReminders] = useState<Set<string>>(new Set());

const handleReminderToggle = async (id: string) => {
  setHidingReminders((prev) => {
    const next = new Set(prev);
    next.add(id);
    return next;
  });

  try {
    await toggleReminder(id);

    window.setTimeout(() => {
      setHidingReminders((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }, 100);
  } catch (error) {
    setHidingReminders((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });

    console.error("[Ira] Failed to complete reminder:", error);
  }
};
  const oneOff = useMemo(
  () =>
    reminders
      .filter((r) => !r.repeat)
      .filter((r) => filter === "All" || r.category === filter)
      .filter((r) => r.dueDate === selectedDate)
      .sort(byDue),
  [reminders, filter, selectedDate]
);

const visibleOneOff = oneOff.filter(
  (r) => !r.done || hidingReminders.has(r.id)
);
  const repeating = reminders.filter(
    (r) => r.repeat && (filter === "All" || r.category === filter)
  );

  /** Today / Upcoming / Past, derived from real dates rather than labels. */
 const selectedDayLabel = dayLabel(selectedDate);

const buckets = visibleOneOff.length
  ? [
      {
        key: selectedDate,
        label: selectedDayLabel,
        items: visibleOneOff,
      },
    ]
  : [];

  const todays = visibleOneOff.filter((r) => bucketOf(r) === "today");
  const doneCount = todays.filter((r) => r.done).length;
  const prepAhead = oneOff.filter((r) => bucketOf(r) === "upcoming");

  const openAdd = () => {
    setDraft(emptyDraft);
    setAdding(true);
  };

  const openEdit = (r: Reminder) => {
    setEditing(r);
    const editDate = r.dueDate ?? isoDay(0);

setDraft({
  title: r.title,
  sub: r.sub,
  category: r.category ?? "Meal prep",
  dueDate: editDate,
  selectedDates: [editDate],
  time: r.time ?? "8:00 PM",
});
  };

  const closeDialog = () => {
    setAdding(false);
    setEditing(null);
  };

  const save = async () => {
  const title = draft.title.trim();
  if (!title) return;

  if (editing) {
    await updateReminder(editing.id, {
      title,
      sub: draft.sub.trim() || "Added by you",
      category: draft.category,
      dueDate: draft.dueDate,
      time: draft.time,
    });
  } else {
    const dates = draft.selectedDates.length
      ? draft.selectedDates
      : [draft.dueDate];

    await Promise.all(
      dates.map((date) =>
        addReminder({
          title,
          sub: draft.sub.trim() || "Added by you",
          when: `${dayLabel(date)} · ${draft.time}`,
          dueDate: date,
          time: draft.time,
          category: draft.category,
          source: "you",
          tone: "sage",
          done: false,
        }),
      ),
    );
  }

  closeDialog();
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
          <button
  type="button"
  key={`${d.label}-${d.num}`}
  onClick={() => setSelectedDate(d.iso)}
  className={cn(
    "flex w-14 shrink-0 flex-col items-center rounded-2xl border px-2 py-3 transition",
    selectedDate === d.iso
      ? "border-primary bg-primary text-primary-foreground shadow-soft"
      : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
  )}
>
  <span className="text-[10px] font-bold uppercase tracking-wide">{d.label}</span>
  <span className="mt-0.5 text-lg font-extrabold">{d.num}</span>
</button>
        ))}
      </div>

      {/* Category filters */}
      <div className="mb-5 flex flex-wrap items-center gap-2">
        {(["All", ...categories] as const).map((c) => (
          <button
            key={c}
            onClick={() => setFilter(c)}
            className={cn(
              "rounded-full px-3.5 py-1.5 text-xs font-bold transition",
              filter === c
                ? "bg-primary text-primary-foreground shadow-soft"
                : "border border-border bg-card text-muted-foreground hover:text-foreground"
            )}
          >
            {c}
          </button>
        ))}
        <PrimaryButton onClick={openAdd} className="ml-auto">
          <Plus className="size-4" /> Add reminder
        </PrimaryButton>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          {buckets.map((g) => (
            <Card key={g.key}>
              <SectionTitle
                icon={CalendarDays}
                title={g.label}
                sub={`${g.items.filter((r) => !r.done).length} pending`}
              />
              <div className="relative w-full space-y-2 self-start before:absolute before:bottom-3 before:left-[9px] before:top-3 before:w-px before:bg-border">
                {g.items.map((r) => (
                  <div
  key={r.id}
  className={cn(
  "group relative pl-7 transition-all duration-500 ease-out",
  hidingReminders.has(r.id) && "translate-x-4 opacity-0"
)}
>
                    <span
                      className={cn(
                        "absolute left-1 top-4 size-2.5 rounded-full border-2 border-card",
                        r.done ? "bg-primary" : "bg-muted-foreground/40"
                      )}
                    />
                    <ReminderRow
  reminder={r}
  onToggle={handleReminderToggle}
/>
                    <div className="absolute right-2 top-1.5 hidden gap-1 group-hover:flex">
                      <button
                        onClick={() => openEdit(r)}
                        aria-label={`Edit ${r.title}`}
                        className="rounded-lg bg-card/90 p-1 text-muted-foreground shadow-soft transition hover:text-foreground"
                      >
                        <Pencil className="size-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          ))}

          {!buckets.length ? (
            <Card className="py-10 text-center">
              <p className="text-sm font-bold text-foreground">Nothing in this category</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Try another category, or add a reminder of your own.
              </p>
            </Card>
          ) : null}

          {/* Repeating */}
          {repeating.length ? (
            <Card>
              <SectionTitle icon={Repeat} title="Repeating reminders" sub="The quiet routines that keep days smooth" />
              <div className="space-y-2">
                {repeating.map((r) => (
                  <div key={r.id} className="group relative">
                    <ReminderRow reminder={r} />
                    <span className="absolute -top-1.5 right-2 rounded-full bg-lavender px-2 py-0.5 text-[9px] font-bold text-lavender-foreground shadow-soft">
                      {r.repeat}
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          ) : null}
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
                    <span className="block text-[11px] text-muted-foreground">
                      {r.dueDate ? dayLabel(r.dueDate) : r.when} · {r.sub}
                    </span>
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
            value={`${doneCount}/${todays.length}`}
            label="prep tasks done today"
            note={doneCount === todays.length && todays.length > 0 ? "All caught up — lovely" : "Small steps, no rush"}
          />

          <IraNote>
            I only remind you about things that change tomorrow's cooking — like soaking the moong
            dal tonight so {baby.name}'s chilla strips take ten minutes instead of forty.
          </IraNote>
        </div>
      </div>

      {/* Add / edit reminder */}
      <Modal
        open={adding || !!editing}
        onClose={closeDialog}
        title={editing ? "Edit reminder" : "Add a reminder"}
        subtitle="Anything you don't want to hold in your head"
        footer={
          <>
            {editing ? (
              <button
                onClick={() => {
                  removeReminder(editing.id);
                  closeDialog();
                }}
                className="mr-auto text-xs font-bold text-rose-foreground hover:underline underline-offset-2"
              >
                Delete
              </button>
            ) : null}
            <SoftButton onClick={closeDialog}>Cancel</SoftButton>
            <PrimaryButton onClick={save}>{editing ? "Save changes" : "Add reminder"}</PrimaryButton>
          </>
        }
      >
        <div className="space-y-3">
          <label className="block">
            <span className="mb-1 block text-[11px] font-bold text-muted-foreground">Reminder</span>
            <input
              className={inputClass}
              value={draft.title}
              onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))}
              placeholder="e.g. Thaw the spinach puree cubes"
              maxLength={80}
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-[11px] font-bold text-muted-foreground">
              A short note (optional)
            </span>
            <input
              className={inputClass}
              value={draft.sub}
              onChange={(e) => setDraft((d) => ({ ...d, sub: e.target.value }))}
              placeholder="Why it matters, or how long it takes"
              maxLength={80}
            />
          </label>
          <div className="space-y-3">
  <div className="grid gap-3 sm:grid-cols-2">
    <label className="block">
      <span className="mb-1 block text-[11px] font-bold text-muted-foreground">
        Day
      </span>
      <input
        type="date"
        className={inputClass}
        value={draft.dueDate}
        onChange={(e) =>
          setDraft((d) => ({
            ...d,
            dueDate: e.target.value,
            selectedDates: [e.target.value],
          }))
        }
      />
    </label>

    <label className="block">
      <span className="mb-1 block text-[11px] font-bold text-muted-foreground">
        Time
      </span>
      <input
        className={inputClass}
        value={draft.time}
        onChange={(e) =>
          setDraft((d) => ({ ...d, time: e.target.value }))
        }
        placeholder="8:00 PM"
        maxLength={10}
      />
    </label>
  </div>

  {!editing ? (
    <div>
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="text-[11px] font-bold text-muted-foreground">
          Repeat on multiple days
        </span>

        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() =>
              setDraft((d) => ({
                ...d,
                selectedDates: Array.from({ length: 7 }, (_, i) => isoDay(i)),
              }))
            }
            className="rounded-full bg-muted px-2.5 py-1 text-[10px] font-bold text-muted-foreground hover:text-foreground"
          >
            Every day
          </button>

          <button
            type="button"
            onClick={() =>
              setDraft((d) => ({
                ...d,
                selectedDates: Array.from({ length: 7 }, (_, i) => isoDay(i)).filter(
                  (_, i) => i % 2 === 0,
                ),
              }))
            }
            className="rounded-full bg-muted px-2.5 py-1 text-[10px] font-bold text-muted-foreground hover:text-foreground"
          >
            Alternate
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1.5">
        {Array.from({ length: 7 }, (_, i) => {
          const date = isoDay(i);
          const selected = draft.selectedDates.includes(date);
          const d = new Date(`${date}T12:00:00`);

          return (
            <button
              type="button"
              key={date}
              onClick={() =>
                setDraft((current) => {
                  const next = current.selectedDates.includes(date)
                    ? current.selectedDates.filter((value) => value !== date)
                    : [...current.selectedDates, date];

                  return {
                    ...current,
                    selectedDates: next,
                    dueDate: next[0] ?? current.dueDate,
                  };
                })
              }
              className={cn(
                "flex min-h-12 flex-col items-center justify-center rounded-xl border px-1 py-1.5 text-center transition",
                selected
                  ? "border-primary bg-primary text-primary-foreground shadow-soft"
                  : "border-border bg-card text-muted-foreground hover:border-primary/40",
              )}
            >
              <span className="text-[9px] font-bold uppercase">
                {d.toLocaleDateString("en-US", { weekday: "short" })}
              </span>
              <span className="text-sm font-extrabold">
                {d.getDate()}
              </span>
            </button>
          );
        })}
      </div>

      <p className="mt-2 text-[10px] text-muted-foreground">
        {draft.selectedDates.length === 0
          ? "Select at least one day."
          : draft.selectedDates.length === 1
            ? "1 day selected"
            : `${draft.selectedDates.length} days selected`}
      </p>
    </div>
  ) : null}
</div>
          <div>
            <span className="mb-1 block text-[11px] font-bold text-muted-foreground">Category</span>
            <div className="flex flex-wrap gap-1.5">
              {categories.map((c) => (
                <button
                  key={c}
                  onClick={() => setDraft((d) => ({ ...d, category: c }))}
                  className={cn(
                    "rounded-full px-3 py-1.5 text-[11px] font-bold transition",
                    draft.category === c
                      ? "bg-primary text-primary-foreground shadow-soft"
                      : "bg-muted text-muted-foreground hover:text-foreground"
                  )}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
