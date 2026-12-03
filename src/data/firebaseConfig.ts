// Configuración de Firebase para el Álbum de Familia Dimanuel · López
export const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyC-iuZDxsddFLltbVaxFpHC7CaYmj_z2SY',
  authDomain: 'familia-dimanuel-lopez.firebaseapp.com',
  projectId: 'familia-dimanuel-lopez',
  storageBucket: 'familia-dimanuel-lopez.firebasestorage.app',
  messagingSenderId: '896443999017',
  appId: '1:896443999017:web:bc3c5e5c6ba7650baa0d38',
};

export function isFirebaseConfigured(): boolean {
  return Boolean(FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.projectId && FIREBASE_CONFIG.appId);
}
