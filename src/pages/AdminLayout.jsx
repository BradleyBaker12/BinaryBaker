import { useEffect, useState } from "react";
import { signOut } from "firebase/auth";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { auth, db } from "../firebase.js";
import WorkspaceFrame from "../components/WorkspaceFrame.jsx";
import { adminNavigation } from "../components/workspaceNavigation.jsx";
import useInternalPageTitle from "../hooks/useInternalPageTitle.js";
import { useOrg } from "../hooks/useOrg.js";

// ── Icons ─────────────────────────────────────────────────────────────────────
export default function AdminLayout() {
  const [projects, setProjects] = useState([]);
  const [clients, setClients] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [paymentPlans, setPaymentPlans] = useState([]);
  const [members, setMembers] = useState([]);
  const location = useLocation();
  const navigate = useNavigate();
  const { orgId, role, loading: orgLoading, error: orgError } = useOrg();

  useInternalPageTitle(location.pathname);

  useEffect(() => {
    if (orgLoading) return;
    console.info("[Org] context", {
      orgId,
      role,
      uid: auth.currentUser?.uid || null,
      error: orgError || null
    });
  }, [orgId, role, orgLoading, orgError]);

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      navigate("/portal", { replace: true });
    } catch (error) {
      console.error("Failed to sign out:", error);
    }
  };

  useEffect(() => {
    const subscribe = (collectionRef, setter, label) => {
      const dataQuery = query(collectionRef, orderBy("createdAt", "desc"));
      return onSnapshot(
        dataQuery,
        (snapshot) => setter(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }))),
        (error) =>
          console.error(`[Firestore] ${label} listener error`, {
            path: collectionRef.path,
            orgId,
            role,
            uid: auth.currentUser?.uid || null,
            message: error?.message || String(error)
          })
      );
    };

    const noop = () => {};
    let unsubProjects = noop;
    let unsubAssignments = noop;
    let unsubTasks = noop;
    let unsubClients = noop;
    let unsubInvoices = noop;
    let unsubInquiries = noop;
    let unsubPaymentPlans = noop;
    let unsubMembers = noop;

    if (orgId) {
      unsubProjects = subscribe(collection(db, "orgs", orgId, "projects"), setProjects, "projects");
      unsubAssignments = subscribe(
        collection(db, "orgs", orgId, "assignments"),
        setAssignments,
        "assignments"
      );
      unsubTasks = subscribe(collection(db, "orgs", orgId, "tasks"), setTasks, "tasks");
      unsubClients = subscribe(collection(db, "orgs", orgId, "clients"), setClients, "clients");
      unsubInvoices = subscribe(
        collection(db, "orgs", orgId, "invoices"),
        setInvoices,
        "invoices"
      );
      unsubInquiries = subscribe(
        collection(db, "orgs", orgId, "inquiries"),
        setInquiries,
        "inquiries"
      );
      unsubPaymentPlans = subscribe(
        collection(db, "orgs", orgId, "paymentPlans"),
        setPaymentPlans,
        "paymentPlans"
      );
      unsubMembers = subscribe(collection(db, "orgs", orgId, "members"), setMembers, "members");
    } else {
      setProjects([]);
      setAssignments([]);
      setTasks([]);
      setClients([]);
      setInvoices([]);
      setInquiries([]);
      setPaymentPlans([]);
      setMembers([]);
    }

    return () => {
      unsubProjects();
      unsubAssignments();
      unsubTasks();
      unsubClients();
      unsubInvoices();
      unsubInquiries();
      unsubPaymentPlans();
      unsubMembers();
    };
  }, [orgId]);

  return <WorkspaceFrame mode="admin" navGroups={adminNavigation} userLabel="Binary Baker" roleLabel={role || "Staff"} onSignOut={handleSignOut}>
    {!orgLoading && orgError && <div role="alert" className="workspace-alert workspace-alert-error">{orgError}</div>}
          <Outlet
            context={{
              orgId,
              orgRole: role,
              orgLoading,
              orgError,
              projects,
              clients,
              assignments,
              invoices,
              tasks,
              inquiries,
              paymentPlans,
              members
            }}
          />
  </WorkspaceFrame>;
}
