import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  Navigate,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { AppProvider, useApp } from "../lib/store";
import { AppSidebar } from "../components/app-sidebar";
import { SessionStatusScreen } from "../components/session-status-screen";
import { Toaster } from "../components/ui/sonner";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:brightness-110"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:brightness-110"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-xl border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Ira — Nourishing little ones, naturally" },
      {
        name: "description",
        content:
          "Ira is a warm, personal baby-solids companion that remembers your baby, plans meals from your pantry, and learns from every feed.",
      },
      { name: "author", content: "Ira" },
      { property: "og:title", content: "Ira — Nourishing little ones, naturally" },
      {
        property: "og:description",
        content:
          "A warm, personal baby-solids companion that plans meals from your pantry and learns from every feed.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", type: "image/png", href: "/favicon.png" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700;900&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <AppProvider>
        <Toaster />
        <AuthShell />
      </AppProvider>
    </QueryClientProvider>
  );
}

function AuthShell() {
  const { sessionPhase, sessionError, hasBaby, passwordRecovery, retrySession } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isLogin = pathname.startsWith("/login");
  const isForgot = pathname.startsWith("/forgot-password");
  const isReset = pathname.startsWith("/reset-password");
  const isOnboarding = pathname.startsWith("/onboarding");
  const isPublicAuth = isLogin || isForgot;

  if (sessionPhase === "initializing") {
    return (
      <SessionStatusScreen
        title="Just a moment"
        body="I'm remembering who you are and gathering your little one's profile."
        busy
      />
    );
  }

  if (sessionPhase === "error") {
    return (
      <SessionStatusScreen
        title="I couldn't get started"
        body={sessionError ?? "Something went wrong while restoring your session."}
        actionLabel="Try again"
        onAction={retrySession}
      />
    );
  }

  if (sessionPhase === "unauthenticated") {
    if (!isPublicAuth && !isReset) return <Navigate to="/login" replace />;
    return <Outlet />;
  }

  if (passwordRecovery) {
    if (!isReset) return <Navigate to="/reset-password" replace />;
    return <Outlet />;
  }

  if (!hasBaby) {
    if (!isOnboarding) return <Navigate to="/onboarding" replace />;
    return <Outlet />;
  }

  if (isLogin || isOnboarding || isForgot || isReset) return <Navigate to="/" replace />;

  return (
    <div className="flex min-h-screen bg-background">
      <SidebarContext.Provider value={() => setMobileOpen(true)}>
        <AppSidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
        <main className="min-w-0 flex-1 px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
          <div className="mx-auto max-w-6xl">
            <Outlet />
          </div>
        </main>
      </SidebarContext.Provider>
    </div>
  );
}

/* Lets pages open the mobile drawer from their PageHeader. */
const SidebarContext = createContext<() => void>(() => {});

export function useOpenSidebar() {
  return useContext(SidebarContext);
}
