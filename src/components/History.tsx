import { useState } from "react";
import type { BudgetData, Period } from "../types";
import { PeriodToggle } from "./PeriodToggle";
import { getTransactionsInPeriod } from "../utils/budget";
import { formatMoney } from "../utils/format";

interface Props {
  data: BudgetData;
  onDelete: (id: string) => void;
}

export function History({ data, onDelete }: Props) {
  const [period, setPeriod] = useState<Period>("monthly");
  const transactions = getTransactionsInPeriod(data.transactions, period).slice().sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
  const categoryById = new Map(data.settings.categories.map((c) => [c.id, c]));

  return (
    <div className="view">
      <div className="top-bar">
        <h1>History</h1>
      </div>
      <PeriodToggle period={period} onChange={setPeriod} />

      {transactions.length === 0 ? (
        <div className="history-empty">No transactions this {period === "weekly" ? "week" : "month"} yet.</div>
      ) : (
        <div className="history-list">
          {transactions.map((t) => {
            const category = categoryById.get(t.categoryId);
            const date = new Date(t.date);
            return (
              <div className="history-row" key={t.id}>
                <span className="category-dot" style={{ background: category?.color ?? "#666" }} />
                <div className="history-main">
                  <div className="history-top">
                    <span className="history-category">{category?.name ?? "Unknown"}</span>
                    <span className="history-amount mono">{formatMoney(t.amount)}</span>
                  </div>
                  <div className="history-meta">
                    <span className="history-note">{t.note || "—"}</span>
                    <span className="mono">
                      {date.toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                    </span>
                  </div>
                </div>
                <button className="delete-btn" onClick={() => onDelete(t.id)} aria-label="Delete transaction">
                  ✕
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
