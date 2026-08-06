import type { Settings, Transaction } from "../types";

export interface MonthTotal {
  key: string; // "2026-08"
  label: string; // "Aug 2026"
  spent: number;
  budget: number;
}

/** Totals for the last `months` calendar months, oldest first. */
export function getMonthlyTrend(settings: Settings, transactions: Transaction[], months = 6): MonthTotal[] {
  const budget = settings.categories.reduce((sum, c) => sum + c.monthlyBudget, 0);
  const now = new Date();
  const result: MonthTotal[] = [];

  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const label = d.toLocaleDateString(undefined, { month: "short", year: "numeric" });
    const spent = transactions
      .filter((t) => {
        const td = new Date(t.date);
        return td.getFullYear() === d.getFullYear() && td.getMonth() === d.getMonth();
      })
      .reduce((sum, t) => sum + t.amount, 0);
    result.push({ key, label, spent, budget });
  }

  return result;
}
