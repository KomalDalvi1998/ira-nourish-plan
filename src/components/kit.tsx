/**
 * Ira UI kit — small shared primitives built entirely on design tokens.
 * Pages compose these instead of writing ad-hoc styles.
 */
import { Link } from "@tanstack/react-router";
import { MessageCircleHeart, X } from "lucide-react";
import { useEffect, type ComponentType, type ReactNode } from "react";

import { cn } from "@/lib/utils";
import type { ChipTone, MealTag } from "@/lib/types";
import iraMascot from "@/assets/brand/ira-mascot.png";

/* ---------------------------------- Card ---------------------------------- */

export function Card({
  className,
  children,
  id,
}: {
  className?: string;
  children: ReactNode;
  id?: string;
}) {
  return (
    <section
      id={id}
      className={cn("rounded-2xl border border-border bg-card p-5 shadow-soft", className)}
    >
      {children}
    </section>
  );
}

/* ------------------------------ Section title ----------------------------- */

export function SectionTitle({
  icon: Icon,
  title,
  sub,
  linkTo,
  linkLabel,
  className,
}: {
  icon?: ComponentType<{ className?: string }>;
  title: string;
  sub?: string;
  linkTo?: string;
  linkLabel?: string;
  className?: string;
}) {
  return (
    <div className={cn("mb-4 flex items-center justify-between gap-3", className)}>
      <div className="flex items-center gap-2.5">
        {Icon ? (
          <span className="flex size-8 items-center justify-center rounded-lg bg-sage text-sage-foreground">
            <Icon className="size-4" />
          </span>
        ) : null}
        <div>
          <h2 className="text-base font-bold text-foreground">{title}</h2>
          {sub ? <p className="text-xs text-muted-foreground">{sub}</p> : null}
        </div>
      </div>
      {linkTo && linkLabel ? (
        <Link
          to={linkTo}
          className="text-xs font-semibold text-primary hover:underline underline-offset-2"
        >
          {linkLabel} →
        </Link>
      ) : null}
    </div>
  );
}

/* ---------------------------------- Chip ---------------------------------- */

const chipTones: Record<ChipTone, string> = {
  sage: "bg-sage text-sage-foreground",
  honey: "bg-honey text-honey-foreground",
  lavender: "bg-lavender text-lavender-foreground",
  blush: "bg-blush text-blush-foreground",
  rose: "bg-rose text-rose-foreground",
  sky: "bg-sky text-sky-foreground",
  cream: "bg-cream text-cream-foreground",
};

export function Chip({
  tone = "sage",
  className,
  children,
}: {
  tone?: ChipTone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none",
        chipTones[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

export function TagList({ tags }: { tags: MealTag[] }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {tags.map((t) => (
        <Chip key={t.label} tone={t.tone}>
          {t.label}
        </Chip>
      ))}
    </div>
  );
}

/* -------------------------------- Icon badge ------------------------------ */

export function IconBadge({
  tone = "sage",
  icon: Icon,
  className,
}: {
  tone?: ChipTone;
  icon: ComponentType<{ className?: string }>;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "flex size-9 shrink-0 items-center justify-center rounded-xl",
        chipTones[tone],
        className
      )}
    >
      <Icon className="size-4" />
    </span>
  );
}

/* ------------------------------- Progress bar ----------------------------- */

export function ProgressBar({
  value,
  tone = "bg-primary",
  className,
}: {
  value: number; // 0..1
  tone?: string;
  className?: string;
}) {
  return (
    <div className={cn("h-1.5 w-full overflow-hidden rounded-full bg-muted", className)}>
      <div
        className={cn("h-full rounded-full transition-all", tone)}
        style={{ width: `${Math.round(Math.min(Math.max(value, 0), 1) * 100)}%` }}
      />
    </div>
  );
}

/* --------------------------------- Buttons -------------------------------- */

export function PrimaryButton({
  className,
  children,
  onClick,
  type,
  disabled,
}: {
  className?: string;
  children: ReactNode;
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
}) {
  return (
    <button
      type={type ?? "button"}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-soft transition hover:brightness-110 active:scale-[0.98]",
        disabled && "pointer-events-none opacity-50",
        className
      )}
    >
      {children}
    </button>
  );
}

export function SoftButton({
  className,
  children,
  onClick,
}: {
  className?: string;
  children: ReactNode;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-semibold text-foreground transition hover:bg-muted active:scale-[0.98]",
        className
      )}
    >
      {children}
    </button>
  );
}

/* ------------------------------- Ask Ira pill ----------------------------- */

export function AskIraButton({ label = "Ask Ira anything", className }: { label?: string; className?: string }) {
  return (
    <Link
      to="/ask-ira"
      className={cn(
        "inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-soft transition hover:brightness-110",
        className
      )}
    >
      <MessageCircleHeart className="size-3.5" />
      {label}
    </Link>
  );
}

/* --------------------------------- Ira mark ------------------------------- */

export function IraMark({ className }: { className?: string }) {
  return (
    <img
      src={iraMascot}
      alt="Ira"
      width={512}
      height={512}
      loading="lazy"
      className={cn("size-8 rounded-full bg-sage object-cover p-0.5", className)}
    />
  );
}

/* -------------------------------- Disclaimer ------------------------------ */

export function Disclaimer({ className }: { className?: string }) {
  return (
    <p className={cn("text-[11px] leading-relaxed text-muted-foreground", className)}>
      Ira provides general, informational guidance based on widely accepted feeding principles.
      It is not medical advice and never a substitute for your pediatrician, who knows your
      little one's health history best. Never start or stop any medicine or supplement based on
      anything here.
    </p>
  );
}

/* --------------------------------- Toggle --------------------------------- */

export function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label ?? "Toggle"}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative h-6 w-11 shrink-0 rounded-full transition-colors",
        checked ? "bg-primary" : "bg-muted-foreground/25"
      )}
    >
      <span
        className={cn(
          "absolute top-0.5 size-5 rounded-full bg-card shadow transition-all",
          checked ? "left-[22px]" : "left-0.5"
        )}
      />
    </button>
  );
}

/* --------------------------- Form field (label) ---------------------------- */

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-bold text-foreground">{label}</span>
      {children}
      {hint ? <span className="mt-1 block text-[11px] text-muted-foreground">{hint}</span> : null}
    </label>
  );
}

export const inputClass =
  "w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition placeholder:text-muted-foreground/70 focus:border-ring";

/* ---------------------------------- Modal --------------------------------- */

/**
 * A small, dependency-free dialog. Closing always runs `onClose`, which the
 * notification feed uses to mark an item read.
 */
export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  size = "md",
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  subtitle?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  size?: "sm" | "md" | "lg";
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const widths = { sm: "max-w-sm", md: "max-w-md", lg: "max-w-2xl" };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center">
      <div
        className="absolute inset-0 bg-foreground/25 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden
      />
      <div
        role="dialog"
        aria-modal="true"
        className={cn(
          "relative w-full overflow-hidden rounded-2xl border border-border bg-card shadow-lift",
          widths[size]
        )}
      >
        <div className="flex items-start gap-3 border-b border-border px-5 py-4">
          <div className="min-w-0 flex-1">
            <h2 className="text-sm font-extrabold text-foreground">{title}</h2>
            {subtitle ? (
              <p className="mt-0.5 text-[11px] text-muted-foreground">{subtitle}</p>
            ) : null}
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-1.5 text-muted-foreground transition hover:bg-muted hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </div>
        <div className="max-h-[65vh] overflow-y-auto px-5 py-4">{children}</div>
        {footer ? (
          <div className="flex flex-wrap justify-end gap-2 border-t border-border bg-background/60 px-5 py-3.5">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  );
}

/* ------------------------------- Choice row ------------------------------- */

/** A large tappable option used inside dialogs (Change meal, Rework plan). */
export function ChoiceRow({
  icon: Icon,
  title,
  sub,
  onClick,
  selected,
}: {
  icon?: ComponentType<{ className?: string }>;
  title: string;
  sub?: string;
  onClick: () => void;
  selected?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex w-full items-center gap-3 rounded-xl border p-3.5 text-left transition",
        selected
          ? "border-primary bg-sage/50 shadow-soft"
          : "border-border bg-background hover:bg-muted"
      )}
    >
      {Icon ? (
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-sage text-sage-foreground">
          <Icon className="size-4" />
        </span>
      ) : null}
      <span className="min-w-0 flex-1">
        <span className="block text-xs font-bold text-foreground">{title}</span>
        {sub ? <span className="block text-[11px] text-muted-foreground">{sub}</span> : null}
      </span>
    </button>
  );
}
