import { initializeApp, type FirebaseApp } from 'firebase/app';
import {
  collection,
  deleteDoc,
  doc,
  getFirestore,
  onSnapshot,
  setDoc,
  type Firestore,
} from 'firebase/firestore';
import { FIREBASE_CONFIG, isFirebaseConfigured } from '../data/firebaseConfig';
import type { UserNoteMap, UserPhotoNote } from '../types';

const COLLECTION_NAME = 'photoNotes';

let app: FirebaseApp | null = null;
let db: Firestore | null = null;

function getDb(): Firestore | null {
  if (!isFirebaseConfigured()) return null;
  if (!app) {
    app = initializeApp(FIREBASE_CONFIG);
    db = getFirestore(app);
  }
  return db;
}

export type CloudStatus = 'connected' | 'unconfigured' | 'error';

export function subscribeToPhotoNotes(
  onNotes: (notes: UserNoteMap) => void,
  onStatus?: (status: CloudStatus) => void
): () => void {
  const firestore = getDb();
  if (!firestore) {
    onStatus?.('unconfigured');
    return () => {};
  }

  const colRef = collection(firestore, COLLECTION_NAME);
  const unsubscribe = onSnapshot(
    colRef,
    (snapshot) => {
      const next: UserNoteMap = {};
      snapshot.forEach((docSnap) => {
        const data = docSnap.data() as UserPhotoNote;
        if (data.customTitle || data.note) {
          next[docSnap.id] = {
            customTitle: data.customTitle,
            note: data.note,
            author: data.author,
            updatedAt: data.updatedAt,
          };
        }
      });
      onNotes(next);
      onStatus?.('connected');
    },
    (err) => {
      console.error('Error conectando con Firestore:', err);
      onStatus?.('error');
    }
  );

  return unsubscribe;
}

export async function savePhotoNoteToCloud(
  photoId: string,
  note: UserPhotoNote
): Promise<boolean> {
  const firestore = getDb();
  if (!firestore) return false;

  const docRef = doc(firestore, COLLECTION_NAME, photoId);
  if (!note.customTitle && !note.note) {
    await deleteDoc(docRef);
    return true;
  }

  await setDoc(
    docRef,
    {
      customTitle: note.customTitle || '',
      note: note.note || '',
      author: note.author || '',
      updatedAt: note.updatedAt || new Date().toISOString(),
    },
    { merge: true }
  );
  return true;
}
