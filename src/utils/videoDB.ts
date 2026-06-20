// Precise client-side IndexedDB binary asset storage engine for full persistence of custom walkthroughs
const DB_NAME = 'WalkthroughAssetDB';
const DB_VERSION = 1;
const STORE_NAME = 'media_assets';
const KEY_NAME = 'approved_walkthrough_mp4';

function getDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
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
 * Saves a file or blob wrapper directly to the native browser database.
 * No base64 conversion required - stores raw binary File/Blob up to 500MB+ depending on disk.
 */
export async function saveVideoAsset(file: File | Blob, name: string): Promise<void> {
  try {
    const db = await getDB();
    const transaction = db.transaction(STORE_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    
    // Store both the file slice and its literal file name
    const data = { file, name, ts: Date.now() };
    store.put(data, KEY_NAME);
    
    return new Promise((resolve, reject) => {
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
    });
  } catch (err) {
    console.error('IndexedDB backup save failed:', err);
  }
}

/**
 * Retrieves the persistent video file metadata and generates an Object URL
 */
export async function loadVideoAsset(): Promise<{ url: string; name: string } | null> {
  try {
    const db = await getDB();
    const transaction = db.transaction(STORE_NAME, 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    
    return new Promise((resolve) => {
      const request = store.get(KEY_NAME);
      request.onsuccess = () => {
        const result = request.result;
        if (result && result.file) {
          const url = URL.createObjectURL(result.file);
          resolve({ url, name: result.name });
        } else {
          resolve(null);
        }
      };
      request.onerror = () => {
        resolve(null);
      };
    });
  } catch (err) {
    console.error('IndexedDB restore failed:', err);
    return null;
  }
}

/**
 * Clean db record to restore defaults
 */
export async function clearVideoAsset(): Promise<void> {
  try {
    const db = await getDB();
    const transaction = db.transaction(STORE_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    store.delete(KEY_NAME);
    
    return new Promise((resolve) => {
      transaction.oncomplete = () => resolve();
    });
  } catch (err) {
    console.error('IndexedDB removal failed:', err);
  }
}
