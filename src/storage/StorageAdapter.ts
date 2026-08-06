// Storage abstraction. Swap LocalStorageAdapter for an IndexedDB or file/SQLite
// backed adapter later without touching any app code — everything talks to
// this interface only.
export interface StorageAdapter {
  load<T>(key: string): Promise<T | null>;
  save<T>(key: string, value: T): Promise<void>;
}

export class StorageError extends Error {
  cause?: unknown;

  constructor(message: string, cause?: unknown) {
    super(message);
    this.name = "StorageError";
    this.cause = cause;
  }
}
