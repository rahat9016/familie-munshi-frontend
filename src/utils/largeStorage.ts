import { toast } from "react-toastify";

/**
 * localStorage for module data that outgrows its ~5MB limit, backed by
 * IndexedDB.
 *
 * Everything is read into memory once (`loadLargeStorage`, awaited by
 * LargeStorageGate), so getItem / setItem stay synchronous like localStorage.
 * Writes go to IndexedDB right away in the background.
 */

const DB_NAME = "familie-munshi-data";
const DB_VERSION = 1;
const STORE = "items";
const CHANNEL = "familie-munshi-data";

/** Keys that used to live in localStorage; moved over by `freeLocalStorage`. */
const MIGRATED_KEYS = [
  "styleWorkspace.v1",
  "documents.v1",
  "suppliers.v2",
  "careLabels.v1",
  "developmentPlaybook.v1",
  "sizeChart.v1",
  "materials",
  "material-classes.v2",
  "material-sub-classes.v2",
];

/** Left behind by earlier versions and no longer read; kept only as a backup. */
const UNUSED_KEYS = [
  "supportChat.v1",
  "supportChat.myConversation",
  "notifications.v1",
  "suppliers.v1",
  "material-classes",
  "material-sub-classes",
];

const BACKUP_MARK = ".backup-";

const memory = new Map<string, string>();
const listeners = new Map<string, Set<() => void>>();
/** Changed in memory, not yet handed to IndexedDB (or the write failed). */
const dirty = new Set<string>();
const writing = new Set<string>();

let ready = false;
let loading: Promise<void> | null = null;
let channel: BroadcastChannel | null = null;
let dbPromise: Promise<IDBDatabase> | null = null;

const openDb = () => {
  dbPromise ??= new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      request.result.createObjectStore(STORE);
    };
    request.onsuccess = () => {
      const db = request.result;
      // Reopen on the next use after the browser closed it.
      db.onclose = () => {
        dbPromise = null;
      };
      db.onversionchange = () => {
        db.close();
        dbPromise = null;
      };
      resolve(db);
    };
    request.onerror = () => reject(request.error ?? new Error("Could not open IndexedDB"));
  }).catch((error) => {
    dbPromise = null;
    throw error;
  });
  return dbPromise;
};

/** Runs `action` in one transaction; resolves once it is committed. */
const transact = async <T>(
  mode: IDBTransactionMode,
  action: (store: IDBObjectStore) => IDBRequest<T> | void
): Promise<T | undefined> => {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    // "strict": on disk before we report success, as migration deletes the original.
    const tx = db.transaction(STORE, mode, { durability: "strict" });
    const request = action(tx.objectStore(STORE));
    tx.oncomplete = () => resolve(request ? request.result : undefined);
    tx.onabort = () => reject(tx.error ?? new Error("IndexedDB transaction failed"));
  });
};

const read = (key: string) =>
  transact<string | undefined>("readonly", (store) => store.get(key));

const migrate = async () => {
  const old = [...MIGRATED_KEYS, ...UNUSED_KEYS].flatMap((key) => {
    const value = window.localStorage.getItem(key);
    return value === null ? [] : [{ key, value }];
  });

  for (const { key, value } of old) {
    let target = key;
    await transact("readwrite", (store) => {
      // Checked inside the transaction: another tab may be migrating as well.
      const existing = store.get(key);
      existing.onsuccess = () => {
        if (existing.result === value) return;
        // Already migrated, then written again by a tab running older code:
        // the current data stays in use and this copy is set aside.
        if (existing.result !== undefined || UNUSED_KEYS.includes(key)) {
          target = `${key}${BACKUP_MARK}${Date.now()}`;
        }
        store.put(value, target);
      };
    });

    // Delete the original only once the copy is verified.
    if ((await read(target)) !== value) throw new Error(`Copy of "${key}" does not match`);
    if (window.localStorage.getItem(key) === value) window.localStorage.removeItem(key);

    if (ready && target === key && !memory.has(key)) {
      memory.set(key, value);
      notify(key);
    }
  }
};

let migration: Promise<void> | null = null;

/** Move module data out of localStorage. Cheap when there is nothing to move. */
export const freeLocalStorage = () => {
  migration ??= migrate().finally(() => {
    migration = null;
  });
  return migration;
};

const notify = (key: string) => listeners.get(key)?.forEach((listener) => listener());

/** Another tab saved `key` → take its version, unless this tab is saving its own. */
const onRemoteChange = async (key: string) => {
  try {
    await loading;
    const value = await read(key);
    if (value === undefined || dirty.has(key) || writing.has(key)) return;
    if (memory.get(key) === value) return;
    memory.set(key, value);
    notify(key);
  } catch {
    // Keep what this tab has.
  }
};

const onBeforeUnload = (event: BeforeUnloadEvent) => {
  if (dirty.size > 0 || writing.size > 0) event.preventDefault();
};

const load = async () => {
  if (!channel) {
    channel = new BroadcastChannel(CHANNEL);
    channel.onmessage = (event: MessageEvent<string>) => void onRemoteChange(event.data);
    window.addEventListener("beforeunload", onBeforeUnload);
  }
  await freeLocalStorage();
  const keys = ((await transact("readonly", (store) => store.getAllKeys())) ?? []) as string[];
  for (const key of keys) {
    if (key.includes(BACKUP_MARK)) continue;
    const value = await read(key);
    if (value !== undefined) memory.set(key, value);
  }
  ready = true;
  // Ask the browser not to evict this data when the disk runs low.
  void navigator.storage?.persist?.().catch(() => undefined);
};

/** Load everything into memory. Safe to call repeatedly; a failed load can be retried. */
export const loadLargeStorage = () => {
  loading ??= load().catch((error) => {
    loading = null;
    throw error;
  });
  return loading;
};

/** One saved value for pages without a LargeStorageGate (the website). Read only. */
export const peekLargeStorage = async (key: string): Promise<string | null> =>
  (ready ? memory.get(key) : await read(key)) ?? null;

export const isLargeStorageReady = () => ready;

const assertReady = () => {
  // Continuing would show sample data and then save it over the real data.
  if (!ready) throw new Error("Large storage is not loaded. Wrap the page in LargeStorageGate.");
};

const flush = async (key: string) => {
  if (writing.has(key)) return; // the running loop picks the change up
  writing.add(key);
  try {
    while (dirty.has(key)) {
      const value = memory.get(key) ?? "";
      dirty.delete(key);
      try {
        await transact("readwrite", (store) => store.put(value, key));
      } catch (error) {
        dirty.add(key);
        throw error;
      }
      channel?.postMessage(key);
    }
  } catch (error) {
    console.error(`Could not save "${key}"`, error);
    toast.error("Your latest changes could not be saved in this browser.", {
      toastId: "large-storage-save",
    });
  } finally {
    writing.delete(key);
  }
};

export const largeStorage = {
  getItem: (key: string): string | null => {
    assertReady();
    return memory.get(key) ?? null;
  },
  setItem: (key: string, value: string) => {
    assertReady();
    if (memory.get(key) === value && !dirty.has(key)) return;
    memory.set(key, value);
    dirty.add(key);
    void flush(key);
  },
  /** Called when another tab changed `key`. */
  subscribe: (key: string, listener: () => void) => {
    const set = listeners.get(key) ?? new Set();
    listeners.set(key, set);
    set.add(listener);
    return () => {
      set.delete(listener);
    };
  },
};
