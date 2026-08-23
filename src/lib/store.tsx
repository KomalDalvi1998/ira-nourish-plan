/**
 * App store — a lightweight context provider holding the session state that
 * demo services read and write.
 *
 * Persistence strategy: for the first build, everything lives in memory and
 * mirrors the future Supabase tables 1:1 (see src/lib/types.ts). When Lovable
 * Cloud is enabled, swap these state writes for DB mutations — components only
 * ever talk to `useApp()`.
 */
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

import {
  demoBaby,
  pantryItems as seedPantry,
  recentMealLogs,
  shoppingList as seedShopping,
  todayReminders,
  tomorrowReminders,
} from "./demo-data";
import { parsePantryText } from "./ai/pantry-parser";
import type {
  BabyProfile,
  MealLog,
  PantryItem,
  Reminder,
  ShoppingItem,
} from "./types";

interface AppState {
  baby: BabyProfile;
  pantry: PantryItem[];
  shoppingList: ShoppingItem[];
  mealLogs: MealLog[];
  reminders: Reminder[];
  addPantryText: (text: string) => { added: number; unrecognized: string[] };
  removePantryItem: (id: string) => void;
  toggleShoppingItem: (id: string) => void;
  addShoppingItem: (name: string) => void;
  removeShoppingItem: (id: string) => void;
  addMealLog: (log: MealLog) => void;
  toggleReminder: (id: string) => void;
}

const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [pantry, setPantry] = useState<PantryItem[]>(seedPantry);
  const [shoppingList, setShoppingList] = useState<ShoppingItem[]>(seedShopping);
  const [mealLogs, setMealLogs] = useState<MealLog[]>(recentMealLogs);
  const [reminders, setReminders] = useState<Reminder[]>([...todayReminders, ...tomorrowReminders]);

  const addPantryText = useCallback((text: string) => {
    const { items, unrecognized } = parsePantryText(text);
    if (items.length) {
      setPantry((prev) => {
        const existing = new Set(prev.map((p) => p.name.toLowerCase()));
        const fresh = items.filter((i) => !existing.has(i.name.toLowerCase()));
        return [...prev, ...fresh];
      });
    }
    return { added: items.length, unrecognized };
  }, []);

  const removePantryItem = useCallback((id: string) => {
    setPantry((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const toggleShoppingItem = useCallback((id: string) => {
    setShoppingList((prev) => prev.map((s) => (s.id === id ? { ...s, checked: !s.checked } : s)));
  }, []);

  const addShoppingItem = useCallback((name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setShoppingList((prev) => [
      ...prev,
      { id: `s-${Date.now()}`, name: trimmed, qty: "", checked: false },
    ]);
  }, []);

  const removeShoppingItem = useCallback((id: string) => {
    setShoppingList((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const addMealLog = useCallback((log: MealLog) => {
    setMealLogs((prev) => [log, ...prev]);
  }, []);

  const toggleReminder = useCallback((id: string) => {
    setReminders((prev) => prev.map((r) => (r.id === id ? { ...r, done: !r.done } : r)));
  }, []);

  const value = useMemo<AppState>(
    () => ({
      baby: demoBaby,
      pantry,
      shoppingList,
      mealLogs,
      reminders,
      addPantryText,
      removePantryItem,
      toggleShoppingItem,
      addShoppingItem,
      removeShoppingItem,
      addMealLog,
      toggleReminder,
    }),
    [
      pantry,
      shoppingList,
      mealLogs,
      reminders,
      addPantryText,
      removePantryItem,
      toggleShoppingItem,
      addShoppingItem,
      removeShoppingItem,
      addMealLog,
      toggleReminder,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppState {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside <AppProvider>");
  return ctx;
}
