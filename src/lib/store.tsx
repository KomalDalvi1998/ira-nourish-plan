/**
 * App store — a lightweight context provider holding the session state that
 * services read and write.
 *
 * Auth, profile, baby, pantry, shopping, and meal logs load from Supabase.
 * Reminders and notifications stay empty until those tables are wired.
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { Session, User, AuthChangeEvent } from "@supabase/supabase-js";

import { askIraPantry, type IraPantryCommand } from "./ai/ira";
import { shortAge } from "./baby";
import {
  emptyBabyProfile,
  loadAccount,
  persistBabyPatch,
  persistOnboarding,
} from "./account";
import {
  deletePantryItem,
  deleteShoppingItem,
  deleteMealLog,
  emptyHousehold,
  emptyFoodCatalog,
  insertPantryItems,
  updatePantryItem as updatePantryItemInDb,
  insertShoppingItem,
  loadFoodCatalog,
  loadHousehold,
  persistMealLog,
  setShoppingChecked,
  type FoodCatalogState,
  type FoodIntroductionView,
    loadReminders,
  insertReminder,
  updateReminder as updateReminderInDb,
  deleteReminder,
} from "./household";
import { estimateMealNutrition, resolveLoggedIngredient } from "./nutrition";
import { createTodaysPlan } from "./meal-plans";
import { getSupabaseClient, isSupabaseConfigured } from "./supabase/client";
import { describeAuthError, describeDataError } from "./supabase/errors";
import type {
  BabyProfile,
  IraNotification,
  MealLog,
  OnboardingDraft,
  PantryItem,
  Reminder,
  ShoppingItem,
} from "./types";

export type SessionPhase = "initializing" | "unauthenticated" | "authenticated" | "error";

export type OnboardingSaveResult = {
  savedIntroductions: number;
  unmatchedFoods: string[];
};

/** Parse a pantry quantity such as "2 kg", "500 g", or "3 bananas". */
function parseQty(value: string | null | undefined): {
  quantity: number | null;
  unit: string | null;
} {
  const raw = String(value ?? "").trim();
  if (!raw) return { quantity: null, unit: null };

  const match = raw.match(/(-?\\d+(?:\\.\\d+)?)\\s*([a-zA-Z]+)?/);
  if (!match) return { quantity: null, unit: null };

  const quantity = Number(match[1]);
  if (!Number.isFinite(quantity)) return { quantity: null, unit: null };

  return {
    quantity,
    unit: match[2]?.toLowerCase() || null,
  };
}

interface AppState {
  baby: BabyProfile;
  pantry: PantryItem[];
  shoppingList: ShoppingItem[];
  mealLogs: MealLog[];
  introductions: FoodIntroductionView[];
  reminders: Reminder[];
  notifications: IraNotification[];
  unreadNotifications: number;
  /** Compatibility flag — true only when a baby_profiles row exists. */
  onboarded: boolean;
  sessionPhase: SessionPhase;
  sessionError: string | null;
  passwordRecovery: boolean;
  userId: string | null;
  userEmail: string | null;
  hasBaby: boolean;
  authBusy: boolean;
  onboardingBusy: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<{ needsEmailConfirmation: boolean }>;
  signOut: () => Promise<void>;
  requestPasswordReset: (email: string) => Promise<void>;
  updatePassword: (password: string) => Promise<void>;
  retrySession: () => void;
  updateBaby: (patch: Partial<BabyProfile>) => void;
  completeOnboarding: (draft: OnboardingDraft) => Promise<OnboardingSaveResult>;
  addPantryText: (text: string) => Promise<{
    added: number;
    updated: number;
    removed: number;
    unrecognized: string[];
  }>;
  removePantryItem: (id: string) => Promise<void>;
  updatePantryItem: (id: string, patch: Partial<PantryItem>) => Promise<void>;
  toggleShoppingItem: (id: string) => Promise<void>;
  addShoppingItem: (name: string) => Promise<void>;
  removeShoppingItem: (id: string) => Promise<void>;
  addMealLog: (log: Omit<MealLog, "id"> & { id?: string }) => Promise<MealLog>;
  removeMealLog: (id: string) => Promise<void>;
  toggleReminder: (id: string) => void;
  addReminder: (reminder: Omit<Reminder, "id">) => void;
  updateReminder: (id: string, patch: Partial<Reminder>) => void;
  removeReminder: (id: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  recentFoodIds: string[];
  viewFood: (id: string) => void;
  foodCatalog: FoodCatalogState;
}

const AppContext = createContext<AppState | null>(null);

function withAgeLabel(baby: BabyProfile): BabyProfile {
  if (!baby.birthDate) return baby;
  return { ...baby, ageLabel: shortAge(baby.birthDate) };
}

function metadataName(user: User): string | null {
  const value = user.user_metadata["full_name"];
  return typeof value === "string" ? value : null;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [baby, setBaby] = useState<BabyProfile>(emptyBabyProfile);
  const [hasBaby, setHasBaby] = useState(false);
  const [sessionPhase, setSessionPhase] = useState<SessionPhase>("initializing");
  const [sessionError, setSessionError] = useState<string | null>(null);
  const [passwordRecovery, setPasswordRecovery] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [onboardingBusy, setOnboardingBusy] = useState(false);
  const [sessionEpoch, setSessionEpoch] = useState(0);
  const [pantry, setPantry] = useState<PantryItem[]>([]);
  const [shoppingList, setShoppingList] = useState<ShoppingItem[]>([]);
  const [mealLogs, setMealLogs] = useState<MealLog[]>([]);
  const [introductions, setIntroductions] = useState<FoodIntroductionView[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [notifications, setNotifications] = useState<IraNotification[]>([]);
  const [recentFoodIds, setRecentFoodIds] = useState<string[]>([]);
  const [foodCatalog, setFoodCatalog] = useState<FoodCatalogState>(emptyFoodCatalog);

  const loadedUserRef = useRef<string | null>(null);
  const hydrateGenRef = useRef(0);
  const babyIdRef = useRef("");

  const clearPrivateState = useCallback(() => {
    const empty = emptyHousehold();
    setPantry(empty.pantry);
    setShoppingList(empty.shoppingList);
    setMealLogs(empty.mealLogs);
    setIntroductions(empty.introductions);
    setReminders([]);
          setNotifications([]);
    setRecentFoodIds([]);
    babyIdRef.current = "";
  }, []);

  const applySignedOut = useCallback(() => {
    loadedUserRef.current = null;
    setUserId(null);
    setUserEmail(null);
    setHasBaby(false);
    setBaby(emptyBabyProfile());
    setPasswordRecovery(false);
    clearPrivateState();
    setSessionPhase("unauthenticated");
    setSessionError(null);
  }, [clearPrivateState]);

  const hydrateUser = useCallback(
    async (user: User, options?: { recovery?: boolean }) => {
      const gen = ++hydrateGenRef.current;
      if (options?.recovery) {
        setPasswordRecovery(true);
        setUserId(user.id);
        setUserEmail(user.email ?? null);
        setSessionPhase("authenticated");
        setSessionError(null);
        return;
      }

      if (loadedUserRef.current === user.id && !options?.recovery) {
        setUserId(user.id);
        setUserEmail(user.email ?? null);
        setSessionPhase("authenticated");
        return;
      }

      const [account, catalog] = await Promise.all([
        loadAccount(user.id, metadataName(user)),
        loadFoodCatalog().catch(() => emptyFoodCatalog()),
      ]);
      const {
        baby: loadedBaby,
        profile,
        pantry: loadedPantry,
        shoppingList: loadedShopping,
        mealLogs: loadedLogs,
        introductions: loadedIntros,
      } = account;
      if (gen !== hydrateGenRef.current) return;

      loadedUserRef.current = user.id;
      setUserId(user.id);
      setUserEmail(user.email ?? null);
      setFoodCatalog(catalog);

      const loadedRemindersPromise = loadedBaby
        ? loadReminders(user.id, loadedBaby.id)
        : Promise.resolve([] as Reminder[]);

      const planPreparationPromise = loadedBaby
        ? (async () => {
            const birthDate = new Date(loadedBaby.birthDate);
            const todayDate = new Date();
            const ageMonths = Math.max(
              0,
              (todayDate.getFullYear() - birthDate.getFullYear()) * 12 +
                (todayDate.getMonth() - birthDate.getMonth()),
            );
            const today = `${todayDate.getFullYear()}-${String(todayDate.getMonth() + 1).padStart(2, "0")}-${String(todayDate.getDate()).padStart(2, "0")}`;
            const tomorrowDate = new Date(todayDate);
            tomorrowDate.setDate(tomorrowDate.getDate() + 1);
            const tomorrow = `${tomorrowDate.getFullYear()}-${String(tomorrowDate.getMonth() + 1).padStart(2, "0")}-${String(tomorrowDate.getDate()).padStart(2, "0")}`;

            await Promise.all([
              createTodaysPlan(
                user.id,
                loadedBaby.id,
                today,
                ageMonths,
                loadedPantry.map((item) => item.name),
                loadedBaby.dislikes,
                loadedBaby.allergies,
              ),
              createTodaysPlan(
                user.id,
                loadedBaby.id,
                tomorrow,
                ageMonths,
                loadedPantry.map((item) => item.name),
                loadedBaby.dislikes,
                loadedBaby.allergies,
              ),
            ]);
          })()
        : Promise.resolve();

      const [loadedReminders] = await Promise.all([
        loadedRemindersPromise,
        planPreparationPromise,
      ]);

      if (gen !== hydrateGenRef.current) return;

      setReminders(loadedReminders);
      setNotifications([]);
      setRecentFoodIds([]);
      if (loadedBaby) {
        babyIdRef.current = loadedBaby.id;
        setBaby(
          withAgeLabel({
            ...loadedBaby,
            parentName: loadedBaby.parentName || profile.full_name?.trim() || "",
          }),
        );
        setHasBaby(true);
        setPantry(loadedPantry);
        setShoppingList(loadedShopping);
        setMealLogs(loadedLogs);
        setIntroductions(loadedIntros);

      } else {
        babyIdRef.current = "";
        setBaby(
          withAgeLabel({
            ...emptyBabyProfile(),
            parentName: profile.full_name?.trim() || "",
          }),
        );
        setHasBaby(false);
        clearPrivateState();
      }
      setSessionPhase("authenticated");
      setSessionError(null);
    },
    [clearPrivateState],
  );

  useEffect(() => {
    if (typeof window === "undefined") return;

    if (!isSupabaseConfigured()) {
      setSessionPhase("error");
      setSessionError(
        "Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your environment.",
      );
      return;
    }

    let cancelled = false;
    const supabase = getSupabaseClient();

    const applySession = async (session: Session | null, event?: AuthChangeEvent) => {
      try {
        if (!session?.user) {
          if (!cancelled) applySignedOut();
          return;
        }
        const recovery =
          event === "PASSWORD_RECOVERY" ||
          (typeof window !== "undefined" &&
            `${window.location.hash}${window.location.search}`.includes("type=recovery"));
        await hydrateUser(session.user, recovery ? { recovery: true } : undefined);
      } catch (error) {
        if (cancelled) return;
        loadedUserRef.current = null;
        setSessionPhase("error");
        setSessionError(describeDataError(error, "Couldn't restore your session."));
      }
    };

    void supabase.auth.getSession().then(({ data, error }) => {
      if (cancelled) return;
      if (error) {
        setSessionPhase("error");
        setSessionError(describeAuthError(error));
        return;
      }
      void applySession(data.session);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((event: AuthChangeEvent, session) => {
      if (cancelled) return;
      if (event === "TOKEN_REFRESHED") return;
      if (event === "SIGNED_OUT") {
        applySignedOut();
        return;
      }
      void applySession(session, event);
    });

    return () => {
      cancelled = true;
      listener.subscription.unsubscribe();
    };
  }, [applySignedOut, hydrateUser, sessionEpoch]);

  const signIn = useCallback(async (email: string, password: string) => {
    setAuthBusy(true);
    try {
      const supabase = getSupabaseClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) throw error;
      if (!data.user) throw new Error("Login didn't return a user session.");
      loadedUserRef.current = null;
      await hydrateUser(data.user);
    } catch (error) {
      throw new Error(describeAuthError(error));
    } finally {
      setAuthBusy(false);
    }
  }, [hydrateUser]);

  const signUp = useCallback(
    async (email: string, password: string) => {
      setAuthBusy(true);
      try {
        const supabase = getSupabaseClient();
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
        });
        if (error) throw error;
        if (data.user && data.session) {
          loadedUserRef.current = null;
          await hydrateUser(data.user);
          return { needsEmailConfirmation: false };
        }
        return { needsEmailConfirmation: true };
      } catch (error) {
        throw new Error(describeAuthError(error));
      } finally {
        setAuthBusy(false);
      }
    },
    [hydrateUser],
  );

  const signOut = useCallback(async () => {
    setAuthBusy(true);
    try {
      const supabase = getSupabaseClient();
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      applySignedOut();
    } catch (error) {
      throw new Error(describeAuthError(error));
    } finally {
      setAuthBusy(false);
    }
  }, [applySignedOut]);

  const requestPasswordReset = useCallback(async (email: string) => {
    const supabase = getSupabaseClient();
    const redirectTo = `${window.location.origin}/reset-password`;
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo });
    if (!error) return;
    const message = error.message.toLowerCase();
    if (/not found|unable to find|does not exist|no user/i.test(message)) return;
    throw new Error(describeAuthError(error));
  }, []);

  const updatePassword = useCallback(async (password: string) => {
    const supabase = getSupabaseClient();
    const { error } = await supabase.auth.updateUser({ password });
    if (error) throw new Error(describeAuthError(error));
    setPasswordRecovery(false);
  }, []);

  const retrySession = useCallback(() => {
    loadedUserRef.current = null;
    setSessionError(null);
    setSessionPhase("initializing");
    setSessionEpoch((n) => n + 1);
  }, []);

  const updateBaby = useCallback((patch: Partial<BabyProfile>) => {
    setBaby((prev) => {
      const next = withAgeLabel({ ...prev, ...patch });
      const id = prev.id;
      const uid = userId;
      if (id && uid) {
        void persistBabyPatch(uid, id, patch).catch((error) => {
          console.error("[Ira] Failed to persist baby profile update:", error);
        });
      }
      return next;
    });
  }, [userId]);

  const completeOnboarding = useCallback(
    async (draft: OnboardingDraft): Promise<OnboardingSaveResult> => {
      if (!userId) throw new Error("You need to be signed in to finish setup.");
      setOnboardingBusy(true);
      try {
        hydrateGenRef.current += 1;
        const result = await persistOnboarding(userId, draft);
        hydrateGenRef.current += 1;
        const household = await loadHousehold(userId, result.baby.id);
        babyIdRef.current = result.baby.id;
        setBaby(withAgeLabel(result.baby));
        setHasBaby(true);
        setPantry(household.pantry);
        setShoppingList(household.shoppingList);
        setMealLogs(household.mealLogs);
        setIntroductions(household.introductions);
        setReminders([]);
              setNotifications([]);
        setRecentFoodIds([]);
        return {
          savedIntroductions: result.savedIntroductions,
          unmatchedFoods: result.unmatchedFoods,
        };
      } catch (error) {
        throw new Error(describeDataError(error, "Couldn't save onboarding."));
      } finally {
        setOnboardingBusy(false);
      }
    },
    [userId],
  );

  /**
   * Fast path for the common one-line pantry updates. This avoids a Gemini
   * round-trip for obvious commands while Gemini remains the fallback for
   * more natural/complex messages.
   */
  const parseFastPantryCommand = useCallback((text: string): IraPantryCommand[] | null => {
    const raw = text.trim().replace(/[–—]/g, "-");
    if (!raw) return null;

    const lower = raw.toLowerCase();
    const findExisting = (name: string) =>
      pantry.find((item) => item.name.trim().toLowerCase() === name.trim().toLowerCase());

    const existingName = (phrase: string) => {
      const match = pantry
        .map((item) => item.name)
        .sort((a, b) => b.length - a.length)
        .find((name) => phrase.toLowerCase().includes(name.toLowerCase()));
      return match ?? null;
    };

    // Existing item: running low / use soon.
    const statusMatch = lower.match(/^(.+?)\s+(?:is|are)\s+(running\s+low|low|use\s+soon|expiring\s+soon)$/i);
    if (statusMatch) {
      const statusName = statusMatch[1];
      const statusText = statusMatch[2];
      if (!statusName || !statusText) return null;

      const name = existingName(statusName.trim());
      if (!name) return null;

      return [{
        action: "set_status",
        itemName: name,
        status: /use\s+soon|expiring\s+soon/i.test(statusText) ? "use-soon" : "low",
      }];
    }

    // Existing item: finished / used up / ran out.
    const removeMatch = lower.match(/^(?:we\s+)?(?:finished|used\s+up|ran\s+out\s+of)\s+(.+?)$/i);
    if (removeMatch) {
      const removeName = removeMatch[1];
      if (!removeName) return null;

      const name = existingName(removeName.trim());
      if (!name) return null;
      return [{ action: "remove", itemName: name }];
    }

    // Existing item: expires tomorrow / today / on YYYY-MM-DD.
    const expiryMatch = lower.match(/^(.+?)\s+(?:expires?|expiry)\s+(?:on\s+)?(.+)$/i);
    if (expiryMatch) {
      const expiryName = expiryMatch[1];
      const expiryDateText = expiryMatch[2];
      if (!expiryName || !expiryDateText) return null;

      const name = existingName(expiryName.trim());
      if (!name) return null;
      const dateText = expiryDateText.trim();
      const today = new Date();
      let date: Date | null = null;
      if (dateText === "today") {
        date = today;
      } else if (dateText === "tomorrow") {
        date = new Date(today);
        date.setDate(date.getDate() + 1);
      } else if (/^\d{4}-\d{2}-\d{2}$/.test(dateText)) {
        const dateParts = dateText.split("-");
        if (dateParts.length !== 3) return null;

        const year = Number(dateParts[0]);
        const month = Number(dateParts[1]);
        const day = Number(dateParts[2]);

        if (![year, month, day].every(Number.isFinite)) return null;
        date = new Date(year, month - 1, day);
      }
      if (!date || Number.isNaN(date.getTime())) return null;
      const iso = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
      return [{ action: "set_expiry", itemName: name, expiresAt: iso }];
    }

    // Existing item: set a quantity, e.g. "Oats - 500 g" / "Rice 2 kg".
    const quantityOnlyMatch = raw.match(/^(.+?)(?:\s*-\s*|\s+)(\d+(?:\.\d+)?)\s*(kg|g|gm|gram|grams|l|litre|litres|ml|pcs?|pieces?)$/i);
    if (quantityOnlyMatch) {
      const quantityName = quantityOnlyMatch[1];
      const quantityValue = quantityOnlyMatch[2];
      const quantityUnit = quantityOnlyMatch[3];
      if (!quantityName || !quantityValue || !quantityUnit) return null;

      const nameText = quantityName.trim().replace(/^(?:add|update|set)\s+/i, "");
      const name = existingName(nameText);

      if (name) {
        return [{
          action: "set_quantity",
          itemName: name,
          quantity: Number(quantityValue),
          unit: quantityUnit.toLowerCase(),
        }];
      }
    }

    // New/existing item: "Add 500 g tomatoes" / "Rice 2 kg".
    const addMatch = raw.match(/^(?:add|bought|buy|got|picked\s+up)\s+(.+?)\s+(\d+(?:\.\d+)?)\s*(kg|g|gm|gram|grams|l|litre|litres|ml|pcs?|pieces?)$/i);
    const simpleAddMatch = raw.match(/^(.+?)\s+(\d+(?:\.\d+)?)\s*(kg|g|gm|gram|grams|l|litre|litres|ml|pcs?|pieces?)$/i);
    const match = addMatch ?? simpleAddMatch;
    if (match) {
      const matchName = match[1];
      const matchQuantity = match[2];
      const matchUnit = match[3];
      if (!matchName || !matchQuantity || !matchUnit) return null;

      const name = matchName.trim();
      const existingItem = findExisting(name);
      const quantity = Number(matchQuantity);
      const unit = matchUnit.toLowerCase();
      if (existingItem) {
        return [{ action: "increase", itemName: existingItem.name, quantity, unit }];
      }

      const category: PantryItem["category"] = /rice|ragi|oat|suji|rava|poha|wheat|flour|grain/i.test(name)
        ? "Staples & Grains"
        : /dal|lentil|rajma|chana|bean|pulse/i.test(name)
          ? "Pulses & Dals"
          : /milk|curd|dahi|yogurt|paneer|cheese|ghee/i.test(name)
            ? "Dairy"
            : /banana|apple|pear|mango|papaya|orange|grape|fruit/i.test(name)
              ? "Fruits"
              : /tomato|carrot|potato|aloo|spinach|palak|peas|pumpkin|onion|vegetable|methi/i.test(name)
                ? "Vegetables"
                : /almond|cashew|walnut|peanut|seed|nut/i.test(name)
                  ? "Nuts & Seeds"
                  : "Other";

      return [
  {
    action: "add",
    itemName: name,
    quantity,
    unit,
    category,
    status: "fresh",
    expiresAt: null,
  },
];
    }

    return null;
  }, [pantry]);

  const addPantryText = useCallback(async (text: string) => {
    const uid = userId;
    const bid = babyIdRef.current;

    // Use the instant local path for obvious one-line updates. Gemini remains
    // the fallback for richer/natural language. Gemini never writes to Supabase.
    const fastCommands = parseFastPantryCommand(text);
    let commands: IraPantryCommand[];
    let unrecognized: string[];

    if (fastCommands) {
      commands = fastCommands;
      unrecognized = [];
    } else {
      const { commands: rawCommands, unrecognized: aiUnrecognized } =
        await askIraPantry(text, {
          baby,
          pantry,
          logs: mealLogs,
        });
      commands = rawCommands as IraPantryCommand[];
      unrecognized = [...aiUnrecognized];
    }

    const existing = new Map(
      pantry.map((item) => [item.name.trim().toLowerCase(), item]),
    );

    const emojiForCategory = (category: PantryItem["category"]) => {
      switch (category) {
        case "Staples & Grains":
          return "🌾";
        case "Pulses & Dals":
          return "🫘";
        case "Vegetables":
          return "🥕";
        case "Fruits":
          return "🍎";
        case "Dairy":
          return "🥛";
        case "Nuts & Seeds":
          return "🥜";
        default:
          return "🧺";
      }
    };

    const makeNewItem = (command: Extract<IraPantryCommand, { action: "add" }>): PantryItem => ({
      id: `p-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name: command.itemName.trim(),
      emoji: emojiForCategory(command.category),
      category: command.category,
      ...(command.quantity != null
        ? {
            qty: `${command.quantity}${command.unit ? ` ${command.unit}` : ""}`,
          }
        : {}),
      status: command.status ?? "fresh",
      ...(command.expiresAt ? { expiresAt: command.expiresAt } : {}),
    });

    let added = 0;
    let updated = 0;
    let removed = 0;

    for (const command of commands) {
      if (!command || typeof command !== "object") continue;

      if (command.action === "add") {
        const name = command.itemName.trim();
        if (!name) continue;

        const existingItem = existing.get(name.toLowerCase());

        if (existingItem) {
          // "Add/bought" an item that already exists means increase when a
          // quantity was supplied; otherwise there is nothing to change.
          if (command.quantity == null) continue;

          const currentQty = parseQty(existingItem.qty);
          const incomingQty = command.quantity;
          const incomingUnit = command.unit?.trim() || null;

          if (currentQty.quantity == null) {
            const qty = `${incomingQty}${incomingUnit ? ` ${incomingUnit}` : ""}`;
            const optimistic = { ...existingItem, qty };
            setPantry((prev) =>
              prev.map((item) => (item.id === existingItem.id ? optimistic : item)),
            );
            existing.set(optimistic.name.toLowerCase(), optimistic);

            if (uid && bid) {
              try {
                const saved = await updatePantryItemInDb(uid, bid, existingItem.id, { qty });
                setPantry((prev) =>
                  prev.map((item) => (item.id === existingItem.id ? saved : item)),
                );
                existing.set(saved.name.toLowerCase(), saved);
              } catch (error) {
                setPantry((prev) =>
                  prev.map((item) => (item.id === existingItem.id ? existingItem : item)),
                );
                existing.set(existingItem.name.toLowerCase(), existingItem);
                throw error;
              }
            }

            updated += 1;
            continue;
          }

          const currentUnit = (currentQty.unit ?? "").toLowerCase();
          const incoming = (incomingUnit ?? "").toLowerCase();

          const gramsPerUnit: Record<string, number> = {
            kg: 1000,
            g: 1,
            gm: 1,
            gram: 1,
            grams: 1,
          };

          let nextQty: number | null = null;
          let nextUnit = currentQty.unit ?? incomingUnit;

          if (gramsPerUnit[currentUnit] && gramsPerUnit[incoming]) {
            const totalGrams =
              currentQty.quantity * gramsPerUnit[currentUnit] +
              incomingQty * gramsPerUnit[incoming];

            if (totalGrams >= 1000) {
              nextQty = totalGrams / 1000;
              nextUnit = "kg";
            } else {
              nextQty = totalGrams;
              nextUnit = "g";
            }
          } else if (!currentUnit || !incoming || currentUnit === incoming) {
            nextQty = currentQty.quantity + incomingQty;
            nextUnit = currentQty.unit ?? incomingUnit;
          }

          if (nextQty == null) {
            unrecognized.push(`${name} quantity`);
            continue;
          }

          const qty = `${Number(nextQty.toFixed(3))}${nextUnit ? ` ${nextUnit}` : ""}`;
          const optimistic = { ...existingItem, qty };

          setPantry((prev) =>
            prev.map((item) => (item.id === existingItem.id ? optimistic : item)),
          );
          existing.set(optimistic.name.toLowerCase(), optimistic);

          if (uid && bid) {
            try {
              const saved = await updatePantryItemInDb(uid, bid, existingItem.id, { qty });
              setPantry((prev) =>
                prev.map((item) => (item.id === existingItem.id ? saved : item)),
              );
              existing.set(saved.name.toLowerCase(), saved);
            } catch (error) {
              setPantry((prev) =>
                prev.map((item) => (item.id === existingItem.id ? existingItem : item)),
              );
              existing.set(existingItem.name.toLowerCase(), existingItem);
              throw error;
            }
          }

          updated += 1;
          continue;
        }

        const item = makeNewItem(command);

        // Show the new item immediately; persistence happens right after.
        setPantry((prev) => [...prev, item]);
        existing.set(item.name.toLowerCase(), item);

        if (uid && bid) {
          try {
            const saved = await insertPantryItems(uid, bid, [item]);
            const savedItem = saved[0];

            if (savedItem) {
              setPantry((prev) =>
                prev.map((currentItem) =>
                  currentItem.id === item.id ? savedItem : currentItem,
                ),
              );
              existing.delete(item.name.toLowerCase());
              existing.set(savedItem.name.toLowerCase(), savedItem);
            }
          } catch (error) {
            setPantry((prev) => prev.filter((currentItem) => currentItem.id !== item.id));
            existing.delete(item.name.toLowerCase());
            throw error;
          }
        }

        added += 1;

        continue;
      }

      const itemName = command.itemName.trim();
      const current = existing.get(itemName.toLowerCase());

      // Only ADD may create a new food. Every other action must target an
      // item that actually exists in the current pantry.
      if (!current) {
        if (itemName) unrecognized.push(itemName);
        continue;
      }

      if (command.action === "remove") {
        if (uid && bid) {
          await deletePantryItem(uid, bid, current.id);
        }

        setPantry((prev) => prev.filter((item) => item.id !== current.id));
        existing.delete(current.name.toLowerCase());
        removed += 1;
        continue;
      }

      if (command.action === "set_status") {
        const optimistic = { ...current, status: command.status };

        setPantry((prev) =>
          prev.map((item) => (item.id === current.id ? optimistic : item)),
        );
        existing.set(optimistic.name.toLowerCase(), optimistic);

        if (uid && bid) {
          try {
            const saved = await updatePantryItemInDb(uid, bid, current.id, {
              status: command.status,
            });
            setPantry((prev) =>
              prev.map((item) => (item.id === current.id ? saved : item)),
            );
            existing.set(saved.name.toLowerCase(), saved);
          } catch (error) {
            setPantry((prev) =>
              prev.map((item) => (item.id === current.id ? current : item)),
            );
            existing.set(current.name.toLowerCase(), current);
            throw error;
          }
        }

        updated += 1;
        continue;
      }

      if (command.action === "set_expiry") {
        const optimistic = {
          ...current,
          expiresAt: command.expiresAt,
        };

        setPantry((prev) =>
          prev.map((item) => (item.id === current.id ? optimistic : item)),
        );
        existing.set(optimistic.name.toLowerCase(), optimistic);

        if (uid && bid) {
          try {
            const saved = await updatePantryItemInDb(uid, bid, current.id, {
              expiresAt: command.expiresAt,
            });
            setPantry((prev) =>
              prev.map((item) => (item.id === current.id ? saved : item)),
            );
            existing.set(saved.name.toLowerCase(), saved);
          } catch (error) {
            setPantry((prev) =>
              prev.map((item) => (item.id === current.id ? current : item)),
            );
            existing.set(current.name.toLowerCase(), current);
            throw error;
          }
        }

        updated += 1;
        continue;
      }

      if (
        command.action === "increase" ||
        command.action === "decrease" ||
        command.action === "set_quantity"
      ) {
        if (!Number.isFinite(command.quantity)) {
          unrecognized.push(`${itemName} quantity`);
          continue;
        }

        const currentQty = parseQty(current.qty);
        const incomingUnit = command.unit?.trim() || null;

        if (command.action === "set_quantity") {
          const qty = `${Number(command.quantity.toFixed(3))}${
            incomingUnit ? ` ${incomingUnit}` : ""
          }`;
          const optimistic = { ...current, qty };

          setPantry((prev) =>
            prev.map((item) => (item.id === current.id ? optimistic : item)),
          );
          existing.set(optimistic.name.toLowerCase(), optimistic);

          if (uid && bid) {
            try {
              const saved = await updatePantryItemInDb(uid, bid, current.id, { qty });
              setPantry((prev) =>
                prev.map((item) => (item.id === current.id ? saved : item)),
              );
              existing.set(saved.name.toLowerCase(), saved);
            } catch (error) {
              setPantry((prev) =>
                prev.map((item) => (item.id === current.id ? current : item)),
              );
              existing.set(current.name.toLowerCase(), current);
              throw error;
            }
          }

          updated += 1;
          continue;
        }

        if (currentQty.quantity == null) {
          unrecognized.push(`${itemName} quantity`);
          continue;
        }

        const currentUnit = (currentQty.unit ?? "").toLowerCase();
        const changeUnit = (incomingUnit ?? "").toLowerCase();

        const gramsPerUnit: Record<string, number> = {
          kg: 1000,
          g: 1,
          gm: 1,
          gram: 1,
          grams: 1,
        };

        let nextQuantity: number | null = null;
        let nextUnit = currentQty.unit ?? incomingUnit;

        if (gramsPerUnit[currentUnit] && gramsPerUnit[changeUnit]) {
          const currentGrams = currentQty.quantity * gramsPerUnit[currentUnit];
          const changeGrams = command.quantity * gramsPerUnit[changeUnit];
          const nextGrams =
            command.action === "increase"
              ? currentGrams + changeGrams
              : currentGrams - changeGrams;

          if (nextGrams <= 0) {
            if (uid && bid) await deletePantryItem(uid, bid, current.id);
            setPantry((prev) => prev.filter((item) => item.id !== current.id));
            existing.delete(current.name.toLowerCase());
            removed += 1;
            continue;
          }

          if (nextGrams >= 1000) {
            nextQuantity = nextGrams / 1000;
            nextUnit = "kg";
          } else {
            nextQuantity = nextGrams;
            nextUnit = "g";
          }
        } else if (!currentUnit || !changeUnit || currentUnit === changeUnit) {
          nextQuantity =
            command.action === "increase"
              ? currentQty.quantity + command.quantity
              : currentQty.quantity - command.quantity;

          if (nextQuantity <= 0) {
            if (uid && bid) await deletePantryItem(uid, bid, current.id);
            setPantry((prev) => prev.filter((item) => item.id !== current.id));
            existing.delete(current.name.toLowerCase());
            removed += 1;
            continue;
          }
        } else {
          unrecognized.push(`${itemName} quantity`);
          continue;
        }

        const qty = `${Number(nextQuantity.toFixed(3))}${
          nextUnit ? ` ${nextUnit}` : ""
        }`;
        const optimistic = { ...current, qty };

        setPantry((prev) =>
          prev.map((item) => (item.id === current.id ? optimistic : item)),
        );
        existing.set(optimistic.name.toLowerCase(), optimistic);

        if (uid && bid) {
          try {
            const saved = await updatePantryItemInDb(uid, bid, current.id, { qty });
            setPantry((prev) =>
              prev.map((item) => (item.id === current.id ? saved : item)),
            );
            existing.set(saved.name.toLowerCase(), saved);
          } catch (error) {
            setPantry((prev) =>
              prev.map((item) => (item.id === current.id ? current : item)),
            );
            existing.set(current.name.toLowerCase(), current);
            throw error;
          }
        }

        updated += 1;
      }
    }

    return { added, updated, removed, unrecognized };
  }, [baby, mealLogs, pantry, userId]);

  const removePantryItem = useCallback(async (id: string) => {
    const uid = userId;
    const bid = babyIdRef.current;
    if (uid && bid) await deletePantryItem(uid, bid, id);
    setPantry((prev) => prev.filter((p) => p.id !== id));
  }, [userId]);

  const updatePantryItem = useCallback(
  async (id: string, patch: Partial<PantryItem>) => {
    const current = pantry.find((item) => item.id === id);
    if (!current) return;

    const uid = userId;
    const bid = babyIdRef.current;

    // Update immediately in the UI.
    setPantry((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    );

    if (uid && bid) {
      try {
        const saved = await updatePantryItemInDb(uid, bid, id, patch);

        // Replace the optimistic version with the actual database version.
        setPantry((prev) =>
          prev.map((p) => (p.id === id ? saved : p)),
        );
      } catch (error) {
        // Roll back if Supabase rejected the update.
        setPantry((prev) =>
          prev.map((p) => (p.id === id ? current : p)),
        );
        throw error;
      }
    }
  },
  [pantry, userId],
);

  const toggleShoppingItem = useCallback(async (id: string) => {
    const current = shoppingList.find((s) => s.id === id);
    if (!current) return;
    const nextChecked = !current.checked;
    setShoppingList((prev) => prev.map((s) => (s.id === id ? { ...s, checked: nextChecked } : s)));
    const uid = userId;
    const bid = babyIdRef.current;
    if (uid && bid) {
      try {
        await setShoppingChecked(uid, bid, id, nextChecked);
      } catch (error) {
        setShoppingList((prev) => prev.map((s) => (s.id === id ? { ...s, checked: current.checked } : s)));
        throw error;
      }
    }
  }, [shoppingList, userId]);

  const addShoppingItem = useCallback(async (name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const uid = userId;
    const bid = babyIdRef.current;
    if (uid && bid) {
      const saved = await insertShoppingItem(uid, bid, trimmed);
      setShoppingList((prev) => [...prev, saved]);
      return;
    }
    setShoppingList((prev) => [
      ...prev,
      { id: `s-${Date.now()}`, name: trimmed, qty: "", checked: false },
    ]);
  }, [userId]);

  const removeShoppingItem = useCallback(async (id: string) => {
    const uid = userId;
    const bid = babyIdRef.current;
    if (uid && bid) await deleteShoppingItem(uid, bid, id);
    setShoppingList((prev) => prev.filter((s) => s.id !== id));
  }, [userId]);

  const addMealLog = useCallback(async (log: Omit<MealLog, "id"> & { id?: string }) => {
    const uid = userId;
    const bid = babyIdRef.current;
    if (!uid) throw new Error("Sign in to save meal logs.");
    if (!bid) throw new Error("Add your baby's profile before logging meals.");

    let catalog = foodCatalog;
    if (catalog.foods.length === 0) {
      try {
        catalog = await loadFoodCatalog();
        setFoodCatalog(catalog);
      } catch {
        catalog = emptyFoodCatalog();
      }
    }

    const named = (log.ingredients ?? []).filter((row) => row.name.trim());
    const resolved = named.map((row, index) =>
      resolveLoggedIngredient(row.name, row.quantity, row.unit, catalog.foods, catalog.measures, index),
    );
    const nutritionEstimate =
      resolved.length > 0 ? estimateMealNutrition(resolved, catalog.foods, log.amount) : undefined;
    const saved = await persistMealLog(uid, bid, {
      ...log,
      id: log.id ?? `log-${Date.now()}`,
      ...(resolved.length ? { ingredients: resolved } : {}),
      ...(nutritionEstimate ? { nutritionEstimate } : {}),
    });
    setMealLogs((prev) => [saved, ...prev]);
    if (saved.reaction === "disliked") {
      setBaby((prev) =>
        prev.dislikes.some((d) => d.toLowerCase() === saved.mealName.toLowerCase())
          ? prev
          : { ...prev, dislikes: [...prev.dislikes, saved.mealName] },
      );
    }
    return saved;
  }, [foodCatalog, userId]);

  const removeMealLog = useCallback(async (id: string) => {
  const uid = userId;
  const bid = babyIdRef.current;

    if (uid && bid) {
      await deleteMealLog(uid, bid, id);
    }

    setMealLogs((prev) => prev.filter((log) => log.id !== id));
  }, [userId]);

  const toggleReminder = useCallback(
  async (id: string) => {
    const current = reminders.find((r) => r.id === id);
    if (!current) return;

    const nextDone = !current.done;

    setReminders((prev) =>
      prev.map((r) => (r.id === id ? { ...r, done: nextDone } : r)),
    );

    const uid = userId;
    const bid = babyIdRef.current;

    if (uid && bid) {
      try {
        await updateReminderInDb(uid, bid, id, { done: nextDone });
      } catch (error) {
        setReminders((prev) =>
          prev.map((r) => (r.id === id ? { ...r, done: current.done } : r)),
        );
        throw error;
      }
    }
  },
  [reminders, userId],
);

const addReminder = useCallback(
  async (reminder: Omit<Reminder, "id">) => {
    const uid = userId;
    const bid = babyIdRef.current;

    if (uid && bid) {
      const saved = await insertReminder(uid, bid, reminder);
      setReminders((prev) => [...prev, saved]);
      return;
    }

    setReminders((prev) => [
      ...prev,
      { ...reminder, id: `r-${Date.now()}` },
    ]);
  },
  [userId],
);

const updateReminder = useCallback(
  async (id: string, patch: Partial<Reminder>) => {
    const uid = userId;
    const bid = babyIdRef.current;

    if (uid && bid) {
      const saved = await updateReminderInDb(uid, bid, id, patch);
      setReminders((prev) =>
        prev.map((r) => (r.id === id ? saved : r)),
      );
      return;
    }

    setReminders((prev) =>
      prev.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    );
  },
  [userId],
);

const removeReminder = useCallback(
  async (id: string) => {
    const uid = userId;
    const bid = babyIdRef.current;

    if (uid && bid) {
      await deleteReminder(uid, bid, id);
    }

    setReminders((prev) => prev.filter((r) => r.id !== id));
  },
  [userId],
);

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
  const onboarded = hasBaby;

  const value = useMemo<AppState>(
    () => ({
      baby,
      pantry,
      shoppingList,
      mealLogs,
      introductions,
      reminders,
      notifications,
      unreadNotifications,
      onboarded,
      sessionPhase,
      sessionError,
      passwordRecovery,
      userId,
      userEmail,
      hasBaby,
      authBusy,
      onboardingBusy,
      signIn,
      signUp,
      signOut,
      requestPasswordReset,
      updatePassword,
      retrySession,
      updateBaby,
      completeOnboarding,
      addPantryText,
      removePantryItem,
      updatePantryItem,
      toggleShoppingItem,
      addShoppingItem,
      removeShoppingItem,
      addMealLog,
      removeMealLog,
      toggleReminder,
      addReminder,
      updateReminder,
      removeReminder,
      markNotificationRead,
      markAllNotificationsRead,
      recentFoodIds,
      viewFood,
      foodCatalog,
    }),
    [
      baby,
      pantry,
      shoppingList,
      mealLogs,
      introductions,
      reminders,
      notifications,
      unreadNotifications,
      onboarded,
      sessionPhase,
      sessionError,
      passwordRecovery,
      userId,
      userEmail,
      hasBaby,
      authBusy,
      onboardingBusy,
      signIn,
      signUp,
      signOut,
      requestPasswordReset,
      updatePassword,
      retrySession,
      updateBaby,
      completeOnboarding,
      addPantryText,
      removePantryItem,
      updatePantryItem,
      toggleShoppingItem,
      addShoppingItem,
      removeShoppingItem,
      addMealLog,
      removeMealLog,
      toggleReminder,
      addReminder,
      updateReminder,
      removeReminder,
      markNotificationRead,
      markAllNotificationsRead,
      recentFoodIds,
      viewFood,
      foodCatalog,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppState {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside <AppProvider>");
  return ctx;
}
