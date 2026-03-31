import { useState } from "react";
import { signOut } from "firebase/auth";
import { doc, serverTimestamp, updateDoc } from "firebase/firestore";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import BrandLogo from "../components/BrandLogo.jsx";
import { auth, db } from "../firebase.js";
import useInternalPageTitle from "../hooks/useInternalPageTitle.js";
import { useClientPortal } from "../hooks/useClientPortal.js";
import { pillBase } from "../styles/uiTokens.js";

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

const IconFolder = () => (
  <Ic>
    <path d="M1 4.5A1.5 1.5 0 012.5 3h3.5l2 2h6A1.5 1.5 0 0115.5 6.5v7A1.5 1.5 0 0114 15H2a1.5 1.5 0 01-1-1.5v-9z" />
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

const IconWallet = () => (
  <Ic>
    <rect x="1" y="4" width="14" height="10" rx="2" />
    <path d="M1 8h14" />
    <circle cx="11.5" cy="12" r="1" fill="currentColor" stroke="none" />
  </Ic>
);

const IconNote = () => (
  <Ic>
    <path d="M3 2.5h7l3 3v8A1.5 1.5 0 0111.5 15h-8A1.5 1.5 0 012 13.5V4A1.5 1.5 0 013.5 2.5z" />
    <path d="M10 2.5V6h3" />
    <path d="M5 8h5M5 10.5h5M5 13h3" />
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

const navItems = [
  { label: "Projects", to: "/client/projects", icon: IconFolder, countKey: "projects" },
  { label: "Documents", to: "/client/documents", icon: IconNote, countKey: "documents" },
  { label: "Quotes", to: "/client/quotes", icon: IconQuote, countKey: "quotes" },
  {
    label: "Payment Plans",
    to: "/client/payment-plans",
    icon: IconBilling,
    countKey: "paymentPlans"
  },
  { label: "Invoices", to: "/client/invoices", icon: IconBilling, countKey: "invoices" },
  {
    label: "Payments",
    to: "/client/payments",
    icon: IconWallet,
    countKey: "standalonePayments"
  }
];

const navGroups = [
  {
    label: "Workspace",
    items: navItems.filter((item) => ["Projects", "Documents"].includes(item.label))
  },
  {
    label: "Billing",
    items: navItems.filter((item) =>
      ["Quotes", "Payment Plans", "Invoices", "Payments"].includes(item.label)
    )
  }
];

const navLinkCls = ({ isActive }) =>
  `flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-all ${
    isActive
      ? "bg-blue/[0.18] text-blue"
      : "text-cream/50 hover:bg-cream/[0.06] hover:text-cream"
  }`;

function Sidebar({ clientName, counts, onNavigate, onSignOut }) {
  return (
    <aside className="flex w-[248px] shrink-0 flex-col border-r border-cream/[0.07] bg-[#040610]">
      <div className="flex items-center justify-between border-b border-cream/[0.06] px-5 py-4">
        <Link to="/" className="flex items-center gap-2.5" onClick={onNavigate}>
          <BrandLogo />
        </Link>
        <span className="rounded-md bg-cream/[0.07] px-2 py-0.5 font-mono text-[0.55rem] uppercase tracking-[0.22em] text-cream/30">
          Client
        </span>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-5" aria-label="Client sections">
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
                    <NavLink
                      key={item.to}
                      to={item.to}
                      className={navLinkCls}
                      onClick={onNavigate}
                    >
                      <Icon />
                      <span>{item.label}</span>
                      <span className="ml-auto rounded-full bg-cream/[0.06] px-2 py-0.5 font-mono text-[0.62rem] text-current opacity-70">
                        {counts[item.countKey]}
                      </span>
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </nav>

      <div className="border-t border-cream/[0.06] px-3 py-4">
        <div className="rounded-xl bg-cream/[0.04] px-3 py-3">
          <p className="truncate text-xs font-semibold text-cream/65">{clientName || "Client"}</p>
          <p className="mt-0.5 text-[0.68rem] text-cream/30">Binary Baker Client</p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            <span className={`${pillBase} bg-cream/[0.06] text-cream/45`}>
              {counts.projects} projects
            </span>
            <span className={`${pillBase} bg-cream/[0.06] text-cream/45`}>
              {counts.invoices} invoices
            </span>
          </div>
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

export default function ClientDashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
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

  const closeSidebar = () => setSidebarOpen(false);

  useInternalPageTitle(location.pathname);

  return (
    <div className="flex h-screen overflow-hidden bg-ink text-cream">
      <div className="hidden lg:flex lg:shrink-0">
        <Sidebar
          clientName={clientName}
          counts={counts}
          onNavigate={closeSidebar}
          onSignOut={handleSignOut}
        />
      </div>

      {sidebarOpen && (
        <>
          <div
            className="fixed inset-0 z-40 bg-ink/70 backdrop-blur-sm lg:hidden"
            aria-hidden="true"
            onClick={closeSidebar}
          />
          <div className="fixed inset-y-0 left-0 z-50 flex lg:hidden">
            <Sidebar
              clientName={clientName}
              counts={counts}
              onNavigate={closeSidebar}
              onSignOut={handleSignOut}
            />
            <button
              type="button"
              className="absolute right-0 top-5 translate-x-full rounded-r-xl border-y border-r border-cream/[0.08] bg-[#040610] p-2 text-cream/40 transition hover:text-cream"
              onClick={closeSidebar}
              aria-label="Close sidebar"
            >
              <IconClose />
            </button>
          </div>
        </>
      )}

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="flex shrink-0 items-center gap-4 border-b border-cream/[0.07] bg-[#040610] px-5 py-3.5 lg:hidden">
          <button
            type="button"
            className="text-cream/45 transition hover:text-cream"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation"
          >
            <IconMenu />
          </button>
          <Link to="/" className="flex items-center gap-2.5">
            <BrandLogo />
          </Link>
          <span className="ml-auto rounded-md bg-cream/[0.07] px-2 py-0.5 font-mono text-[0.55rem] uppercase tracking-[0.22em] text-cream/30">
            Client
          </span>
        </header>

        <main className="flex-1 overflow-y-auto px-6 py-8 lg:px-10 lg:py-10">
          {loading ? (
            <p className="font-mono text-xs uppercase tracking-[0.35em] text-cream/30">
              Loading your workspace...
            </p>
          ) : error ? (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/[0.08] px-4 py-3 text-sm text-rose-400">
              {error}
            </div>
          ) : (
            <>
              <section className="rounded-[28px] border border-cream/[0.07] bg-[#070b16] px-6 py-6 shadow-[0_28px_80px_rgba(0,0,0,0.32)] sm:px-8 sm:py-8">
                <p className="font-mono text-[0.62rem] uppercase tracking-[0.3em] text-blue">
                  Client portal
                </p>
                <div className="mt-4 flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
                  <div className="max-w-3xl">
                    <h1 className="font-serif text-4xl text-cream sm:text-5xl">
                      Welcome, {clientName}.
                    </h1>
                    <p className="mt-3 max-w-2xl text-[1rem] leading-relaxed text-cream/55">
                      Review project progress, download documents, and track billing from a
                      workspace that now matches the same control-room layout as the admin side.
                    </p>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2 xl:min-w-[340px]">
                    <div className="rounded-2xl border border-cream/[0.07] bg-cream/[0.03] px-4 py-4">
                      <p className="font-mono text-[0.58rem] uppercase tracking-[0.24em] text-cream/28">
                        Active projects
                      </p>
                      <p className="mt-2 text-3xl font-semibold text-cream">{counts.projects}</p>
                    </div>
                    <div className="rounded-2xl border border-cream/[0.07] bg-cream/[0.03] px-4 py-4">
                      <p className="font-mono text-[0.58rem] uppercase tracking-[0.24em] text-cream/28">
                        Documents
                      </p>
                      <p className="mt-2 text-3xl font-semibold text-cream">{counts.documents}</p>
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap gap-2">
                  {navItems.map((item) => (
                    <span key={item.to} className={`${pillBase} bg-cream/[0.08] text-cream/55`}>
                      {counts[item.countKey]} {item.label}
                    </span>
                  ))}
                </div>
              </section>

              <div className="mt-8 min-w-0">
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
            </>
          )}
        </main>
      </div>
    </div>
  );
}
