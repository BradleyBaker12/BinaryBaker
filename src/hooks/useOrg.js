import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { useEffect, useState } from "react";
import { auth, db } from "../firebase.js";
import { getOrgId } from "../utils/org.js";
import { normalizeRole } from "../utils/roles.js";
import { claimStaffInvite } from "../utils/staffInvites.js";

export const useOrg = () => {
  const [state, setState] = useState({
    userId: null,
    orgId: null,
    role: null,
    loading: true,
    error: null
  });

  useEffect(() => {
    let isMounted = true;

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!isMounted) return;

      if (!user) {
        setState({ userId: null, orgId: null, role: null, loading: false, error: null });
        return;
      }

      setState((prev) => ({ ...prev, userId: user.uid, loading: true, error: null }));

      const orgId = getOrgId();

      try {
        // Read member + user docs in parallel — eliminates sequential round-trips.
        // With local cache both resolve in <1ms on repeat visits.
        const memberRef = doc(db, "orgs", orgId, "members", user.uid);
        let [memberSnap, userSnap] = await Promise.all([
          getDoc(memberRef),
          getDoc(doc(db, "users", user.uid))
        ]);

        // If no member doc yet, try to claim a pending staff invite then re-read.
        if (!memberSnap.exists()) {
          try {
            await claimStaffInvite(user);
            memberSnap = await getDoc(memberRef);
          } catch {
            // Ignore invite claim failures and fall back to the existing membership checks.
          }
        }

        // 1. Try the member document directly
        if (memberSnap.exists()) {
          const data = memberSnap.data();
          if (data.status === "disabled") {
            if (isMounted) setState({ userId: user.uid, orgId: null, role: null, loading: false, error: "Your account has been disabled." });
            return;
          }
          if (isMounted) setState({ userId: user.uid, orgId, role: data.role || null, loading: false, error: null });
          return;
        }

        // 2. Member doc doesn't exist — fall back to users/{uid} document
        if (userSnap.exists()) {
          const data = userSnap.data();
          let role = null;
          if (data.isAdmin === true || data.admin === true) {
            role = "admin";
          } else {
            role = normalizeRole(data.role);
          }
          if (role) {
            if (isMounted) setState({ userId: user.uid, orgId, role, loading: false, error: null });
            return;
          }
        }

        // 3. No membership found anywhere
        if (isMounted) setState({ userId: user.uid, orgId: null, role: null, loading: false, error: "No org membership found." });
      } catch (error) {
        if (!isMounted) return;
        setState({
          userId: user.uid,
          orgId: null,
          role: null,
          loading: false,
          error: error instanceof Error ? error.message : "Failed to load org membership."
        });
      }
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  return state;
};
