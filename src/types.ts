export interface Category {
  id: string;
  name: string;
  /** Monthly budget in dollars. */
  monthlyBudget: number;
  /** Muted accent color for the category's dot/bar. */
  color: string;
}

export interface Transaction {
  id: string;
  categoryId: string;
  /** Dollar amount, always positive. */
  amount: number;
  note: string;
  /** ISO 8601 date string. */
  date: string;
}

export interface Settings {
  monthlyTakeHome: number;
  categories: Category[];
}

export interface BudgetData {
  version: 1;
  settings: Settings;
  transactions: Transaction[];
}

export type Period = "weekly" | "monthly";
