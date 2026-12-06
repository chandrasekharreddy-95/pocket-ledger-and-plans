import { createFileRoute } from "@tanstack/react-router";
import { BudgetPage } from "@/components/spendwise/planning";
export const Route = createFileRoute("/budget")({
  head: () => ({
    meta: [
      { title: "Monthly budget | SpendWise" },
      {
        name: "description",
        content: "Plan your monthly student budget and keep your spending on track.",
      },
      { property: "og:title", content: "Monthly budget | SpendWise" },
      {
        property: "og:description",
        content: "Plan your monthly student budget and keep your spending on track.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BudgetPage,
});
