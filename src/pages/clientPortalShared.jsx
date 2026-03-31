import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import StorageDownloadButton from "../components/StorageDownloadButton.jsx";
import { cardBase, pillBase, rowCard } from "../styles/uiTokens.js";
import { formatMinorAsCurrency } from "../utils/billing.js";

export const fmtDate = (value) => {
  if (!value) return "—";
  if (typeof value?.toDate === "function") {
    return value.toDate().toLocaleDateString("en-ZA");
  }
  if (typeof value?.seconds === "number") {
    return new Date(value.seconds * 1000).toLocaleDateString("en-ZA");
  }
  if (typeof value === "string" && value.includes("-")) {
    const [year, month, day] = value.split("-");
    return `${day}/${month}/${year}`;
  }
  return value || "—";
};

export const fmtMoney = (minor, currency = "ZAR") =>
  formatMinorAsCurrency(minor, currency);

export const cap = (value) =>
  String(value || "").replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());

export const projectStatusStyles = {
  "Planned": "bg-cream/[0.08] text-cream/50",
  "In progress": "bg-blue/20 text-blue",
  "Review": "bg-violet/20 text-violet",
  "On hold": "bg-amber-500/20 text-amber-400",
  "Complete": "bg-emerald-500/20 text-emerald-400"
};

export const taskStatusStyles = {
  "Backlog": "bg-cream/[0.08] text-cream/40",
  "In progress": "bg-blue/20 text-blue",
  "Review": "bg-violet/20 text-violet",
  "Done": "bg-emerald-500/20 text-emerald-400"
};

export const invoiceStatusStyles = {
  sent: "bg-blue/20 text-blue",
  viewed: "bg-violet/20 text-violet",
  partially_paid: "bg-amber-500/20 text-amber-400",
  paid: "bg-emerald-500/20 text-emerald-400",
  overdue: "bg-rose-500/20 text-rose-400",
  void: "bg-cream/[0.08] text-cream/40"
};

export const installmentStatusStyles = {
  pending: "bg-cream/[0.08] text-cream/50",
  paid: "bg-emerald-500/20 text-emerald-400",
  overdue: "bg-rose-500/20 text-rose-400"
};

export const planStatusStyles = {
  active: "bg-blue/20 text-blue",
  completed: "bg-emerald-500/20 text-emerald-400",
  paused: "bg-amber-500/20 text-amber-400",
  defaulted: "bg-rose-500/20 text-rose-400"
};

export const tableShell =
  "hidden overflow-hidden rounded-2xl border border-cream/[0.09] bg-cream/[0.03] lg:block";
export const tableClass = "min-w-full text-sm";
export const tableHeadRow = "border-b border-cream/[0.08] bg-cream/[0.03]";
export const tableHeadCell =
  "px-4 py-3 text-left font-mono text-[0.6rem] uppercase tracking-[0.16em] text-cream/30";
export const tableCell = "px-4 py-3 align-top text-cream/70";
export const tableRow = "border-t border-cream/[0.06] transition-colors hover:bg-cream/[0.02]";

export function SectionHeading({ children }) {
  return <h2 className="mb-5 font-serif text-2xl text-cream">{children}</h2>;
}

export function EmptyCard({ children }) {
  return <div className={`${cardBase} text-sm text-cream/40`}>{children}</div>;
}

export function ProjectCard({ project, tasks = [] }) {
  const [expanded, setExpanded] = useState(false);
  const openTasks = tasks.filter((task) => task.status !== "Done");
  const doneTasks = tasks.filter((task) => task.status === "Done");
  const pct = tasks.length ? Math.round((doneTasks.length / tasks.length) * 100) : 0;

  return (
    <div className={cardBase}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-[0.62rem] uppercase tracking-[0.2em] text-cream/35">
            {project.service}
          </p>
          <h3 className="mt-1 text-lg font-semibold text-cream">{project.name}</h3>
          <p className="mt-0.5 text-sm text-cream/50">{project.stage}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className={`${pillBase} ${projectStatusStyles[project.status] || "bg-cream/[0.08] text-cream/50"}`}>
            {project.status}
          </span>
          {project.dueDate && (
            <span className="font-mono text-[0.68rem] text-cream/35">
              Due {fmtDate(project.dueDate)}
            </span>
          )}
        </div>
      </div>

      {tasks.length > 0 && (
        <div className="mt-5">
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="text-cream/40">
              {doneTasks.length}/{tasks.length} tasks complete
            </span>
            <span className="font-mono text-cream/35">{pct}%</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-cream/[0.08]">
            <div className="h-full rounded-full bg-blue transition-all" style={{ width: `${pct}%` }} />
          </div>
        </div>
      )}

      {tasks.length > 0 && (
        <div className="mt-4">
          <button
            type="button"
            className="flex items-center gap-1.5 text-xs font-semibold text-cream/40 transition hover:text-cream/70"
            onClick={() => setExpanded((value) => !value)}
          >
            <svg
              viewBox="0 0 16 16"
              className={`h-3.5 w-3.5 transition-transform ${expanded ? "rotate-90" : ""}`}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M6 4l4 4-4 4" />
            </svg>
            {expanded ? "Hide" : "Show"} tasks ({tasks.length})
          </button>

          {expanded && (
            <div className="mt-3 divide-y divide-cream/[0.06] rounded-xl border border-cream/[0.08] bg-cream/[0.03]">
              {openTasks.map((task) => (
                <div key={task.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5">
                  <div className="min-w-0">
                    <p className="text-sm text-cream/80">{task.title || task.name || "Unnamed task"}</p>
                    {task.description && (
                      <p className="mt-0.5 text-xs text-cream/40 line-clamp-1">{task.description}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {task.dueDate && (
                      <span className="font-mono text-[0.62rem] text-cream/30">
                        {fmtDate(task.dueDate)}
                      </span>
                    )}
                    <span className={`${pillBase} ${taskStatusStyles[task.status] || "bg-cream/[0.08] text-cream/50"}`}>
                      {task.status || "Backlog"}
                    </span>
                  </div>
                </div>
              ))}
              {doneTasks.map((task) => (
                <div key={task.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 opacity-40">
                  <p className="text-sm text-cream/60 line-through">{task.title || task.name || "Unnamed task"}</p>
                  <span className={`${pillBase} ${taskStatusStyles.Done}`}>Done</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tasks.length === 0 && (
        <p className="mt-4 text-xs text-cream/30">No tasks added yet.</p>
      )}
    </div>
  );
}

export function PaymentPlanCard({ plan }) {
  const [expanded, setExpanded] = useState(false);
  const installments = plan.installments ?? [];
  const paidCount = installments.filter((item) => item.status === "paid").length;
  const paidMinor = installments
    .filter((item) => item.status === "paid")
    .reduce((sum, item) => sum + (item.amountMinor || 0), 0);
  const overdueCount = installments.filter((item) => item.status === "overdue").length;
  const nextDue = installments.find((item) => item.status === "pending" || item.status === "overdue");
  const pct = installments.length ? Math.round((paidCount / installments.length) * 100) : 0;
  const remaining = (plan.totalAmountMinor || 0) - paidMinor;

  return (
    <div className={cardBase}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            {plan.planRef && (
              <span className="font-mono text-[0.62rem] text-cream/35">{plan.planRef}</span>
            )}
            <span className={`${pillBase} ${planStatusStyles[plan.status] || "bg-cream/[0.08] text-cream/50"}`}>
              {cap(plan.status)}
            </span>
            {overdueCount > 0 && (
              <span className="rounded-full border border-rose-500/30 bg-rose-500/[0.08] px-2 py-0.5 font-mono text-[0.6rem] text-rose-400">
                {overdueCount} overdue
              </span>
            )}
          </div>
          {plan.description && (
            <p className="mt-1.5 text-sm text-cream/60">{plan.description}</p>
          )}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div>
          <p className="font-mono text-[0.6rem] uppercase tracking-[0.2em] text-cream/30">Total</p>
          <p className="mt-1 text-sm font-semibold text-cream">{fmtMoney(plan.totalAmountMinor, plan.currency)}</p>
        </div>
        <div>
          <p className="font-mono text-[0.6rem] uppercase tracking-[0.2em] text-cream/30">Paid</p>
          <p className="mt-1 text-sm font-semibold text-emerald-400">{fmtMoney(paidMinor, plan.currency)}</p>
        </div>
        <div>
          <p className="font-mono text-[0.6rem] uppercase tracking-[0.2em] text-cream/30">Remaining</p>
          <p className="mt-1 text-sm font-semibold text-cream/70">{fmtMoney(remaining, plan.currency)}</p>
        </div>
        <div>
          <p className="font-mono text-[0.6rem] uppercase tracking-[0.2em] text-cream/30">Next due</p>
          <p className="mt-1 text-sm font-semibold text-cream/70">{nextDue ? fmtDate(nextDue.dueDateStr) : "—"}</p>
        </div>
      </div>

      {installments.length > 0 && (
        <div className="mt-4">
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="text-cream/40">{paidCount}/{installments.length} payments made</span>
            <span className="font-mono text-cream/35">{pct}%</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-cream/[0.08]">
            <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${pct}%` }} />
          </div>
        </div>
      )}

      {installments.length > 0 && (
        <div className="mt-4">
          <button
            type="button"
            className="flex items-center gap-1.5 text-xs font-semibold text-cream/40 transition hover:text-cream/70"
            onClick={() => setExpanded((value) => !value)}
          >
            <svg
              viewBox="0 0 16 16"
              className={`h-3.5 w-3.5 transition-transform ${expanded ? "rotate-90" : ""}`}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M6 4l4 4-4 4" />
            </svg>
            {expanded ? "Hide" : "View"} installments
          </button>

          {expanded && (
            <div className="mt-3 overflow-hidden rounded-xl border border-cream/[0.08]">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-cream/[0.08] bg-cream/[0.03]">
                    <th className="px-4 py-2 text-left font-mono text-[0.6rem] uppercase tracking-[0.15em] text-cream/30">#</th>
                    <th className="px-4 py-2 text-left font-mono text-[0.6rem] uppercase tracking-[0.15em] text-cream/30">Due</th>
                    <th className="px-4 py-2 text-left font-mono text-[0.6rem] uppercase tracking-[0.15em] text-cream/30">Amount</th>
                    <th className="px-4 py-2 text-left font-mono text-[0.6rem] uppercase tracking-[0.15em] text-cream/30">Status</th>
                    <th className="px-4 py-2 text-left font-mono text-[0.6rem] uppercase tracking-[0.15em] text-cream/30">Paid on</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cream/[0.05]">
                  {installments.map((item, index) => (
                    <tr key={item.number ?? index} className="hover:bg-cream/[0.02]">
                      <td className="px-4 py-2.5 font-mono text-xs text-cream/40">
                        {String(item.number ?? index + 1).padStart(2, "0")}
                      </td>
                      <td className="px-4 py-2.5 text-cream/70">{fmtDate(item.dueDateStr)}</td>
                      <td className="px-4 py-2.5 font-semibold text-cream/80">
                        {fmtMoney(item.amountMinor, plan.currency)}
                      </td>
                      <td className="px-4 py-2.5">
                        <span className={`${pillBase} ${installmentStatusStyles[item.status] || "bg-cream/[0.08] text-cream/50"}`}>
                          {cap(item.status)}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-cream/40">{item.paidOn ? fmtDate(item.paidOn) : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function DocumentList({ documents }) {
  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2 lg:hidden">
        {documents.map((docItem) => (
          <article key={docItem.id} className={rowCard}>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate font-semibold text-cream">{docItem.name}</p>
                <p className="mt-0.5 text-xs capitalize text-cream/40">{docItem.type}</p>
                {docItem.description && (
                  <p className="mt-1 text-xs text-cream/50 line-clamp-2">{docItem.description}</p>
                )}
              </div>
              {docItem.storagePath && (
                <StorageDownloadButton
                  storagePath={docItem.storagePath}
                  filename={docItem.name}
                  className="shrink-0 rounded-xl border border-cream/[0.15] bg-cream/[0.06] px-3 py-1.5 text-xs font-semibold text-cream/70 transition hover:bg-cream/[0.1]"
                >
                  Download
                </StorageDownloadButton>
              )}
            </div>
          </article>
        ))}
      </div>

      <div className={tableShell}>
        <table className={tableClass}>
          <thead>
            <tr className={tableHeadRow}>
              <th className={tableHeadCell}>Document</th>
              <th className={tableHeadCell}>Type</th>
              <th className={tableHeadCell}>Description</th>
              <th className={tableHeadCell}>Action</th>
            </tr>
          </thead>
          <tbody>
            {documents.map((docItem) => (
              <tr key={docItem.id} className={tableRow}>
                <td className={tableCell}>
                  <p className="font-semibold text-cream">{docItem.name}</p>
                </td>
                <td className={tableCell}>
                  <span className="capitalize text-cream/55">{docItem.type || "Document"}</span>
                </td>
                <td className={tableCell}>
                  <p className="max-w-xl text-sm text-cream/50">
                    {docItem.description || "Shared by your account manager."}
                  </p>
                </td>
                <td className={tableCell}>
                  {docItem.storagePath ? (
                    <StorageDownloadButton
                      storagePath={docItem.storagePath}
                      filename={docItem.name}
                      className="inline-flex rounded-xl border border-cream/[0.15] bg-cream/[0.06] px-3 py-1.5 text-xs font-semibold text-cream/70 transition hover:bg-cream/[0.1]"
                    >
                      Download
                    </StorageDownloadButton>
                  ) : (
                    <span className="text-xs text-cream/30">Unavailable</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

export const useClientPortalPage = () => useOutletContext();
