import type { StorageAdapter } from "./StorageAdapter";
import { StorageError } from "./StorageAdapter";

// localStorage.setItem on a given key either fully succeeds or throws
// (e.g. quota exceeded) without touching the previously stored value, so a
// failed save can never corrupt or wipe out what was there before — the
// caller just needs to surface the error instead of losing the in-memory
// change.
export class LocalStorageAdapter implements StorageAdapter {
  async load<T>(key: string): Promise<T | null> {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw === null) return null;
      return JSON.parse(raw) as T;
    } catch (err) {
      throw new StorageError(`Failed to load "${key}" from localStorage`, err);
    }
  }

  async save<T>(key: string, value: T): Promise<void> {
    try {
      const raw = JSON.stringify(value);
      window.localStorage.setItem(key, raw);
    } catch (err) {
      throw new StorageError(`Failed to save "${key}" to localStorage`, err);
    }
  }
}
