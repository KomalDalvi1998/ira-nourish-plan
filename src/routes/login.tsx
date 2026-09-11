import { createFileRoute, Link } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Card, Field, inputClass, PrimaryButton } from "@/components/kit";
import { useApp } from "@/lib/store";
import { cn } from "@/lib/utils";
import iraLogo from "@/assets/brand/ira-logo.png";
import iraMascot from "@/assets/brand/ira-mascot.png";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Welcome to Ira" },
      {
        name: "description",
        content: "Sign in or create an account to let Ira remember your baby and plan meals.",
      },
      { property: "og:title", content: "Welcome to Ira" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const { signIn, signUp, authBusy } = useApp();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError("Please enter both email and password.");
      return;
    }
    if (password.length < 6) {
      setError("Password needs at least 6 characters.");
      return;
    }

    setError(null);
    try {
      if (mode === "login") {
        await signIn(trimmedEmail, password);
      } else {
        const result = await signUp(trimmedEmail, password);
        if (result.needsEmailConfirmation) {
          toast.message("Check your email", {
            description: "Confirm your address to finish creating your Ira account, then log in.",
          });
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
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
            <p className="mt-0.5 text-[10px] font-medium text-muted-foreground">
              Nourishing little ones
            </p>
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
            {mode === "login" ? "Welcome back" : "Create your Ira account"}
          </h1>
          <p className="mt-1 text-center text-sm text-muted-foreground">
            {mode === "login"
              ? "I'll pick up exactly where we left your little one."
              : "A quiet place to remember your baby and plan gentle meals."}
          </p>

          <div className="mt-5 grid grid-cols-2 gap-1 rounded-2xl bg-muted p-1">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError(null);
              }}
              className={cn(
                "rounded-xl px-3 py-2 text-xs font-bold transition",
                mode === "login"
                  ? "bg-card text-foreground shadow-soft"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              Log in
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("signup");
                setError(null);
              }}
              className={cn(
                "rounded-xl px-3 py-2 text-xs font-bold transition",
                mode === "signup"
                  ? "bg-card text-foreground shadow-soft"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              Sign up
            </button>
          </div>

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
            <Field label="Password">
              <input
                className={inputClass}
                type="password"
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
              />
            </Field>

            {mode === "login" ? (
              <p className="-mt-1 text-right">
                <Link
                  to="/forgot-password"
                  className="text-[11px] font-semibold text-primary hover:underline"
                >
                  Forgot password?
                </Link>
              </p>
            ) : null}

            {error ? (
              <p className="rounded-xl border border-rose/70 bg-rose/40 px-3 py-2 text-xs font-semibold text-rose-foreground">
                {error}
              </p>
            ) : null}

            <PrimaryButton type="submit" className="w-full" disabled={authBusy}>
              {authBusy ? <Loader2 className="size-4 animate-spin" /> : null}
              {mode === "login" ? "Log in" : "Create account"}
            </PrimaryButton>
          </form>
        </Card>

        <p className="mt-4 text-center text-[11px] text-muted-foreground">
          By continuing you agree to use Ira as a gentle companion, not a substitute for your
          pediatrician.
        </p>
      </div>
    </div>
  );
}
