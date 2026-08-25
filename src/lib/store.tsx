/**
 * App store — a lightweight context provider holding the session state that
 * demo services read and write.
 *
 * The central baby profile lives here once (`baby`); age labels are derived
 * from `birthDate` at read time so every screen stays consistent. Persistence
 * strategy: for now everything lives in memory and mirrors the future
 * Supabase tables 1:1 (see src/lib/types.ts). When Lovable Cloud is enabled,
 * swap these state writes for DB mutations — components only ever talk to
 * `useApp()`.
 */
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  demoBaby,
  notifications as seedNotifications,
  pantryItems as seedPantry,
  recentMealLogs,
  shoppingList as seedShopping,
  todayReminders,
  tomorrowReminders,
  repeatReminders,
} from "./demo-data";
import { parsePantryText } from "./ai/pantry-parser";
import { shortAge } from "./baby";
import type {
  BabyProfile,
  IraNotification,
  MealLog,
  OnboardingDraft,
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
  notifications: IraNotification[];
  unreadNotifications: number;
  onboarded: boolean;
  updateBaby: (patch: Partial<BabyProfile>) => void;
  completeOnboarding: (draft: OnboardingDraft) => void;
  addPantryText: (text: string) => { added: number; unrecognized: string[] };
  removePantryItem: (id: string) => void;
  updatePantryItem: (id: string, patch: Partial<PantryItem>) => void;
  toggleShoppingItem: (id: string) => void;
  addShoppingItem: (name: string) => void;
  removeShoppingItem: (id: string) => void;
  addMealLog: (log: MealLog) => void;
  toggleReminder: (id: string) => void;
  addReminder: (reminder: Omit<Reminder, "id">) => void;
  updateReminder: (id: string, patch: Partial<Reminder>) => void;
  removeReminder: (id: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  /** Most-recently viewed food ids, newest first (browsing history). */
  recentFoodIds: string[];
  viewFood: (id: string) => void;
}

const AppContext = createContext<AppState | null>(null);

/** Seeded browsing history so the demo profile looks lived-in. */
const seedRecentFoods = ["banana", "ragi", "peanut-powder"];

/** Re-derives the display age label whenever the profile changes. */
function withAgeLabel(baby: BabyProfile): BabyProfile {
  return { ...baby, ageLabel: shortAge(baby.birthDate) };
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [baby, setBaby] = useState<BabyProfile>(() => withAgeLabel(demoBaby));
  const [onboarded, setOnboarded] = useState(true); // demo profile is pre-onboarded
  const [pantry, setPantry] = useState<PantryItem[]>(seedPantry);
  const [shoppingList, setShoppingList] = useState<ShoppingItem[]>(seedShopping);
  const [mealLogs, setMealLogs] = useState<MealLog[]>(recentMealLogs);
  const [reminders, setReminders] = useState<Reminder[]>([
    ...todayReminders,
    ...tomorrowReminders,
    ...repeatReminders,
  ]);
  const [notifications, setNotifications] = useState<IraNotification[]>(seedNotifications);
  const [recentFoodIds, setRecentFoodIds] = useState<string[]>(seedRecentFoods);

  const updateBaby = useCallback((patch: Partial<BabyProfile>) => {
    setBaby((prev) => withAgeLabel({ ...prev, ...patch }));
  }, []);

  const completeOnboarding = useCallback(
    (draft: OnboardingDraft) => {
      setBaby((prev) =>
        withAgeLabel({
          ...prev,
          name: draft.babyName.trim() || prev.name,
          parentName: draft.parentName.trim() || prev.parentName,
          birthDate: draft.birthDate || prev.birthDate,
          gender: draft.gender,
          weightKg: draft.weightKg,
          birthWeightKg: draft.birthWeightKg,
          stage: draft.stage,
          likes: draft.likes,
          dislikes: draft.dislikes,
          allergies: draft.allergies,
          feedingGoals: draft.feedingGoals,
        })
      );
      if (draft.pantryText.trim()) {
        const { items } = parsePantryText(draft.pantryText);
        if (items.length) {
          setPantry((prev) => {
            const existing = new Set(prev.map((p) => p.name.toLowerCase()));
            return [...prev, ...items.filter((i) => !existing.has(i.name.toLowerCase()))];
          });
        }
      }
      setOnboarded(true);
    },
    []
  );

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

  const updatePantryItem = useCallback((id: string, patch: Partial<PantryItem>) => {
    setPantry((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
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
    // Personalization hook: a disliked meal is remembered on the profile so
    // future plans avoid it (the real Personalization agent replaces this).
    if (log.reaction === "disliked") {
      setBaby((prev) =>
        prev.dislikes.some((d) => d.toLowerCase() === log.mealName.toLowerCase())
          ? prev
          : { ...prev, dislikes: [...prev.dislikes, log.mealName] }
      );
    }
  }, []);

  const toggleReminder = useCallback((id: string) => {
    setReminders((prev) => prev.map((r) => (r.id === id ? { ...r, done: !r.done } : r)));
  }, []);

  const addReminder = useCallback((reminder: Omit<Reminder, "id">) => {
    setReminders((prev) => [...prev, { ...reminder, id: `r-${Date.now()}` }]);
  }, []);

  const updateReminder = useCallback((id: string, patch: Partial<Reminder>) => {
    setReminders((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  }, []);

  const removeReminder = useCallback((id: string) => {
    setReminders((prev) => prev.filter((r) => r.id !== id));
  }, []);

  // Browsing history — the Food Library's "Recently viewed" rail reads this.
  const viewFood = useCallback((id: string) => {
    setRecentFoodIds((prev) => (prev[0] === id ? prev : [id, ...prev.filter((f) => f !== id)].slice(0, 8)));
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const unreadNotifications = notifications.filter((n) => !n.read).length;

  const value = useMemo<AppState>(
    () => ({
      baby,
      pantry,
      shoppingList,
      mealLogs,
      reminders,
      notifications,
      unreadNotifications,
      onboarded,
      updateBaby,
      completeOnboarding,
      addPantryText,
      removePantryItem,
      updatePantryItem,
      toggleShoppingItem,
      addShoppingItem,
      removeShoppingItem,
      addMealLog,
      toggleReminder,
      addReminder,
      updateReminder,
      removeReminder,
      markNotificationRead,
      markAllNotificationsRead,
      recentFoodIds,
      viewFood,
    }),
    [
      baby,
      pantry,
      shoppingList,
      mealLogs,
      reminders,
      notifications,
      unreadNotifications,
      onboarded,
      updateBaby,
      completeOnboarding,
      addPantryText,
      removePantryItem,
      updatePantryItem,
      toggleShoppingItem,
      addShoppingItem,
      removeShoppingItem,
      addMealLog,
      toggleReminder,
      addReminder,
      updateReminder,
      removeReminder,
      markNotificationRead,
      markAllNotificationsRead,
      recentFoodIds,
      viewFood,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppState {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside <AppProvider>");
  return ctx;
}
