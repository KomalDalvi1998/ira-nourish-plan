import { createFileRoute } from "@tanstack/react-router";
import {
  AlertTriangle,
  Check,
  ChevronDown,
  Clock3,
  Package,
  Pencil,
  Plus,
  Search,
  ShoppingBasket,
  ShoppingCart,
  SlidersHorizontal,
  Sparkles,
  Timer,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { PageHeader } from "@/components/page-header";
import { Card, Chip, PrimaryButton, SectionTitle } from "@/components/kit";
import { InsightCard, StatCard } from "@/components/cards";
import { useOpenSidebar } from "./__root";
import { useApp } from "@/lib/store";
import { cn } from "@/lib/utils";
import type { PantryCategory, PantryItem, PantryStatus } from "@/lib/types";
import pantryWoman from "@/assets/brand/pantry-woman.png";

export const Route = createFileRoute("/grocery")({
  head: () => ({
    meta: [
      { title: "Grocery & Pantry — Ira" },
      {
        name: "description",
        content:
          "Tell Ira what you have at home — she organizes it, plans meals from it, and keeps your shopping list ready.",
      },
      { property: "og:title", content: "Grocery & Pantry — Ira" },
      {
        property: "og:description",
        content:
          "Tell Ira what you have at home — she organizes it, plans meals from it, and keeps your shopping list ready.",
      },
    ],
  }),
  component: GroceryPage,
});

const categoryOrder: PantryCategory[] = [
  "Staples & Grains",
  "Pulses & Dals",
  "Vegetables",
  "Fruits",
  "Dairy",
  "Nuts & Seeds",
  "Other",
];

type StatusFilter = "all" | PantryStatus;
type SortMode = "category" | "name" | "status";

function GroceryPage() {
  const openSidebar = useOpenSidebar();
  const {
    baby,
    pantry,
    mealLogs,
    shoppingList,
    addPantryText,
    removePantryItem,
    updatePantryItem,
    toggleShoppingItem,
    addShoppingItem,
    removeShoppingItem,
  } = useApp();

  const [text, setText] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [newShopItem, setNewShopItem] = useState("");
  const [mode, setMode] = useState<"ai" | "manual">("ai");
  const [pantrySync, setPantrySync] = useState(() => {
    if (typeof window === "undefined") return true;
    return window.localStorage.getItem("ira-pantry-sync") !== "off";
  });
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<PantryCategory | "all">("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [sortMode, setSortMode] = useState<SortMode>("category");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);

  useEffect(() => {
    window.localStorage.setItem("ira-pantry-sync", pantrySync ? "on" : "off");
  }, [pantrySync]);

  const expiring = pantry.filter((p) => p.status === "use-soon");
  const lowStock = pantry.filter((p) => p.status === "low");

  const recentMealIngredientNames = useMemo(() => {
    const names = new Set<string>();
    for (const log of mealLogs.slice(0, 6)) {
      for (const ingredient of log.ingredients ?? []) {
        names.add(ingredient.name.trim().toLowerCase());
      }
    }
    return names;
  }, [mealLogs]);

  const notRecentlyUsed = useMemo(
    () =>
      pantry.filter(
        (item) =>
          !recentMealIngredientNames.has(item.name.trim().toLowerCase()) &&
          item.status !== "low"
      ),
    [pantry, recentMealIngredientNames]
  );

  const filteredPantry = useMemo(() => {
    const query = search.trim().toLowerCase();

    const items = pantry.filter((item) => {
      const matchesSearch =
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query);

      const matchesCategory =
        categoryFilter === "all" || item.category === categoryFilter;

      const matchesStatus = statusFilter === "all" || item.status === statusFilter;

      return matchesSearch && matchesCategory && matchesStatus;
    });

    return [...items].sort((a, b) => {
      if (sortMode === "name") return a.name.localeCompare(b.name);
      if (sortMode === "status") {
        const rank = { low: 0, "use-soon": 1, fresh: 2 };
        return rank[a.status] - rank[b.status] || a.name.localeCompare(b.name);
      }

      return (
        categoryOrder.indexOf(a.category) - categoryOrder.indexOf(b.category) ||
        a.name.localeCompare(b.name)
      );
    });
  }, [pantry, search, categoryFilter, statusFilter, sortMode]);

  const byCategory = useMemo(() => {
    const map = new Map<PantryCategory, PantryItem[]>();
    for (const cat of categoryOrder) map.set(cat, []);
    for (const item of filteredPantry) map.get(item.category)?.push(item);
    return map;
  }, [filteredPantry]);

  const editingItem = pantry.find((item) => item.id === editingId) ?? null;

  const organize = async (inputText = text) => {
  if (!inputText.trim()) return;

    try {
      const { added, updated, removed, unrecognized } = await addPantryText(inputText);
      const changes = [
        added ? `added ${added}` : "",
        updated ? `updated ${updated}` : "",
        removed ? `removed ${removed}` : "",
      ].filter(Boolean);

      setFeedback(
        unrecognized.length
          ? `${changes.length ? `Done — ${changes.join(", ")}.` : "I couldn't make that pantry change."} I didn't recognize "${unrecognized.join(
              '", "'
            )}" yet.`
          : changes.length
            ? `Done — ${changes.join(", ")}.`
            : "Nothing needed changing."
      );
      setText("");
    } catch (error) {
      setFeedback(
        error instanceof Error
          ? error.message
          : "Couldn't save those pantry items."
      );
    }
  };

  const saveEdit = async (patch: Partial<PantryItem>) => {
    if (!editingItem) return;

    setSavingEdit(true);
    try {
      await updatePantryItem(editingItem.id, patch);
      setEditingId(null);
      setFeedback(`${editingItem.name} was updated.`);
    } catch (error) {
      setFeedback(
        error instanceof Error ? error.message : "Couldn't update that item."
      );
    } finally {
      setSavingEdit(false);
    }
  };

  const deleteItem = async (item: PantryItem) => {
    const confirmed = window.confirm(`Remove ${item.name} from your pantry?`);
    if (!confirmed) return;

    try {
      await removePantryItem(item.id);
      if (editingId === item.id) setEditingId(null);
      setFeedback(`${item.name} was removed from your pantry.`);
    } catch (error) {
      setFeedback(
        error instanceof Error ? error.message : "Couldn't remove that item."
      );
    }
  };

  const clearFilters = () => {
    setSearch("");
    setCategoryFilter("all");
    setStatusFilter("all");
    setSortMode("category");
  };

  return (
    <div>
      <PageHeader
        title="Grocery & Pantry"
        subtitle="Pantry sync with meals"
        onOpenMenu={openSidebar}
      />

      {/* Mode + pantry sync */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-border bg-card p-1">
          <button
            type="button"
            onClick={() => setMode("ai")}
            className={cn(
              "rounded-lg px-3 py-1.5 text-xs font-bold transition",
              mode === "ai"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Sparkles className="mr-1.5 inline size-3.5" />
            AI mode
          </button>
          <button
            type="button"
            onClick={() => setMode("manual")}
            className={cn(
              "rounded-lg px-3 py-1.5 text-xs font-bold transition",
              mode === "manual"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Manual mode
          </button>
        </div>

        <button
          type="button"
          onClick={() => setPantrySync((value) => !value)}
          className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-xs font-semibold text-foreground"
          aria-pressed={pantrySync}
        >
          <span
            className={cn(
              "relative h-5 w-9 rounded-full transition",
              pantrySync ? "bg-primary" : "bg-muted"
            )}
          >
            <span
              className={cn(
                "absolute top-0.5 size-4 rounded-full bg-white shadow-sm transition",
                pantrySync ? "left-4" : "left-0.5"
              )}
            />
          </span>
          Pantry Sync {pantrySync ? "ON" : "OFF"}
        </button>
      </div>

      {/* Tell Ira hero */}
      <Card className="mb-5 overflow-hidden bg-primary-soft/40">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <img
            src={pantryWoman}
            alt=""
            width={640}
            height={640}
            loading="lazy"
            className="mx-auto size-28 shrink-0 object-contain sm:mx-0"
          />

          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-extrabold text-foreground">
                {mode === "ai" ? "Update your pantry" : "Add to your pantry"}
              </h2>
              {pantrySync ? (
                <Chip tone="sage">Meals stay in sync</Chip>
              ) : (
                <Chip>Sync paused</Chip>
              )}
            </div>

            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              {mode === "ai"
                ? "Tell Ira what you added, used, finished, or need to update."
                : "Enter an item and quantity. You can choose its category and status after it is added."}
            </p>

            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    void organize(e.currentTarget.value);
  }
}}
              rows={2}
              placeholder={
                mode === "ai"
                  ? "Add 2 kg rice, Oats is running low, Curd expires tomorrow…"
                  : "Rice 2 kg, moong dal 1 kg, carrots, bananas…"
              }
              className="mt-3 w-full resize-none rounded-xl border border-input bg-card p-3.5 text-sm text-foreground outline-none transition placeholder:text-muted-foreground/70 focus:border-ring"
            />

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <PrimaryButton onClick={organize}>
                {mode === "ai" ? (
                  <>
                    <Sparkles className="size-4" /> Update Pantry
                  </>
                ) : (
                  <>
                    <Plus className="size-4" /> Add to pantry
                  </>
                )}
              </PrimaryButton>

              {[
                "Add 2 kg rice",
                "Oats is running low",
                "We finished the milk",
              ].map((example) => (
                <button
                  key={example}
                  type="button"
                  onClick={() => {
                    setMode("ai");
                    setText(example);
                  }}
                  className="rounded-full border border-border bg-background px-2.5 py-1.5 text-[10px] font-semibold text-muted-foreground transition hover:text-foreground"
                >
                  {example}
                </button>
              ))}

              {feedback ? (
                <p className="w-full text-xs font-medium text-sage-foreground">
                  {feedback}
                </p>
              ) : null}
            </div>
          </div>
        </div>
      </Card>

      {/* Overview */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard icon={Package} tone="sage" value={pantry.length} label="Items at home" />
        <StatCard icon={Timer} tone="honey" value={expiring.length} label="Use soon" />
        <StatCard icon={AlertTriangle} tone="rose" value={lowStock.length} label="Running low" />
        <StatCard icon={Clock3} tone="sky" value={expiring.length} label="Expiring in 7 days" />
      </div>

      {/* Smart alerts */}
      {pantrySync && (lowStock.length > 0 || notRecentlyUsed.length > 0) && (
        <div className="mt-5 grid gap-3 lg:grid-cols-2">
          {lowStock.length > 0 ? (
            <div className="rounded-2xl border border-rose-foreground/20 bg-rose p-4">
              <div className="flex gap-3">
                <AlertTriangle className="mt-0.5 size-4 shrink-0 text-rose-foreground" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-extrabold text-rose-foreground">
                    {lowStock.length === 1
                      ? `${lowStock[0]!.name} is running low`
                      : `${lowStock.length} pantry items are running low`}
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-rose-foreground/80">
                    Review your pantry or add the low-stock items to your shopping list.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setStatusFilter("low")}
                      className="rounded-lg bg-background px-2.5 py-1.5 text-[10px] font-bold text-foreground"
                    >
                      Review pantry
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        lowStock.forEach((item) => addShoppingItem(item.name));
                        setFeedback("Low-stock items were added to your shopping list.");
                      }}
                      className="rounded-lg border border-rose-foreground/20 px-2.5 py-1.5 text-[10px] font-bold text-rose-foreground"
                    >
                      Add to shopping list
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : null}

          {notRecentlyUsed.length > 0 ? (
            <div className="rounded-2xl border border-honey-foreground/20 bg-honey p-4">
              <div className="flex gap-3">
                <Timer className="mt-0.5 size-4 shrink-0 text-honey-foreground" />
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-honey-foreground">
                    Haven’t seen these in recent meal logs
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-honey-foreground/80">
                    {notRecentlyUsed
                      .slice(0, 3)
                      .map((item) => item.name)
                      .join(", ")}
                    {notRecentlyUsed.length > 3 ? " and more" : ""} could be good candidates for the next meal plan.
                  </p>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      )}

      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          {/* Your pantry */}
          <Card>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <SectionTitle
                icon={ShoppingBasket}
                title="Your pantry"
                sub="Search, filter, edit or remove anything"
              />
              <PrimaryButton
                onClick={() => {
                  setMode("manual");
                  document.getElementById("pantry-command")?.focus();
                }}
              >
                <Plus className="size-4" /> Add item
              </PrimaryButton>
            </div>

            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <label className="relative min-w-0 flex-1">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search pantry…"
                  className="w-full rounded-xl border border-input bg-background py-2.5 pl-9 pr-3 text-xs text-foreground outline-none focus:border-ring"
                />
              </label>

              <button
                type="button"
                onClick={() => setShowFilters((value) => !value)}
                className={cn(
                  "inline-flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-bold transition",
                  showFilters
                    ? "border-primary bg-primary-soft text-foreground"
                    : "border-border bg-background text-muted-foreground hover:text-foreground"
                )}
              >
                <SlidersHorizontal className="size-3.5" />
                Filters
                <ChevronDown
                  className={cn("size-3.5 transition", showFilters && "rotate-180")}
                />
              </button>
            </div>

            {showFilters ? (
              <div className="mt-3 grid gap-2 sm:grid-cols-3">
                <FilterSelect
                  value={categoryFilter}
                  onChange={(value) => setCategoryFilter(value as PantryCategory | "all")}
                  options={[
                    { value: "all", label: "All categories" },
                    ...categoryOrder.map((category) => ({
                      value: category,
                      label: category,
                    })),
                  ]}
                />

                <FilterSelect
                  value={statusFilter}
                  onChange={(value) => setStatusFilter(value as StatusFilter)}
                  options={[
                    { value: "all", label: "All statuses" },
                    { value: "fresh", label: "Fresh" },
                    { value: "use-soon", label: "Use soon" },
                    { value: "low", label: "Running low" },
                  ]}
                />

                <FilterSelect
                  value={sortMode}
                  onChange={(value) => setSortMode(value as SortMode)}
                  options={[
                    { value: "category", label: "Sort: category" },
                    { value: "name", label: "Sort: name" },
                    { value: "status", label: "Sort: status" },
                  ]}
                />
              </div>
            ) : null}

            {(search || categoryFilter !== "all" || statusFilter !== "all") && (
              <div className="mt-3 flex items-center justify-between rounded-xl bg-muted/50 px-3 py-2">
                <p className="text-[10px] font-semibold text-muted-foreground">
                  Showing {filteredPantry.length} of {pantry.length} items
                </p>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex items-center gap-1 text-[10px] font-bold text-foreground"
                >
                  <X className="size-3" /> Clear
                </button>
              </div>
            )}

            <div className="mt-5 space-y-4">
              {categoryOrder.map((cat) => {
                const items = byCategory.get(cat) ?? [];
                if (!items.length) return null;

                return (
                  <div key={cat}>
                    <p className="mb-2 text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
                      {cat} · {items.length}
                    </p>

                    <div className="grid gap-2 sm:grid-cols-2">
                      {items.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setEditingId(item.id)}
                          className={cn(
                            "group flex items-center gap-3 rounded-xl border p-3 text-left transition hover:border-primary/40 hover:bg-muted/30",
                            item.status === "use-soon"
                              ? "border-honey-foreground/20 bg-honey/40"
                              : item.status === "low"
                                ? "border-rose-foreground/20 bg-rose/40"
                                : "border-border bg-background"
                          )}
                        >
                          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-card text-lg shadow-sm">
                            {item.emoji}
                          </span>

                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-xs font-bold text-foreground">
                              {item.name}
                            </span>
                            <span className="mt-0.5 block truncate text-[10px] text-muted-foreground">
                              {item.qty || "Quantity not set"}
                              {item.expiresIn ? ` · ${item.expiresIn}` : ""}
                            </span>
                          </span>

                          <StatusBadge status={item.status} />

                          <Pencil className="size-3.5 shrink-0 text-muted-foreground opacity-0 transition group-hover:opacity-100" />
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}

              {!filteredPantry.length ? (
                <div className="rounded-2xl border border-dashed border-border bg-muted/20 p-8 text-center">
                  <ShoppingBasket className="mx-auto size-7 text-muted-foreground/60" />
                  <p className="mt-2 text-xs font-bold text-foreground">
                    {pantry.length ? "No pantry items match these filters" : "Your pantry is empty"}
                  </p>
                  <p className="mt-1 text-[10px] text-muted-foreground">
                    {pantry.length
                      ? "Try clearing the filters or searching for another item."
                      : "Tell Ira what you have at home to get started."}
                  </p>
                </div>
              ) : null}
            </div>
          </Card>

          {/* Edit item */}
          {editingItem ? (
            <Card>
              <div className="flex items-start justify-between gap-3">
                <SectionTitle
                  icon={Pencil}
                  title={`Edit ${editingItem.name}`}
                  sub="Changes are saved to your pantry"
                />
                <button
                  type="button"
                  onClick={() => setEditingId(null)}
                  className="rounded-lg p-1.5 text-muted-foreground hover:text-foreground"
                  aria-label="Close editor"
                >
                  <X className="size-4" />
                </button>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <label className="space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
                    Name
                  </span>
                  <input
                    defaultValue={editingItem.name}
                    onBlur={(e) => {
                      if (e.target.value.trim() && e.target.value.trim() !== editingItem.name) {
                        void saveEdit({ name: e.target.value.trim() });
                      }
                    }}
                    className="w-full rounded-xl border border-input bg-background px-3 py-2.5 text-xs text-foreground outline-none focus:border-ring"
                  />
                </label>

                <label className="space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
                    Quantity
                  </span>
                  <input
                    defaultValue={editingItem.qty ?? ""}
                    onBlur={(e) => {
                      if (e.target.value !== (editingItem.qty ?? "")) {
                        void saveEdit({ qty: e.target.value });
                      }
                    }}
                    placeholder="e.g. 500 g"
                    className="w-full rounded-xl border border-input bg-background px-3 py-2.5 text-xs text-foreground outline-none focus:border-ring"
                  />
                </label>

                <label className="space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
                    Category
                  </span>
                  <select
                    value={editingItem.category}
                    onChange={(e) =>
                      void saveEdit({ category: e.target.value as PantryCategory })
                    }
                    disabled={savingEdit}
                    className="w-full rounded-xl border border-input bg-background px-3 py-2.5 text-xs text-foreground outline-none focus:border-ring"
                  >
                    {categoryOrder.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
                    Status
                  </span>
                  <select
                    value={editingItem.status}
                    onChange={(e) =>
                      void saveEdit({ status: e.target.value as PantryStatus })
                    }
                    disabled={savingEdit}
                    className="w-full rounded-xl border border-input bg-background px-3 py-2.5 text-xs text-foreground outline-none focus:border-ring"
                  >
                    <option value="fresh">Fresh</option>
                    <option value="use-soon">Use soon</option>
                    <option value="low">Running low</option>
                  </select>
                </label>
              </div>

              <div className="mt-4 flex items-center justify-between gap-3 border-t border-border pt-4">
                <button
                  type="button"
                  onClick={() => void deleteItem(editingItem)}
                  className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-[10px] font-bold text-rose-foreground transition hover:bg-rose"
                >
                  <Trash2 className="size-3.5" />
                  Delete item
                </button>

                <button
                  type="button"
                  onClick={() => setEditingId(null)}
                  className="rounded-lg border border-border px-3 py-2 text-[10px] font-bold text-foreground"
                >
                  Done
                </button>
              </div>
            </Card>
          ) : null}

          {/* Use soon + low stock */}
          <div className="grid gap-5 sm:grid-cols-2">
            <Card>
              <SectionTitle
                icon={Timer}
                title="Use soon"
                sub="I’ll plan these into the next days"
              />
              <div className="space-y-2">
                {expiring.length ? (
                  expiring.map((item) => (
                    <button
                      type="button"
                      key={item.id}
                      onClick={() => setEditingId(item.id)}
                      className="flex w-full items-center gap-3 rounded-xl border border-border bg-background p-3 text-left transition hover:border-primary/30"
                    >
                      <span className="text-lg">{item.emoji}</span>
                      <span className="flex-1">
                        <span className="block text-xs font-bold text-foreground">
                          {item.name}
                        </span>
                        <span className="text-[10px] text-muted-foreground">
                          {item.qty || "Quantity not set"}
                        </span>
                      </span>
                      <Chip tone="honey">{item.expiresIn || "Soon"}</Chip>
                    </button>
                  ))
                ) : (
                  <EmptyMiniState text="Nothing is marked for use soon." />
                )}
              </div>
            </Card>

            <Card>
              <SectionTitle
                icon={AlertTriangle}
                title="Running low"
                sub="Keep these on your shopping radar"
              />
              <div className="space-y-2">
                {lowStock.length ? (
                  lowStock.map((item) => (
                    <button
                      type="button"
                      key={item.id}
                      onClick={() => setEditingId(item.id)}
                      className="flex w-full items-center gap-3 rounded-xl border border-border bg-background p-3 text-left transition hover:border-primary/30"
                    >
                      <span className="text-lg">{item.emoji}</span>
                      <span className="flex-1">
                        <span className="block text-xs font-bold text-foreground">
                          {item.name}
                        </span>
                        <span className="text-[10px] text-muted-foreground">
                          {item.qty || "Quantity not set"} left
                        </span>
                      </span>
                      <Chip tone="rose">Low</Chip>
                    </button>
                  ))
                ) : (
                  <EmptyMiniState text="Nothing is running low right now." />
                )}
              </div>
            </Card>
          </div>
        </div>

        {/* Right rail */}
        <div className="space-y-5">
          <Card>
            <SectionTitle
              icon={ShoppingCart}
              title="Shopping list"
              sub="I keep it ready for you"
            />

            <div className="space-y-2">
              {shoppingList.length ? (
                shoppingList.map((item) => (
                  <div
                    key={item.id}
                    className={cn(
                      "flex items-center gap-3 rounded-xl border border-border bg-background p-3 transition",
                      item.checked && "opacity-55"
                    )}
                  >
                    <button
                      onClick={() => toggleShoppingItem(item.id)}
                      aria-label={item.checked ? "Uncheck" : "Check"}
                      className={cn(
                        "flex size-5 shrink-0 items-center justify-center rounded-md border transition",
                        item.checked
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-card hover:bg-muted"
                      )}
                    >
                      {item.checked ? <Check className="size-3" /> : null}
                    </button>

                    <div className="min-w-0 flex-1">
                      <p
                        className={cn(
                          "text-xs font-bold text-foreground",
                          item.checked && "line-through"
                        )}
                      >
                        {item.name}
                        {item.qty ? (
                          <span className="ml-1 font-medium text-muted-foreground">
                            · {item.qty}
                          </span>
                        ) : null}
                      </p>
                      {item.note ? (
                        <p className="text-[10px] leading-snug text-muted-foreground">
                          {item.note}
                        </p>
                      ) : null}
                    </div>

                    <button
                      onClick={() => removeShoppingItem(item.id)}
                      aria-label={`Remove ${item.name}`}
                      className="rounded-lg p-1 text-muted-foreground/60 transition hover:text-foreground"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                ))
              ) : (
                <EmptyMiniState text="Your shopping list is clear." />
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newShopItem.trim()) return;
                addShoppingItem(newShopItem);
                setNewShopItem("");
              }}
              className="mt-3 flex gap-2"
            >
              <input
                value={newShopItem}
                onChange={(e) => setNewShopItem(e.target.value)}
                placeholder="Add an item…"
                className="min-w-0 flex-1 rounded-xl border border-input bg-background px-3 py-2 text-xs text-foreground outline-none transition placeholder:text-muted-foreground/70 focus:border-ring"
              />
              <button
                type="submit"
                className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground transition hover:brightness-110"
                aria-label="Add item"
              >
                <Plus className="size-4" />
              </button>
            </form>
          </Card>

          <InsightCard
            insight={{
              id: "pantry-insight",
              title: "Ira noticed",
              body:
                pantry.length > 0
                  ? `You have ${pantry.length} pantry item${
                      pantry.length === 1 ? "" : "s"
                    } available for meal planning. ${
                      lowStock.length
                        ? `${lowStock.length} need attention before the next shop.`
                        : "Nothing is currently marked as running low."
                    }`
                  : "Your pantry is ready to be filled. Tell Ira what you have and she’ll organize it for you.",
            }}
          />

          <div className="rounded-2xl border border-sage bg-primary-soft/50 p-4">
            <p className="text-xs leading-relaxed text-sage-foreground">
              <strong>How this works:</strong> pantry → Ira → meal plan. Keep this
              list roughly fresh and Ira can use what you already have when planning
              meals for {baby.name}.
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-card p-4">
            <p className="text-xs font-extrabold text-foreground">Pantry tips</p>
            <ul className="mt-2 space-y-2 text-[10px] leading-relaxed text-muted-foreground">
              <li>• Mark ingredients low before they completely run out.</li>
              <li>• Mark food “Use soon” when you want Ira to prioritize it.</li>
              {pantrySync ? <li>• Keep Pantry Sync on when meal logs should reduce pantry stock.</li> : null}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

function FilterSelect({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (value: string) => void;
  options: Array<{ value: string; label: string }>;
}) {
  return (
    <label className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full appearance-none rounded-xl border border-input bg-background px-3 py-2.5 pr-8 text-xs font-semibold text-foreground outline-none focus:border-ring"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
    </label>
  );
}

function StatusBadge({ status }: { status: PantryStatus }) {
  if (status === "low") return <Chip tone="rose">Low</Chip>;
  if (status === "use-soon") return <Chip tone="honey">Use soon</Chip>;
  return <Chip tone="sage">Fresh</Chip>;
}

function EmptyMiniState({ text }: { text: string }) {
  return (
    <div className="rounded-xl border border-dashed border-border p-4 text-center">
      <p className="text-[10px] font-medium text-muted-foreground">{text}</p>
    </div>
  );
}
