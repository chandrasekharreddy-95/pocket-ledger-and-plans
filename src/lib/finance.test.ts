import { describe, expect, it } from "vitest";
import { totals, budgetStatus, goalProgress, transactionSchema, type Transaction } from "./finance";
const income: Transaction = {
  id: "1",
  title: "Pocket money",
  amount: 2000,
  type: "income",
  category: "Other",
  date: "2026-12-06",
  description: "",
};
const expense: Transaction = {
  ...income,
  id: "2",
  title: "Lunch",
  type: "expense",
  category: "Food",
  amount: 350,
};
describe("SpendWise financial rules", () => {
  it("calculates income and expenses separately", () => {
    expect(totals([income, expense])).toEqual({
      income: 2000,
      expenses: 350,
      balance: 1650,
      savings: 1650,
    });
  });
  it("shows negative balance without negative savings", () => {
    expect(totals([{ ...expense, amount: 2500 }, income])).toEqual({
      income: 2000,
      expenses: 2500,
      balance: -500,
      savings: 0,
    });
  });
  it("handles empty transaction history", () => {
    expect(totals([])).toEqual({ income: 0, expenses: 0, balance: 0, savings: 0 });
  });
  it("updates totals when a transaction is edited", () => {
    expect(totals([income, { ...expense, amount: 500 }]).balance).toBe(1500);
  });
  it("updates totals when a transaction is deleted", () => {
    expect(totals([income]).expenses).toBe(0);
  });
  it("flags spending near the budget", () => {
    expect(budgetStatus(800, 1000)).toEqual({ remaining: 200, percent: 80, status: "approaching" });
  });
  it("flags spending exceeding the budget", () => {
    expect(budgetStatus(1200, 1000)).toEqual({ remaining: -200, percent: 120, status: "exceeded" });
  });
  it("calculates the remaining savings goal", () => {
    expect(goalProgress(2000, 5000)).toEqual({ remaining: 3000, percent: 40 });
  });
  it("caps savings progress at the completed goal", () => {
    expect(goalProgress(6000, 5000)).toEqual({ remaining: 0, percent: 100 });
  });
  it("rejects zero, negative and invalid transaction amounts", () => {
    for (const amount of [0, -1, NaN, Infinity])
      expect(transactionSchema.safeParse({ ...income, amount }).success).toBe(false);
  });
  it("rejects empty transaction titles", () => {
    expect(transactionSchema.safeParse({ ...income, title: "  " }).success).toBe(false);
  });
});
