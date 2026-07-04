import { writeBatch, doc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { getDB } from '@/lib/db/idb';

/**
 * Syncs any locally stored wardrobe items to Firebase and clears the local database.
 * This should be called right after a user logs in.
 */
export const syncLocalDataToFirebase = async (userId: string): Promise<void> => {
  try {
    const idb = await getDB();
    const localItems = await idb.getAll('items');

    if (localItems.length === 0) {
      return; // Nothing to sync
    }

    const batch = writeBatch(db);

    for (const item of localItems) {
      const docRef = doc(db, 'users', userId, 'items', item.id);
      batch.set(docRef, item);
    }

    await batch.commit();

    // After successful sync, clear the local store to prevent duplicate syncing
    await idb.clear('items');
    console.log(`Successfully synced ${localItems.length} items to Firebase.`);
  } catch (error) {
    console.error('Failed to sync local data to Firebase:', error);
    // Depending on requirements, we could re-throw or show a toast notification here.
  }
};
