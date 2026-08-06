import type { Period } from "../types";

/** Start-of-day for a given date, in local time. */
function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

/** Monday-start week containing `reference`. */
export function getWeekRange(reference: Date): { start: Date; end: Date } {
  const day = reference.getDay(); // 0 = Sunday ... 6 = Saturday
  const diffToMonday = day === 0 ? -6 : 1 - day;
  const start = startOfDay(reference);
  start.setDate(start.getDate() + diffToMonday);
  const end = new Date(start);
  end.setDate(end.getDate() + 7);
  return { start, end };
}

export function getMonthRange(reference: Date): { start: Date; end: Date } {
  const start = new Date(reference.getFullYear(), reference.getMonth(), 1);
  const end = new Date(reference.getFullYear(), reference.getMonth() + 1, 1);
  return { start, end };
}

export function getPeriodRange(period: Period, reference: Date = new Date()) {
  return period === "weekly" ? getWeekRange(reference) : getMonthRange(reference);
}

export function isWithinRange(dateStr: string, range: { start: Date; end: Date }): boolean {
  const t = new Date(dateStr).getTime();
  return t >= range.start.getTime() && t < range.end.getTime();
}

const WEEKS_PER_MONTH = 52 / 12;

/** Weekly budget derived from a monthly figure: monthly / (52/12), never monthly / 4. */
export function toWeeklyBudget(monthlyBudget: number): number {
  return monthlyBudget / WEEKS_PER_MONTH;
}

export function formatRangeLabel(period: Period, range: { start: Date; end: Date }): string {
  const opts: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" };
  if (period === "monthly") {
    return range.start.toLocaleDateString(undefined, { month: "long", year: "numeric" });
  }
  const lastDay = new Date(range.end);
  lastDay.setDate(lastDay.getDate() - 1);
  return `${range.start.toLocaleDateString(undefined, opts)} – ${lastDay.toLocaleDateString(undefined, opts)}`;
}
