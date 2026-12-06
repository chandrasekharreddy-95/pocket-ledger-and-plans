import { z } from "zod";
export const categories = [
  "Food",
  "Travel",
  "Shopping",
  "Education",
  "Entertainment",
  "Bills",
  "Other",
] as const;
export const transactionSchema = z.object({
  id: z.string(),
  title: z.string().trim().min(1),
  amount: z.number().positive().finite(),
  type: z.enum(["income", "expense"]),
  category: z.enum(categories),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  description: z.string(),
});
export type Transaction = z.infer<typeof transactionSchema>;
export const settingsSchema = z.object({
  name: z.string(),
  email: z.string(),
  currency: z.enum(["INR", "USD", "EUR"]),
  theme: z.enum(["light", "dark"]),
  budget: z.number().positive(),
  goal: z.number().positive(),
  goalName: z.string(),
});
export type Settings = z.infer<typeof settingsSchema>;
export const defaults: Settings = {
  name: "Student",
  email: "",
  currency: "INR",
  theme: "light",
  budget: 18000,
  goal: 40000,
  goalName: "My next adventure",
};
export function totals(transactions: Transaction[]) {
  const income = transactions.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const expenses = transactions
    .filter((t) => t.type === "expense")
    .reduce((s, t) => s + t.amount, 0);
  return { income, expenses, balance: income - expenses, savings: Math.max(0, income - expenses) };
}
export function budgetStatus(spent: number, budget: number) {
  return {
    remaining: budget - spent,
    percent: (spent / budget) * 100,
    status: spent >= budget ? "exceeded" : spent >= budget * 0.8 ? "approaching" : "healthy",
  };
}
export function goalProgress(savings: number, goal: number) {
  return {
    remaining: Math.max(0, goal - savings),
    percent: Math.min(100, Math.max(0, (savings / goal) * 100)),
  };
}
export function seedTransactions(): Transaction[] {
  const rows: [string, number, Transaction["type"], Transaction["category"], string][] = [
    ["Monthly pocket money", 18000, "income", "Other", "06"],
    ["Freelance design project", 7000, "income", "Other", "04"],
    ["Lunch with friends", 350, "expense", "Food", "06"],
    ["Spotify Premium", 119, "expense", "Entertainment", "05"],
    ["Metro card recharge", 500, "expense", "Travel", "05"],
    ["Design course", 1499, "expense", "Education", "04"],
    ["Weekly groceries", 1250, "expense", "Food", "03"],
    ["New sneakers", 2200, "expense", "Shopping", "02"],
    ["College books", 1800, "expense", "Education", "02"],
    ["Café & snacks", 640, "expense", "Food", "01"],
    ["Mobile recharge", 599, "expense", "Bills", "01"],
    ["Movie night", 450, "expense", "Entertainment", "03"],
    ["Hostel rent", 3000, "expense", "Bills", "01"],
  ];
  return rows.map((r, i) => ({
    id: `sample-${i}`,
    title: r[0],
    amount: r[1],
    type: r[2],
    category: r[3],
    date: `2026-12-${r[4]}`,
    description: "",
  }));
}
