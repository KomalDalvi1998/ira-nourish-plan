import { createFileRoute, Link } from "@tanstack/react-router";
import { Baby, Heart, History, SendHorizonal, ShieldCheck, Sparkles, ThumbsDown, ThumbsUp } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { PageHeader } from "@/components/page-header";
import { Card, Disclaimer, SectionTitle } from "@/components/kit";
import { useOpenSidebar } from "./__root";
import { useApp } from "@/lib/store";
import {
  getOrCreateIraConversation,
  loadIraMessages,
  loadIraMemories,
  saveIraMemory,
  saveIraMessage,
} from "@/lib/household";
import { askIra, extractIraMemories } from "@/lib/ai/ira";
import { chatHistory, quickQuestions, starterChat } from "@/lib/demo-data";
import { cn } from "@/lib/utils";
import type { ChatMessage } from "@/lib/types";
import type { IraRecommendedMeal } from "@/lib/ai/ira";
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
type IraMemoryCandidate = {
  memoryType:
    | "preference"
    | "dislike"
    | "temporary_context"
    | "feeding_observation"
    | "planning_preference";
  subject: string;
  value: string;
  confidence: number;
  expiresAt: string | null;
};

type IraChatMessage = ChatMessage & {
  recommendedMeal?: IraRecommendedMeal | null;
};
function nowTime() {
  return new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

function nutritionHighlightsText(meal: IraRecommendedMeal): string {
  const nutrition = meal.nutrition;

  if (!nutrition || typeof nutrition !== "object" || Array.isArray(nutrition)) {
    return "";
  }

  const highlights = (nutrition as { highlights?: unknown }).highlights;

  if (!Array.isArray(highlights)) return "";

  const text = highlights
    .filter((value): value is string => typeof value === "string")
    .map((value) => value.trim())
    .filter(Boolean)
    .join(" · ");

  return text;
}

function AskIraPage() {
  const openSidebar = useOpenSidebar();
  const { baby, pantry, mealLogs, userId } = useApp();
  const { topic, subject, ask, chips } = Route.useSearch();

  const contextChips = chips ? chips.split("|").filter(Boolean) : [];
const [messages, setMessages] = useState<IraChatMessage[]>([]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [conversationLoading, setConversationLoading] = useState(true);
  const [iraMemories, setIraMemories] = useState<Awaited<ReturnType<typeof loadIraMemories>>>([]);

  useEffect(() => {
    let cancelled = false;

    const loadConversation = async () => {
      if (!userId || !baby.id) {
        setConversationLoading(false);
        return;
      }

      setConversationLoading(true);

      try {
        const [conversation, memories] = await Promise.all([
          getOrCreateIraConversation(userId, baby.id),
          loadIraMemories(userId, baby.id),
        ]);

        if (cancelled) return;

        setConversationId(conversation.id);
        setIraMemories(memories);

        const savedMessages = await loadIraMessages(
          userId,
          baby.id,
          conversation.id,
        );

        if (cancelled) return;

        if (savedMessages.length > 0) {
          setMessages(
            savedMessages.map((message) => ({
              id: message.id,
              role: message.role,
              text: message.content,
              time: new Date(message.createdAt).toLocaleTimeString([], {
                hour: "numeric",
                minute: "2-digit",
              }),
            })),
          );
        } else if (!subject) {
          setMessages(starterChat);
        }
      } catch (error) {
        console.error("[Ira] Failed to load conversation:", error);

        if (!cancelled && !subject) {
          setMessages(starterChat);
        }
      } finally {
        if (!cancelled) {
          setConversationLoading(false);
        }
      }
    };

    void loadConversation();

    return () => {
      cancelled = true;
    };
  }, [userId, baby.id, subject]);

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
    if (conversationLoading) return;
    if (!ask || sentPrefill.current === ask) return;

    sentPrefill.current = ask;
    void send(ask);

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ask, conversationLoading]);

  const shouldExtractMemory = (text: string): boolean => {
    const q = text.toLowerCase().trim();

    return (
      /(?:i|we)\s+(?:really\s+)?(?:like|love|hate|dislike|prefer|avoid|don'?t like|do not like)\b/.test(q) ||
      /\b(?:anvi|my baby|she|he)\s+(?:really\s+)?(?:likes|loves|hates|dislikes|prefers|refuses)\b/.test(q) ||
      /\b(?:always|usually|never)\s+(?:wants|eats|refuses|likes|prefers)\b/.test(q) ||
      /\b(?:for meal planning|when planning meals|plan meals)\b/.test(q)
    );
  };

  const send = async (raw: string) => {
    const question = raw.trim();

    if (!question || typing || conversationLoading) return;

    if (!userId || !baby.id || !conversationId) {
      console.error("[Ira] Cannot send message without a conversation.");
      return;
    }

    const userMessage: IraChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: question,
      time: nowTime(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setFollowUps([]);
    setTyping(true);

    try {
      const savedUserMessage = await saveIraMessage(
        userId,
        baby.id,
        conversationId,
        "user",
        question,
      );

      const reply = await askIra(question, {
        baby,
        pantry,
        logs: mealLogs,
        memories: iraMemories,
        history: messages.map((message) => ({
          role: message.role,
          content: message.text,
        })),
      });

      const iraMessage: IraChatMessage = {
        id: `i-${Date.now()}`,
        role: "ira",
        text: reply.text,
        time: nowTime(),
        recommendedMeal: reply.recommendedMeal ?? null,
      };

      setMessages((prev) => [...prev, iraMessage]);

      await saveIraMessage(
        userId,
        baby.id,
        conversationId,
        "ira",
        reply.text,
      );

      setFollowUps(reply.followUps ?? []);

      // Memory extraction is intentionally independent of the main chat
      // response. Ira can answer immediately while this lightweight follow-up
      // extracts and persists explicit memory candidates in the background.
      if (shouldExtractMemory(question)) {
        void extractIraMemories(question, baby).then(async (rawCandidates) => {
        const validMemoryTypes = new Set<IraMemoryCandidate["memoryType"]>([
          "preference",
          "dislike",
          "temporary_context",
          "feeding_observation",
          "planning_preference",
        ]);

        const candidates = rawCandidates
          .filter((candidate): candidate is IraMemoryCandidate => {
            if (!candidate || typeof candidate !== "object") return false;

            const memoryType = candidate.memoryType;
            const subject =
              typeof candidate.subject === "string"
                ? candidate.subject.trim()
                : "";
            const value =
              typeof candidate.value === "string" ? candidate.value.trim() : "";
            const confidence =
              typeof candidate.confidence === "number"
                ? candidate.confidence
                : Number(candidate.confidence);

            return (
              validMemoryTypes.has(memoryType) &&
              subject.length > 0 &&
              value.length > 0 &&
              Number.isFinite(confidence) &&
              confidence >= 0.85
            );
          })
          .slice(0, 5);

        if (candidates.length === 0) return;

        try {
          const savedMemories = await Promise.all(
            candidates.map((candidate) =>
              saveIraMemory(userId, baby.id, {
                memoryType: candidate.memoryType,
                subject: candidate.subject.trim(),
                value: candidate.value.trim(),
                confidence: Math.max(0, Math.min(1, candidate.confidence)),
                sourceMessageId: savedUserMessage.id,
                expiresAt:
                  typeof candidate.expiresAt === "string" &&
                  candidate.expiresAt.trim()
                    ? candidate.expiresAt.trim()
                    : null,
              }),
            ),
          );

          setIraMemories((prev) => {
            const byKey = new Map(
              prev.map((memory) => [
                `${memory.memoryType}:${(memory.subject ?? "").trim().toLowerCase()}`,
                memory,
              ]),
            );

            for (const memory of savedMemories) {
              byKey.set(
                `${memory.memoryType}:${(memory.subject ?? "").trim().toLowerCase()}`,
                memory,
              );
            }

            return Array.from(byKey.values()).sort(
              (a, b) =>
                new Date(b.updatedAt).getTime() -
                new Date(a.updatedAt).getTime(),
            );
          });
        } catch (memoryError) {
          console.error("[Ira] Failed to save memory candidates:", memoryError);
        }
        });
      }

    } catch (error) {
      console.error("[Ira] Failed to send message:", error);

      setMessages((prev) => [
        ...prev,
        {
          id: `i-error-${Date.now()}`,
          role: "ira",
          text:
            error &&
            typeof error === "object" &&
            "status" in error &&
            (error as { status?: number }).status === 429
              ? "Ira's AI service is temporarily rate-limited. Please wait a little and try again."
              : "I couldn't complete that request properly. Please try that again.",
          time: nowTime(),
        },
      ]);
    } finally {
      setTyping(false);
    }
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
            {conversationLoading ? (
  <div className="rounded-2xl bg-primary-soft/60 px-4 py-3 text-[13px] text-muted-foreground">
    Loading our conversation…
  </div>
) : null}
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
    "max-w-[85%] text-[13px] leading-relaxed",
    m.role === "user" &&
      "rounded-2xl rounded-tr-md bg-primary px-4 py-3 text-primary-foreground",
  )}
>
  {m.role === "ira" ? (
    <div className="rounded-2xl rounded-tl-md bg-primary-soft/70 px-4 py-3 text-foreground">
      {m.text.split("\n").map((line, i) => (
        <p key={i} className={cn(i > 0 && "mt-1.5")}>
          {line}
        </p>
      ))}

      <p className="mt-1.5 text-[10px] text-muted-foreground">
        {m.time}
      </p>
    </div>
  ) : (
    <>
      {m.text}

      <p className="mt-1.5 text-[10px] text-primary-foreground/70">
        {m.time}
      </p>
    </>
  )}

  {/* Recommended meal card */}
  {m.role === "ira" && m.recommendedMeal ? (
    <Link
      to="/meal/$mealId"
      params={{ mealId: m.recommendedMeal.id }}
      className="mt-2.5 block overflow-hidden rounded-2xl border border-border bg-background shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="p-4">
        <div className="flex items-start gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-xl">
            🥣
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-sm font-extrabold text-foreground">
              {m.recommendedMeal.name}
            </p>

            <div className="mt-1 flex flex-wrap gap-1.5">
              {m.recommendedMeal.ageMinMonths !== null &&
              m.recommendedMeal.ageMaxMonths !== null ? (
                <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
                  {m.recommendedMeal.ageMinMonths}–
                  {m.recommendedMeal.ageMaxMonths} months
                </span>
              ) : null}

              {m.recommendedMeal.mealType ? (
                <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
                  {m.recommendedMeal.mealType}
                </span>
              ) : null}

              {m.recommendedMeal.prepTimeMinutes !== null ? (
                <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
                  {m.recommendedMeal.prepTimeMinutes} min
                </span>
              ) : null}
            </div>
          </div>
        </div>

        {m.recommendedMeal.texture ? (
          <div className="mt-3">
            <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
              Texture
            </p>
            <p className="mt-0.5 text-xs text-foreground">
              {m.recommendedMeal.texture}
            </p>
          </div>
        ) : null}

        {m.recommendedMeal.ingredients?.length ? (
          <div className="mt-3">
            <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
              Ingredients
            </p>

            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {m.recommendedMeal.ingredients.map((ingredient) => (
                <span
                  key={ingredient}
                  className="rounded-full border border-border bg-muted/40 px-2 py-1 text-[10px] font-medium text-foreground"
                >
                  {ingredient}
                </span>
              ))}
            </div>
          </div>
        ) : null}

        {nutritionHighlightsText(m.recommendedMeal) ? (
          <div className="mt-3">
            <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
              Nutrition highlights
            </p>

            <p className="mt-0.5 text-xs text-foreground">
              {nutritionHighlightsText(m.recommendedMeal)}
            </p>
          </div>
        ) : null}

        <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
          <span className="text-[11px] font-bold text-primary">
            View full meal
          </span>

          <span className="text-xs text-muted-foreground">
            →
          </span>
        </div>
      </div>
    </Link>
  ) : null}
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
                disabled={!input.trim() || typing || conversationLoading}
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
