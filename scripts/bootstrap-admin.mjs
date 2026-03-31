/**
 * One-time bootstrap script — creates super-admin records in Firestore.
 *
 * Run: node scripts/bootstrap-admin.mjs
 *
 * This script signs in with email/password, then writes:
 *   1. users/{uid}              — role: "super-admin" (fallback for useAuthRole)
 *   2. orgs/binarybaker2025/members/{uid} — the proper org membership doc
 *
 * Only needs to be run once. Safe to re-run (uses setDoc with merge).
 */

import { initializeApp } from "firebase/app";
import { getAuth, signInWithEmailAndPassword } from "firebase/auth";
import { getFirestore, doc, setDoc, serverTimestamp } from "firebase/firestore";
import * as readline from "readline/promises";

const firebaseConfig = {
  apiKey: "AIzaSyCVS1qlIIayriyluZQIWRnddCRhTYjM3qU",
  authDomain: "binarybaker2025.firebaseapp.com",
  projectId: "binarybaker2025",
  storageBucket: "binarybaker2025.firebasestorage.app",
  messagingSenderId: "895288452460",
  appId: "1:895288452460:web:6ee4fbe8a44dbaded13f49"
};

const ORG_ID = "binarybaker2025";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

console.log("\n=== BinaryBaker Super-Admin Bootstrap ===\n");
console.log("Sign in with your Firebase account to create your super-admin records.\n");

const email = await rl.question("Email: ");
const password = await rl.question("Password (visible): ");
rl.close();

let userCred;
try {
  userCred = await signInWithEmailAndPassword(auth, email.trim(), password);
} catch (err) {
  console.error("\n✗ Sign-in failed:", err.message);
  process.exit(1);
}

const { uid, displayName } = userCred.user;
console.log(`\n✓ Signed in as ${email.trim()} (uid: ${uid})\n`);

// 1. Write users/{uid} — fallback role document
await setDoc(doc(db, "users", uid), {
  uid,
  email: email.trim(),
  displayName: displayName || "Bradley",
  role: "super-admin",
  admin: true,
  updatedAt: serverTimestamp()
}, { merge: true });
console.log("✓ users/" + uid + " written (role: super-admin)");

// 2. Write orgs/{orgId}/members/{uid} — proper org membership
await setDoc(doc(db, "orgs", ORG_ID, "members", uid), {
  uid,
  email: email.trim(),
  displayName: displayName || "Bradley",
  role: "super-admin",
  status: "active",
  createdAt: serverTimestamp(),
  updatedAt: serverTimestamp()
}, { merge: true });
console.log("✓ orgs/" + ORG_ID + "/members/" + uid + " written (role: super-admin, status: active)");

// 3. Ensure the org document itself exists
await setDoc(doc(db, "orgs", ORG_ID), {
  id: ORG_ID,
  name: "Binary Baker",
  createdAt: serverTimestamp()
}, { merge: true });
console.log("✓ orgs/" + ORG_ID + " document ensured");

console.log("\n✅ Bootstrap complete! You can now sign in to the admin portal.\n");
process.exit(0);
