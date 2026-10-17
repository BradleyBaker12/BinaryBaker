import { signOut } from "firebase/auth";
import { doc, serverTimestamp, updateDoc } from "firebase/firestore";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import WorkspaceFrame, { ClientWorkspaceHeader } from "../components/WorkspaceFrame.jsx";
import { clientNavigation, clientNavigationItems } from "../components/workspaceNavigation.jsx";
import { auth, db } from "../firebase.js";
import useInternalPageTitle from "../hooks/useInternalPageTitle.js";
import { useClientPortal } from "../hooks/useClientPortal.js";

export default function ClientDashboard() {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    client,
    projects,
    tasksByProject,
    invoices,
    quotes,
    documents,
    paymentPlans,
    payments,
    loading,
    error
  } = useClientPortal("client");

  const orgId = import.meta.env.VITE_ORG_ID || "binarybaker2025";
  const clientName = client?.companyName || client?.name || "there";
  const standalonePayments = paymentPlans.length > 0
    ? payments.filter(
        (payment) =>
          !paymentPlans.some((plan) =>
            (plan.installments ?? []).some((installment) => installment.paymentId === payment.id)
          )
      )
    : payments;

  const counts = {
    projects: projects.length,
    quotes: quotes.length,
    paymentPlans: paymentPlans.length,
    invoices: invoices.length,
    standalonePayments: standalonePayments.length,
    documents: documents.length
  };

  const handleQuoteResponse = async (quoteId, status) => {
    try {
      await updateDoc(doc(db, "orgs", orgId, "estimates", quoteId), {
        status,
        updatedAt: serverTimestamp()
      });
    } catch (err) {
      console.error("Failed to update quote:", err);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      navigate("/portal", { replace: true });
    } catch (err) {
      console.error("Sign out failed:", err);
    }
  };


  useInternalPageTitle(location.pathname);

  return <WorkspaceFrame mode="client" navGroups={clientNavigation} userLabel={clientName === "there" ? "Your account" : clientName} counts={counts} onSignOut={handleSignOut}>
    {loading ? <div className="workspace-loading" role="status">Loading your workspace…</div> : error ? <div role="alert" className="workspace-alert workspace-alert-error">{error}</div> : <>
      <ClientWorkspaceHeader clientName={clientName} projects={projects} documents={documents} counts={counts} navItems={clientNavigationItems} />
      <div className="workspace-client-page">
                <Outlet
                  context={{
                    client,
                    clientName,
                    projects,
                    tasksByProject,
                    invoices,
                    quotes,
                    documents,
                    paymentPlans,
                    payments,
                    standalonePayments,
                    handleQuoteResponse
                  }}
                />
      </div>
    </>}
  </WorkspaceFrame>;
}
