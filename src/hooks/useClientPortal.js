import { useEffect, useState } from "react";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where
} from "firebase/firestore";
import { auth, db } from "../firebase.js";
import { logDebug, logDebugError, logDebugWarn } from "../utils/debugLogger.js";
import { useAuthRole } from "./useAuthRole.js";
import { getOrgId } from "../utils/org.js";
import {
  clientRoles,
  isStaffRole,
  normalizeRole,
  resolvePortalUserRole
} from "../utils/roles.js";

const emptyPortalState = {
  clientId: null,
  client: null,
  projects: [],
  tasksByProject: {},
  invoices: [],
  quotes: [],
  documents: [],
  paymentPlans: [],
  payments: [],
  loading: true,
  error: null
};

const resetPortalState = (overrides = {}) => ({
  ...emptyPortalState,
  loading: false,
  ...overrides
});

const normalizePortalMode = (portalMode) =>
  portalMode === "customer" ? "customer" : "client";

const normalizeEmail = (email) => String(email || "").trim().toLowerCase();

const canWritePortalUserRole = (userData, existingUserRole) =>
  !(userData?.isAdmin === true || userData?.admin === true) &&
  (!existingUserRole || clientRoles.includes(existingUserRole));

const buildCriticalUserPortalWrite = ({
  user,
  userData,
  userExists,
  clientId,
  nextPortalRole,
  existingUserRole
}) => {
  const normalizedEmail = normalizeEmail(user.email) || user.email || "";

  if (!userExists) {
    return {
      mode: "create",
      changedKeys: ["uid", "email", "linkedClientId", "role"],
      payload: {
        uid: user.uid,
        email: normalizedEmail,
        linkedClientId: clientId,
        role: nextPortalRole
      }
    };
  }

  const payload = {};

  if (userData.linkedClientId !== clientId) {
    payload.linkedClientId = clientId;
  }

  if (!existingUserRole) {
    payload.role = nextPortalRole;
  }

  return {
    mode: "update",
    payload,
    changedKeys: Object.keys(payload)
  };
};

const buildNonCriticalUserPortalWrite = ({
  user,
  userData
}) => {
  const normalizedEmail = normalizeEmail(user.email) || user.email || "";
  const payload = {
    lastLoginAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  };

  if (normalizeEmail(userData.email) !== normalizedEmail) {
    payload.email = normalizedEmail;
  }

  return {
    mode: "update",
    payload,
    changedKeys: Object.keys(payload)
  };
};

const summarizeDoc = (snapshot) => {
  if (!snapshot) return null;
  if (!snapshot.exists()) return { exists: false };

  const data = snapshot.data();
  return {
    exists: true,
    id: snapshot.id,
    keys: Object.keys(data || {}),
    role: data?.role || null,
    linkedUid: data?.linkedUid || null,
    linkedClientId: data?.linkedClientId || null,
    clientIdsCount: Array.isArray(data?.clientIds) ? data.clientIds.length : 0,
    visibleToClient: data?.visibleToClient === true
  };
};

export const useClientPortal = (portalMode = "client") => {
  const normalizedPortalMode = normalizePortalMode(portalMode);
  const { role, loading: roleLoading, uid } = useAuthRole();
  const [state, setState] = useState({ ...emptyPortalState });

  useEffect(() => {
    let isMounted = true;
    const unsubscribers = [];

    const loadPortal = async () => {
      if (roleLoading) {
        logDebug("useClientPortal", "Role still loading.", {
          portalMode: normalizedPortalMode
        });
        if (isMounted) {
          setState((current) => ({ ...current, loading: true, error: null }));
        }
        return;
      }

      const user = auth.currentUser;
      if (!user || !uid) {
        logDebug("useClientPortal", "No authenticated portal user.", {
          portalMode: normalizedPortalMode,
          authUid: user?.uid || null,
          resolvedUid: uid
        });
        if (isMounted) {
          setState(resetPortalState());
        }
        return;
      }

      if (isStaffRole(role)) {
        logDebugWarn("useClientPortal", "Staff account blocked from client portal.", {
          uid,
          role,
          portalMode: normalizedPortalMode
        });
        if (isMounted) {
          setState(resetPortalState({
            error: "Staff accounts use the admin workspace."
          }));
        }
        return;
      }

      try {
        const orgId = getOrgId();
        logDebug("useClientPortal", "Starting portal load.", {
          uid: user.uid,
          email: user.email || "",
          role,
          portalMode: normalizedPortalMode,
          orgId
        });

        const clientsRef = collection(db, "orgs", orgId, "clients");
        const userRef = doc(db, "users", user.uid);

        // Read user doc and linked-UID client lookup in parallel — saves 1 RTT.
        logDebug("useClientPortal", "Loading user doc and linked UID in parallel.", {
          uid: user.uid,
          orgId
        });
        const [userSnap, uidSnap] = await Promise.all([
          getDoc(userRef),
          getDocs(query(clientsRef, where("linkedUid", "==", user.uid), limit(1)))
        ]);

        const userData = userSnap.exists() ? userSnap.data() : {};
        const existingUserRole = normalizeRole(userData.role);
        const hasStaffUserRole =
          userData.isAdmin === true ||
          userData.admin === true ||
          isStaffRole(existingUserRole);

        logDebug("useClientPortal", "Loaded user document.", {
          uid: user.uid,
          userDoc: summarizeDoc(userSnap),
          hasStaffUserRole
        });

        if (hasStaffUserRole) {
          logDebugWarn("useClientPortal", "User document indicates staff role. Blocking portal.", {
            uid: user.uid,
            role: existingUserRole
          });
          if (isMounted) {
            setState(resetPortalState({
              error: "Staff accounts use the admin workspace."
            }));
          }
          return;
        }

        let clientDoc = null;

        logDebug("useClientPortal", "Linked UID lookup complete.", {
          uid: user.uid,
          matches: uidSnap.size
        });

        if (!uidSnap.empty) {
          clientDoc = uidSnap.docs[0];
        } else {
          const normalizedUserEmail = normalizeEmail(user.email);
          const emailCandidates = [...new Set(
            [normalizedUserEmail, String(user.email || "").trim()].filter(Boolean)
          )];

          logDebug("useClientPortal", "Looking up client by email.", {
            uid: user.uid,
            emailCandidates
          });

          for (const email of emailCandidates) {
            logDebug("useClientPortal", "Checking client email array.", {
              uid: user.uid,
              email
            });
            const emailArrSnap = await getDocs(query(
              clientsRef,
              where("emails", "array-contains", email),
              limit(1)
            ));
            if (!emailArrSnap.empty) {
              logDebug("useClientPortal", "Matched client via emails array.", {
                uid: user.uid,
                email,
                clientId: emailArrSnap.docs[0].id
              });
              clientDoc = emailArrSnap.docs[0];
              break;
            }

            logDebug("useClientPortal", "Checking client primary email.", {
              uid: user.uid,
              email
            });
            const emailSnap = await getDocs(query(
              clientsRef,
              where("email", "==", email),
              limit(1)
            ));
            if (!emailSnap.empty) {
              logDebug("useClientPortal", "Matched client via primary email.", {
                uid: user.uid,
                email,
                clientId: emailSnap.docs[0].id
              });
              clientDoc = emailSnap.docs[0];
              break;
            }
          }
        }

        if (!clientDoc) {
          logDebugWarn("useClientPortal", "No linked client record found.", {
            uid: user.uid,
            email: user.email || "",
            orgId
          });
          if (isMounted) {
            setState(resetPortalState({
              error: "No client record linked to your account. Contact your account manager."
            }));
          }
          return;
        }

        const nextPortalRole = resolvePortalUserRole(existingUserRole, normalizedPortalMode);
        const clientData = clientDoc.data() || {};

        logDebug("useClientPortal", "Resolved client document.", {
          uid: user.uid,
          clientDoc: summarizeDoc(clientDoc),
          nextPortalRole
        });

        let criticalUserWrite = null;
        if (canWritePortalUserRole(userData, existingUserRole)) {
          const nextUserWrite = buildCriticalUserPortalWrite({
            user,
            userData,
            userExists: userSnap.exists(),
            clientId: clientDoc.id,
            nextPortalRole,
            existingUserRole
          });

          if (nextUserWrite.changedKeys.length > 0) {
            criticalUserWrite = nextUserWrite;
            logDebug("useClientPortal", "Critical user doc repair required.", {
              uid: user.uid,
              mode: nextUserWrite.mode,
              changedKeys: nextUserWrite.changedKeys,
              currentUserDoc: {
                linkedClientId: userData.linkedClientId || null,
                email: userData.email || null,
                role: userData.role || null
              },
              payload: nextUserWrite.payload
            });
          } else {
            logDebug("useClientPortal", "Skipping user doc write; existing linkage already valid.", {
              uid: user.uid,
              clientId: clientDoc.id,
              role: existingUserRole
            });
          }
        } else {
          logDebugWarn("useClientPortal", "Skipped user document write because role is not an end-user role.", {
            uid: user.uid,
            existingUserRole,
            admin: userData.admin === true || userData.isAdmin === true
          });
        }

        if (criticalUserWrite) {
          logDebug("useClientPortal", "Executing critical user repair.", {
            uid: user.uid,
            mode: criticalUserWrite.mode,
            changedKeys: criticalUserWrite.changedKeys
          });
          try {
            if (criticalUserWrite.mode === "create") {
              await setDoc(userRef, criticalUserWrite.payload, { merge: true });
            } else {
              await updateDoc(userRef, criticalUserWrite.payload);
            }
            logDebug("useClientPortal", "Critical user repair completed.", {
              uid: user.uid,
              clientId: clientDoc.id
            });
          } catch (error) {
            logDebugError("useClientPortal", "Critical user repair failed (non-fatal).", error, {
              uid: user.uid,
              clientId: clientDoc.id,
              mode: criticalUserWrite.mode,
              changedKeys: criticalUserWrite.changedKeys,
              payload: criticalUserWrite.payload
            });
            // non-fatal: continue portal load; data reads may still succeed via isLinkedClient()
          }
        }

        // ── Blocking client.linkedUid write (must happen before data reads) ──────────
        // isLinkedClient() in Firestore rules checks client.linkedUid == auth.uid.
        // Without this, sub-collection reads (projects, tasks, documents) will be denied.
        if (clientData.linkedUid !== user.uid) {
          logDebug("useClientPortal", "Setting client linkedUid before data reads.", {
            uid: user.uid,
            clientId: clientDoc.id,
            previousLinkedUid: clientData.linkedUid || null
          });
          try {
            await updateDoc(doc(db, "orgs", orgId, "clients", clientDoc.id), {
              linkedUid: user.uid
            });
            logDebug("useClientPortal", "Client linkedUid set successfully.", {
              uid: user.uid,
              clientId: clientDoc.id
            });
          } catch (linkError) {
            logDebugWarn("useClientPortal", "Client linkedUid write failed (non-fatal).", {
              uid: user.uid,
              clientId: clientDoc.id,
              errorCode: linkError?.code || null,
              errorMessage: linkError?.message || String(linkError)
            });
            // non-fatal: if linkedClientId was set on user doc, reads can still succeed
          }
        }

        // Guard: if unmounted during async setup, skip attaching listeners
        if (!isMounted) return;

        const clientId = clientDoc.id;
        const client = { id: clientId, ...clientData };

        // ── Real-time subscriptions ──────────────────────────────────────────────
        // All 7 data slices are live. Loading clears once all 7 fire their first
        // snapshot. After that every change pushes state immediately.

        const data = {
          projects: [],
          tasks: [],
          invoices: [],
          quotes: [],
          documents: [],
          paymentPlans: [],
          payments: []
        };

        let loadedSlices = 0;
        const TOTAL_SLICES = 7;

        const computeTasksByProject = () => {
          const projectIds = new Set(data.projects.map((p) => p.id));
          const result = {};
          data.tasks.forEach((task) => {
            if (!projectIds.has(task.projectId)) return;
            if (!result[task.projectId]) result[task.projectId] = [];
            result[task.projectId].push(task);
          });
          return result;
        };

        const pushState = () => {
          if (!isMounted) return;
          setState({
            clientId,
            client,
            projects: data.projects,
            tasksByProject: computeTasksByProject(),
            invoices: data.invoices,
            quotes: data.quotes,
            documents: data.documents,
            paymentPlans: data.paymentPlans,
            payments: data.payments,
            loading: false,
            error: null
          });
        };

        const onSliceReady = () => {
          loadedSlices++;
          if (loadedSlices >= TOTAL_SLICES) {
            pushState();
            // Fire best-effort metadata sync once on first complete load
            if (loadedSlices === TOTAL_SLICES) {
              if (userSnap.exists() && canWritePortalUserRole(userData, existingUserRole)) {
                const nonCriticalWrite = buildNonCriticalUserPortalWrite({ user, userData });
                updateDoc(userRef, nonCriticalWrite.payload).catch((err) => {
                  logDebugWarn("useClientPortal", "User metadata sync failed.", {
                    uid: user.uid,
                    errorCode: err?.code || null,
                    errorMessage: err?.message || String(err)
                  });
                });
              }
            }
          }
        };

        logDebug("useClientPortal", "Attaching real-time listeners.", { uid: user.uid, clientId });

        // projects
        unsubscribers.push(onSnapshot(
          collection(db, "orgs", orgId, "clients", clientId, "projects"),
          (snap) => {
            data.projects = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
            onSliceReady();
          },
          (err) => logDebugError("useClientPortal", "Projects listener error.", err, { uid: user.uid, clientId })
        ));

        // tasks
        unsubscribers.push(onSnapshot(
          collection(db, "orgs", orgId, "clients", clientId, "tasks"),
          (snap) => {
            data.tasks = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
            onSliceReady();
          },
          (err) => logDebugError("useClientPortal", "Tasks listener error.", err, { uid: user.uid, clientId })
        ));

        // invoices (client-side draft filter — Firestore doesn't support !=)
        unsubscribers.push(onSnapshot(
          query(collection(db, "orgs", orgId, "invoices"), where("clientId", "==", clientId)),
          (snap) => {
            data.invoices = snap.docs
              .map((d) => ({ id: d.id, ...d.data() }))
              .filter((inv) => inv.status !== "draft");
            onSliceReady();
          },
          (err) => logDebugError("useClientPortal", "Invoices listener error.", err, { uid: user.uid, clientId })
        ));

        // quotes
        unsubscribers.push(onSnapshot(
          query(
            collection(db, "orgs", orgId, "estimates"),
            where("clientId", "==", clientId),
            where("status", "==", "sent")
          ),
          (snap) => {
            data.quotes = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
            onSliceReady();
          },
          (err) => logDebugError("useClientPortal", "Quotes listener error.", err, { uid: user.uid, clientId })
        ));

        // documents
        unsubscribers.push(onSnapshot(
          collection(db, "orgs", orgId, "clients", clientId, "documents"),
          (snap) => {
            data.documents = snap.docs
              .map((d) => ({ id: d.id, ...d.data() }))
              .filter((document) => document.visibleToClient === true);
            onSliceReady();
          },
          (err) => logDebugError("useClientPortal", "Documents listener error.", err, { uid: user.uid, clientId })
        ));

        // payment plans
        unsubscribers.push(onSnapshot(
          query(collection(db, "orgs", orgId, "paymentPlans"), where("clientId", "==", clientId)),
          (snap) => {
            data.paymentPlans = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
            onSliceReady();
          },
          (err) => logDebugError("useClientPortal", "Payment plans listener error.", err, { uid: user.uid, clientId })
        ));

        // payments
        unsubscribers.push(onSnapshot(
          query(collection(db, "orgs", orgId, "payments"), where("clientId", "==", clientId)),
          (snap) => {
            data.payments = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
            onSliceReady();
          },
          (err) => logDebugError("useClientPortal", "Payments listener error.", err, { uid: user.uid, clientId })
        ));

      } catch (error) {
        logDebugError("useClientPortal", "Portal load failed.", error, {
          uid: user.uid,
          email: user.email || "",
          role,
          portalMode: normalizedPortalMode,
          orgId: getOrgId()
        });
        if (!isMounted) return;
        setState(resetPortalState({
          error: error instanceof Error ? error.message : "Failed to load portal data."
        }));
      }
    };

    loadPortal();

    return () => {
      isMounted = false;
      unsubscribers.forEach((unsub) => unsub());
    };
  }, [normalizedPortalMode, role, roleLoading, uid]);

  return state;
};
