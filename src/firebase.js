import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  onAuthStateChanged,
  signOut
} from 'firebase/auth';
import {
  getDatabase,
  ref,
  get,
  update,
  onValue,
  onDisconnect,
  serverTimestamp
} from 'firebase/database';

// These come from your Firebase project settings — see README.md
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getDatabase(app);

const googleProvider = new GoogleAuthProvider();

function isStandaloneDisplay() {
  return (
    window.matchMedia?.('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  );
}

// Popups work reliably in a normal browser tab (including localhost) and
// avoid the storage-partitioning issues that redirect flows can hit there.
// Redirect is used instead only when running as an installed PWA, where
// popups are commonly blocked by the OS/webview.
export async function signInWithGoogle() {
  if (isStandaloneDisplay()) {
    return signInWithRedirect(auth, googleProvider);
  }
  try {
    return await signInWithPopup(auth, googleProvider);
  } catch (err) {
    if (err.code === 'auth/popup-blocked' || err.code === 'auth/cancelled-popup-request') {
      return signInWithRedirect(auth, googleProvider);
    }
    throw err;
  }
}

export function completeSignIn() {
  return getRedirectResult(auth);
}

export function watchAuth(callback) {
  return onAuthStateChanged(auth, callback);
}

export function signOutUser() {
  return signOut(auth);
}

export function userRef(uid) {
  return ref(db, `users/${uid}`);
}

export function usersRef() {
  return ref(db, 'users');
}

// Creates the user's profile on first sign-in, or refreshes name/photo on
// later sign-ins, without touching their existing sharing preference.
export async function ensureProfile(user) {
  const uref = userRef(user.uid);
  const snap = await get(uref);
  const existing = snap.val();
  const patch = {
    name: user.displayName || 'Friend',
    photoURL: user.photoURL || null
  };
  if (!existing || existing.sharing === undefined) {
    patch.sharing = true;
  }
  await update(uref, patch);
}

export function publishLocation(uid, { lat, lng, accuracy, heading, speed, deviceType }) {
  return update(userRef(uid), {
    lat,
    lng,
    accuracy: accuracy ?? null,
    heading: heading ?? null,
    speed: speed ?? null,
    deviceType,
    updatedAt: serverTimestamp()
  });
}

// Turning sharing off also wipes the stored location — a real opt-out,
// not just a hidden marker while the data sits on the server.
export function setSharing(uid, sharing) {
  if (sharing) {
    return update(userRef(uid), { sharing: true });
  }
  return update(userRef(uid), {
    sharing: false,
    lat: null,
    lng: null,
    accuracy: null,
    heading: null,
    speed: null,
    updatedAt: null
  });
}

export function watchAllUsers(callback) {
  return onValue(usersRef(), (snapshot) => {
    callback(snapshot.val() || {});
  });
}

// Tracks true connection state via Firebase's special .info/connected path,
// so "online" reflects reality even if the phone is turned off or loses signal
// (as opposed to just relying on the last time we happened to write data).
export function trackPresence(uid) {
  const connectedRef = ref(db, '.info/connected');
  return onValue(connectedRef, (snap) => {
    if (snap.val() === true) {
      onDisconnect(userRef(uid)).update({ online: false, lastOnlineAt: serverTimestamp() });
      update(userRef(uid), { online: true });
    }
  });
}
