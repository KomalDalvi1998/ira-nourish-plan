/**
 * Ira's persistent left sidebar — primary navigation, secondary links,
 * and the little "I'm Ira, here for you" companion card from the designs.
 */
import { Link, useRouterState } from "@tanstack/react-router";
import {
  Bell,
  BookOpen,
  CalendarCheck,
  CalendarClock,
  HelpCircle,
  Home,
  Lightbulb,
  LineChart,
  NotebookPen,
  Settings,
  ShoppingBasket,
  Sprout,
  UserRound,
  X,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { useApp } from "@/lib/store";
import iraLogo from "@/assets/brand/ira-logo.png";
import iraMascot from "@/assets/brand/ira-mascot.png";

const mainNav = [
  { title: "Home", url: "/", icon: Home },
  { title: "Today's Plan", url: "/todays-plan", icon: CalendarCheck },
  { title: "Tomorrow's Plan", url: "/tomorrows-plan", icon: CalendarClock },
  { title: "Food Library", url: "/food-library", icon: BookOpen },
  { title: "Log Meal", url: "/log-meal", icon: NotebookPen },
  { title: "Tracking", url: "/tracking", icon: LineChart },
  { title: "Grocery & Pantry", url: "/grocery", icon: ShoppingBasket },
  { title: "Reminders", url: "/reminders", icon: Bell },
  { title: "Daily Tips", url: "/daily-tips", icon: Lightbulb },
];

const secondaryNav = [
  { title: "Profile", url: "/profile", icon: UserRound },
  { title: "Settings", url: "/settings", icon: Settings },
  { title: "Help & Support", url: "/help", icon: HelpCircle },
];

function NavItem({
  item,
  active,
  onNavigate,
}: {
  item: { title: string; url: string; icon: typeof Home };
  active: boolean;
  onNavigate?: (() => void) | undefined;
}) {
  return (
    <Link
      to={item.url}
      onClick={onNavigate}
      className={cn(
        "flex items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-medium transition",
        active
          ? "bg-sage font-semibold text-sage-foreground shadow-soft"
          : "text-muted-foreground hover:bg-muted hover:text-foreground"
      )}
    >
      <item.icon className={cn("size-4", active && "text-primary")} />
      {item.title}
      {active ? <span className="ml-auto size-1.5 rounded-full bg-primary" /> : null}
    </Link>
  );
}

export function AppSidebar({
  mobileOpen,
  onClose,
}: {
  mobileOpen?: boolean;
  onClose?: () => void;
}) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { baby } = useApp();

  const isActive = (url: string) =>
    url === "/" ? pathname === "/" : pathname.startsWith(url);

  return (
    <>
      {/* Mobile scrim */}
      <div
        className={cn(
          "fixed inset-0 z-40 bg-foreground/20 backdrop-blur-sm transition-opacity lg:hidden",
          mobileOpen ? "opacity-100" : "pointer-events-none opacity-0"
        )}
        onClick={onClose}
      />

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-60 flex-col border-r border-sidebar-border bg-sidebar transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Logo */}
        <div className="flex items-center gap-2.5 px-5 pb-4 pt-5">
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
          <button
            onClick={onClose}
            className="ml-auto rounded-lg p-1.5 text-muted-foreground hover:bg-muted lg:hidden"
            aria-label="Close menu"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 space-y-0.5 overflow-y-auto px-3">
          {mainNav.map((item) => (
            <NavItem key={item.url} item={item} active={isActive(item.url)} onNavigate={onClose} />
          ))}

          <div className="mx-3 my-3 border-t border-sidebar-border" />

          {secondaryNav.map((item) => (
            <NavItem key={item.url} item={item} active={isActive(item.url)} onNavigate={onClose} />
          ))}
        </nav>

        {/* Ira companion card */}
        <div className="p-3">
          <Link
            to="/ask-ira"
            onClick={onClose}
            className="block rounded-2xl border border-sage bg-primary-soft/60 p-3.5 transition hover:shadow-soft"
          >
            <div className="flex items-center gap-2.5">
              <img
                src={iraMascot}
                alt="Ira"
                width={512}
                height={512}
                loading="lazy"
                className="size-9 rounded-full bg-card object-cover p-0.5"
              />
              <p className="text-xs font-bold text-sage-foreground">
                I'm Ira, here for you
              </p>
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-sage-foreground/80">
              Ask me anything about {baby.name}'s meals — I remember everything.
            </p>
            <span className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1.5 text-[11px] font-semibold text-primary-foreground">
              <Sprout className="size-3" /> Ask Ira
            </span>
          </Link>
        </div>
      </aside>
    </>
  );
}
