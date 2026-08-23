import { createFileRoute } from "@tanstack/react-router";

import { PlaceholderPage } from "@/components/placeholder-page";

export const Route = createFileRoute("/daily-tips")({
  head: () => ({
    meta: [
      { title: "Daily Tips — Ira" },
      { name: "description", content: "One gentle feeding insight a day, personalized for your baby." },
      { property: "og:title", content: "Daily Tips — Ira" },
      { property: "og:description", content: "One gentle feeding insight a day, personalized for your baby." },
    ],
  }),
  component: DailyTipsPage,
});

function DailyTipsPage() {
  return (
    <PlaceholderPage
      title="Daily Tips"
      subtitle="Small learnings, one day at a time"
      message="The tips library arrives with the next design batch. Today's tip is already waiting for you on Home."
    />
  );
}
