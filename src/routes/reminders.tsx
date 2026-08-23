import { createFileRoute } from "@tanstack/react-router";

import { PlaceholderPage } from "@/components/placeholder-page";

export const Route = createFileRoute("/reminders")({
  head: () => ({
    meta: [
      { title: "Reminders — Ira" },
      { name: "description", content: "Gentle prep reminders for your baby's upcoming meals." },
      { property: "og:title", content: "Reminders — Ira" },
      { property: "og:description", content: "Gentle prep reminders for your baby's upcoming meals." },
    ],
  }),
  component: RemindersPage,
});

function RemindersPage() {
  return (
    <PlaceholderPage
      title="Reminders"
      subtitle="Soak, thaw, steam — timed around your plan"
      message="The full reminders screen is part of the next design batch. Until then, prep reminders live on Home and both plan pages."
    />
  );
}
