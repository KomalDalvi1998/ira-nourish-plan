import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  Bell,
  CalendarCheck,
  CheckCheck,
  Lightbulb,
  Moon,
  ShoppingBasket,
  Sparkles,
} from "lucide-react";
import { useState } from "react";

import { PageHeader } from "@/components/page-header";
import { Card, SectionTitle, Toggle, Modal, SoftButton, PrimaryButton } from "@/components/kit";
import { IraNote } from "@/components/cards";
import { useOpenSidebar } from "./__root";
import { useApp } from "@/lib/store";
import { cn } from "@/lib/utils";
import type { IraNotification, NotificationCategory } from "@/lib/types";

export const Route = createFileRoute("/notifications")({
  head: () => ({
    meta: [
      { title: "Notifications — Ira" },
      {
        name: "description",
        content: "Everything Ira has nudged you about — plans, prep reminders, pantry alerts and gentle tips.",
      },
      { property: "og:title", content: "Notifications — Ira" },
      {
        property: "og:description",
        content: "Plans, prep reminders, pantry alerts and gentle tips — all in one calm feed.",
      },
    ],
  }),
  component: NotificationsPage,
});

const categoryMeta: Record<
  NotificationCategory,
  { label: string; icon: typeof Bell; tone: string }
> = {
  meals: { label: "Meals & Plans", icon: CalendarCheck, tone: "bg-sage text-sage-foreground" },
  reminders: { label: "Reminders", icon: Bell, tone: "bg-honey text-honey-foreground" },
  pantry: { label: "Pantry", icon: ShoppingBasket, tone: "bg-blush text-blush-foreground" },
  tips: { label: "Tips", icon: Lightbulb, tone: "bg-cream text-cream-foreground" },
  insights: { label: "Insights", icon: Sparkles, tone: "bg-lavender text-lavender-foreground" },
};

const filters: Array<{ id: NotificationCategory | "all"; label: string }> = [
  { id: "all", label: "All" },
  { id: "meals", label: "Meals & Plans" },
  { id: "reminders", label: "Reminders" },
  { id: "pantry", label: "Pantry" },
  { id: "tips", label: "Tips" },
  { id: "insights", label: "Insights" },
];

const groups: Array<IraNotification["group"]> = ["Today", "Yesterday", "This week"];

function NotificationsPage() {
  const openSidebar = useOpenSidebar();
  const { baby, notifications, unreadNotifications, markNotificationRead, markAllNotificationsRead } =
    useApp();
  const navigate = useNavigate();
  const [filter, setFilter] = useState<NotificationCategory | "all">("all");
  const [openNote, setOpenNote] = useState<IraNotification | null>(null);
  const [settings, setSettings] = useState({
    plans: true,
    reminders: true,
    pantry: true,
    tips: true,
    weekly: true,
    quietHours: true,
  });

  const visible = notifications.filter((n) => filter === "all" || n.category === filter);

  const set = (key: keyof typeof settings) => (v: boolean) =>
    setSettings((prev) => ({ ...prev, [key]: v }));

  return (
    <div>
      <PageHeader
        title="Notifications"
        subtitle={
          unreadNotifications
            ? `${unreadNotifications} new since you last checked`
            : "You're all caught up"
        }
        onOpenMenu={openSidebar}
      />

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          {/* Filters */}
          <div className="flex flex-wrap items-center gap-2">
            {filters.map((f) => (
              <button
                key={f.id}
                onClick={() => setFilter(f.id)}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-xs font-bold transition",
                  filter === f.id
                    ? "bg-primary text-primary-foreground shadow-soft"
                    : "border border-border bg-card text-muted-foreground hover:text-foreground"
                )}
              >
                {f.label}
              </button>
            ))}
            {unreadNotifications > 0 ? (
              <button
                onClick={markAllNotificationsRead}
                className="ml-auto inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline underline-offset-2"
              >
                <CheckCheck className="size-3.5" /> Mark all as read
              </button>
            ) : null}
          </div>

          {/* Feed */}
          {groups.map((group) => {
            const items = visible.filter((n) => n.group === group);
            if (!items.length) return null;
            return (
              <Card key={group}>
                <SectionTitle title={group} sub={`${items.length} update${items.length > 1 ? "s" : ""}`} />
                <div className="space-y-2">
                  {items.map((n) => {
                    const meta = categoryMeta[n.category];
                    return (
                      <button
                        key={n.id}
                        onClick={() => setOpenNote(n)}
                        className={cn(
                          "flex w-full items-start gap-3 rounded-xl border p-3.5 text-left transition",
                          n.read
                            ? "border-border bg-background"
                            : "border-primary/30 bg-sage/40 shadow-soft"
                        )}
                      >
                        <span
                          className={cn(
                            "flex size-9 shrink-0 items-center justify-center rounded-xl",
                            meta.tone
                          )}
                        >
                          <meta.icon className="size-4" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-2">
                            <span className="text-xs font-bold text-foreground">{n.title}</span>
                            {!n.read ? (
                              <span className="size-1.5 shrink-0 rounded-full bg-primary" />
                            ) : null}
                          </span>
                          <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                            {n.body}
                          </span>
                          <span className="mt-1 block text-[10px] font-semibold text-muted-foreground/70">
                            {meta.label} · {n.time}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </Card>
            );
          })}

          {!visible.length ? (
            <Card className="py-10 text-center">
              <p className="text-sm font-bold text-foreground">Nothing here yet</p>
              <p className="mt-1 text-xs text-muted-foreground">
                No notifications in this category — I'll only nudge you when it matters.
              </p>
            </Card>
          ) : null}
        </div>

        {/* Right rail */}
        <div className="space-y-5">
          <Card>
            <SectionTitle title="Notification settings" sub="Only what helps, never noise" />
            <div className="space-y-3.5">
              {(
                [
                  { key: "plans", label: "Meal plans ready", sub: "When tomorrow's plan is prepared" },
                  { key: "reminders", label: "Prep reminders", sub: "Soak, thaw and steam nudges" },
                  { key: "pantry", label: "Pantry alerts", sub: "Low stock and use-soon items" },
                  { key: "tips", label: "Daily tip", sub: "One gentle insight each morning" },
                  { key: "weekly", label: "Weekly summary", sub: "Variety and progress, every Sunday" },
                ] as const
              ).map((row) => (
                <div key={row.key} className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold text-foreground">{row.label}</p>
                    <p className="text-[11px] text-muted-foreground">{row.sub}</p>
                  </div>
                  <Toggle checked={settings[row.key]} onChange={set(row.key)} label={row.label} />
                </div>
              ))}
            </div>
          </Card>

          <Card className="flex items-center gap-4">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-lavender text-lavender-foreground">
              <Moon className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-foreground">Quiet hours</p>
              <p className="text-[11px] text-muted-foreground">9:00 PM – 7:00 AM · only urgent alerts</p>
            </div>
            <Toggle checked={settings.quietHours} onChange={set("quietHours")} label="Quiet hours" />
          </Card>

          <Card>
            <SectionTitle title="Summary" sub="This week" />
            <div className="grid grid-cols-3 gap-2 text-center">
              {[
                { value: notifications.length, label: "Total" },
                { value: notifications.filter((n) => n.category === "reminders").length, label: "Reminders" },
                { value: unreadNotifications, label: "Unread" },
              ].map((s) => (
                <div key={s.label} className="rounded-xl bg-muted px-2 py-3">
                  <p className="text-lg font-extrabold text-foreground">{s.value}</p>
                  <p className="text-[10px] font-semibold text-muted-foreground">{s.label}</p>
                </div>
              ))}
            </div>
          </Card>

          <IraNote>
            I keep notifications rare and useful — {baby.name}'s plan, prep that saves you time, and
            pantry alerts before food goes to waste. Anything medical goes straight to your
            pediatrician, never to a notification.
          </IraNote>
        </div>
      </div>

      {/* Detail dialog — closing it marks the notification read. */}
      <Modal
        open={!!openNote}
        onClose={() => {
          if (openNote) markNotificationRead(openNote.id);
          setOpenNote(null);
        }}
        title={openNote?.title ?? ""}
        subtitle={
          openNote ? `${categoryMeta[openNote.category].label} · ${openNote.group} · ${openNote.time}` : ""
        }
        footer={
          <>
            <SoftButton
              onClick={() => {
                if (openNote) markNotificationRead(openNote.id);
                setOpenNote(null);
              }}
            >
              Close
            </SoftButton>
            {openNote?.actionTo ? (
              <PrimaryButton
                onClick={() => {
                  const to = openNote.actionTo!;
                  markNotificationRead(openNote.id);
                  setOpenNote(null);
                  navigate({ to });
                }}
              >
                {openNote.actionLabel ?? "Open"}
              </PrimaryButton>
            ) : null}
          </>
        }
      >
        <p className="text-[13px] leading-relaxed text-foreground">{openNote?.body}</p>
        {openNote?.detail ? (
          <p className="mt-3 rounded-xl bg-muted p-3.5 text-xs leading-relaxed text-muted-foreground">
            {openNote.detail}
          </p>
        ) : null}
      </Modal>
    </div>
  );
}
