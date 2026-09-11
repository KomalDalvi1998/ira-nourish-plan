import { Loader2 } from "lucide-react";

import iraLogo from "@/assets/brand/ira-logo.png";
import { PrimaryButton } from "@/components/kit";

export function SessionStatusScreen({
  title,
  body,
  busy = false,
  actionLabel,
  onAction,
}: {
  title: string;
  body: string;
  busy?: boolean;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-md text-center">
        <img
          src={iraLogo}
          alt="Ira logo"
          width={512}
          height={512}
          className="mx-auto size-12 rounded-2xl bg-primary-soft object-contain p-1.5"
        />
        <h1 className="mt-5 text-xl font-extrabold tracking-tight text-foreground">{title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
        {busy ? (
          <Loader2 className="mx-auto mt-6 size-6 animate-spin text-primary" aria-hidden />
        ) : null}
        {actionLabel && onAction ? (
          <PrimaryButton onClick={onAction} className="mt-6">
            {actionLabel}
          </PrimaryButton>
        ) : null}
      </div>
    </div>
  );
}
