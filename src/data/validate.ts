import type { BudgetData } from "../types";

/** Loose runtime check that parsed JSON looks like a BudgetData export before we trust it. */
export function isBudgetData(value: unknown): value is BudgetData {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  if (typeof v.settings !== "object" || v.settings === null) return false;
  if (!Array.isArray(v.transactions)) return false;
  const settings = v.settings as Record<string, unknown>;
  if (typeof settings.monthlyTakeHome !== "number") return false;
  if (!Array.isArray(settings.categories)) return false;
  return settings.categories.every(
    (c) =>
      typeof c === "object" &&
      c !== null &&
      typeof (c as Record<string, unknown>).id === "string" &&
      typeof (c as Record<string, unknown>).name === "string" &&
      typeof (c as Record<string, unknown>).monthlyBudget === "number" &&
      typeof (c as Record<string, unknown>).color === "string"
  );
}
