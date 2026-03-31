import { applicationDefault, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { FieldValue, getFirestore } from "firebase-admin/firestore";

const STAFF_ROLES = new Set([
  "super-admin",
  "owner",
  "admin",
  "finance",
  "sales",
  "support",
  "viewer"
]);

const DEFAULT_ORG_ID = "binarybaker2025";
const DEFAULT_PROJECT_ID = "binarybaker2025";

const parseArgs = (argv) => {
  const args = {};

  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];
    if (!token.startsWith("--")) continue;

    const key = token.slice(2);
    const next = argv[index + 1];
    if (!next || next.startsWith("--")) {
      args[key] = "true";
      continue;
    }

    args[key] = next;
    index += 1;
  }

  return args;
};

const parseBoolean = (value, fallback = false) => {
  if (value == null) return fallback;
  const normalized = String(value).trim().toLowerCase();
  if (["true", "1", "yes", "y"].includes(normalized)) return true;
  if (["false", "0", "no", "n"].includes(normalized)) return false;
  return fallback;
};

const args = parseArgs(process.argv.slice(2));
const email = String(args.email || "").trim().toLowerCase();
const role = String(args.role || "").trim().toLowerCase();
const orgId = String(args.orgId || DEFAULT_ORG_ID).trim() || DEFAULT_ORG_ID;
const projectId = String(args.projectId || DEFAULT_PROJECT_ID).trim() || DEFAULT_PROJECT_ID;
const dryRun = parseBoolean(args.dryRun, false);
const clearClientLinks = parseBoolean(args.clearClientLinks, true);

if (!email) {
  console.error("Missing required flag: --email you@example.com");
  process.exit(1);
}

if (!STAFF_ROLES.has(role)) {
  console.error(`Invalid or missing --role. Expected one of: ${Array.from(STAFF_ROLES).join(", ")}`);
  process.exit(1);
}

if (!getApps().length) {
  initializeApp({
    credential: applicationDefault(),
    projectId
  });
}

const adminAuth = getAuth();
const db = getFirestore();

const buildClaims = (staffRole) => {
  if (staffRole === "admin" || staffRole === "super-admin") {
    return { admin: true, role: staffRole };
  }

  return { role: staffRole };
};

const buildUserPayload = (uid, userEmail, displayName, staffRole) => {
  const base = {
    uid,
    email: userEmail,
    displayName,
    role: staffRole,
    linkedClientId: FieldValue.delete(),
    updatedAt: FieldValue.serverTimestamp()
  };

  if (staffRole === "admin" || staffRole === "super-admin") {
    return {
      ...base,
      admin: true,
      isAdmin: true
    };
  }

  return {
    ...base,
    admin: FieldValue.delete(),
    isAdmin: FieldValue.delete()
  };
};

try {
  const userRecord = await adminAuth.getUserByEmail(email);
  const uid = userRecord.uid;
  const displayName = userRecord.displayName || email;
  const userRef = db.doc(`users/${uid}`);
  const memberRef = db.doc(`orgs/${orgId}/members/${uid}`);
  const linkedClientsSnap = clearClientLinks
    ? await db.collection(`orgs/${orgId}/clients`).where("linkedUid", "==", uid).get()
    : { size: 0, docs: [] };

  console.log("\n=== Binary Baker Portal Account Repair ===\n");
  console.log(`Project ID: ${projectId}`);
  console.log(`Org ID: ${orgId}`);
  console.log(`Email: ${email}`);
  console.log(`UID: ${uid}`);
  console.log(`Role to restore: ${role}`);
  console.log(`Client links to clear: ${linkedClientsSnap.size}`);
  console.log(`Dry run: ${dryRun ? "yes" : "no"}\n`);

  if (dryRun) {
    console.log("No writes performed.");
    process.exit(0);
  }

  const batch = db.batch();

  batch.set(
    userRef,
    buildUserPayload(uid, email, displayName, role),
    { merge: true }
  );

  batch.set(
    memberRef,
    {
      uid,
      email,
      displayName,
      role,
      status: "active",
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp()
    },
    { merge: true }
  );

  linkedClientsSnap.docs.forEach((snapshot) => {
    batch.update(snapshot.ref, {
      linkedUid: FieldValue.delete(),
      updatedAt: FieldValue.serverTimestamp()
    });
  });

  await batch.commit();
  await adminAuth.setCustomUserClaims(uid, buildClaims(role));

  console.log("Repair complete.");
  console.log(`users/${uid} updated`);
  console.log(`orgs/${orgId}/members/${uid} updated`);
  if (linkedClientsSnap.size > 0) {
    console.log(`${linkedClientsSnap.size} client link(s) cleared`);
  }
  console.log("Custom claims updated. The user should sign out and sign back in.\n");
} catch (error) {
  console.error("\nRepair failed:");
  console.error(error?.message || error);
  process.exit(1);
}
