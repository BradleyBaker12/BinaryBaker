import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch
} from "firebase/firestore";

const MIRROR_BATCH_LIMIT = 400;

const compactObject = (value) =>
  Object.fromEntries(
    Object.entries(value).filter(([, item]) => item !== undefined)
  );

const buildMirrorRef = (db, orgId, clientId, collectionName, docId) =>
  doc(db, "orgs", orgId, "clients", clientId, collectionName, docId);

const buildProjectMirrorData = (project = {}) =>
  compactObject({
    name: project.name || "",
    service: project.service || "",
    stage: project.stage || "",
    status: project.status || "",
    dueDate: project.dueDate || "",
    updatedAt: project.updatedAt || serverTimestamp()
  });

const buildTaskMirrorData = (task = {}) =>
  compactObject({
    projectId: task.projectId || "",
    title: task.title || task.name || "",
    description: task.description || "",
    status: task.status || "",
    dueDate: task.dueDate || "",
    updatedAt: task.updatedAt || serverTimestamp()
  });

const buildDocumentMirrorData = (documentItem = {}) =>
  compactObject({
    projectId: documentItem.projectId || "",
    name: documentItem.name || "",
    description: documentItem.description || "",
    type: documentItem.type || "other",
    storagePath: documentItem.storagePath || "",
    visibleToClient: documentItem.visibleToClient === true,
    updatedAt: documentItem.updatedAt || serverTimestamp()
  });

const buildMirrorOperations = ({
  db,
  orgId,
  collectionName,
  docId,
  data,
  currentClientIds,
  previousClientIds = [],
  shouldSetForClient = () => true
}) => {
  const nextClientIds = normalizeClientIds(currentClientIds);
  const knownClientIds = normalizeClientIds([
    ...previousClientIds,
    ...nextClientIds
  ]);

  return knownClientIds.map((clientId) => ({
    type:
      nextClientIds.includes(clientId) && shouldSetForClient(clientId)
        ? "set"
        : "delete",
    ref: buildMirrorRef(db, orgId, clientId, collectionName, docId),
    data
  }));
};

const commitOperations = async (db, operations) => {
  if (!operations.length) return;

  for (let index = 0; index < operations.length; index += MIRROR_BATCH_LIMIT) {
    const batch = writeBatch(db);
    operations
      .slice(index, index + MIRROR_BATCH_LIMIT)
      .forEach((operation) => {
        if (operation.type === "delete") {
          batch.delete(operation.ref);
          return;
        }

        if (operation.type === "update") {
          batch.update(operation.ref, operation.data);
          return;
        }

        batch.set(operation.ref, operation.data, { merge: true });
      });
    await batch.commit();
  }
};

export const normalizeClientIds = (value) => {
  if (!Array.isArray(value)) return [];

  return [...new Set(
    value
      .map((item) => String(item || "").trim())
      .filter(Boolean)
  )];
};

export const getProjectClientIdsFromAssignments = (assignments, projectId) =>
  normalizeClientIds(
    (assignments || [])
      .filter((assignment) => assignment.projectId === projectId)
      .map((assignment) => assignment.clientId)
  );

export const getProjectClientIdsFromProject = (project) =>
  normalizeClientIds(project?.clientIds || []);

export const buildDocumentClientIds = ({ project, explicitClientIds = [] }) => {
  const fallbackProjectClientIds = getProjectClientIdsFromProject(project);
  return normalizeClientIds([...explicitClientIds, ...fallbackProjectClientIds]);
};

export const syncProjectMirrors = async ({
  db,
  orgId,
  projectId,
  projectData,
  clientIds,
  previousClientIds = []
}) => {
  if (!db || !orgId || !projectId) return;

  const projectRef = doc(db, "orgs", orgId, "projects", projectId);
  const snapshot = projectData ? null : await getDoc(projectRef);
  if (!projectData && !snapshot?.exists()) return;

  const sourceProject = projectData || snapshot.data() || {};
  const nextClientIds = normalizeClientIds(clientIds ?? sourceProject.clientIds);

  await commitOperations(db, buildMirrorOperations({
    db,
    orgId,
    collectionName: "projects",
    docId: projectId,
    data: buildProjectMirrorData({
      ...sourceProject,
      clientIds: nextClientIds
    }),
    currentClientIds: nextClientIds,
    previousClientIds:
      previousClientIds.length > 0
        ? previousClientIds
        : normalizeClientIds(sourceProject.clientIds)
  }));
};

export const syncTaskMirrors = async ({
  db,
  orgId,
  taskId,
  taskData,
  clientIds,
  previousClientIds = []
}) => {
  if (!db || !orgId || !taskId) return;

  const taskRef = doc(db, "orgs", orgId, "tasks", taskId);
  const snapshot = taskData ? null : await getDoc(taskRef);
  if (!taskData && !snapshot?.exists()) return;

  const sourceTask = taskData || snapshot.data() || {};
  const nextClientIds = normalizeClientIds(clientIds ?? sourceTask.clientIds);

  await commitOperations(db, buildMirrorOperations({
    db,
    orgId,
    collectionName: "tasks",
    docId: taskId,
    data: buildTaskMirrorData({
      ...sourceTask,
      clientIds: nextClientIds
    }),
    currentClientIds: nextClientIds,
    previousClientIds:
      previousClientIds.length > 0
        ? previousClientIds
        : normalizeClientIds(sourceTask.clientIds)
  }));
};

export const syncDocumentMirrors = async ({
  db,
  orgId,
  documentId,
  documentData,
  clientIds,
  previousClientIds = []
}) => {
  if (!db || !orgId || !documentId) return;

  const documentRef = doc(db, "orgs", orgId, "documents", documentId);
  const snapshot = documentData ? null : await getDoc(documentRef);
  if (!documentData && !snapshot?.exists()) return;

  const sourceDocument = documentData || snapshot.data() || {};
  const nextClientIds = normalizeClientIds(clientIds ?? sourceDocument.clientIds);
  const visibleToClient =
    sourceDocument.visibleToClient === true && nextClientIds.length > 0;

  await commitOperations(db, buildMirrorOperations({
    db,
    orgId,
    collectionName: "documents",
    docId: documentId,
    data: buildDocumentMirrorData({
      ...sourceDocument,
      clientIds: nextClientIds,
      visibleToClient
    }),
    currentClientIds: nextClientIds,
    previousClientIds:
      previousClientIds.length > 0
        ? previousClientIds
        : normalizeClientIds(sourceDocument.clientIds),
    shouldSetForClient: () => visibleToClient
  }));
};

export const syncProjectClientAccess = async ({ db, orgId, projectId, clientIds }) => {
  if (!db || !orgId || !projectId) return;

  const normalizedClientIds = normalizeClientIds(clientIds);
  const projectRef = doc(db, "orgs", orgId, "projects", projectId);
  const tasksQuery = query(
    collection(db, "orgs", orgId, "tasks"),
    where("projectId", "==", projectId)
  );
  const documentsQuery = query(
    collection(db, "orgs", orgId, "documents"),
    where("projectId", "==", projectId)
  );

  const [projectSnap, tasksSnap, documentsSnap] = await Promise.all([
    getDoc(projectRef),
    getDocs(tasksQuery),
    getDocs(documentsQuery)
  ]);

  if (!projectSnap.exists()) return;

  const projectData = projectSnap.data() || {};
  const previousProjectClientIds = normalizeClientIds(projectData.clientIds);
  const operations = [
    {
      type: "update",
      ref: projectRef,
      data: { clientIds: normalizedClientIds }
    },
    ...buildMirrorOperations({
      db,
      orgId,
      collectionName: "projects",
      docId: projectId,
      data: buildProjectMirrorData({
        ...projectData,
        clientIds: normalizedClientIds
      }),
      currentClientIds: normalizedClientIds,
      previousClientIds: previousProjectClientIds
    })
  ];

  tasksSnap.docs.forEach((snapshot) => {
    const data = snapshot.data() || {};
    const previousTaskClientIds = normalizeClientIds(
      data.clientIds || previousProjectClientIds
    );
    operations.push({
      type: "update",
      ref: snapshot.ref,
      data: { clientIds: normalizedClientIds }
    });
    operations.push(
      ...buildMirrorOperations({
        db,
        orgId,
        collectionName: "tasks",
        docId: snapshot.id,
        data: buildTaskMirrorData({
          ...data,
          clientIds: normalizedClientIds
        }),
        currentClientIds: normalizedClientIds,
        previousClientIds: previousTaskClientIds
      })
    );
  });

  documentsSnap.docs.forEach((snapshot) => {
    const data = snapshot.data() || {};
    const previousDocumentClientIds = normalizeClientIds(
      data.clientIds || previousProjectClientIds
    );
    const visibleToClient =
      data.visibleToClient === true && normalizedClientIds.length > 0;
    const nextDocumentData = {
      ...data,
      clientIds: normalizedClientIds,
      clientId: normalizedClientIds[0] || "",
      visibleToClient
    };

    operations.push({
      type: "update",
      ref: snapshot.ref,
      data: {
        clientIds: normalizedClientIds,
        clientId: normalizedClientIds[0] || "",
        visibleToClient
      }
    });
    operations.push(
      ...buildMirrorOperations({
        db,
        orgId,
        collectionName: "documents",
        docId: snapshot.id,
        data: buildDocumentMirrorData(nextDocumentData),
        currentClientIds: normalizedClientIds,
        previousClientIds: previousDocumentClientIds,
        shouldSetForClient: () => visibleToClient
      })
    );
  });

  await commitOperations(db, operations);
};

export const setProjectClientIds = async ({ db, orgId, projectId, clientIds }) => {
  if (!db || !orgId || !projectId) return;

  await updateDoc(doc(db, "orgs", orgId, "projects", projectId), {
    clientIds: normalizeClientIds(clientIds)
  });
};
