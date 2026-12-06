import { createFileRoute } from "@tanstack/react-router";
import { SavingsPage } from "@/components/spendwise/planning";
export const Route = createFileRoute("/savings")({
  head: () => ({
    meta: [
      { title: "Savings goals | SpendWise" },
      {
        name: "description",
        content: "Track your savings and progress towards your next big goal.",
      },
      { property: "og:title", content: "Savings goals | SpendWise" },
      {
        property: "og:description",
        content: "Track your savings and progress towards your next big goal.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SavingsPage,
});
