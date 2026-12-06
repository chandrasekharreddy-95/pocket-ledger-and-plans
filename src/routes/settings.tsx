import { createFileRoute } from "@tanstack/react-router";
import { SettingsPage } from "@/components/spendwise/planning";
export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Your preferences | SpendWise" },
      {
        name: "description",
        content: "Manage your SpendWise profile, display currency and appearance.",
      },
      { property: "og:title", content: "Your preferences | SpendWise" },
      {
        property: "og:description",
        content: "Manage your SpendWise profile, display currency and appearance.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SettingsPage,
});
