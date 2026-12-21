const DB_NAME = 'our_home_db';
const DB_VERSION = 1;
const STORE_NAME = 'kv';

const OPEN_TIMEOUT_MS = 10000;
const OP_TIMEOUT_MS = 15000;

let dbPromise = null;

function withTimeout(promise, ms, message) {
  let timer = null;
  return new Promise((resolve, reject) => {
    timer = setTimeout(() => {
      reject(new Error(message));
    }, ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

function openDb() {
  if (typeof indexedDB === 'undefined') {
    return Promise.reject(new Error('IndexedDB is unavailable'));
  }
  if (dbPromise) return dbPromise;

  const openPromise = new Promise((resolve, reject) => {
    try {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };

      request.onsuccess = () => {
        const db = request.result;
        db.onclose = () => {
          dbPromise = null;
        };
        db.onversionchange = () => {
          db.close();
          dbPromise = null;
        };
        resolve(db);
      };

      request.onerror = () => {
        dbPromise = null;
        reject(request.error || new Error('Failed to open IndexedDB'));
      };

      request.onblocked = () => {
        dbPromise = null;
        reject(new Error('IndexedDB open blocked'));
      };
    } catch (err) {
      dbPromise = null;
      reject(err);
    }
  });

  dbPromise = withTimeout(openPromise, OPEN_TIMEOUT_MS, 'IndexedDB open timed out').catch((err) => {
    dbPromise = null;
    throw err;
  });

  return dbPromise;
}

export async function idbGet(key) {
  const db = await openDb();
  const op = new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const req = store.get(key);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return withTimeout(op, OP_TIMEOUT_MS, `IndexedDB get timed out for "${key}"`);
}

export async function idbSet(key, value) {
  const db = await openDb();
  const op = new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.put(value, key);
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => reject(tx.error || new Error(`Failed to write key "${key}"`));
    tx.onabort = () => reject(tx.error || new Error(`Transaction aborted for key "${key}"`));
  });
  return withTimeout(op, OP_TIMEOUT_MS, `IndexedDB set timed out for "${key}"`);
}

export async function idbGetAll(keys) {
  const db = await openDb();
  const op = new Promise((resolve, reject) => {
    const result = {};
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    for (const key of keys) {
      const req = store.get(key);
      req.onsuccess = () => {
        if (req.result !== undefined) {
          result[key] = req.result;
        }
      };
    }
    tx.oncomplete = () => resolve(result);
    tx.onerror = () => reject(tx.error);
  });
  return withTimeout(op, OP_TIMEOUT_MS, 'IndexedDB getAll timed out');
}

export async function idbDelete(key) {
  const db = await openDb();
  const op = new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.delete(key);
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => reject(tx.error);
  });
  return withTimeout(op, OP_TIMEOUT_MS, `IndexedDB delete timed out for "${key}"`);
}
