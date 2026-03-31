import { useEffect, useState } from "react";
import { signOut } from "firebase/auth";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { auth, db } from "../firebase.js";
import BrandLogo from "../components/BrandLogo.jsx";
import useInternalPageTitle from "../hooks/useInternalPageTitle.js";
import { useOrg } from "../hooks/useOrg.js";

// ── Icons ─────────────────────────────────────────────────────────────────────
const Ic = ({ children }) => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className="shrink-0"
  >
    {children}
  </svg>
);

const IconDashboard = () => (
  <Ic>
    <rect x="1" y="1" width="6" height="6" rx="1.5" />
    <rect x="9" y="1" width="6" height="6" rx="1.5" />
    <rect x="1" y="9" width="6" height="6" rx="1.5" />
    <rect x="9" y="9" width="6" height="6" rx="1.5" />
  </Ic>
);
const IconCRM = () => (
  <Ic>
    <circle cx="3.5" cy="8" r="2" />
    <circle cx="12.5" cy="8" r="2" />
    <path d="M5.5 8h5" />
    <path d="M3.5 6V3M12.5 6V3M3.5 10v3M12.5 10v3" />
  </Ic>
);
const IconQuote = () => (
  <Ic>
    <rect x="2" y="1" width="12" height="14" rx="2" />
    <path d="M5 5h6M5 8h6M5 11h4" />
  </Ic>
);
const IconBilling = () => (
  <Ic>
    <rect x="1" y="3" width="14" height="10" rx="2" />
    <path d="M1 6.5h14M4.5 10h3" />
  </Ic>
);
const IconInbox = () => (
  <Ic>
    <path d="M1.5 10h3.5l2 3h5l2-3h3.5" />
    <rect x="1.5" y="2" width="13" height="11" rx="2" />
  </Ic>
);
const IconFolder = () => (
  <Ic>
    <path d="M1 4.5A1.5 1.5 0 012.5 3h3.5l2 2h6A1.5 1.5 0 0115.5 6.5v7A1.5 1.5 0 0114 15H2a1.5 1.5 0 01-1-1.5v-9z" />
  </Ic>
);
const IconTask = () => (
  <Ic>
    <rect x="2" y="2" width="12" height="12" rx="2" />
    <path d="M5 8l2.5 2.5L11 5.5" />
  </Ic>
);
const IconChart = () => (
  <Ic>
    <path d="M2 13V7M6 13V4M10 13V9M14 13V2" />
  </Ic>
);
const IconBuilding = () => (
  <Ic>
    <rect x="2" y="3" width="12" height="12" rx="1" />
    <path d="M2 7h12M6 11v4M10 11v4M6 3V1M10 3V1" />
  </Ic>
);
const IconKey = () => (
  <Ic>
    <circle cx="5.5" cy="8" r="3.5" />
    <path d="M9 8h6M13 6v4" />
  </Ic>
);
const IconEdit = () => (
  <Ic>
    <path d="M11 2.5a2.12 2.12 0 013 3L4.5 15H1.5v-3L11 2.5z" />
  </Ic>
);
const IconNote = () => (
  <Ic>
    <path d="M3 2.5h7l3 3v8A1.5 1.5 0 0111.5 15h-8A1.5 1.5 0 012 13.5V4A1.5 1.5 0 013.5 2.5z" />
    <path d="M10 2.5V6h3" />
    <path d="M5 8h5M5 10.5h5M5 13h3" />
  </Ic>
);
const IconTeam = () => (
  <Ic>
    <circle cx="6" cy="5" r="2.5" />
    <path d="M1.5 14.5c0-2.49 2.01-4.5 4.5-4.5s4.5 2.01 4.5 4.5" />
    <circle cx="12.5" cy="5.5" r="2" />
    <path d="M15.5 13c0-1.66-.9-2.5-2-2.5" />
  </Ic>
);
const IconWallet = () => (
  <Ic>
    <rect x="1" y="4" width="14" height="10" rx="2" />
    <path d="M1 8h14" />
    <circle cx="11.5" cy="12" r="1" fill="currentColor" stroke="none" />
  </Ic>
);
const IconLogout = () => (
  <Ic>
    <path d="M6 3H3a1 1 0 00-1 1v8a1 1 0 001 1h3" />
    <path d="M10 11l3-3-3-3M13 8H6" />
  </Ic>
);
const IconMenu = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 20 20"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    aria-hidden="true"
  >
    <path d="M3 5h14M3 10h14M3 15h14" />
  </svg>
);
const IconClose = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 18 18"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    aria-hidden="true"
  >
    <path d="M4 4l10 10M14 4L4 14" />
  </svg>
);

// ── Nav config ────────────────────────────────────────────────────────────────
const navGroups = [
  {
    label: "Overview",
    items: [{ label: "Dashboard", to: "/admin", icon: IconDashboard, end: true }]
  },
  {
    label: "Pipeline",
    items: [
      { label: "CRM", to: "/admin/crm", icon: IconCRM },
      { label: "Quotes", to: "/admin/quotes", icon: IconQuote },
      { label: "Billing", to: "/admin/billing", icon: IconBilling },
      { label: "Payments", to: "/admin/payments", icon: IconWallet },
      { label: "Leads", to: "/admin/leads", icon: IconInbox }
    ]
  },
  {
    label: "Operations",
    items: [
      { label: "Projects", to: "/admin/projects", icon: IconFolder },
      { label: "Tasks", to: "/admin/management", icon: IconTask },
      { label: "Resources", to: "/admin/resources", icon: IconChart }
    ]
  },
  {
    label: "Clients",
    items: [
      { label: "Clients", to: "/admin/clients", icon: IconBuilding },
      { label: "Access", to: "/admin/access", icon: IconKey }
    ]
  },
  {
    label: "System",
    items: [
      { label: "Content", to: "/admin/content", icon: IconEdit },
      { label: "Blog", to: "/blog", icon: IconNote },
      { label: "Team", to: "/admin/team", icon: IconTeam }
    ]
  }
];

const navLinkCls = ({ isActive }) =>
  `flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-all ${
    isActive
      ? "bg-blue/[0.18] text-blue"
      : "text-cream/50 hover:bg-cream/[0.06] hover:text-cream"
  }`;

// ── Sidebar ───────────────────────────────────────────────────────────────────
function Sidebar({ role, onSignOut }) {
  return (
    <aside className="flex w-[248px] shrink-0 flex-col border-r border-cream/[0.07] bg-[#040610]">
      {/* Logo */}
      <div className="flex items-center justify-between border-b border-cream/[0.06] px-5 py-4">
        <Link to="/" className="flex items-center gap-2.5">
          <BrandLogo />
        </Link>
        <span className="rounded-md bg-cream/[0.07] px-2 py-0.5 font-mono text-[0.55rem] uppercase tracking-[0.22em] text-cream/30">
          Admin
        </span>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-5" aria-label="Admin sections">
        <div className="space-y-5">
          {navGroups.map((group) => (
            <div key={group.label}>
              <p className="mb-1.5 px-3 font-mono text-[0.58rem] font-semibold uppercase tracking-[0.3em] text-cream/22">
                {group.label}
              </p>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink key={item.to} to={item.to} end={item.end} className={navLinkCls}>
                      <Icon />
                      {item.label}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </nav>

      {/* Footer */}
      <div className="border-t border-cream/[0.06] px-3 py-4">
        <div className="rounded-xl bg-cream/[0.04] px-3 py-3">
          <p className="text-xs font-semibold capitalize text-cream/65">{role || "Staff"}</p>
          <p className="mt-0.5 text-[0.68rem] text-cream/30">Binary Baker Admin</p>
        </div>
        <button
          type="button"
          onClick={onSignOut}
          className="mt-1.5 flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-cream/35 transition hover:bg-cream/[0.05] hover:text-cream/60"
        >
          <IconLogout />
          Sign out
        </button>
      </div>
    </aside>
  );
}

// ── AdminLayout ───────────────────────────────────────────────────────────────
export default function AdminLayout() {
  const [projects, setProjects] = useState([]);
  const [clients, setClients] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [paymentPlans, setPaymentPlans] = useState([]);
  const [members, setMembers] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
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

  return (
    <div className="flex h-screen overflow-hidden bg-ink text-cream">
      {/* Desktop sidebar */}
      <div className="hidden lg:flex lg:shrink-0">
        <Sidebar role={role} onSignOut={handleSignOut} />
      </div>

      {/* Mobile sidebar */}
      {sidebarOpen && (
        <>
          <div
            className="fixed inset-0 z-40 bg-ink/70 backdrop-blur-sm lg:hidden"
            aria-hidden="true"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="fixed inset-y-0 left-0 z-50 flex lg:hidden">
            <Sidebar role={role} onSignOut={handleSignOut} />
            <button
              type="button"
              className="absolute right-0 top-5 translate-x-full rounded-r-xl border-y border-r border-cream/[0.08] bg-[#040610] p-2 text-cream/40 hover:text-cream transition"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close sidebar"
            >
              <IconClose />
            </button>
          </div>
        </>
      )}

      {/* Main */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Mobile topbar */}
        <header className="flex shrink-0 items-center gap-4 border-b border-cream/[0.07] bg-[#040610] px-5 py-3.5 lg:hidden">
          <button
            type="button"
            className="text-cream/45 hover:text-cream transition"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation"
          >
            <IconMenu />
          </button>
          <Link to="/" className="flex items-center gap-2.5">
            <BrandLogo />
          </Link>
        </header>

        {/* Page scroll area */}
        <main className="flex-1 overflow-y-auto px-6 py-8 lg:px-10 lg:py-10">
          {!orgLoading && orgError && (
            <div className="mb-6 rounded-xl border border-rose-500/30 bg-rose-500/[0.08] px-4 py-3 text-sm text-rose-400">
              {orgError}
            </div>
          )}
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
        </main>
      </div>
    </div>
  );
}
