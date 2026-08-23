/**
 * Ira — conversational service (demo implementation).
 *
 * Architecture note: this module defines the interface the UI talks to.
 * The demo responder below is deterministic and context-aware (it reads the
 * baby's profile, pantry and meal logs), so the product behaves realistically
 * today. When the real AI agents arrive, replace `demoRespond` with a call to
 * the Lovable AI Gateway (or the multi-agent orchestrator) — the signature
 * stays the same and no UI changes are needed.
 *
 * Planned agents behind this facade:
 *  - MealPlanner        (age, stage, introduced foods, preferences, pantry)
 *  - NutritionReviewer  (variety + qualitative coverage)
 *  - FoodSafetyReviewer (age suitability, allergens, choking hazards)
 *  - Personalization    (learns from meal logs & feedback)
 *  - PantryPlanner      (plans from what's at home)
 *  - PrepReminderPlanner
 *  - GroceryPlanner
 */
import type { BabyProfile, MealLog, PantryItem } from "../types";
import { meals } from "../demo-data";

export interface IraContext {
  baby: BabyProfile;
  pantry: PantryItem[];
  logs: MealLog[];
}

export interface IraReply {
  text: string;
  followUps?: string[];
}

const safetyNote = (name: string) =>
  `I'm a feeding companion, not a doctor — for anything medical, your pediatrician knows ${name} best.`;

function find<T extends { name: string }>(list: T[], q: string): T | undefined {
  return list.find((x) => q.includes(x.name.toLowerCase()));
}

function demoRespond(question: string, ctx: IraContext): IraReply {
  const q = question.toLowerCase();
  const { baby, pantry } = ctx;
  const name = baby.name;

  /* ---- medical / safety guardrail ---- */
  if (/(fever|sick|vomit|diarr|medicine|doctor|rash|allergic reaction|weight loss)/.test(q)) {
    return {
      text: `That sounds worth a proper check — I'm not able to guide on symptoms or medicines. ${safetyNote(name)} Once she's feeling better, I'll happily adjust her meals to something gentle, like moong soup or curd rice.`,
    };
  }

  /* ---- "what can my baby eat today" ---- */
  if (/(what|which).*(eat|have|food|meal).*(today|now)/.test(q) || q.includes("eat today")) {
    const plan = meals.slice(0, 3);
    const lines = plan
      .map((m) => `• ${m.time} — ${m.name}`)
      .join("\n");
    return {
      text: `Here's what I've planned for ${name} today:\n${lines}\n\nEverything uses what's already at home, and each meal is right for her stage (${baby.stage.toLowerCase()}). Breakfast leans on banana — one of her favourites — so the day starts easy. Want the recipe for any of these?`,
      followUps: ["Tell me about the breakfast", "Give me another meal option"],
    };
  }

  /* ---- "what can I make with what I have" ---- */
  if (/(make|cook|have).*(home|pantry|have|fridge)/.test(q) || q.includes("what i have")) {
    const usable = pantry.filter((p) => p.status !== "low").slice(0, 8);
    const names = usable.map((p) => p.name.toLowerCase()).join(", ");
    const expiring = pantry.filter((p) => p.status === "use-soon").map((p) => p.name.toLowerCase());
    return {
      text: `You have ${names} at home right now. From that, I'd suggest moong dal khichdi for lunch — ${name} loves it, and it's a complete little meal. ${expiring.length ? `I'd also use the ${expiring.join(" and ")} soon, so I've worked them into the next couple of days. ` : ""}If you'd like something new, carrot & moong soup is ready to go with what you have.`,
      followUps: ["Recipe for the soup", "What should I buy this week?"],
    };
  }

  /* ---- rejection: "didn't like" ---- */
  if (/(didn't|did not|doesn't|won't|refus|reject|dislike|hate)/.test(q)) {
    const disliked = baby.dislikes[0]?.toLowerCase() ?? "that food";
    return {
      text: `That's completely normal — babies often need 8–10 calm exposures before a food feels familiar. When ${name} refused ${disliked}, I noted it down. My plan: pause it for a week or two, then reintroduce it mixed into something she already loves — moong dal khichdi hides new flavours beautifully. No pressure, no force-feeding; her trust matters more than any single vegetable. Want me to schedule a gentle retry?`,
      followUps: ["Yes, schedule a retry", "What else could I try instead?"],
    };
  }

  /* ---- suitability / stage ---- */
  if (/(suitable|stage|age|safe|okay|ok).*(month|stage|age|baby)?/.test(q) && /(suitable|safe|stage|okay|ok|right)/.test(q)) {
    return {
      text: `At ${baby.ageLabel}, ${name} is in ${baby.stage}. Foods should be soft enough to squish between your fingers, served in smooth or softly mashed textures, and always while she sits upright with you watching. Hard, round or sticky foods — whole nuts, raw apple pieces, whole grapes — aren't safe yet. If you tell me the food you have in mind, I'll check it against her stage and history.`,
      followUps: ["Is peanut powder safe for her?", "When can she try finger foods?"],
    };
  }

  /* ---- how to serve ---- */
  if (/(how|serve|prepare|cut|texture)/.test(q) && /(serve|prepare|how|cut)/.test(q)) {
    return {
      text: `For ${name}'s stage, serve foods as smooth purees or soft mashes with tiny, squishable lumps. A good test: press it between your thumb and finger — it should give way easily. Finger foods are just beginning for her, so soft strips she can hold in her whole fist are ideal (the moong chilla strips I've planned are sized exactly for that). Always seat her upright and stay close while she eats.`,
      followUps: ["Show me finger food ideas", "How big should servings be?"],
    };
  }

  /* ---- another option / regenerate ---- */
  if (/(another|different|change|else|swap|instead)/.test(q)) {
    return {
      text: `Of course. Looking at your pantry and what ${name} has enjoyed, here are two alternatives: pumpkin & moong soup — a new vegetable hidden in a trusted base — or oats porridge with stewed apple, which gently extends her grain rotation. Both use ingredients you already have. Shall I swap one into the plan?`,
      followUps: ["Swap in the soup", "Keep the plan as it is"],
    };
  }

  /* ---- shopping ---- */
  if (/(buy|shop|grocery|groceries|list)/.test(q)) {
    const lows = pantry.filter((p) => p.status === "low").map((p) => p.name);
    return {
      text: `Your pantry is in good shape. ${lows.length ? `You're running low on ${lows.join(" and ")}, and ` : ""}I've added the usuals — carrots, bananas, curd — to your shopping list. If you'd like, I can also suggest one new food for ${name} to try this week; pear would be a lovely, gentle choice.`,
      followUps: ["Add pear to the list", "Show my pantry"],
    };
  }

  /* ---- pantry question ---- */
  const pantryHit = find(pantry, q);
  if (pantryHit) {
    return {
      text: `You have ${pantryHit.qty ?? "some"} ${pantryHit.name.toLowerCase()} at home${pantryHit.expiresIn ? ` — best used within ${pantryHit.expiresIn}` : ""}. I'll keep it in mind for ${name}'s upcoming meals. If you'd like, I can suggest a meal built around it.`,
      followUps: [`Plan a meal with ${pantryHit.name.toLowerCase()}`],
    };
  }

  /* ---- default warm fallback ---- */
  return {
    text: `I'm here for all of ${name}'s feeding questions — what to cook from your pantry, whether a food suits her stage, how to serve it, or what to try when a meal is refused. Ask me anything, or tap one of the quick questions to get started.`,
    followUps: ["What can I make with what I have?", "Is peanut powder safe for her?"],
  };
}

export async function askIra(question: string, ctx: IraContext): Promise<IraReply> {
  // Simulated thinking latency so the UI shows Ira "typing".
  await new Promise((r) => setTimeout(r, 700 + Math.random() * 500));
  return demoRespond(question, ctx);
}
