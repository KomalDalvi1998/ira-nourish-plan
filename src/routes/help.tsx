import { createFileRoute } from "@tanstack/react-router";

import { PlaceholderPage } from "@/components/placeholder-page";

export const Route = createFileRoute("/help")({
  head: () => ({
    meta: [
      { title: "Help & Support — Ira" },
      { name: "description", content: "Guides, answers and a friendly hand when you need one." },
      { property: "og:title", content: "Help & Support — Ira" },
      { property: "og:description", content: "Guides, answers and a friendly hand when you need one." },
    ],
  }),
  component: HelpPage,
});

function HelpPage() {
  return (
    <PlaceholderPage
      title="Help & Support"
      subtitle="We're listening"
      message="The help center arrives with the next design batch. Meanwhile, Ask Ira can answer most feeding questions."
    />
  );
}
