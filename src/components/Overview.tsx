import { useState } from "react";
import type { BudgetData, Period } from "../types";
import { PeriodToggle } from "./PeriodToggle";
import { budgetForPeriod, getTransactionsInPeriod, summarizeCategories } from "../utils/budget";
import { formatMoney } from "../utils/format";

interface Props {
  data: BudgetData;
}

export function Overview({ data }: Props) {
  const [period, setPeriod] = useState<Period>("monthly");
  const summaries = summarizeCategories(data.settings, data.transactions, period);
  const totalBudget = summaries.reduce((sum, s) => sum + s.budget, 0);
  const totalSpent = summaries.reduce((sum, s) => sum + s.spent, 0);
  const takeHome = budgetForPeriod(data.settings.monthlyTakeHome, period);
  const inPeriodCount = getTransactionsInPeriod(data.transactions, period).length;

  return (
    <div className="view">
      <div className="top-bar">
        <h1>
          <span className="brand-mark">Ledger</span>
        </h1>
      </div>
      <PeriodToggle period={period} onChange={setPeriod} />

      <div className="summary-card mono">
        <div className="summary-row">
          <span className="summary-label">Take-home</span>
          <span className="summary-value">{formatMoney(takeHome)}</span>
        </div>
        <div className="summary-row">
          <span className="summary-label">Budgeted</span>
          <span className="summary-value">{formatMoney(totalBudget)}</span>
        </div>
        <div className="summary-row">
          <span className="summary-label">Spent ({inPeriodCount})</span>
          <span className={`summary-value big ${totalSpent > totalBudget ? "" : "gold"}`} style={totalSpent > totalBudget ? { color: "var(--red)" } : undefined}>
            {formatMoney(totalSpent)}
          </span>
        </div>
        <div className="summary-row">
          <span className="summary-label">Left to spend</span>
          <span className="summary-value big gold">{formatMoney(totalBudget - totalSpent)}</span>
        </div>
      </div>

      <div className="category-list">
        {summaries.map(({ category, spent, budget, remaining, overBudget, fraction }) => (
          <div className="category-card" key={category.id}>
            <div className="category-head">
              <div className="category-name-row">
                <span className="category-dot" style={{ background: category.color }} />
                <span className="category-name">{category.name}</span>
              </div>
              <span className="category-amounts mono">
                <span className={overBudget ? "over" : "spent"}>{formatMoney(spent)}</span> / {formatMoney(budget)}
              </span>
            </div>
            <div className="progress-track">
              <div
                className={`progress-fill ${overBudget ? "over" : ""}`}
                style={{ width: `${fraction * 100}%`, background: category.color }}
              />
            </div>
            <div className="category-remaining mono">
              <span>{overBudget ? "Over by" : "Remaining"}</span>
              <span className={overBudget ? "over-text" : ""}>{formatMoney(Math.abs(remaining))}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
