import { createFileRoute } from "@tanstack/react-router";
import { AnalyticsPage } from "@/components/spendwise/dashboard";
export const Route = createFileRoute("/analytics")({
  head: () => ({
    meta: [
      { title: "Spending analytics | SpendWise" },
      {
        name: "description",
        content:
          "Explore your spending by day and category with interactive income and expense reports.",
      },
      { property: "og:title", content: "Spending analytics | SpendWise" },
      {
        property: "og:description",
        content:
          "Explore your spending by day and category with interactive income and expense reports.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AnalyticsPage,
});
