import { collection, doc, getDocs, setDoc, deleteDoc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { getDB } from '@/lib/db/idb';
import { WardrobeItem } from '@/types/wardrobe';

export const getItems = async (userId?: string): Promise<WardrobeItem[]> => {
  if (userId) {
    const itemsCol = collection(db, 'users', userId, 'items');
    const snapshot = await getDocs(itemsCol);
    return snapshot.docs.map(doc => doc.data() as WardrobeItem);
  } else {
    const idb = await getDB();
    return idb.getAll('items');
  }
};

export const addItem = async (item: WardrobeItem, userId?: string): Promise<void> => {
  if (userId) {
    const docRef = doc(db, 'users', userId, 'items', item.id);
    await setDoc(docRef, item);
  } else {
    const idb = await getDB();
    await idb.put('items', item);
  }
};

export const updateItem = async (item: WardrobeItem, userId?: string): Promise<void> => {
  if (userId) {
    const docRef = doc(db, 'users', userId, 'items', item.id);
    await updateDoc(docRef, { ...item });
  } else {
    const idb = await getDB();
    await idb.put('items', item);
  }
};

export const deleteItem = async (itemId: string, userId?: string): Promise<void> => {
  if (userId) {
    const docRef = doc(db, 'users', userId, 'items', itemId);
    await deleteDoc(docRef);
  } else {
    const idb = await getDB();
    await idb.delete('items', itemId);
  }
};
