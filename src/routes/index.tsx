import { createFileRoute } from "@tanstack/react-router";
import { DashboardPage } from "@/components/spendwise/dashboard";
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard | SpendWise" },
      {
        name: "description",
        content: "A clear view of your student finances, recent transactions, budget and savings.",
      },
      { property: "og:title", content: "Dashboard | SpendWise" },
      {
        property: "og:description",
        content: "A clear view of your student finances, recent transactions, budget and savings.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DashboardPage,
});
