import type { Category, Period, Settings, Transaction } from "../types";
import { getPeriodRange, isWithinRange, toWeeklyBudget } from "./period";

export interface CategorySummary {
  category: Category;
  spent: number;
  budget: number;
  remaining: number;
  overBudget: boolean;
  fraction: number; // 0..1, clamped, for progress bar width
}

export function budgetForPeriod(monthlyBudget: number, period: Period): number {
  return period === "weekly" ? toWeeklyBudget(monthlyBudget) : monthlyBudget;
}

export function getTransactionsInPeriod(transactions: Transaction[], period: Period, reference: Date = new Date()) {
  const range = getPeriodRange(period, reference);
  return transactions.filter((t) => isWithinRange(t.date, range));
}

export function summarizeCategories(
  settings: Settings,
  transactions: Transaction[],
  period: Period,
  reference: Date = new Date()
): CategorySummary[] {
  const inPeriod = getTransactionsInPeriod(transactions, period, reference);
  return settings.categories.map((category) => {
    const spent = inPeriod
      .filter((t) => t.categoryId === category.id)
      .reduce((sum, t) => sum + t.amount, 0);
    const budget = budgetForPeriod(category.monthlyBudget, period);
    const remaining = budget - spent;
    return {
      category,
      spent,
      budget,
      remaining,
      overBudget: spent > budget,
      fraction: budget > 0 ? Math.min(spent / budget, 1) : spent > 0 ? 1 : 0,
    };
  });
}
