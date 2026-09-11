import { createFileRoute, Link } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { useState } from "react";

import { Card, Field, inputClass, PrimaryButton } from "@/components/kit";
import { useApp } from "@/lib/store";
import iraLogo from "@/assets/brand/ira-logo.png";
import iraMascot from "@/assets/brand/ira-mascot.png";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({
    meta: [
      { title: "Reset your password — Ira" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ForgotPasswordPage,
});

function ForgotPasswordPage() {
  const { requestPasswordReset } = useApp();
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const submit = async () => {
    const trimmed = email.trim();
    if (!trimmed) {
      setError("Please enter the email you use for Ira.");
      return;
    }
    setError(null);
    setBusy(true);
    try {
      await requestPasswordReset(trimmed);
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't send a reset email. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-background px-4 py-10">
      <div className="mx-auto max-w-md">
        <div className="mb-6 flex items-center gap-2.5">
          <img
            src={iraLogo}
            alt="Ira logo"
            width={512}
            height={512}
            className="size-9 rounded-xl bg-primary-soft object-contain p-1"
          />
          <div>
            <p className="text-lg font-extrabold leading-none text-primary">Ira</p>
            <p className="mt-0.5 text-[10px] font-medium text-muted-foreground">Nourishing little ones</p>
          </div>
        </div>

        <Card className="p-6 sm:p-8">
          <img
            src={iraMascot}
            alt="Ira"
            width={512}
            height={512}
            className="mx-auto size-16 rounded-full bg-sage object-cover p-1"
          />
          <h1 className="mt-4 text-center text-xl font-extrabold tracking-tight text-foreground">
            Forgot your password?
          </h1>
          <p className="mt-1 text-center text-sm text-muted-foreground">
            Enter your email and I'll send a reset link if an Ira account uses it.
          </p>

          {sent ? (
            <p className="mt-5 rounded-xl border border-sage/70 bg-sage/40 px-3 py-2 text-xs font-semibold text-sage-foreground">
              If that email is registered with Ira, a reset link is on its way. Check your inbox and spam folder.
            </p>
          ) : (
            <form
              className="mt-5 space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                void submit();
              }}
            >
              <Field label="Email">
                <input
                  className={inputClass}
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@email.com"
                />
              </Field>
              {error ? (
                <p className="rounded-xl border border-rose/70 bg-rose/40 px-3 py-2 text-xs font-semibold text-rose-foreground">
                  {error}
                </p>
              ) : null}
              <PrimaryButton type="submit" className="w-full" disabled={busy}>
                {busy ? <Loader2 className="size-4 animate-spin" /> : null}
                Send reset email
              </PrimaryButton>
            </form>
          )}

          <p className="mt-5 text-center text-xs">
            <Link to="/login" className="font-semibold text-primary hover:underline">
              Back to login
            </Link>
          </p>
        </Card>
      </div>
    </div>
  );
}
