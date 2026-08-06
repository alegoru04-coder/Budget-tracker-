# Ledger — Budget Tracker

A minimal, mobile-first personal budget tracker. Dark "ledger" theme, gold
accents, monospace dollar figures, dotted receipt-style leaders. Runs
entirely in your browser, backed by `localStorage`.

## Setup

```bash
npm install
npm run dev
```

Open the printed local URL (e.g. `http://localhost:5173`) on your phone or
desktop browser. On mobile, "Add to Home Screen" installs it as a
standalone PWA.

Other scripts:

```bash
npm run build    # type-check + production build to dist/
npm run preview  # serve the production build locally
npm run lint      # oxlint
```

## Features

- **Overview** — every category with a progress bar (spent vs. budget,
  amount remaining). Bars turn red once you go over.
- **Add Transaction** — category picker, amount, optional note. The
  amount field auto-focuses on load, `Enter` submits from anywhere in the
  form, and focus returns to the amount field after each add, so you can
  log several transactions back-to-back without touching the mouse.
- **History** — every transaction in the current period, each with a
  delete button.
- **Settings** — edit category budgets and take-home pay, export/import
  your data as JSON, and see a simple month-over-month spending trend.
- **Weekly / monthly toggle**, everywhere a period matters. Weekly budgets
  are `monthly ÷ (52/12)` (a true weekly average), not `monthly ÷ 4`.
  The current week/month is derived from each transaction's own date, so
  there's nothing to manually reset — weeks run Monday–Sunday.

## Project structure

```
src/
  types.ts               # Category, Transaction, Settings, BudgetData
  data/
    defaultData.ts        # starting budget (rent, gas, groceries, ...)
    validate.ts            # runtime check for imported JSON
  storage/
    StorageAdapter.ts      # storage interface + StorageError
    LocalStorageAdapter.ts # localStorage implementation
    index.ts                # picks which adapter the app uses
  hooks/
    useBudgetData.ts        # load/save orchestration, mutation actions
  utils/
    period.ts               # week/month range math, weekly budget formula
    budget.ts                # per-category spend/remaining summaries
    trend.ts                  # month-over-month totals
    format.ts                  # money formatting
  components/
    BottomNav.tsx, Overview.tsx, AddTransaction.tsx, History.tsx,
    Settings.tsx, PeriodToggle.tsx
```

## Persistence

All reads/writes go through the `StorageAdapter` interface in
`src/storage/StorageAdapter.ts` — the app never touches `window.localStorage`
directly. `LocalStorageAdapter` is the only implementation today, but
swapping in IndexedDB or a local file/SQLite backend later means writing
one new class and changing a single line in `src/storage/index.ts`; no
other file needs to change.

Writes are all-or-nothing: `localStorage.setItem` on a given key either
fully succeeds or throws (e.g. quota exceeded) without touching what was
previously stored there, so a failed save can never corrupt or wipe out
existing data — it just means that specific change hasn't been backed up
yet. `useBudgetData` surfaces any load/save error at the top of the app so
you know if something didn't persist.

For extra safety (e.g. before clearing browser data), use **Settings →
Export JSON** to back up, and **Import JSON** to restore.

## Key decisions

- **Vite + React + TypeScript.** TypeScript catches storage/schema drift
  early, which matters most for the part of this app (persistence) meant
  to be trustworthy.
- **No UI framework, no chart library.** Everything — progress bars, the
  trend view — is plain divs/CSS. Keeps the app small, fast, and easy to
  read end-to-end.
- **Weeks run Monday–Sunday.** There's no universal standard here; this is
  the ISO-style convention. Change `getWeekRange` in `src/utils/period.ts`
  if you'd rather it start Sunday.
- **4-tab bottom nav** (Overview / Add / History / Settings) rather than
  3, since editable budgets, export/import, and the trend view all needed
  a home and a 4th thumb-reachable tab was cleaner than burying them in a
  menu.
- **IBM Plex Mono** is bundled via `@fontsource` rather than a CDN link,
  so the app fully works offline / on your own machine with no external
  requests.
