/**
 * Consistent top header: page title, Ask Ira pill, notifications,
 * and the baby profile selector from the designs.
 */
import { Link, useNavigate } from "@tanstack/react-router";
import {
  Bell,
  Check,
  ChevronDown,
  Heart,
  Menu,
  Plus,
  Settings,
  User,
  Users,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { useApp } from "@/lib/store";
import { AskIraButton } from "./kit";
import { cn } from "@/lib/utils";

export function PageHeader({
  title,
  subtitle,
  showHeart = true,
  onOpenMenu,
}: {
  title: string;
  subtitle?: string;
  showHeart?: boolean;
  onOpenMenu?: () => void;
}) {
  const { baby, unreadNotifications: unread } = useApp();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const go = (to: string) => {
    setOpen(false);
    navigate({ to });
  };

  return (
    <header className="mb-6 flex flex-wrap items-center gap-3">
      <button
        onClick={onOpenMenu}
        className="rounded-xl border border-border bg-card p-2.5 text-foreground shadow-soft lg:hidden"
        aria-label="Open menu"
      >
        <Menu className="size-4" />
      </button>

      <div className="min-w-0 flex-1">
        <h1 className="flex items-center gap-2 text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
          {title}
          {showHeart ? <Heart className="size-4 fill-blush-foreground/30 text-blush-foreground" /> : null}
        </h1>
        {subtitle ? (
          <p className="mt-0.5 text-xs text-muted-foreground sm:text-[13px]">{subtitle}</p>
        ) : null}
      </div>

      <div className="flex items-center gap-2.5">
        <AskIraButton className="hidden sm:inline-flex" />

        <Link
          to="/notifications"
          className="relative rounded-xl border border-border bg-card p-2.5 text-muted-foreground shadow-soft transition hover:text-foreground"
          aria-label={`Notifications${unread > 0 ? `, ${unread} unread` : ""}`}
        >
          <Bell className="size-4" />
          {unread > 0 ? (
            <span className="absolute -right-1 -top-1 flex size-4 items-center justify-center rounded-full bg-blush-foreground text-[9px] font-bold text-card">
              {unread}
            </span>
          ) : null}
        </Link>

        {/* Baby selector */}
        <div className="relative" ref={wrapRef}>
          <button
            onClick={() => setOpen((v) => !v)}
            aria-haspopup="menu"
            aria-expanded={open}
            className="flex items-center gap-2 rounded-xl border border-border bg-card py-1.5 pl-1.5 pr-2.5 shadow-soft transition hover:shadow-lift"
          >
            <img
              src={baby.avatar}
              alt={baby.name}
              width={512}
              height={512}
              className="size-7 rounded-lg object-cover"
            />
            <span className="hidden text-left sm:block">
              <span className="block text-xs font-bold leading-tight text-foreground">
                {baby.name}
              </span>
              <span className="block text-[10px] leading-tight text-muted-foreground">
                {baby.ageLabel}
              </span>
            </span>
            <ChevronDown
              className={cn("size-3.5 text-muted-foreground transition", open && "rotate-180")}
            />
          </button>

          {open ? (
            <div
              role="menu"
              className="absolute right-0 z-40 mt-2 w-60 overflow-hidden rounded-2xl border border-border bg-card p-1.5 shadow-lift"
            >
              <p className="px-3 pb-1 pt-2 text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
                Switch baby
              </p>
              <button
                role="menuitem"
                onClick={() => go("/profile")}
                className="flex w-full items-center gap-2.5 rounded-xl bg-sage/50 px-3 py-2 text-left"
              >
                <img
                  src={baby.avatar}
                  alt=""
                  width={512}
                  height={512}
                  className="size-7 rounded-lg object-cover"
                />
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-bold text-foreground">{baby.name}</span>
                  <span className="block text-[10px] text-muted-foreground">
                    {baby.ageLabel} · {baby.stage}
                  </span>
                </span>
                <Check className="size-3.5 shrink-0 text-primary" />
              </button>

              <button
                role="menuitem"
                onClick={() => go("/onboarding")}
                className="mt-1 flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left transition hover:bg-muted"
              >
                <span className="flex size-7 items-center justify-center rounded-lg border border-dashed border-border text-muted-foreground">
                  <Plus className="size-3.5" />
                </span>
                <span className="text-xs font-semibold text-foreground">Add another baby</span>
              </button>

              <div className="my-1.5 h-px bg-border" />

              {[
                { label: "View profile", icon: User, to: "/profile" },
                { label: "Manage babies", icon: Users, to: "/profile" },
                { label: "Account & settings", icon: Settings, to: "/settings" },
              ].map((row) => (
                <button
                  key={row.label}
                  role="menuitem"
                  onClick={() => go(row.to)}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left transition hover:bg-muted"
                >
                  <row.icon className="size-3.5 text-muted-foreground" />
                  <span className="text-xs font-semibold text-foreground">{row.label}</span>
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
