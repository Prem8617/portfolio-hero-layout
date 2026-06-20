const DB_NAME = 'ElderlyCareImagesDB';
const DB_VERSION = 1;
const STORE_NAME = 'images';

function initDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      reject(new Error('IndexedDB is not supported in this environment.'));
      return;
    }
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);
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
      reject(request.error || new Error('Could not open IndexedDB'));
    };
  });
}

export function saveImageToDB(key: string, base64Data: string): Promise<void> {
  return initDB()
    .then((db) => {
      return new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        const request = store.put(base64Data, key);
        
        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error || new Error('Could not write image to DB'));
        
        tx.oncomplete = () => db.close();
      });
    })
    .catch((err) => {
      console.error(`Failed to save image under key ${key}:`, err);
    });
}

export function loadImageFromDB(key: string): Promise<string | null> {
  return initDB()
    .then((db) => {
      return new Promise<string | null>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const request = store.get(key);
        
        request.onsuccess = () => resolve(request.result || null);
        request.onerror = () => reject(request.error || new Error('Could not read image from DB'));
        
        tx.oncomplete = () => db.close();
      });
    })
    .catch((err) => {
      console.error(`Failed to load image under key ${key}:`, err);
      return null;
    });
}
