import { useRef, useState } from "react";
import type { BudgetData, Settings as SettingsType } from "../types";
import { isBudgetData } from "../data/validate";
import { getMonthlyTrend } from "../utils/trend";
import { formatMoney } from "../utils/format";

interface Props {
  data: BudgetData;
  onUpdateSettings: (settings: SettingsType) => void;
  onImport: (data: BudgetData) => void;
}

export function Settings({ data, onUpdateSettings, onImport }: Props) {
  const { settings } = data;
  const [takeHomeInput, setTakeHomeInput] = useState(String(settings.monthlyTakeHome));
  const [budgetInputs, setBudgetInputs] = useState<Record<string, string>>(() =>
    Object.fromEntries(settings.categories.map((c) => [c.id, String(c.monthlyBudget)]))
  );
  const [importError, setImportError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  function commitTakeHome() {
    const n = Number(takeHomeInput);
    if (!Number.isFinite(n) || n < 0) {
      setTakeHomeInput(String(settings.monthlyTakeHome));
      return;
    }
    onUpdateSettings({ ...settings, monthlyTakeHome: n });
  }

  function commitBudget(categoryId: string) {
    const n = Number(budgetInputs[categoryId]);
    if (!Number.isFinite(n) || n < 0) {
      setBudgetInputs((prev) => ({
        ...prev,
        [categoryId]: String(settings.categories.find((c) => c.id === categoryId)?.monthlyBudget ?? 0),
      }));
      return;
    }
    onUpdateSettings({
      ...settings,
      categories: settings.categories.map((c) => (c.id === categoryId ? { ...c, monthlyBudget: n } : c)),
    });
  }

  function handleExport() {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `budget-tracker-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleImportClick() {
    setImportError("");
    fileInputRef.current?.click();
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!isBudgetData(parsed)) {
        setImportError("That file doesn't look like a budget tracker export.");
        return;
      }
      if (!window.confirm("Import will replace all current transactions and settings. Continue?")) return;
      onImport(parsed);
      setTakeHomeInput(String(parsed.settings.monthlyTakeHome));
      setBudgetInputs(Object.fromEntries(parsed.settings.categories.map((c) => [c.id, String(c.monthlyBudget)])));
      setImportError("");
    } catch {
      setImportError("Couldn't read that file — make sure it's a valid JSON export.");
    }
  }

  const trend = getMonthlyTrend(settings, data.transactions);
  const maxTrend = Math.max(...trend.map((m) => Math.max(m.spent, m.budget)), 1);

  return (
    <div className="view">
      <div className="top-bar">
        <h1>Settings</h1>
      </div>

      <div className="settings-section">
        <h2>Take-home pay</h2>
        <div className="settings-row">
          <label htmlFor="take-home">Monthly take-home</label>
          <div className="settings-input-wrap mono">
            <span>$</span>
            <input
              id="take-home"
              type="number"
              inputMode="decimal"
              value={takeHomeInput}
              onChange={(e) => setTakeHomeInput(e.target.value)}
              onBlur={commitTakeHome}
              onKeyDown={(e) => e.key === "Enter" && (e.currentTarget as HTMLInputElement).blur()}
            />
          </div>
        </div>
      </div>

      <div className="settings-section">
        <h2>Category budgets (monthly)</h2>
        {settings.categories.map((c) => (
          <div className="settings-row" key={c.id}>
            <label htmlFor={`budget-${c.id}`}>
              <span className="category-dot" style={{ background: c.color, marginRight: 8 }} />
              {c.name}
            </label>
            <div className="settings-input-wrap mono">
              <span>$</span>
              <input
                id={`budget-${c.id}`}
                type="number"
                inputMode="decimal"
                value={budgetInputs[c.id] ?? ""}
                onChange={(e) => setBudgetInputs((prev) => ({ ...prev, [c.id]: e.target.value }))}
                onBlur={() => commitBudget(c.id)}
                onKeyDown={(e) => e.key === "Enter" && (e.currentTarget as HTMLInputElement).blur()}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="settings-section">
        <h2>Backup</h2>
        <div className="settings-actions">
          <button className="settings-btn" onClick={handleExport}>
            Export JSON
          </button>
          <button className="settings-btn" onClick={handleImportClick}>
            Import JSON
          </button>
        </div>
        <input ref={fileInputRef} type="file" accept="application/json" style={{ display: "none" }} onChange={handleFileChange} />
        {importError && <p className="save-status error">{importError}</p>}
      </div>

      <div className="settings-section">
        <h2>Spending trend</h2>
        <div className="trend-list">
          {trend.map((m) => (
            <div className="trend-row" key={m.key}>
              <div className="trend-head mono">
                <span className="trend-month">{m.label}</span>
                <span className={m.spent > m.budget ? "over" : ""}>{formatMoney(m.spent)}</span>
              </div>
              <div className="progress-track">
                <div
                  className={`progress-fill ${m.spent > m.budget ? "over" : ""}`}
                  style={{
                    width: `${Math.min((m.spent / maxTrend) * 100, 100)}%`,
                    background: "var(--gold)",
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
