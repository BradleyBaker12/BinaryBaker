import { useEffect, useState } from "react";
import { onAuthStateChanged, getIdTokenResult } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../firebase.js";
import { logDebug, logDebugError, logDebugWarn } from "../utils/debugLogger.js";
import { getOrgId } from "../utils/org.js";
import { normalizeRole } from "../utils/roles.js";
import { claimStaffInvite } from "../utils/staffInvites.js";

/**
 * Resolves the current user's role by checking (in priority order):
 * 1. Firebase custom claims (server-provided)
 * 2. orgs/{orgId}/members/{uid} - org membership role
 * 3. users/{uid}.role - user document fallback
 *
 * Returns { role, loading, uid }
 */
export const useAuthRole = () => {
  const [state, setState] = useState({ role: null, loading: true, uid: null });

  useEffect(() => {
    let isMounted = true;

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!isMounted) return;

      if (!user) {
        logDebug("useAuthRole", "No authenticated user.");
        setState({ role: null, loading: false, uid: null });
        return;
      }

      try {
        logDebug("useAuthRole", "Resolving role.", {
          uid: user.uid,
          email: user.email || "",
          orgId: getOrgId()
        });

        const tokenResult = await getIdTokenResult(user);
        const claims = tokenResult?.claims || {};
        let role = null;

        if (claims.admin === true) {
          role = "admin";
        } else if (typeof claims.role === "string") {
          role = normalizeRole(claims.role);
        }

        logDebug("useAuthRole", "Custom claims resolved.", {
          uid: user.uid,
          claims,
          normalizedRole: role
        });

        const orgId = getOrgId();
        const memberRef = doc(db, "orgs", orgId, "members", user.uid);
        const userDocRef = doc(db, "users", user.uid);

        // Run invite claim and both doc reads in parallel — saves 2 sequential RTTs.
        // With local cache all three resolve from IndexedDB in <1ms on repeat visits.
        const [memberSnap, userSnap] = await Promise.all([
          (async () => {
            try { await claimStaffInvite(user); } catch (error) {
              logDebugWarn("useAuthRole", "Staff invite claim failed, continuing.", {
                uid: user.uid,
                errorCode: error?.code || null,
                errorMessage: error?.message || String(error)
              });
            }
            return getDoc(memberRef);
          })(),
          getDoc(userDocRef)
        ]);

        try {
          if (memberSnap.exists()) {
            const memberRole = normalizeRole(memberSnap.data().role);
            const memberStatus = memberSnap.data().status;
            logDebug("useAuthRole", "Membership document found.", {
              uid: user.uid,
              orgId,
              memberRole,
              memberStatus
            });

            if (memberStatus === "disabled") {
              if (isMounted) setState({ role: null, loading: false, uid: user.uid });
              return;
            }

            if (memberRole) role = memberRole;
          } else {
            logDebug("useAuthRole", "No org membership document found.", {
              uid: user.uid,
              orgId
            });
          }
        } catch (error) {
          logDebugError("useAuthRole", "Org membership lookup failed.", error, {
            uid: user.uid,
            orgId
          });
        }

        if (!role) {
          try {
            if (userSnap.exists()) {
              const data = userSnap.data();
              logDebug("useAuthRole", "User document fallback found.", {
                uid: user.uid,
                userRole: data.role || null,
                admin: data.admin === true || data.isAdmin === true
              });
              if (data.isAdmin === true || data.admin === true) {
                role = "admin";
              } else {
                role = normalizeRole(data.role);
              }
            } else {
              logDebug("useAuthRole", "No user document fallback found.", {
                uid: user.uid
              });
            }
          } catch (error) {
            logDebugError("useAuthRole", "User document fallback lookup failed.", error, {
              uid: user.uid
            });
          }
        }

        logDebug("useAuthRole", "Final resolved role.", {
          uid: user.uid,
          role: role || null
        });

        if (isMounted) setState({ role: role || null, loading: false, uid: user.uid });
      } catch (error) {
        logDebugError("useAuthRole", "Role resolution failed.", error, {
          uid: user.uid,
          email: user.email || ""
        });
        if (isMounted) setState({ role: null, loading: false, uid: user.uid });
      }
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  return state;
};
