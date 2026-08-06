import type { BudgetData } from "../types";

// Muted, desaturated colors so each category dot reads clearly on the dark
// ledger background without competing with the gold accent.
export const defaultData: BudgetData = {
  version: 1,
  settings: {
    monthlyTakeHome: 4300,
    categories: [
      { id: "rent", name: "Rent", monthlyBudget: 2750, color: "#8fa6c9" },
      { id: "gas", name: "Gas", monthlyBudget: 120, color: "#c98f6a" },
      { id: "groceries", name: "Groceries", monthlyBudget: 350, color: "#8fc98f" },
      { id: "takeout", name: "Takeout", monthlyBudget: 150, color: "#c98fb0" },
      { id: "going-out", name: "Going Out", monthlyBudget: 630, color: "#c9b06a" },
      { id: "personal", name: "Personal", monthlyBudget: 100, color: "#9a8fc9" },
    ],
  },
  transactions: [],
};
