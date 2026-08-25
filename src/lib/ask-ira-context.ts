/**
 * Ask Ira entry-point contexts.
 *
 * Every screen that hands the conversation over to Ira does it through one of
 * these builders, so the chat always opens knowing what the parent was looking
 * at. The shape maps 1:1 onto the /ask-ira search params, which later becomes
 * the conversation "context" payload sent to the real agent.
 */

export type AskIraTopic = "meal" | "plan" | "food" | "pantry" | "article" | "log" | "general";

export interface AskIraSearch {
  topic?: AskIraTopic;
  /** Human label shown as a context banner above the chat. */
  subject?: string;
  /** Question sent automatically when the chat opens. */
  ask?: string;
  /** Suggested follow-up chips, pipe-separated. */
  chips?: string;
}

export function askIraLink(params: {
  topic: AskIraTopic;
  subject: string;
  ask?: string;
  chips?: string[];
}): AskIraSearch {
  return {
    topic: params.topic,
    subject: params.subject,
    ...(params.ask ? { ask: params.ask } : {}),
    ...(params.chips?.length ? { chips: params.chips.join("|") } : {}),
  };
}

export function mealContext(mealName: string): AskIraSearch {
  return askIraLink({
    topic: "meal",
    subject: mealName,
    chips: [
      `Give me another option instead of ${mealName.toLowerCase()}`,
      `Make ${mealName.toLowerCase()} simpler`,
      `How should I serve ${mealName.toLowerCase()}?`,
      `Can I use something else from my pantry?`,
    ],
  });
}

export function foodContext(foodName: string): AskIraSearch {
  return askIraLink({
    topic: "food",
    subject: foodName,
    chips: [
      `Is ${foodName.toLowerCase()} suitable for her stage?`,
      `How should I serve ${foodName.toLowerCase()}?`,
      `What pairs well with ${foodName.toLowerCase()}?`,
      `She refused ${foodName.toLowerCase()} — what now?`,
    ],
  });
}

export function planContext(day: "today" | "tomorrow", ask?: string): AskIraSearch {
  return askIraLink({
    topic: "plan",
    subject: day === "today" ? "Today's plan" : "Tomorrow's plan",
    ...(ask ? { ask } : {}),
    chips: [
      `Give me different meals for ${day}`,
      `Make ${day} simpler to cook`,
      `Use up what's about to spoil`,
      `Add one new food ${day}`,
    ],
  });
}

export function pantryContext(): AskIraSearch {
  return askIraLink({
    topic: "pantry",
    subject: "Your pantry",
    ask: "What can I make with what I have at home?",
    chips: [
      "Plan the next two days from my pantry",
      "What should I buy this week?",
      "What should I use up first?",
    ],
  });
}

export function articleContext(title: string): AskIraSearch {
  return askIraLink({ topic: "article", subject: title });
}
