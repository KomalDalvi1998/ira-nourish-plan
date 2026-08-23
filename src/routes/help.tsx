import { createFileRoute, Link } from "@tanstack/react-router";
import {
  BookOpen,
  ChevronDown,
  HeartHandshake,
  Mail,
  MessageCircleHeart,
  Search,
  ShieldAlert,
  Users,
} from "lucide-react";
import { useState } from "react";

import { PageHeader } from "@/components/page-header";
import { Card, SectionTitle, IconBadge, Disclaimer, inputClass } from "@/components/kit";
import { useOpenSidebar } from "./__root";
import { useApp } from "@/lib/store";
import { cn } from "@/lib/utils";
import iraMascot from "@/assets/brand/ira-mascot.png";

export const Route = createFileRoute("/help")({
  head: () => ({
    meta: [
      { title: "Help & Support — Ira" },
      { name: "description", content: "Guides, answers and a friendly hand when you need one." },
      { property: "og:title", content: "Help & Support — Ira" },
      { property: "og:description", content: "Guides, answers and a friendly hand when you need one." },
    ],
  }),
  component: HelpPage,
});

const faqs = [
  {
    q: "How does Ira plan my baby's meals?",
    a: "Ira looks at your baby's age and feeding stage, the foods they've already tried, what they loved or refused, and what's actually in your pantry. Plans favour familiar favourites with one gentle new element at a time — and every meal you log makes the next plan a little better.",
  },
  {
    q: "My baby refused a food. Should I worry?",
    a: "Almost never. Babies commonly need 8–10 calm exposures before a food feels familiar. Log the refusal and Ira will pause the food, then suggest reintroducing it later mixed into something already loved. No pressure and no force-feeding — trust matters more than any single vegetable.",
  },
  {
    q: "How do I update my pantry?",
    a: "Head to Grocery & Pantry and simply type what you have — \"rice, moong dal, bananas, carrots\". Ira organizes everything into categories automatically. Tell her when something runs out and future plans will stop using it.",
  },
  {
    q: "Is the nutrition information medical advice?",
    a: "No. Ira provides general, informational guidance based on widely accepted feeding principles. Quantities and nutrients are described qualitatively on purpose. For anything about growth, weight, allergies, illness, medicines or supplements, your pediatrician is always the right call.",
  },
  {
    q: "How are allergens introduced?",
    a: "Common allergens like peanut are suggested only in age-appropriate, safe forms (finely ground, thinned — never whole or in thick spoonfuls), in tiny morning amounts, one at a time, with you watching. If your family has a history of food allergy, talk to your pediatrician before introducing allergens.",
  },
  {
    q: "Can I add a second baby?",
    a: "Yes — each child gets their own profile, plans and history. Start from Settings → Add another baby, and Ira will keep everything separate.",
  },
];

const resources = [
  { title: "The first 30 days of solids", note: "A calm, week-by-week roadmap", to: "/daily-tips" },
  { title: "Choking hazards by age", note: "How to serve every texture safely", to: "/daily-tips" },
  { title: "Introducing allergens confidently", note: "Peanut, egg, dairy and more", to: "/daily-tips" },
  { title: "Building an iron-rich plate", note: "Simple pairings that help absorption", to: "/daily-tips" },
];

function HelpPage() {
  const openSidebar = useOpenSidebar();
  const { baby } = useApp();
  const [open, setOpen] = useState<number | null>(0);
  const [query, setQuery] = useState("");

  return (
    <div>
      <PageHeader
        title="Help & Support"
        subtitle="We're listening"
        onOpenMenu={openSidebar}
      />

      {/* Hero with mascot + search */}
      <Card className="mb-5 border-sage bg-primary-soft/50">
        <div className="flex flex-wrap items-center gap-4">
          <img
            src={iraMascot}
            alt="Ira"
            width={512}
            height={512}
            className="size-16 rounded-full bg-card object-cover p-1 shadow-soft"
          />
          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-extrabold tracking-tight text-foreground">
              Hi {baby.parentName}, how can I help?
            </h2>
            <p className="text-xs text-muted-foreground">
              Search the guides below — or just ask me directly.
            </p>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search help topics…"
              maxLength={80}
              className={cn(inputClass, "pl-9")}
            />
          </div>
        </div>
      </Card>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          {/* FAQ accordion */}
          <Card>
            <SectionTitle title="Frequently asked questions" sub="The things parents ask most" />
            <div className="divide-y divide-border">
              {faqs.map((f, i) => (
                <div key={f.q} className="py-1">
                  <button
                    onClick={() => setOpen(open === i ? null : i)}
                    aria-expanded={open === i}
                    className="flex w-full items-center justify-between gap-3 py-3 text-left"
                  >
                    <span className="text-sm font-bold text-foreground">{f.q}</span>
                    <ChevronDown
                      className={cn(
                        "size-4 shrink-0 text-muted-foreground transition-transform",
                        open === i && "rotate-180"
                      )}
                    />
                  </button>
                  {open === i ? (
                    <p className="pb-3 pr-6 text-xs leading-relaxed text-muted-foreground">{f.a}</p>
                  ) : null}
                </div>
              ))}
            </div>
          </Card>

          {/* Contact support */}
          <Card>
            <SectionTitle title="Contact support" sub="Real humans, when you need them" />
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                { icon: MessageCircleHeart, title: "Ask Ira", note: "Instant answers about meals & feeding", to: "/ask-ira", tone: "lavender" as const },
                { icon: Mail, title: "Email us", note: "hello@ira.care · replies within a day", to: "/help", tone: "sage" as const },
                { icon: Users, title: "Parent community", note: "Gentle company on the same journey", to: "/help", tone: "honey" as const },
              ].map((c) => (
                <Link
                  key={c.title}
                  to={c.to}
                  className="rounded-2xl border border-border bg-background p-4 transition hover:-translate-y-0.5 hover:shadow-lift"
                >
                  <IconBadge tone={c.tone} icon={c.icon} />
                  <p className="mt-2.5 text-xs font-bold text-foreground">{c.title}</p>
                  <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">{c.note}</p>
                </Link>
              ))}
            </div>
          </Card>

          {/* Helpful resources */}
          <Card>
            <SectionTitle icon={BookOpen} title="Helpful resources" sub="Deeper guides from the knowledge corner" />
            <div className="space-y-2">
              {resources.map((r) => (
                <Link
                  key={r.title}
                  to={r.to}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background p-3.5 transition hover:bg-muted"
                >
                  <div>
                    <p className="text-xs font-bold text-foreground">{r.title}</p>
                    <p className="text-[11px] text-muted-foreground">{r.note}</p>
                  </div>
                  <span className="text-xs font-semibold text-primary">Read →</span>
                </Link>
              ))}
            </div>
          </Card>
        </div>

        {/* Right rail */}
        <div className="space-y-5">
          <Card>
            <SectionTitle title="Quick help" sub="Jump straight to it" />
            <div className="space-y-2">
              {[
                { label: "Update pantry", to: "/grocery" },
                { label: "Log a refused meal", to: "/log-meal" },
                { label: `Check ${baby.name}'s profile`, to: "/profile" },
                { label: "Notification settings", to: "/settings" },
              ].map((a) => (
                <Link
                  key={a.label}
                  to={a.to}
                  className="block rounded-xl border border-border bg-background px-3.5 py-2.5 text-xs font-semibold text-foreground transition hover:bg-muted"
                >
                  {a.label}
                </Link>
              ))}
            </div>
          </Card>

          <div className="rounded-2xl border border-rose/60 bg-rose/40 p-4">
            <p className="flex items-center gap-2 text-xs font-bold text-rose-foreground">
              <ShieldAlert className="size-4" /> Important note
            </p>
            <p className="mt-2 text-xs leading-relaxed text-rose-foreground/90">
              If {baby.name} ever shows signs of an allergic reaction — hives, swelling, vomiting,
              breathing difficulty — stop the food and contact your pediatrician or emergency
              services immediately. Ira can help you note what happened afterwards, but can never
              replace urgent medical care.
            </p>
          </div>

          <Card>
            <p className="flex items-center gap-2 text-xs font-bold text-foreground">
              <HeartHandshake className="size-4 text-primary" /> A gentle promise
            </p>
            <div className="mt-2">
              <Disclaimer />
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
