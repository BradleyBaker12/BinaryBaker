import { initializeApp, getApps } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import {
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentSingleTabManager
} from "firebase/firestore";
import { getFunctions } from "firebase/functions";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyCVS1qlIIayriyluZQIWRnddCRhTYjM3qU",
  authDomain: "binarybaker2025.firebaseapp.com",
  projectId: "binarybaker2025",
  storageBucket: "binarybaker2025.firebasestorage.app",
  messagingSenderId: "895288452460",
  appId: "1:895288452460:web:6ee4fbe8a44dbaded13f49",
  measurementId: "G-H0423EPMS7"
};

const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
const analytics = typeof window !== "undefined" ? getAnalytics(app) : null;

export const auth = getAuth(app);

// Persistent local cache stores all Firestore data in IndexedDB.
// On repeat visits data is served instantly from cache while the network
// syncs updates in the background. Writes also commit to the local cache
// immediately, so await updateDoc/setDoc resolves in <1ms instead of
// waiting for a server round-trip.
//
// Skip persistence in automated/prerender environments (navigator.webdriver
// is true in Puppeteer/headless Chrome) to avoid concurrent IndexedDB
// contention during the build-time prerender step.
const isAutomatedBrowser =
  typeof navigator !== "undefined" && navigator.webdriver === true;

let db;
if (!isAutomatedBrowser) {
  try {
    db = initializeFirestore(app, {
      localCache: persistentLocalCache({
        tabManager: persistentSingleTabManager({ forceOwnership: true })
      })
    });
  } catch {
    db = getFirestore(app);
  }
}
if (!db) {
  db = getFirestore(app);
}
export { db };

export const functions = getFunctions(app);
export const storage = getStorage(app);
export { analytics };
