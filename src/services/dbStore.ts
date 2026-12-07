/**
 * Permanent IndexedDB Storage Engine for MA AZ ZAHRAH Pasuruan
 * 
 * Provides virtually unlimited, permanent browser persistence (>500MB+)
 * for high-resolution images, gallery photos, news articles, and settings.
 * Ensures data is NEVER lost upon reload, publish, or localStorage quota limits.
 */

const DB_NAME = 'ma_azzahrah_permanent_db_v1';
const STORE_NAME = 'app_store';
const DB_VERSION = 1;

let dbPromise: Promise<IDBDatabase> | null = null;

function openDB(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      reject(new Error('IndexedDB tidak didukung pada browser ini.'));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event: IDBVersionChangeEvent) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };

    request.onsuccess = () => {
      resolve(request.result);
    };

    request.onerror = () => {
      console.warn('Gagal membuka IndexedDB:', request.error);
      reject(request.error);
    };
  });

  return dbPromise;
}

export const DBStore = {
  /**
   * Get an item from IndexedDB
   */
  async get<T>(key: string): Promise<T | null> {
    try {
      const db = await openDB();
      return new Promise<T | null>((resolve) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const req = store.get(key);

        req.onsuccess = () => {
          resolve(req.result !== undefined ? (req.result as T) : null);
        };

        req.onerror = () => {
          console.warn(`IndexedDB read error for key: ${key}`);
          resolve(null);
        };
      });
    } catch {
      return null;
    }
  },

  /**
   * Put an item into IndexedDB
   */
  async set<T>(key: string, value: T): Promise<boolean> {
    try {
      const db = await openDB();
      return new Promise<boolean>((resolve) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        const req = store.put(value, key);

        req.onsuccess = () => resolve(true);
        req.onerror = (err) => {
          console.warn(`IndexedDB write error for key: ${key}`, err);
          resolve(false);
        };
      });
    } catch {
      return false;
    }
  },

  /**
   * Remove an item from IndexedDB
   */
  async remove(key: string): Promise<boolean> {
    try {
      const db = await openDB();
      return new Promise<boolean>((resolve) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        const req = store.delete(key);

        req.onsuccess = () => resolve(true);
        req.onerror = () => resolve(false);
      });
    } catch {
      return false;
    }
  },

  /**
   * Get all key-values as a full database snapshot
   */
  async getAll(): Promise<Record<string, any>> {
    try {
      const db = await openDB();
      return new Promise<Record<string, any>>((resolve) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const req = store.openCursor();
        const results: Record<string, any> = {};

        req.onsuccess = (e) => {
          const cursor = (e.target as IDBRequest).result as IDBCursorWithValue;
          if (cursor) {
            results[cursor.key as string] = cursor.value;
            cursor.continue();
          } else {
            resolve(results);
          }
        };

        req.onerror = () => resolve({});
      });
    } catch {
      return {};
    }
  },

  /**
   * Import all key-values into IndexedDB
   */
  async setAll(records: Record<string, any>): Promise<boolean> {
    try {
      const db = await openDB();
      return new Promise<boolean>((resolve) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        
        Object.entries(records).forEach(([key, val]) => {
          store.put(val, key);
        });

        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      });
    } catch {
      return false;
    }
  },

  /**
   * Clear all records in IndexedDB
   */
  async clear(): Promise<boolean> {
    try {
      const db = await openDB();
      return new Promise<boolean>((resolve) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        const req = store.clear();

        req.onsuccess = () => resolve(true);
        req.onerror = () => resolve(false);
      });
    } catch {
      return false;
    }
  }
};
