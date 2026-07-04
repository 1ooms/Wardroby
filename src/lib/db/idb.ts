import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { WardrobeItem } from '@/types/wardrobe';

interface WardrobyDB extends DBSchema {
  items: {
    key: string; // The ID of the wardrobe item
    value: WardrobeItem;
    indexes: {
      'by-category': string;
      'by-brand': string;
    };
  };
}

const DB_NAME = 'wardroby-offline-db';
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<WardrobyDB>> | null = null;

/**
 * Initializes and returns a promise resolving to the IndexedDB database.
 * We only run this on the client side.
 */
export const getDB = () => {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('IndexedDB is only available in the browser'));
  }

  if (!dbPromise) {
    dbPromise = openDB<WardrobyDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('items')) {
          const store = db.createObjectStore('items', { keyPath: 'id' });
          store.createIndex('by-category', 'category');
          store.createIndex('by-brand', 'brand');
        }
      },
    });
  }

  return dbPromise;
};
