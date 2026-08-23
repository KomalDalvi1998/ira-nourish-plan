import { createFileRoute } from "@tanstack/react-router";

import { PlaceholderPage } from "@/components/placeholder-page";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Profile — Ira" },
      { name: "description", content: "Your baby's profile, stage, likes, dislikes and history." },
      { property: "og:title", content: "Profile — Ira" },
      { property: "og:description", content: "Your baby's profile, stage, likes, dislikes and history." },
    ],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  return (
    <PlaceholderPage
      title="Profile"
      subtitle="Everything Ira remembers about your baby"
      message="Baby profiles arrive with the next design batch — including support for adding another little one."
    />
  );
}
