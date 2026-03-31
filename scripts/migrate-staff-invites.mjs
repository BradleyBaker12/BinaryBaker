/**
 * One-time migration for legacy staff invites that were incorrectly stored under:
 *   orgs/{orgId}/members/{email_slug}
 *
 * The new flow stores pending staff invites under:
 *   orgs/{orgId}/staffInvites/{email}
 *
 * Run:
 *   node scripts/migrate-staff-invites.mjs
 *
 * Optional:
 *   set ORG_ID=binarybaker2025
 *   node scripts/migrate-staff-invites.mjs
 */

import { initializeApp } from "firebase/app";
import { getAuth, signInWithEmailAndPassword } from "firebase/auth";
import {
  collection,
  doc,
  getDocs,
  getFirestore,
  query,
  serverTimestamp,
  where,
  writeBatch
} from "firebase/firestore";
import * as readline from "readline/promises";

const firebaseConfig = {
  apiKey: "AIzaSyCVS1qlIIayriyluZQIWRnddCRhTYjM3qU",
  authDomain: "binarybaker2025.firebaseapp.com",
  projectId: "binarybaker2025",
  storageBucket: "binarybaker2025.firebasestorage.app",
  messagingSenderId: "895288452460",
  appId: "1:895288452460:web:6ee4fbe8a44dbaded13f49"
};

const ORG_ID = process.env.ORG_ID || "binarybaker2025";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

console.log("\n=== Binary Baker Staff Invite Migration ===\n");
console.log(`Target org: ${ORG_ID}\n`);
console.log("Sign in with an admin account so the script can rewrite legacy invite records.\n");

const email = await rl.question("Email: ");
const password = await rl.question("Password (visible): ");
rl.close();

try {
  await signInWithEmailAndPassword(auth, email.trim(), password);
} catch (error) {
  console.error("\nSign-in failed:", error.message);
  process.exit(1);
}

const legacyInvitesSnap = await getDocs(
  query(collection(db, "orgs", ORG_ID, "members"), where("status", "==", "invited"))
);

if (legacyInvitesSnap.empty) {
  console.log("No legacy invited member records were found.");
  process.exit(0);
}

const batch = writeBatch(db);
let migrated = 0;
let skipped = 0;

for (const memberDoc of legacyInvitesSnap.docs) {
  const data = memberDoc.data() || {};
  const rawEmail = String(data.email || "").trim().toLowerCase();

  if (!rawEmail) {
    skipped += 1;
    continue;
  }

  if (data.uid && data.uid === memberDoc.id) {
    skipped += 1;
    continue;
  }

  batch.set(
    doc(db, "orgs", ORG_ID, "staffInvites", rawEmail),
    {
      email: rawEmail,
      displayName: data.displayName || rawEmail,
      role: data.role || "viewer",
      status: "invited",
      createdAt: data.createdAt || serverTimestamp(),
      updatedAt: serverTimestamp(),
      migratedFromMemberId: memberDoc.id
    },
    { merge: true }
  );
  batch.delete(memberDoc.ref);
  migrated += 1;
}

if (migrated === 0) {
  console.log(`Nothing to migrate. Skipped ${skipped} record(s).`);
  process.exit(0);
}

await batch.commit();

console.log(`Migrated ${migrated} invite record(s) to orgs/${ORG_ID}/staffInvites.`);
if (skipped > 0) {
  console.log(`Skipped ${skipped} record(s) that did not look like legacy invites.`);
}

process.exit(0);
