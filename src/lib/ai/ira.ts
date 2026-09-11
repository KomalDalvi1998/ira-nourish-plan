/**
 * Ira — AI service facade.
 * Gemini provides language/reasoning; the application remains the source of
 * truth for baby data, pantry, logs, safety facts, and saved memories.
 */
import type { BabyProfile, MealLog, PantryCategory, PantryItem, PantryStatus } from "../types";

export interface IraConversationMessage { role: "user" | "ira"; content: string; }
export interface IraMemory {
  id: string;
  memoryType: "preference" | "dislike" | "temporary_context" | "feeding_observation" | "planning_preference";
  subject: string | null;
  value: string;
  confidence: number | null;
  expiresAt: string | null;
}
export interface IraContext {
  baby: BabyProfile;
  pantry: PantryItem[];
  logs: MealLog[];
  history?: IraConversationMessage[];
  memories?: IraMemory[];
}
export interface IraMemoryCandidate {
  memoryType: IraMemory["memoryType"];
  subject: string;
  value: string;
  confidence: number;
  expiresAt: string | null;
}
export interface IraRecommendedMeal {
  id: string;
  name: string;
  mealType: string | null;
  ageMinMonths: number | null;
  ageMaxMonths: number | null;
  texture: string | null;
  prepTimeMinutes: number | null;
  ingredients: string[];
  instructions: unknown;
  nutrition: unknown;
  allergenNotes: string | null;
  servingNotes: string | null;
}
export interface IraReply {
  text: string;
  followUps?: string[];
  recommendedMeal?: IraRecommendedMeal | null;
  memoryCandidates?: IraMemoryCandidate[];
}
export type IraPantryCommand =
  | { action: "add"; itemName: string; quantity: number | null; unit: string | null; category: PantryCategory; status: PantryStatus; expiresAt: string | null; }
  | { action: "increase" | "decrease"; itemName: string; quantity: number; unit: string | null; }
  | { action: "set_quantity"; itemName: string; quantity: number; unit: string | null; }
  | { action: "remove"; itemName: string; }
  | { action: "set_status"; itemName: string; status: PantryStatus; }
  | { action: "set_expiry"; itemName: string; expiresAt: string | null; };
export interface IraPantryReply { commands: IraPantryCommand[]; unrecognized: string[]; text: string; }

export async function askIra(question: string, ctx: IraContext): Promise<IraReply> {
  try {
    const response = await fetch("/api/ira", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        question,
        context: { baby: ctx.baby, pantry: ctx.pantry, logs: ctx.logs, memories: ctx.memories ?? [] },
        history: ctx.history ?? [],
      }),
    });
    const data = await response.json();
    if (!response.ok) {
      const error = new Error(data?.error ?? "Ira could not respond.") as Error & { status?: number };
      error.status = response.status;
      throw error;
    }
    return {
      text: String(data.text ?? ""),
      followUps: Array.isArray(data.followUps) ? data.followUps : [],
      recommendedMeal: data.recommendedMeal ?? null,
      memoryCandidates: Array.isArray(data.memoryCandidates) ? data.memoryCandidates : [],
    };
  } catch (error) {
    console.error("Ira request failed:", error);
    if (error && typeof error === "object" && "status" in error && (error as { status?: number }).status === 429) {
      return { text: "Ira's AI service is temporarily rate-limited. Please wait a little and try again." };
    }
    return { text: "I'm having trouble connecting right now. Please try again in a moment." };
  }
}

export async function extractIraMemories(question: string, baby: BabyProfile): Promise<IraMemoryCandidate[]> {
  try {
    const response = await fetch("/api/ira", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode: "memory-extraction", question, context: { baby } }),
    });
    const data = await response.json();
    if (!response.ok) return [];
    return Array.isArray(data.memoryCandidates) ? data.memoryCandidates : [];
  } catch (error) {
    console.error("Ira memory extraction request failed:", error);
    return [];
  }
}

export async function askIraPantry(text: string, ctx: IraContext): Promise<IraPantryReply> {
  const response = await fetch("/api/ira", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ mode: "pantry", question: text, context: { pantry: ctx.pantry } }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data?.error ?? "Ira could not understand that pantry update.");
  return {
    commands: Array.isArray(data.commands) ? data.commands : [],
    unrecognized: Array.isArray(data.unrecognized) ? data.unrecognized : [],
    text: String(data.text ?? ""),
  };
}
