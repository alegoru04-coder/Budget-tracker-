import { LocalStorageAdapter } from "./LocalStorageAdapter";
import type { StorageAdapter } from "./StorageAdapter";

export type { StorageAdapter } from "./StorageAdapter";
export { StorageError } from "./StorageAdapter";

// Single place that decides which backend the app talks to. Swapping in an
// IndexedDB or SQLite-backed adapter later is a one-line change here.
export const storage: StorageAdapter = new LocalStorageAdapter();
