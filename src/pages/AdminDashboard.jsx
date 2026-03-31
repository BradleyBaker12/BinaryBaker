import { Link, useOutletContext } from "react-router-dom";
import { buttonGhost, buttonPrimary, cardBase } from "./adminData";

const StatCard = ({ label, value, accent }) => (
  <div className={`${cardBase} flex flex-col gap-3`}>
    <p className="text-xs font-medium uppercase tracking-[0.2em] text-cream/40">{label}</p>
    <p className={`text-4xl font-semibold ${accent || "text-cream"}`}>{value}</p>
  </div>
);

const PulseCard = ({ label, value, warn }) => (
  <div className="flex items-center justify-between rounded-xl border border-cream/[0.08] bg-cream/[0.03] p-4">
    <p className="text-sm text-cream/55">{label}</p>
    <span
      className={`text-xl font-semibold ${
        warn && value > 0 ? "text-amber-400" : "text-cream/80"
      }`}
    >
      {value}
    </span>
  </div>
);

export default function AdminDashboard() {
  const { projects, clients, assignments, invoices, tasks } = useOutletContext();

  const resolveInvoiceStatus = (s) => String(s || "").toLowerCase().replace(/\s+/g, "_");

  const activeProjects = projects.filter((p) => p.status !== "Complete").length;
  const clientsWithAccess = new Set(assignments.map((a) => a.clientId)).size;
  const openInvoices = invoices.filter((inv) => {
    const s = resolveInvoiceStatus(inv.status);
    return s !== "paid" && s !== "void";
  }).length;
  const tasksInMotion = tasks.filter((t) => t.status !== "Done").length;

  const approvalsWaiting = tasks.filter((t) => t.status === "Review").length;
  const invoicesToChase = invoices.filter((inv) => {
    const s = resolveInvoiceStatus(inv.status);
    return s === "sent" || s === "overdue" || s === "partially_paid";
  }).length;
  const projectsOnHold = projects.filter((p) => p.status === "On hold").length;
  const inactiveClients = clients.filter(
    (c) => String(c.status || "").toLowerCase() === "inactive"
  ).length;

  return (
    <div className="space-y-8">
      {/* Page header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-cream/[0.07] pb-6">
        <div>
          <p className="font-mono text-[0.65rem] uppercase tracking-[0.3em] text-blue">
            BinaryBaker
          </p>
          <h1 className="mt-1 font-serif text-3xl text-cream sm:text-4xl">Admin Overview</h1>
          <p className="mt-1.5 text-sm text-cream/45">
            Keep projects, clients, billing, and delivery aligned.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link className={buttonPrimary} to="/admin/projects">
            + New project
          </Link>
          <Link className={buttonGhost} to="/admin/clients">
            Add client
          </Link>
        </div>
      </div>

      {/* KPI stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Active projects" value={activeProjects} accent="text-blue" />
        <StatCard label="Clients with access" value={clientsWithAccess} />
        <StatCard
          label="Invoices open"
          value={openInvoices}
          accent={openInvoices > 0 ? "text-amber-400" : undefined}
        />
        <StatCard label="Tasks in motion" value={tasksInMotion} />
      </div>

      {/* Operations pulse */}
      <div className={cardBase}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="font-mono text-[0.65rem] uppercase tracking-[0.28em] text-cream/35">
              Operations pulse
            </p>
            <h2 className="mt-1.5 text-xl font-semibold text-cream">Weekly blockers</h2>
            <p className="mt-1 text-sm text-cream/45">
              Items that need your attention to keep the pipeline moving.
            </p>
          </div>
          <span className="rounded-full bg-emerald-500/[0.12] px-3 py-1 text-xs font-semibold text-emerald-400">
            Live
          </span>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <PulseCard label="Approvals waiting" value={approvalsWaiting} warn />
          <PulseCard label="Invoices to chase" value={invoicesToChase} warn />
          <PulseCard label="Projects on hold" value={projectsOnHold} warn />
          <PulseCard label="Inactive clients" value={inactiveClients} />
        </div>
      </div>

      {/* Quick actions */}
      <div>
        <p className="mb-3 font-mono text-[0.65rem] uppercase tracking-[0.28em] text-cream/30">
          Quick actions
        </p>
        <div className="flex flex-wrap gap-2.5">
          <Link className={buttonGhost} to="/admin/billing">
            New invoice
          </Link>
          <Link className={buttonGhost} to="/admin/quotes">
            New quote
          </Link>
          <Link className={buttonGhost} to="/admin/crm">
            View pipeline
          </Link>
          <Link className={buttonGhost} to="/admin/access">
            Assign access
          </Link>
        </div>
      </div>
    </div>
  );
}
