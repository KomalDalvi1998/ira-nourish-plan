import { createFileRoute } from "@tanstack/react-router";

import { PlaceholderPage } from "@/components/placeholder-page";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings — Ira" },
      { name: "description", content: "Preferences for notifications, units and family members." },
      { property: "og:title", content: "Settings — Ira" },
      { property: "og:description", content: "Preferences for notifications, units and family members." },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  return (
    <PlaceholderPage
      title="Settings"
      subtitle="Tune Ira to your family"
      message="Settings arrive with the next design batch. Ira is already using gentle defaults."
    />
  );
}
