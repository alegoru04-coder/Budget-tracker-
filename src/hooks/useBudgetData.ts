import { useEffect, useState } from "react";
import { storage } from "../storage";
import { defaultData } from "../data/defaultData";
import type { BudgetData, Settings, Transaction } from "../types";

const STORAGE_KEY = "budget-tracker:v1";

function makeId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function useBudgetData() {
  const [data, setData] = useState<BudgetData>(defaultData);
  const [loading, setLoading] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Load once on mount.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const stored = await storage.load<BudgetData>(STORAGE_KEY);
        if (!cancelled && stored) setData(stored);
      } catch (err) {
        if (!cancelled) setSaveError(err instanceof Error ? err.message : "Failed to load saved data");
      } finally {
        if (!cancelled) {
          setLoading(false);
          setLoaded(true);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Persist on every change after the initial load. The previous value in
  // localStorage is left untouched if a write ever fails, so a failed save
  // only means "not yet backed up," never lost data.
  useEffect(() => {
    if (!loaded) return;
    let cancelled = false;
    storage
      .save(STORAGE_KEY, data)
      .then(() => {
        if (!cancelled) setSaveError(null);
      })
      .catch((err) => {
        if (!cancelled) {
          setSaveError(err instanceof Error ? err.message : "Failed to save — your last change may not persist");
        }
      });
    return () => {
      cancelled = true;
    };
  }, [data, loaded]);

  function addTransaction(categoryId: string, amount: number, note: string, date: string = new Date().toISOString()) {
    const transaction: Transaction = { id: makeId(), categoryId, amount, note: note.trim(), date };
    setData((current) => ({ ...current, transactions: [transaction, ...current.transactions] }));
  }

  function deleteTransaction(id: string) {
    setData((current) => ({ ...current, transactions: current.transactions.filter((t) => t.id !== id) }));
  }

  function updateSettings(settings: Settings) {
    setData((current) => ({ ...current, settings }));
  }

  function importData(incoming: BudgetData) {
    setData(incoming);
  }

  return { data, loading, saveError, addTransaction, deleteTransaction, updateSettings, importData };
}
