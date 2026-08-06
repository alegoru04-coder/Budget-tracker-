import { useEffect, useRef, useState } from "react";
import type { Category } from "../types";

interface Props {
  categories: Category[];
  onAdd: (categoryId: string, amount: number, note: string) => void;
}

export function AddTransaction({ categories, onAdd }: Props) {
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? "");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const amountRef = useRef<HTMLInputElement>(null);

  // Auto-focus the amount field on mount so a session of logging several
  // transactions can start typing immediately.
  useEffect(() => {
    amountRef.current?.focus();
  }, []);

  const parsedAmount = Number(amount);
  const isValid = amount.trim() !== "" && parsedAmount > 0 && categoryId !== "";

  function submit() {
    if (!isValid) return;
    const category = categories.find((c) => c.id === categoryId);
    onAdd(categoryId, parsedAmount, note);
    setConfirmation(`Logged ${category?.name ?? ""} — $${parsedAmount.toFixed(2)}`);
    setAmount("");
    setNote("");
    // Refocus after each add so several transactions can be logged
    // back-to-back without touching the mouse.
    amountRef.current?.focus();
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    submit();
  }

  // Enter should always submit, no matter which control currently has
  // focus (amount, note, or a category chip) — otherwise a keyboard-only
  // user who tabs onto a category chip loses the "Enter to submit" flow,
  // since a focused <button> would just re-trigger itself on Enter.
  function handleFormKeyDown(e: React.KeyboardEvent<HTMLFormElement>) {
    if (e.key === "Enter") {
      e.preventDefault();
      submit();
    }
  }

  return (
    <div className="view">
      <div className="top-bar">
        <h1>Add Transaction</h1>
      </div>

      <form className="add-form" onSubmit={handleSubmit} onKeyDown={handleFormKeyDown}>
        <div className="field">
          <label htmlFor="amount">Amount</label>
          <div className="amount-field">
            <span className="dollar-sign">$</span>
            <input
              id="amount"
              ref={amountRef}
              type="number"
              inputMode="decimal"
              step="0.01"
              min="0"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </div>
        </div>

        <div className="field">
          <label>Category</label>
          <div className="category-select">
            {categories.map((c) => (
              <button
                key={c.id}
                type="button"
                className={`category-chip ${categoryId === c.id ? "selected" : ""}`}
                onClick={() => setCategoryId(c.id)}
              >
                <span className="category-dot" style={{ background: c.color }} />
                {c.name}
              </button>
            ))}
          </div>
        </div>

        <div className="field">
          <label htmlFor="note">Note (optional)</label>
          <input
            id="note"
            type="text"
            placeholder="e.g. Trader Joe's"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </div>

        <button className="submit-btn" type="submit" disabled={!isValid}>
          Add Transaction
        </button>
        <div className="add-confirm mono">{confirmation}</div>
      </form>
    </div>
  );
}
