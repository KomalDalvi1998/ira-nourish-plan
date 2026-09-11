import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { useState } from "react";

import { Card, Field, inputClass, PrimaryButton } from "@/components/kit";
import { useApp } from "@/lib/store";
import iraLogo from "@/assets/brand/ira-logo.png";
import iraMascot from "@/assets/brand/ira-mascot.png";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Choose a new password — Ira" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const { passwordRecovery, updatePassword, signOut, authBusy } = useApp();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const submit = async () => {
    if (password.length < 6) {
      setError("Password needs at least 6 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Those passwords don't match.");
      return;
    }
    setError(null);
    setBusy(true);
    try {
      await updatePassword(password);
      setDone(true);
      await signOut();
      navigate({ to: "/login" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't update your password. Please try again.");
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
            Choose a new password
          </h1>
          <p className="mt-1 text-center text-sm text-muted-foreground">
            Enter it twice so Ira can lock it in.
          </p>

          {!passwordRecovery && !done ? (
            <p className="mt-5 rounded-xl border border-honey/70 bg-honey/40 px-3 py-2 text-xs font-semibold text-honey-foreground">
              This reset link is missing or has expired. Request a new one from the login screen.
            </p>
          ) : (
            <form
              className="mt-5 space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                void submit();
              }}
            >
              <Field label="New password">
                <input
                  className={inputClass}
                  type="password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                />
              </Field>
              <Field label="Confirm password">
                <input
                  className={inputClass}
                  type="password"
                  autoComplete="new-password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  placeholder="Type it again"
                />
              </Field>
              {error ? (
                <p className="rounded-xl border border-rose/70 bg-rose/40 px-3 py-2 text-xs font-semibold text-rose-foreground">
                  {error}
                </p>
              ) : null}
              <PrimaryButton type="submit" className="w-full" disabled={busy || authBusy}>
                {busy || authBusy ? <Loader2 className="size-4 animate-spin" /> : null}
                Update password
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
