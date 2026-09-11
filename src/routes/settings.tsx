import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Bell,
  Database,
  Gauge,
  LogOut,
  RefreshCcw,
  Settings2,
  ShoppingBasket,
  Sparkles,
  UserRound,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { PageHeader } from "@/components/page-header";
import { Card, SectionTitle, Chip, Toggle, Disclaimer, PrimaryButton } from "@/components/kit";
import { IraNote } from "@/components/cards";
import { useOpenSidebar } from "./__root";
import { useApp } from "@/lib/store";
import { longAge } from "@/lib/baby";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings — Ira" },
      { name: "description", content: "Preferences for notifications, units and family members." },
      { property: "og:title", content: "Settings — Ira" },
      { property: "og:description", content: "Preferences for notifications, units and family members." },
    ],
  }),
  component: SettingsPage,
});

function SettingsRow({
  title,
  sub,
  right,
}: {
  title: string;
  sub?: string;
  right?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">
      <div className="min-w-0">
        <p className="text-xs font-bold text-foreground">{title}</p>
        {sub ? <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">{sub}</p> : null}
      </div>
      {right ? <div className="shrink-0">{right}</div> : null}
    </div>
  );
}

function SectionNumber({ n }: { n: number }) {
  return (
    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-[11px] font-extrabold text-primary-foreground">
      {n}
    </span>
  );
}

function SettingsPage() {
  const openSidebar = useOpenSidebar();
  const { baby, updateBaby, pantry, signOut, userEmail, authBusy } = useApp();

  const [mealsPerDay, setMealsPerDay] = useState(3);
  const [prefs, setPrefs] = useState({
    autoAddLowStock: true,
    expiryAlerts: true,
    planReady: true,
    prepReminders: true,
    dailyTip: true,
    weeklySummary: false,
    quietHours: true,
  });
  const [saved, setSaved] = useState(false);

  const togglePref = (key: keyof typeof prefs) => (v: boolean) =>
    setPrefs((p) => ({ ...p, [key]: v }));

  const bumpWeight = () => {
    // Demo "quick action": nudge weight so parents see it stays editable.
    updateBaby({ weightKg: baby.weightKg ? Math.round((baby.weightKg + 0.1) * 10) / 10 : null });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div>
      <PageHeader
        title="Settings"
        subtitle="Tune Ira to your family"
        onOpenMenu={openSidebar}
      />

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          {/* 1. Account & profile */}
          <Card>
            <div className="mb-4 flex items-center gap-3">
              <SectionNumber n={1} />
              <h2 className="text-base font-bold text-foreground">Account & Profile</h2>
            </div>
            <div className="divide-y divide-border">
              <SettingsRow
                title={baby.parentName || "Parent account"}
                sub={userEmail ?? "Signed in"}
                right={<Chip tone="sage">You</Chip>}
              />
              <SettingsRow
                title={`${baby.name} · ${longAge(baby.birthDate)}`}
                sub={baby.stage}
                right={
                  <Link to="/profile" className="text-xs font-semibold text-primary hover:underline underline-offset-2">
                    View profile
                  </Link>
                }
              />
              <SettingsRow
                title="Log out"
                sub="You'll need your email and password next time"
                right={
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={() => {
                      void signOut().catch((error: unknown) => {
                        toast.error(
                          error instanceof Error ? error.message : "Couldn't log out. Please try again.",
                        );
                      });
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground transition hover:bg-muted disabled:opacity-50"
                  >
                    <LogOut className="size-3.5" /> Log out
                  </button>
                }
              />
            </div>
          </Card>

          {/* 2. Meal plan & preferences */}
          <Card>
            <div className="mb-4 flex items-center gap-3">
              <SectionNumber n={2} />
              <h2 className="text-base font-bold text-foreground">Meal Plan & Preferences</h2>
            </div>
            <div className="divide-y divide-border">
              <SettingsRow
                title="Meals per day"
                sub="Breakfast, lunch and dinner, plus an optional snack"
                right={
                  <div className="flex items-center gap-1.5">
                    {[2, 3, 4].map((n) => (
                      <button
                        key={n}
                        onClick={() => setMealsPerDay(n)}
                        className={cn(
                          "size-8 rounded-lg text-xs font-extrabold transition",
                          mealsPerDay === n
                            ? "bg-primary text-primary-foreground shadow-soft"
                            : "bg-muted text-muted-foreground hover:text-foreground"
                        )}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                }
              />
              <SettingsRow
                title="Texture stage"
                sub={baby.stage}
                right={<Chip tone="honey">Auto from age</Chip>}
              />
              <SettingsRow
                title="Feeding goals"
                sub={baby.feedingGoals.join(" · ")}
                right={
                  <Link to="/profile" className="text-xs font-semibold text-primary hover:underline underline-offset-2">
                    Edit
                  </Link>
                }
              />
            </div>
          </Card>

          {/* 3. Pantry & grocery */}
          <Card>
            <div className="mb-4 flex items-center gap-3">
              <SectionNumber n={3} />
              <h2 className="text-base font-bold text-foreground">Pantry & Grocery</h2>
            </div>
            <div className="divide-y divide-border">
              <SettingsRow
                title="Auto-add low stock to shopping list"
                sub={`${pantry.filter((p) => p.status === "low").length} items low right now`}
                right={<Toggle checked={prefs.autoAddLowStock} onChange={togglePref("autoAddLowStock")} label="Auto-add low stock" />}
              />
              <SettingsRow
                title="Use-soon alerts"
                sub="Nudge me before produce passes its best"
                right={<Toggle checked={prefs.expiryAlerts} onChange={togglePref("expiryAlerts")} label="Use-soon alerts" />}
              />
            </div>
          </Card>

          {/* 4. Notifications & reminders */}
          <Card>
            <div className="mb-4 flex items-center gap-3">
              <SectionNumber n={4} />
              <h2 className="text-base font-bold text-foreground">Notifications & Reminders</h2>
            </div>
            <div className="divide-y divide-border">
              <SettingsRow title="Plan ready" sub="When tomorrow's plan is prepared" right={<Toggle checked={prefs.planReady} onChange={togglePref("planReady")} label="Plan ready" />} />
              <SettingsRow title="Prep reminders" sub="Soak, thaw and steam nudges" right={<Toggle checked={prefs.prepReminders} onChange={togglePref("prepReminders")} label="Prep reminders" />} />
              <SettingsRow title="Daily tip" sub="One gentle insight each morning" right={<Toggle checked={prefs.dailyTip} onChange={togglePref("dailyTip")} label="Daily tip" />} />
              <SettingsRow title="Weekly summary" sub="Variety and progress, every Sunday" right={<Toggle checked={prefs.weeklySummary} onChange={togglePref("weeklySummary")} label="Weekly summary" />} />
              <SettingsRow title="Quiet hours" sub="9:00 PM – 7:00 AM · urgent only" right={<Toggle checked={prefs.quietHours} onChange={togglePref("quietHours")} label="Quiet hours" />} />
            </div>
          </Card>

          {/* 5. Data & privacy */}
          <Card>
            <div className="mb-4 flex items-center gap-3">
              <SectionNumber n={5} />
              <h2 className="text-base font-bold text-foreground">Data & Privacy</h2>
            </div>
            <div className="divide-y divide-border">
              <SettingsRow
                title="Export my data"
                sub="Everything Ira remembers, as a download"
                right={
                  <button className="rounded-xl border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground transition hover:bg-muted">
                    Export
                  </button>
                }
              />
              <SettingsRow
                title="Delete account"
                sub="Removes profiles, plans and history permanently"
                right={
                  <button className="rounded-xl border border-rose-foreground/30 bg-rose/40 px-3 py-1.5 text-xs font-semibold text-rose-foreground transition hover:bg-rose/60">
                    Delete
                  </button>
                }
              />
            </div>
            <Disclaimer className="mt-4" />
          </Card>

          {/* 6. App */}
          <Card>
            <div className="mb-4 flex items-center gap-3">
              <SectionNumber n={6} />
              <h2 className="text-base font-bold text-foreground">App</h2>
            </div>
            <div className="divide-y divide-border">
              <SettingsRow title="Theme" sub="Calm light" right={<Chip tone="cream">Light</Chip>} />
              <SettingsRow title="Units" sub="Grams, kilograms and millilitres" right={<Chip tone="sky">Metric</Chip>} />
              <SettingsRow title="Version" sub="Ira early preview" right={<Chip tone="lavender">0.2</Chip>} />
            </div>
          </Card>
        </div>

        {/* Right rail — quick actions */}
        <div className="space-y-5">
          <Card>
            <SectionTitle icon={Gauge} title="Quick actions" sub="The things parents update most" />
            <div className="space-y-2">
              <button
                onClick={bumpWeight}
                className="flex w-full items-center gap-2.5 rounded-xl border border-border bg-background px-3.5 py-2.5 text-left text-xs font-semibold text-foreground transition hover:bg-muted"
              >
                <ScaleIcon /> Update weight {baby.weightKg ? `(${baby.weightKg} kg)` : ""}
              </button>
              {[
                { label: "Re-run first-time setup", to: "/onboarding", icon: Sparkles },
                { label: "Sync pantry with plan", to: "/grocery", icon: ShoppingBasket },
                { label: "Review notifications", to: "/notifications", icon: Bell },
                { label: "Adjust reminders", to: "/reminders", icon: RefreshCcw },
              ].map((a) => (
                <Link
                  key={a.label}
                  to={a.to}
                  className="flex items-center gap-2.5 rounded-xl border border-border bg-background px-3.5 py-2.5 text-xs font-semibold text-foreground transition hover:bg-muted"
                >
                  <a.icon className="size-4 text-muted-foreground" /> {a.label}
                </Link>
              ))}
            </div>
            {saved ? (
              <p className="mt-3 rounded-xl bg-sage px-3 py-2 text-[11px] font-semibold text-sage-foreground">
                Saved — {baby.name}'s profile is up to date.
              </p>
            ) : null}
          </Card>

          <Card className="text-center">
            <img
              src={baby.avatar}
              alt={baby.name}
              width={512}
              height={512}
              className="mx-auto size-14 rounded-2xl object-cover"
            />
            <p className="mt-2 text-sm font-extrabold text-foreground">{baby.name}</p>
            <p className="text-xs text-muted-foreground">{longAge(baby.birthDate)}</p>
            <PrimaryButton className="mt-3 w-full" onClick={() => {}}>
              <UserRound className="size-4" /> Manage family
            </PrimaryButton>
          </Card>

          <IraNote>
            Defaults are intentionally gentle — you can tune everything, but most families never need
            to. I'll adapt as {baby.name} grows, automatically.
          </IraNote>
        </div>
      </div>
    </div>
  );
}

function ScaleIcon() {
  return <Settings2 className="size-4 text-muted-foreground" />;
}
