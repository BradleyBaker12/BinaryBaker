import { applicationDefault, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { FieldValue, getFirestore } from "firebase-admin/firestore";
import { getStorage } from "firebase-admin/storage";

const DEFAULT_ORG_ID = "binarybaker2025";
const DEFAULT_PROJECT_ID = "binarybaker2025";
const END_USER_ROLES = new Set(["client", "customer"]);
const STAFF_ROLES = new Set([
  "super-admin",
  "owner",
  "admin",
  "finance",
  "sales",
  "support",
  "viewer"
]);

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

const normalizeClientIds = (value) => {
  if (!Array.isArray(value)) return [];

  return [...new Set(
    value
      .map((item) => String(item || "").trim())
      .filter(Boolean)
  )];
};

const compactObject = (value) =>
  Object.fromEntries(
    Object.entries(value).filter(([, item]) => item !== undefined)
  );

const buildProjectMirrorData = (project = {}) =>
  compactObject({
    name: project.name || "",
    service: project.service || "",
    stage: project.stage || "",
    status: project.status || "",
    dueDate: project.dueDate || "",
    updatedAt: project.updatedAt || FieldValue.serverTimestamp()
  });

const buildTaskMirrorData = (task = {}) =>
  compactObject({
    projectId: task.projectId || "",
    title: task.title || task.name || "",
    description: task.description || "",
    status: task.status || "",
    dueDate: task.dueDate || "",
    updatedAt: task.updatedAt || FieldValue.serverTimestamp()
  });

const buildDocumentMirrorData = (documentItem = {}) =>
  compactObject({
    projectId: documentItem.projectId || "",
    name: documentItem.name || "",
    description: documentItem.description || "",
    type: documentItem.type || "other",
    storagePath: documentItem.storagePath || "",
    visibleToClient: documentItem.visibleToClient === true,
    updatedAt: documentItem.updatedAt || FieldValue.serverTimestamp()
  });

const getPrimaryEmail = (data = {}) => {
  if (Array.isArray(data.emails) && data.emails.length > 0) {
    return String(data.emails[0] || "").trim().toLowerCase();
  }

  return String(data.email || "").trim().toLowerCase();
};

const isStaffUser = (userData = {}, memberData = null) => {
  const role = String(userData.role || "").trim().toLowerCase();
  const memberRole = String(memberData?.role || "").trim().toLowerCase();

  return (
    userData.admin === true ||
    userData.isAdmin === true ||
    STAFF_ROLES.has(role) ||
    STAFF_ROLES.has(memberRole)
  );
};

const buildMirrorRef = (orgId, clientId, collectionName, docId) =>
  db.doc(`orgs/${orgId}/clients/${clientId}/${collectionName}/${docId}`);

const queueMirrorWrites = ({
  writes,
  stats,
  orgId,
  collectionName,
  docId,
  data,
  clientIds,
  previousClientIds = [],
  shouldSet = true,
  statKey
}) => {
  const nextClientIds = normalizeClientIds(clientIds);
  const knownClientIds = normalizeClientIds([
    ...previousClientIds,
    ...nextClientIds
  ]);

  knownClientIds.forEach((clientId) => {
    if (nextClientIds.includes(clientId) && shouldSet) {
      writes.push({
        type: "set",
        ref: buildMirrorRef(orgId, clientId, collectionName, docId),
        data
      });
      if (statKey) stats[statKey] += 1;
      return;
    }

    writes.push({
      type: "delete",
      ref: buildMirrorRef(orgId, clientId, collectionName, docId)
    });
    stats.mirrorDeletes += 1;
  });
};

const commitOperations = async (operations) => {
  if (operations.length === 0) return;

  for (let index = 0; index < operations.length; index += 450) {
    const batch = db.batch();
    operations.slice(index, index + 450).forEach(({ type = "set", ref, data, merge = true }) => {
      if (type === "delete") {
        batch.delete(ref);
        return;
      }

      batch.set(ref, data, { merge });
    });
    await batch.commit();
  }
};

const args = parseArgs(process.argv.slice(2));
const orgId = String(args.orgId || DEFAULT_ORG_ID).trim() || DEFAULT_ORG_ID;
const projectId = String(args.projectId || DEFAULT_PROJECT_ID).trim() || DEFAULT_PROJECT_ID;
const dryRun = parseBoolean(args.dryRun, false);
const repairStaffLinks = parseBoolean(args.repairStaffLinks, true);

if (!getApps().length) {
  initializeApp({
    credential: applicationDefault(),
    projectId,
    storageBucket: `${projectId}.firebasestorage.app`
  });
}

const adminAuth = getAuth();
const db = getFirestore();
const bucket = getStorage().bucket();

const warnings = [];
const stats = {
  userDocsLinked: 0,
  clientLinksCleared: 0,
  projectsUpdated: 0,
  tasksUpdated: 0,
  documentsUpdated: 0,
  projectMirrorsSynced: 0,
  taskMirrorsSynced: 0,
  documentMirrorsSynced: 0,
  mirrorDeletes: 0,
  storageMetadataUpdated: 0
};

try {
  const [clientsSnap, assignmentsSnap, projectsSnap, tasksSnap, documentsSnap] = await Promise.all([
    db.collection(`orgs/${orgId}/clients`).get(),
    db.collection(`orgs/${orgId}/assignments`).get(),
    db.collection(`orgs/${orgId}/projects`).get(),
    db.collection(`orgs/${orgId}/tasks`).get(),
    db.collection(`orgs/${orgId}/documents`).get()
  ]);

  const projectClientIdMap = new Map();
  assignmentsSnap.docs.forEach((snapshot) => {
    const data = snapshot.data() || {};
    if (!data.projectId || !data.clientId) return;
    if (!projectClientIdMap.has(data.projectId)) {
      projectClientIdMap.set(data.projectId, new Set());
    }
    projectClientIdMap.get(data.projectId).add(data.clientId);
  });

  const userWrites = [];
  const clientWrites = [];

  for (const clientSnap of clientsSnap.docs) {
    const clientData = clientSnap.data() || {};
    const linkedUid = String(clientData.linkedUid || "").trim();
    if (!linkedUid) continue;

    const [userSnap, memberSnap] = await Promise.all([
      db.doc(`users/${linkedUid}`).get(),
      db.doc(`orgs/${orgId}/members/${linkedUid}`).get()
    ]);

    const userData = userSnap.exists ? userSnap.data() : {};
    const memberData = memberSnap.exists ? memberSnap.data() : null;

    if (isStaffUser(userData, memberData)) {
      warnings.push(`Client ${clientSnap.id} is linked to staff UID ${linkedUid}.`);
      if (repairStaffLinks) {
        clientWrites.push({
          type: "set",
          ref: clientSnap.ref,
          data: {
            linkedUid: FieldValue.delete(),
            updatedAt: FieldValue.serverTimestamp()
          }
        });
        stats.clientLinksCleared += 1;
      }
      continue;
    }

    const nextUserData = {
      linkedClientId: clientSnap.id,
      updatedAt: FieldValue.serverTimestamp()
    };

    if (!userSnap.exists) {
      const authUser = await adminAuth.getUser(linkedUid).catch(() => null);
      nextUserData.uid = linkedUid;
      nextUserData.email = authUser?.email?.trim().toLowerCase() || getPrimaryEmail(clientData);
      nextUserData.role = "client";
    } else if (!userData.role || END_USER_ROLES.has(String(userData.role || "").trim().toLowerCase())) {
      nextUserData.role = String(userData.role || "").trim().toLowerCase() || "client";
    }

    userWrites.push({
      type: "set",
      ref: db.doc(`users/${linkedUid}`),
      data: nextUserData
    });
    stats.userDocsLinked += 1;
  }

  const accessWrites = [];
  const mirrorWrites = [];
  const storageMetadataUpdates = [];

  projectsSnap.docs.forEach((snapshot) => {
    const data = snapshot.data() || {};
    const nextClientIds = normalizeClientIds(Array.from(projectClientIdMap.get(snapshot.id) || []));
    const previousClientIds = normalizeClientIds([
      ...(Array.isArray(data.clientIds) ? data.clientIds : [])
    ]);

    accessWrites.push({
      type: "set",
      ref: snapshot.ref,
      data: {
        clientIds: nextClientIds
      }
    });
    queueMirrorWrites({
      writes: mirrorWrites,
      stats,
      orgId,
      collectionName: "projects",
      docId: snapshot.id,
      data: buildProjectMirrorData({
        ...data,
        clientIds: nextClientIds,
        updatedAt: FieldValue.serverTimestamp()
      }),
      clientIds: nextClientIds,
      previousClientIds,
      statKey: "projectMirrorsSynced"
    });
    stats.projectsUpdated += 1;
  });

  tasksSnap.docs.forEach((snapshot) => {
    const data = snapshot.data() || {};
    const projectClientIds = normalizeClientIds(Array.from(projectClientIdMap.get(data.projectId) || []));
    const previousClientIds = normalizeClientIds([
      ...(Array.isArray(data.clientIds) ? data.clientIds : []),
      ...projectClientIds
    ]);

    accessWrites.push({
      type: "set",
      ref: snapshot.ref,
      data: {
        clientIds: projectClientIds
      }
    });
    queueMirrorWrites({
      writes: mirrorWrites,
      stats,
      orgId,
      collectionName: "tasks",
      docId: snapshot.id,
      data: buildTaskMirrorData({
        ...data,
        clientIds: projectClientIds,
        updatedAt: FieldValue.serverTimestamp()
      }),
      clientIds: projectClientIds,
      previousClientIds,
      statKey: "taskMirrorsSynced"
    });
    stats.tasksUpdated += 1;
  });

  documentsSnap.docs.forEach((snapshot) => {
    const data = snapshot.data() || {};
    const projectClientIds = normalizeClientIds(Array.from(projectClientIdMap.get(data.projectId) || []));
    const previousClientIds = normalizeClientIds([
      ...(Array.isArray(data.clientIds) ? data.clientIds : []),
      data.clientId,
      ...projectClientIds
    ]);
    const explicitClientIds = normalizeClientIds([
      ...(Array.isArray(data.clientIds) ? data.clientIds : []),
      data.clientId
    ]);
    const nextClientIds = explicitClientIds.length > 0 ? explicitClientIds : projectClientIds;
    const visibleToClient = data.visibleToClient === true && nextClientIds.length > 0;

    accessWrites.push({
      type: "set",
      ref: snapshot.ref,
      data: {
        clientIds: nextClientIds,
        clientId: nextClientIds[0] || "",
        visibleToClient,
        updatedAt: FieldValue.serverTimestamp()
      }
    });
    queueMirrorWrites({
      writes: mirrorWrites,
      stats,
      orgId,
      collectionName: "documents",
      docId: snapshot.id,
      data: buildDocumentMirrorData({
        ...data,
        clientIds: nextClientIds,
        clientId: nextClientIds[0] || "",
        visibleToClient,
        updatedAt: FieldValue.serverTimestamp()
      }),
      clientIds: nextClientIds,
      previousClientIds,
      shouldSet: visibleToClient,
      statKey: "documentMirrorsSynced"
    });
    stats.documentsUpdated += 1;

    if (data.storagePath) {
      storageMetadataUpdates.push({
        documentId: snapshot.id,
        storagePath: data.storagePath
      });
    }
  });

  console.log("\n=== Binary Baker Client Access Backfill ===\n");
  console.log(`Project ID: ${projectId}`);
  console.log(`Org ID: ${orgId}`);
  console.log(`Dry run: ${dryRun ? "yes" : "no"}`);
  console.log(`Linked client user docs: ${stats.userDocsLinked}`);
  console.log(`Staff links cleared: ${stats.clientLinksCleared}`);
  console.log(`Projects to update: ${stats.projectsUpdated}`);
  console.log(`Tasks to update: ${stats.tasksUpdated}`);
  console.log(`Documents to update: ${stats.documentsUpdated}`);
  console.log(`Project mirrors to sync: ${stats.projectMirrorsSynced}`);
  console.log(`Task mirrors to sync: ${stats.taskMirrorsSynced}`);
  console.log(`Document mirrors to sync: ${stats.documentMirrorsSynced}`);
  console.log(`Mirror deletes queued: ${stats.mirrorDeletes}`);
  console.log(`Storage metadata updates: ${storageMetadataUpdates.length}\n`);

  if (warnings.length > 0) {
    console.log("Warnings:");
    warnings.forEach((warning) => console.log(`- ${warning}`));
    console.log("");
  }

  if (dryRun) {
    console.log("No writes performed.");
    process.exit(0);
  }

  await commitOperations([...userWrites, ...clientWrites, ...accessWrites, ...mirrorWrites]);

  for (const update of storageMetadataUpdates) {
    try {
      await bucket.file(update.storagePath).setMetadata({
        metadata: {
          documentId: update.documentId
        }
      });
      stats.storageMetadataUpdated += 1;
    } catch (error) {
      warnings.push(`Failed to set storage metadata for ${update.storagePath}: ${error?.message || error}`);
    }
  }

  console.log("Backfill complete.");
  console.log(`users linked: ${stats.userDocsLinked}`);
  console.log(`staff links cleared: ${stats.clientLinksCleared}`);
  console.log(`projects updated: ${stats.projectsUpdated}`);
  console.log(`tasks updated: ${stats.tasksUpdated}`);
  console.log(`documents updated: ${stats.documentsUpdated}`);
  console.log(`project mirrors synced: ${stats.projectMirrorsSynced}`);
  console.log(`task mirrors synced: ${stats.taskMirrorsSynced}`);
  console.log(`document mirrors synced: ${stats.documentMirrorsSynced}`);
  console.log(`mirror deletes: ${stats.mirrorDeletes}`);
  console.log(`storage metadata updated: ${stats.storageMetadataUpdated}`);

  if (warnings.length > 0) {
    console.log("\nWarnings after write:");
    warnings.forEach((warning) => console.log(`- ${warning}`));
  }

  console.log("");
} catch (error) {
  console.error("\nBackfill failed:");
  console.error(error?.message || error);
  process.exit(1);
}
