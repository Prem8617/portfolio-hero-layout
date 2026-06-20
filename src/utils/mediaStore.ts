// Robust client-side database helper using IndexedDB to bypass the 5MB localStorage limit.
// Stores large assets (such as cinematic showcase images, portfolio items, and media uploads) permanently.

const STORE_DB_NAME = 'CinematicPortfolioMediaDB';
const STORE_DB_VERSION = 1;
const STORE_OBJECT_NAME = 'portfolio_state';

function getStoreDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(STORE_DB_NAME, STORE_DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_OBJECT_NAME)) {
        db.createObjectStore(STORE_OBJECT_NAME);
      }
    };
    request.onsuccess = () => {
      resolve(request.result);
    };
    request.onerror = () => {
      reject(request.error);
    };
  });
}

/**
 * Cache maps to minimize API requests during hot usage
 */
let serverAssetsMap: Record<string, string> | null = null;
let serverStatesMap: Record<string, any> | null = null;

async function fetchServerAssets(): Promise<Record<string, string>> {
  if (serverAssetsMap) return serverAssetsMap;
  try {
    const res = await fetch('/api/assets');
    if (res.ok) {
      serverAssetsMap = await res.json();
      return serverAssetsMap || {};
    }
  } catch (e) {
    // Fail silently in static mode
  }
  return {};
}

async function fetchServerStates(): Promise<Record<string, any>> {
  if (serverStatesMap) return serverStatesMap;
  try {
    const res = await fetch('/api/states');
    if (res.ok) {
      serverStatesMap = await res.json();
      return serverStatesMap || {};
    }
  } catch (e) {
    // Fail silently in static mode
  }
  return {};
}

/**
 * Saves a key-value pair in IndexedDB and syncs to the server.
 */
export async function setMediaItem<T>(key: string, value: T): Promise<void> {
  // 1. IndexedDB persistence
  try {
    const db = await getStoreDB();
    const transaction = db.transaction(STORE_OBJECT_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_OBJECT_NAME);
    store.put(value, key);
  } catch (err) {
    console.error(`Failed to store media item locally for key: ${key}`, err);
  }

  // 2. Server Sync
  try {
    await fetch('/api/save-state', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key, value })
    });
    serverStatesMap = null;
    await fetchServerStates();
  } catch (e) {
    // Silent fail in purely headless/client environments
  }
}

/**
 * Retrieves a value from either the Server State map or local IndexedDB fallback.
 */
export async function getMediaItem<T>(key: string): Promise<T | null> {
  // Check server-side state first
  try {
    const states = await fetchServerStates();
    if (states[key] !== undefined) {
      return states[key] as T;
    }
  } catch (e) {
    // fallback to DB
  }

  try {
    const db = await getStoreDB();
    const transaction = db.transaction(STORE_OBJECT_NAME, 'readonly');
    const store = transaction.objectStore(STORE_OBJECT_NAME);
    return new Promise((resolve) => {
      const request = store.get(key);
      request.onsuccess = () => {
        resolve(request.result !== undefined ? request.result : null);
      };
      request.onerror = () => {
        resolve(null);
      };
    });
  } catch (err) {
    console.error(`Failed to load media item for key: ${key}`, err);
    return null;
  }
}

/**
 * Deletes an item from the IndexedDB store.
 */
export async function deleteMediaItem(key: string): Promise<void> {
  try {
    const db = await getStoreDB();
    const transaction = db.transaction(STORE_OBJECT_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_OBJECT_NAME);
    store.delete(key);
    return new Promise((resolve) => {
      transaction.oncomplete = () => resolve();
    });
  } catch (err) {
    console.error(`Failed to delete media item for key: ${key}`, err);
  }
}

/**
 * Saves a raw File or Blob wrapper directly to browser database & uploads to custom express storage.
 */
export async function setMediaBinaryFile(key: string, file: File | Blob, name: string): Promise<void> {
  // 1. Client IDB copy
  try {
    const db = await getStoreDB();
    const transaction = db.transaction(STORE_OBJECT_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_OBJECT_NAME);
    
    const record = { file, name, ts: Date.now() };
    store.put(record, key);
  } catch (err) {
    console.error(`local setMediaBinaryFile failed for key: ${key}`, err);
  }

  // 2. Backend persistent uploads sync
  try {
    const reader = new FileReader();
    reader.onload = async (e) => {
      const dataUrl = e.target?.result as string;
      if (dataUrl) {
        try {
          await fetch('/api/upload', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ key, name, dataUrl })
          });
          serverAssetsMap = null;
          await fetchServerAssets();
        } catch (serverErr) {
          console.warn('Physical server disk write bypassed (offline/isolated context):', serverErr);
        }
      }
    };
    reader.readAsDataURL(file);
  } catch (err) {
    console.error('File streamer construction failed:', err);
  }
}

/**
 * Retrieves a raw binary item, handles dynamic server static mapped URLs first, and falls back gracefully.
 */
export async function getMediaBinaryFile(key: string): Promise<{ url: string; name: string } | null> {
  // Query server path first
  try {
    const assets = await fetchServerAssets();
    if (assets[key]) {
      return { url: assets[key], name: 'server_uploaded_asset' };
    }
  } catch (e) {
    // Bypassed
  }

  // Local IDB query
  try {
    const db = await getStoreDB();
    const transaction = db.transaction(STORE_OBJECT_NAME, 'readonly');
    const store = transaction.objectStore(STORE_OBJECT_NAME);
    
    return new Promise((resolve) => {
      const request = store.get(key);
      request.onsuccess = () => {
        const result = request.result;
        if (result && result.file) {
          const url = URL.createObjectURL(result.file);
          resolve({ url, name: result.name || 'document_upload' });
        } else {
          if (typeof result === 'string') {
            resolve({ url: result, name: 'cached_item' });
          } else {
            resolve(null);
          }
        }
      };
      request.onerror = () => {
        resolve(null);
      };
    });
  } catch (err) {
    console.error(`getMediaBinaryFile failed for key: ${key}`, err);
    return null;
  }
}

