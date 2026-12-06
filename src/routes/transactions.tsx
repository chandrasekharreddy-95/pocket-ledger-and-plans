import { createFileRoute } from "@tanstack/react-router";
import { TransactionsPage } from "@/components/spendwise/transactions";
export const Route = createFileRoute("/transactions")({
  head: () => ({
    meta: [
      { title: "Transaction history | SpendWise" },
      {
        name: "description",
        content: "Search, filter and manage your income and everyday expenses.",
      },
      { property: "og:title", content: "Transaction history | SpendWise" },
      {
        property: "og:description",
        content: "Search, filter and manage your income and everyday expenses.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: TransactionsPage,
});
