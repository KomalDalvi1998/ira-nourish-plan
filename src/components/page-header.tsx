/**
 * Consistent top header: page title, Ask Ira pill, notifications,
 * and the baby profile selector from the designs.
 */
import { Link } from "@tanstack/react-router";
import { Bell, ChevronDown, Heart, Menu } from "lucide-react";

import { useApp } from "@/lib/store";
import { AskIraButton } from "./kit";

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

        <Link
          to="/profile"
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
          <ChevronDown className="size-3.5 text-muted-foreground" />
        </Link>
      </div>
    </header>
  );
}
