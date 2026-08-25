import { createFileRoute, Link } from "@tanstack/react-router";
import { Baby, Heart, History, SendHorizonal, ShieldCheck, Sparkles, ThumbsDown, ThumbsUp } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { PageHeader } from "@/components/page-header";
import { Card, Disclaimer, SectionTitle } from "@/components/kit";
import { useOpenSidebar } from "./__root";
import { useApp } from "@/lib/store";
import { askIra } from "@/lib/ai/ira";
import { chatHistory, quickQuestions, starterChat } from "@/lib/demo-data";
import { cn } from "@/lib/utils";
import type { ChatMessage } from "@/lib/types";
import type { AskIraSearch, AskIraTopic } from "@/lib/ask-ira-context";
import iraMascot from "@/assets/brand/ira-mascot.png";

export const Route = createFileRoute("/ask-ira")({
  head: () => ({
    meta: [
      { title: "Ask Ira — your feeding companion" },
      {
        name: "description",
        content: "Ask Ira anything about your baby's meals — she remembers the profile, pantry and every logged meal.",
      },
      { property: "og:title", content: "Ask Ira — your feeding companion" },
      {
        property: "og:description",
        content: "Ask Ira anything about your baby's meals — she remembers the profile, pantry and every logged meal.",
      },
    ],
  }),
  validateSearch: (search: Record<string, unknown>): AskIraSearch => ({
    ...(typeof search["topic"] === "string" ? { topic: search["topic"] as AskIraTopic } : {}),
    ...(typeof search["subject"] === "string" ? { subject: search["subject"] } : {}),
    ...(typeof search["ask"] === "string" ? { ask: search["ask"] } : {}),
    ...(typeof search["chips"] === "string" ? { chips: search["chips"] } : {}),
  }),
  component: AskIraPage,
});

const topicLabel: Record<AskIraTopic, string> = {
  meal: "Talking about the meal",
  plan: "Talking about the plan",
  food: "Talking about the food",
  pantry: "Talking about your pantry",
  article: "Talking about the article",
  log: "Talking about a logged meal",
  general: "Talking with Ira",
};

function nowTime() {
  return new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

function AskIraPage() {
  const openSidebar = useOpenSidebar();
  const { baby, pantry, mealLogs } = useApp();
  const { topic, subject, ask, chips } = Route.useSearch();

  const contextChips = chips ? chips.split("|").filter(Boolean) : [];
  const [messages, setMessages] = useState<ChatMessage[]>(subject ? [] : starterChat);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [followUps, setFollowUps] = useState<string[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, typing]);

  useEffect(() => {
    inputRef.current?.focus();
  }, [typing]);

  // Contextual entry points (meal, plan, food, pantry, article) can carry a
  // question. It is sent once, as soon as the conversation opens.
  const sentPrefill = useRef<string | null>(null);
  useEffect(() => {
    if (!ask || sentPrefill.current === ask) return;
    sentPrefill.current = ask;
    void send(ask);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ask]);

  const send = async (raw: string) => {
    const question = raw.trim();
    if (!question || typing) return;
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: "user", text: question, time: nowTime() },
    ]);
    setInput("");
    setFollowUps([]);
    setTyping(true);
    const reply = await askIra(question, { baby, pantry, logs: mealLogs });
    setMessages((prev) => [
      ...prev,
      { id: `i-${Date.now()}`, role: "ira", text: reply.text, time: nowTime() },
    ]);
    setFollowUps(reply.followUps ?? []);
    setTyping(false);
  };

  return (
    <div>
      <PageHeader
        title="Ask Ira"
        subtitle={`I remember ${baby.name}'s age, stage, favourites, refusals and your pantry`}
        showHeart={false}
        onOpenMenu={openSidebar}
      />

      <div className="grid gap-5 lg:grid-cols-3">
        {/* Chat */}
        <Card className="flex h-[calc(100vh-13rem)] min-h-[480px] flex-col p-0 lg:col-span-2">
          {/* Chat header */}
          <div className="flex items-center gap-3 border-b border-border px-5 py-3.5">
            <img
              src={iraMascot}
              alt="Ira"
              width={512}
              height={512}
              className="size-9 rounded-full bg-sage object-cover p-0.5"
            />
            <div>
              <p className="text-sm font-bold text-foreground">Ira</p>
              <p className="flex items-center gap-1 text-[11px] text-sage-foreground">
                <span className="size-1.5 rounded-full bg-primary" /> Here and remembering everything
              </p>
            </div>
            {subject ? (
              <Link
                to="/ask-ira"
                search={{}}
                className="ml-auto shrink-0 rounded-full bg-muted px-2.5 py-1 text-[10px] font-semibold text-muted-foreground transition hover:text-foreground"
              >
                Clear context
              </Link>
            ) : null}
          </div>

          {/* Context banner from the screen the parent came from */}
          {subject ? (
            <div className="flex items-center gap-2 border-b border-border bg-primary-soft/50 px-5 py-2.5">
              <Sparkles className="size-3.5 shrink-0 text-sage-foreground" />
              <p className="text-[11px] font-semibold text-sage-foreground">
                {topicLabel[topic ?? "general"]}:{" "}
                <span className="font-extrabold">{subject}</span>
              </p>
            </div>
          ) : null}

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
            {!messages.length && !typing ? (
              <div className="rounded-2xl bg-primary-soft/60 px-4 py-3 text-[13px] leading-relaxed text-foreground">
                I've got <strong>{subject}</strong> in front of me, along with {baby.name}'s stage,
                favourites and your pantry. What would you like to know?
              </div>
            ) : null}
            {messages.map((m) => (

              <div
                key={m.id}
                className={cn("flex gap-2.5", m.role === "user" && "flex-row-reverse")}
              >
                {m.role === "ira" ? (
                  <img
                    src={iraMascot}
                    alt=""
                    width={512}
                    height={512}
                    loading="lazy"
                    className="size-7 shrink-0 rounded-full bg-sage object-cover p-0.5"
                  />
                ) : null}
                <div
                  className={cn(
                    "max-w-[80%] rounded-2xl px-4 py-3 text-[13px] leading-relaxed",
                    m.role === "ira"
                      ? "rounded-tl-md bg-primary-soft/70 text-foreground"
                      : "rounded-tr-md bg-primary text-primary-foreground"
                  )}
                >
                  {m.text.split("\n").map((line, i) => (
                    <p key={i} className={cn(i > 0 && "mt-1.5")}>
                      {line}
                    </p>
                  ))}
                  <p
                    className={cn(
                      "mt-1.5 text-[10px]",
                      m.role === "ira" ? "text-muted-foreground" : "text-primary-foreground/70"
                    )}
                  >
                    {m.time}
                  </p>
                </div>
              </div>
            ))}

            {typing ? (
              <div className="flex gap-2.5">
                <img
                  src={iraMascot}
                  alt=""
                  width={512}
                  height={512}
                  loading="lazy"
                  className="size-7 shrink-0 rounded-full bg-sage object-cover p-0.5"
                />
                <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-md bg-primary-soft/70 px-4 py-3.5">
                  {[0, 1, 2].map((i) => (
                    <span
                      key={i}
                      className="size-1.5 animate-bounce rounded-full bg-sage-foreground/60"
                      style={{ animationDelay: `${i * 150}ms` }}
                    />
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          {/* Quick questions + input */}
          <div className="border-t border-border px-5 py-4">
            <div className="mb-3 flex gap-1.5 overflow-x-auto pb-1">
              {(followUps.length ? followUps : contextChips.length ? contextChips : quickQuestions).map((q) => (
                <button
                  key={q}
                  onClick={() => send(q)}
                  className="shrink-0 rounded-full border border-border bg-background px-3 py-1.5 text-[11px] font-semibold text-muted-foreground transition hover:border-primary hover:text-primary"
                >
                  {q}
                </button>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                send(input);
              }}
              className="flex gap-2"
            >
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={`Ask about ${baby.name}'s meals, foods, or your pantry…`}
                className="min-w-0 flex-1 rounded-xl border border-input bg-background px-4 py-3 text-sm text-foreground outline-none transition placeholder:text-muted-foreground/70 focus:border-ring"
              />
              <button
                type="submit"
                disabled={!input.trim() || typing}
                className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-soft transition hover:brightness-110 disabled:opacity-40"
                aria-label="Send"
              >
                <SendHorizonal className="size-4" />
              </button>
            </form>
            <Disclaimer className="mt-3" />
          </div>
        </Card>

        {/* Right rail */}
        <div className="space-y-5">
          <Card>
            <SectionTitle icon={Baby} title={`${baby.name}'s context`} sub="What I keep in mind as we talk" />
            <div className="space-y-3">
              <div className="flex items-center gap-3 rounded-xl border border-border bg-background p-3">
                <img
                  src={baby.avatar}
                  alt={baby.name}
                  width={512}
                  height={512}
                  className="size-10 rounded-xl object-cover"
                />
                <div>
                  <p className="text-xs font-bold text-foreground">
                    {baby.name} · {baby.ageLabel}
                  </p>
                  <p className="text-[10px] text-muted-foreground">{baby.stage}</p>
                </div>
              </div>
              <div className="rounded-xl border border-border bg-background p-3">
                <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
                  <ThumbsUp className="size-3" /> Loves
                </p>
                <p className="mt-1 text-xs text-foreground">{baby.likes.join(", ")}</p>
              </div>
              <div className="rounded-xl border border-border bg-background p-3">
                <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
                  <ThumbsDown className="size-3" /> Not yet
                </p>
                <p className="mt-1 text-xs text-foreground">{baby.dislikes.join(", ")}</p>
              </div>
              <div className="rounded-xl border border-border bg-background p-3">
                <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
                  <ShieldCheck className="size-3" /> Allergies
                </p>
                <p className="mt-1 text-xs text-foreground">
                  {baby.allergies.length ? baby.allergies.join(", ") : "None known — peanut introduction underway"}
                </p>
              </div>
              <div className="rounded-xl border border-border bg-background p-3">
                <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
                  <Heart className="size-3" /> Pantry
                </p>
                <p className="mt-1 text-xs text-foreground">{pantry.length} items at home</p>
              </div>
            </div>
          </Card>

          <Card>
            <SectionTitle icon={History} title="Past conversations" />
            <div className="space-y-1.5">
              {chatHistory.map((c) => (
                <button
                  key={c.id}
                  onClick={() => send(c.title)}
                  className="flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left transition hover:bg-muted"
                >
                  <span className="truncate text-xs font-semibold text-foreground">{c.title}</span>
                  <span className="shrink-0 text-[10px] text-muted-foreground">{c.when}</span>
                </button>
              ))}
            </div>
          </Card>

          <div className="rounded-2xl border border-sage bg-primary-soft/50 p-4">
            <p className="flex items-center gap-1.5 text-xs font-bold text-sage-foreground">
              <Sparkles className="size-3.5" /> The more you tell me
            </p>
            <p className="mt-1.5 text-[11px] leading-relaxed text-sage-foreground/80">
              Log meals, update the pantry, mention a refusal — every detail makes tomorrow's plan a
              little more {baby.name}.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
