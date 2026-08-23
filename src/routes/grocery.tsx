import { createFileRoute } from "@tanstack/react-router";
import {
  AlertTriangle,
  Check,
  Package,
  Plus,
  ShoppingBasket,
  ShoppingCart,
  Sparkles,
  Timer,
  Trash2,
} from "lucide-react";
import { useMemo, useState } from "react";

import { PageHeader } from "@/components/page-header";
import { Card, Chip, PrimaryButton, SectionTitle } from "@/components/kit";
import { InsightCard, StatCard } from "@/components/cards";
import { useOpenSidebar } from "./__root";
import { useApp } from "@/lib/store";
import { cn } from "@/lib/utils";
import type { PantryCategory } from "@/lib/types";
import pantryWoman from "@/assets/brand/pantry-woman.png";

export const Route = createFileRoute("/grocery")({
  head: () => ({
    meta: [
      { title: "Grocery & Pantry — Ira" },
      {
        name: "description",
        content: "Tell Ira what you have at home — she organizes it, plans meals from it, and keeps your shopping list ready.",
      },
      { property: "og:title", content: "Grocery & Pantry — Ira" },
      {
        property: "og:description",
        content: "Tell Ira what you have at home — she organizes it, plans meals from it, and keeps your shopping list ready.",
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

function GroceryPage() {
  const openSidebar = useOpenSidebar();
  const {
    baby,
    pantry,
    shoppingList,
    addPantryText,
    removePantryItem,
    toggleShoppingItem,
    addShoppingItem,
    removeShoppingItem,
  } = useApp();

  const [text, setText] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [newShopItem, setNewShopItem] = useState("");

  const expiring = pantry.filter((p) => p.status === "use-soon");
  const lowStock = pantry.filter((p) => p.status === "low");

  const byCategory = useMemo(() => {
    const map = new Map<PantryCategory, typeof pantry>();
    for (const cat of categoryOrder) map.set(cat, []);
    for (const item of pantry) map.get(item.category)?.push(item);
    return map;
  }, [pantry]);

  const organize = () => {
    if (!text.trim()) return;
    const { added, unrecognized } = addPantryText(text);
    setFeedback(
      unrecognized.length
        ? `I added ${added} item${added === 1 ? "" : "s"} and organized them. I didn't recognize "${unrecognized.join('", "')}" — you can ask me about those anytime.`
        : `Done — I added ${added} item${added === 1 ? "" : "s"} and organized them into categories. Tomorrow's plan will use them.`
    );
    setText("");
  };

  return (
    <div>
      <PageHeader
        title="Grocery & Pantry"
        subtitle={`Tell me what you have — I'll plan ${baby.name}'s meals around it`}
        onOpenMenu={openSidebar}
      />

      {/* Tell Ira hero */}
      <Card className="mb-5 overflow-hidden bg-primary-soft/40">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <img
            src={pantryWoman}
            alt=""
            width={640}
            height={640}
            loading="lazy"
            className="mx-auto size-32 shrink-0 object-contain sm:mx-0"
          />
          <div className="flex-1">
            <h2 className="text-base font-extrabold text-foreground">
              Tell Ira everything you currently have at home
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              One sentence is enough — I'll sort it into categories, watch what runs low, and plan
              meals from it.
            </p>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={2}
              placeholder="Rice 2 kg, moong dal 1 kg, carrots, bananas, ragi flour, almonds and green peas."
              className="mt-3 w-full resize-none rounded-xl border border-input bg-card p-3.5 text-sm text-foreground outline-none transition placeholder:text-muted-foreground/70 focus:border-ring"
            />
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <PrimaryButton onClick={organize}>
                <Sparkles className="size-4" /> Organize my pantry
              </PrimaryButton>
              {feedback ? (
                <p className="text-xs font-medium text-sage-foreground">{feedback}</p>
              ) : null}
            </div>
          </div>
        </div>
      </Card>

      {/* Overview stats */}
      <div className="grid grid-cols-3 gap-3">
        <StatCard icon={Package} tone="sage" value={pantry.length} label="Items at home" />
        <StatCard icon={Timer} tone="honey" value={expiring.length} label="Use soon" />
        <StatCard icon={AlertTriangle} tone="rose" value={lowStock.length} label="Running low" />
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          {/* Pantry by category */}
          <Card>
            <SectionTitle
              icon={ShoppingBasket}
              title="Your pantry"
              sub="Organized automatically — tap an item to remove it"
            />
            <div className="space-y-4">
              {categoryOrder.map((cat) => {
                const items = byCategory.get(cat) ?? [];
                if (!items.length) return null;
                return (
                  <div key={cat}>
                    <p className="mb-2 text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
                      {cat} · {items.length}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {items.map((item) => (
                        <span
                          key={item.id}
                          className={cn(
                            "group inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition",
                            item.status === "use-soon"
                              ? "border-honey-foreground/30 bg-honey text-honey-foreground"
                              : item.status === "low"
                                ? "border-rose-foreground/30 bg-rose text-rose-foreground"
                                : "border-border bg-background text-foreground"
                          )}
                        >
                          <span>{item.emoji}</span>
                          {item.name}
                          {item.qty ? (
                            <span className="text-[10px] font-medium opacity-70">{item.qty}</span>
                          ) : null}
                          <button
                            onClick={() => removePantryItem(item.id)}
                            aria-label={`Remove ${item.name}`}
                            className="ml-0.5 hidden rounded-full p-0.5 opacity-70 transition hover:opacity-100 group-hover:inline-flex"
                          >
                            <Trash2 className="size-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Expiring + low stock */}
          <div className="grid gap-5 sm:grid-cols-2">
            <Card>
              <SectionTitle icon={Timer} title="Use soon" sub="I'll plan these into the next days" />
              <div className="space-y-2">
                {expiring.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 rounded-xl border border-border bg-background p-3"
                  >
                    <span className="text-lg">{item.emoji}</span>
                    <div className="flex-1">
                      <p className="text-xs font-bold text-foreground">{item.name}</p>
                      <p className="text-[10px] text-muted-foreground">{item.qty}</p>
                    </div>
                    <Chip tone="honey">{item.expiresIn}</Chip>
                  </div>
                ))}
              </div>
            </Card>

            <Card>
              <SectionTitle icon={AlertTriangle} title="Running low" sub="Already on the shopping list" />
              <div className="space-y-2">
                {lowStock.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 rounded-xl border border-border bg-background p-3"
                  >
                    <span className="text-lg">{item.emoji}</span>
                    <div className="flex-1">
                      <p className="text-xs font-bold text-foreground">{item.name}</p>
                      <p className="text-[10px] text-muted-foreground">{item.qty} left</p>
                    </div>
                    <Chip tone="rose">Low</Chip>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>

        {/* Right rail */}
        <div className="space-y-5">
          <Card>
            <SectionTitle icon={ShoppingCart} title="Shopping list" sub="I keep it ready for you" />
            <div className="space-y-2">
              {shoppingList.map((item) => (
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
                        <span className="ml-1 font-medium text-muted-foreground">· {item.qty}</span>
                      ) : null}
                    </p>
                    {item.note ? (
                      <p className="text-[10px] leading-snug text-muted-foreground">{item.note}</p>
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
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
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
              body: `Your pantry can carry ${baby.name} through 4 more days of varied meals without shopping. The carrots and spinach are at their best right now, so I've placed them in the next two lunches. When the bananas soften past eating-fresh, I'll suggest a porridge instead of wasting them.`,
            }}
          />

          <div className="rounded-2xl border border-sage bg-primary-soft/50 p-4">
            <p className="text-xs leading-relaxed text-sage-foreground">
              <strong>How this works:</strong> pantry → Ira → meal plan. Keep this list roughly fresh
              and you'll never stare into the fridge at 6 PM wondering what to cook.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
