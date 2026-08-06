import { useState } from "react";
import { BottomNav, type View } from "./components/BottomNav";
import { Overview } from "./components/Overview";
import { AddTransaction } from "./components/AddTransaction";
import { History } from "./components/History";
import { Settings } from "./components/Settings";
import { useBudgetData } from "./hooks/useBudgetData";

function App() {
  const [view, setView] = useState<View>("overview");
  const { data, loading, saveError, addTransaction, deleteTransaction, updateSettings, importData } =
    useBudgetData();

  if (loading) {
    return (
      <div className="app-shell">
        <div className="view" style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span className="mono" style={{ color: "var(--paper-dim)" }}>
            Loading…
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell">
      {saveError && <div className="save-status error">⚠ {saveError}</div>}

      {view === "overview" && <Overview data={data} />}
      {view === "add" && <AddTransaction categories={data.settings.categories} onAdd={addTransaction} />}
      {view === "history" && <History data={data} onDelete={deleteTransaction} />}
      {view === "settings" && (
        <Settings data={data} onUpdateSettings={updateSettings} onImport={importData} />
      )}

      <BottomNav active={view} onChange={setView} />
    </div>
  );
}

export default App;
