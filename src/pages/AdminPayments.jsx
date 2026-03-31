import { useMemo, useState } from "react";
import { addDoc, collection, serverTimestamp, updateDoc, doc } from "firebase/firestore";
import { useOutletContext } from "react-router-dom";
import { db } from "../firebase.js";
import Dialog from "../components/Dialog.jsx";
import { formatMinorAsCurrency, parseAmountToMinor } from "../utils/billing.js";
import {
  buttonGhost,
  buttonPrimary,
  cardBase,
  inputBase,
  pageHeader,
  pageShell,
  pillBase,
  rowCard,
  textareaBase
} from "./adminData.js";
import {
  installmentStatusStyles,
  paymentPlanStatuses,
  paymentPlanStatusStyles
} from "./adminData.js";

// ── Helpers ───────────────────────────────────────────────────────────────────

function fmt(minor) {
  const val = (minor || 0) / 100;
  return "R " + val.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

function addMonths(isoDate, n) {
  const d = new Date(isoDate);
  d.setMonth(d.getMonth() + n);
  return d.toISOString().slice(0, 10);
}

function displayDate(isoDate) {
  if (!isoDate) return "—";
  const [y, m, d] = isoDate.split("-");
  return `${d}/${m}/${y}`;
}

function generateInstallments(startDate, count, amountMinor) {
  return Array.from({ length: count }, (_, i) => ({
    number: i + 1,
    dueDateStr: addMonths(startDate, i),
    amountMinor,
    status: "pending",
    paidOn: null,
    note: ""
  }));
}

function autoRef(plans) {
  const nums = plans
    .map((p) => {
      const m = p.planRef?.match(/PP-(\d+)/);
      return m ? parseInt(m[1], 10) : 0;
    })
    .filter(Boolean);
  const next = nums.length ? Math.max(...nums) + 1 : 1;
  return `PP-${String(next).padStart(3, "0")}`;
}

// ── Stat tile ─────────────────────────────────────────────────────────────────

function StatTile({ label, value, sub }) {
  return (
    <div className={`${cardBase} px-5 py-4`}>
      <p className="font-mono text-[0.6rem] uppercase tracking-[0.25em] text-cream/35">{label}</p>
      <p className="mt-1.5 text-2xl font-bold text-cream">{value}</p>
      {sub && <p className="mt-0.5 text-xs text-cream/40">{sub}</p>}
    </div>
  );
}

// ── Installment row ───────────────────────────────────────────────────────────

function InstallmentRow({ inst, onMarkPaid, onMarkOverdue }) {
  const styles = installmentStatusStyles[inst.status] ?? "bg-ink/5 text-ink/70";
  const isActionable = inst.status !== "paid";

  return (
    <tr className="border-t border-cream/[0.06] text-sm">
      <td className="py-2.5 pl-3 font-mono text-xs text-cream/40">{String(inst.number).padStart(2, "0")}</td>
      <td className="py-2.5 px-3 text-cream/70">{displayDate(inst.dueDateStr)}</td>
      <td className="py-2.5 px-3 text-cream/80">{fmt(inst.amountMinor)}</td>
      <td className="py-2.5 px-3">
        <span className={`${pillBase} ${styles} text-[0.68rem]`}>{inst.status}</span>
      </td>
      <td className="py-2.5 px-3 text-cream/50">{inst.paidOn ? displayDate(inst.paidOn) : "—"}</td>
      <td className="py-2.5 px-3 pr-3">
        {isActionable && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onMarkPaid(inst.number)}
              className="rounded-lg border border-emerald-500/30 bg-emerald-500/[0.08] px-2.5 py-1 text-[0.7rem] font-semibold text-emerald-400 transition hover:bg-emerald-500/[0.14]"
            >
              Mark paid
            </button>
            {inst.status !== "overdue" && (
              <button
                type="button"
                onClick={() => onMarkOverdue(inst.number)}
                className="rounded-lg border border-rose-500/25 bg-rose-500/[0.06] px-2.5 py-1 text-[0.7rem] font-semibold text-rose-400 transition hover:bg-rose-500/[0.12]"
              >
                Overdue
              </button>
            )}
          </div>
        )}
      </td>
    </tr>
  );
}

// ── Plan card ─────────────────────────────────────────────────────────────────

function PlanCard({ plan, clientName, projectName, onMarkPaid, onMarkOverdue, onEdit }) {
  const [expanded, setExpanded] = useState(false);
  const installments = plan.installments ?? [];
  const paidCount = installments.filter((i) => i.status === "paid").length;
  const paidMinor = installments
    .filter((i) => i.status === "paid")
    .reduce((s, i) => s + i.amountMinor, 0);
  const progressPct = installments.length ? Math.round((paidCount / installments.length) * 100) : 0;
  const nextDue = installments.find((i) => i.status === "pending" || i.status === "overdue");
  const overdueCount = installments.filter((i) => i.status === "overdue").length;
  const statusStyles = paymentPlanStatusStyles[plan.status] ?? "bg-ink/5 text-ink/70";

  return (
    <div className={`${cardBase} overflow-hidden`}>
      {/* Header row */}
      <div className="flex flex-wrap items-start justify-between gap-3 px-5 pt-5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[0.65rem] text-cream/35">{plan.planRef}</span>
            <span className={`${pillBase} ${statusStyles} text-[0.68rem]`}>{plan.status}</span>
            {overdueCount > 0 && (
              <span className="rounded-full border border-rose-500/30 bg-rose-500/[0.08] px-2 py-0.5 font-mono text-[0.6rem] text-rose-400">
                {overdueCount} overdue
              </span>
            )}
          </div>
          <p className="mt-1 text-sm font-semibold text-cream">{clientName}</p>
          {projectName && (
            <p className="text-xs text-cream/40">{projectName}</p>
          )}
          {plan.description && (
            <p className="mt-1 text-xs text-cream/55">{plan.description}</p>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => onEdit(plan)}
            className={buttonGhost}
          >
            Edit
          </button>
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className={buttonGhost}
          >
            {expanded ? "Collapse" : "View installments"}
          </button>
        </div>
      </div>

      {/* Amounts + progress */}
      <div className="mt-4 grid grid-cols-2 gap-3 px-5 sm:grid-cols-4">
        <div>
          <p className="text-[0.65rem] text-cream/35">Total</p>
          <p className="text-sm font-semibold text-cream">{fmt(plan.totalAmountMinor)}</p>
        </div>
        <div>
          <p className="text-[0.65rem] text-cream/35">Collected</p>
          <p className="text-sm font-semibold text-emerald-400">{fmt(paidMinor)}</p>
        </div>
        <div>
          <p className="text-[0.65rem] text-cream/35">Outstanding</p>
          <p className="text-sm font-semibold text-cream/70">
            {fmt(plan.totalAmountMinor - paidMinor)}
          </p>
        </div>
        <div>
          <p className="text-[0.65rem] text-cream/35">Next due</p>
          <p className="text-sm font-semibold text-cream/70">
            {nextDue ? displayDate(nextDue.dueDateStr) : "—"}
          </p>
        </div>
      </div>

      {/* Progress bar */}
      <div className="mt-4 px-5">
        <div className="flex items-center justify-between text-[0.65rem] text-cream/35">
          <span>{paidCount} of {installments.length} installments paid</span>
          <span>{progressPct}%</span>
        </div>
        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-cream/[0.08]">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Installments table */}
      {expanded && (
        <div className="mt-5 border-t border-cream/[0.07]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px]">
              <thead>
                <tr className="text-left">
                  <th className="py-2.5 pl-3 font-mono text-[0.6rem] uppercase tracking-wider text-cream/30">#</th>
                  <th className="py-2.5 px-3 font-mono text-[0.6rem] uppercase tracking-wider text-cream/30">Due date</th>
                  <th className="py-2.5 px-3 font-mono text-[0.6rem] uppercase tracking-wider text-cream/30">Amount</th>
                  <th className="py-2.5 px-3 font-mono text-[0.6rem] uppercase tracking-wider text-cream/30">Status</th>
                  <th className="py-2.5 px-3 font-mono text-[0.6rem] uppercase tracking-wider text-cream/30">Paid on</th>
                  <th className="py-2.5 px-3 pr-3 font-mono text-[0.6rem] uppercase tracking-wider text-cream/30">Actions</th>
                </tr>
              </thead>
              <tbody>
                {installments.map((inst) => (
                  <InstallmentRow
                    key={inst.number}
                    inst={inst}
                    onMarkPaid={(n) => onMarkPaid(plan.id, n)}
                    onMarkOverdue={(n) => onMarkOverdue(plan.id, n)}
                  />
                ))}
              </tbody>
            </table>
          </div>
          {plan.notes && (
            <p className="border-t border-cream/[0.06] px-5 py-3 text-xs text-cream/40">
              <span className="font-semibold text-cream/55">Notes: </span>{plan.notes}
            </p>
          )}
        </div>
      )}

      <div className="h-5" />
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────

const EMPTY_FORM = {
  clientId: "",
  projectId: "",
  description: "",
  quoteAmount: "",
  extraCharges: "",
  totalInstallments: "",
  startDate: today(),
  notes: "",
  status: "active"
};

export default function AdminPayments() {
  const { orgId, clients, assignments, projects, paymentPlans } = useOutletContext();

  const [showCreate, setShowCreate] = useState(false);
  const [editPlan, setEditPlan] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // ── Derived data ─────────────────────────────────────────────────────────

  const clientMap = useMemo(
    () => Object.fromEntries(clients.map((c) => [c.id, c])),
    [clients]
  );

  const projectMap = useMemo(
    () => Object.fromEntries(projects.map((p) => [p.id, p])),
    [projects]
  );

  // Projects assigned to the selected client
  const clientProjects = useMemo(() => {
    if (!form.clientId) return [];
    const assignedIds = assignments
      .filter((a) => a.clientId === form.clientId)
      .map((a) => a.projectId);
    return projects.filter((p) => assignedIds.includes(p.id));
  }, [form.clientId, assignments, projects]);

  // Computed totals from form
  const quoteMinor = parseAmountToMinor(form.quoteAmount);
  const extraMinor = parseAmountToMinor(form.extraCharges || "0");
  const totalMinor = quoteMinor + extraMinor;
  const numInstallments = parseInt(form.totalInstallments, 10) || 0;
  const installmentMinor = numInstallments > 0 ? Math.round(totalMinor / numInstallments) : 0;
  const remainder = numInstallments > 0 ? totalMinor - installmentMinor * numInstallments : 0;

  // ── Stats ─────────────────────────────────────────────────────────────────

  const stats = useMemo(() => {
    const activePlans = paymentPlans.filter((p) => p.status === "active");
    const monthKey = new Date().toISOString().slice(0, 7); // "YYYY-MM"

    let outstanding = 0;
    let collectedThisMonth = 0;
    let overdueCount = 0;

    for (const plan of paymentPlans) {
      for (const inst of plan.installments ?? []) {
        if (inst.status === "paid") {
          if (inst.paidOn?.startsWith(monthKey)) {
            collectedThisMonth += inst.amountMinor;
          }
        } else {
          if (plan.status === "active") outstanding += inst.amountMinor;
          if (inst.status === "overdue") overdueCount += 1;
        }
      }
    }

    return { activePlans: activePlans.length, outstanding, collectedThisMonth, overdueCount };
  }, [paymentPlans]);

  // ── Handlers ──────────────────────────────────────────────────────────────

  function openCreate() {
    setForm(EMPTY_FORM);
    setError("");
    setShowCreate(true);
  }

  function openEdit(plan) {
    setEditPlan(plan);
    setError("");
  }

  async function handleCreate(e) {
    e.preventDefault();
    if (!form.clientId) { setError("Select a client."); return; }
    if (!totalMinor) { setError("Enter a quote amount."); return; }
    if (!numInstallments || numInstallments < 1) { setError("Enter number of installments."); return; }
    if (!form.startDate) { setError("Enter a start date."); return; }

    setSaving(true);
    setError("");
    try {
      const installments = generateInstallments(form.startDate, numInstallments, installmentMinor);
      // Adjust last installment for any rounding remainder
      if (remainder !== 0 && installments.length > 0) {
        installments[installments.length - 1].amountMinor += remainder;
      }

      await addDoc(collection(db, "orgs", orgId, "paymentPlans"), {
        planRef: autoRef(paymentPlans),
        clientId: form.clientId,
        projectId: form.projectId || null,
        description: form.description.trim(),
        quoteAmountMinor: quoteMinor,
        extraChargesMinor: extraMinor,
        totalAmountMinor: totalMinor,
        installmentAmountMinor: installmentMinor,
        totalInstallments: numInstallments,
        status: "active",
        notes: form.notes.trim(),
        startDate: form.startDate,
        installments,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      setShowCreate(false);
    } catch (err) {
      console.error("[AdminPayments] create error", err);
      setError(`Save failed: ${err?.code ?? err?.message ?? "unknown error"}`);
    } finally {
      setSaving(false);
    }
  }

  async function handleEditSave(e) {
    e.preventDefault();
    if (!editPlan) return;
    setSaving(true);
    setError("");
    try {
      await updateDoc(doc(db, "orgs", orgId, "paymentPlans", editPlan.id), {
        status: editPlan.status,
        notes: editPlan.notes ?? "",
        updatedAt: serverTimestamp()
      });
      setEditPlan(null);
    } catch (err) {
      console.error("[AdminPayments] update error", err);
      setError(`Update failed: ${err?.code ?? err?.message ?? "unknown error"}`);
    } finally {
      setSaving(false);
    }
  }

  async function handleMarkPaid(planId, installmentNumber) {
    const plan = paymentPlans.find((p) => p.id === planId);
    if (!plan) return;
    const updated = plan.installments.map((inst) =>
      inst.number === installmentNumber
        ? { ...inst, status: "paid", paidOn: today() }
        : inst
    );
    const allPaid = updated.every((i) => i.status === "paid");
    await updateDoc(doc(db, "orgs", orgId, "paymentPlans", planId), {
      installments: updated,
      ...(allPaid ? { status: "completed" } : {}),
      updatedAt: serverTimestamp()
    });
  }

  async function handleMarkOverdue(planId, installmentNumber) {
    const plan = paymentPlans.find((p) => p.id === planId);
    if (!plan) return;
    const updated = plan.installments.map((inst) =>
      inst.number === installmentNumber ? { ...inst, status: "overdue" } : inst
    );
    await updateDoc(doc(db, "orgs", orgId, "paymentPlans", planId), {
      installments: updated,
      updatedAt: serverTimestamp()
    });
  }

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className={pageShell}>
      {/* Page header */}
      <div className={`${pageHeader} flex items-center justify-between`}>
        <div>
          <h1 className="text-xl font-bold text-cream">Payment Plans</h1>
          <p className="mt-0.5 text-sm text-cream/40">Track monthly repayment schedules per client</p>
        </div>
        <button type="button" onClick={openCreate} className={buttonPrimary}>
          New plan
        </button>
      </div>

      {/* Stats */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatTile label="Active plans" value={stats.activePlans} />
        <StatTile
          label="Outstanding"
          value={fmt(stats.outstanding)}
          sub="across active plans"
        />
        <StatTile
          label="Collected this month"
          value={fmt(stats.collectedThisMonth)}
        />
        <StatTile
          label="Overdue installments"
          value={stats.overdueCount}
          sub={stats.overdueCount > 0 ? "action required" : "all clear"}
        />
      </div>

      {/* Plans list */}
      <div className="mt-8 space-y-4">
        {paymentPlans.length === 0 && (
          <div className={`${cardBase} px-6 py-12 text-center`}>
            <p className="text-sm text-cream/40">No payment plans yet.</p>
            <button
              type="button"
              onClick={openCreate}
              className="mt-3 text-sm font-semibold text-blue transition hover:text-blue/80"
            >
              Create the first plan →
            </button>
          </div>
        )}
        {paymentPlans.map((plan) => (
          <PlanCard
            key={plan.id}
            plan={plan}
            clientName={clientMap[plan.clientId]?.name ?? clientMap[plan.clientId]?.companyName ?? "Unknown client"}
            projectName={plan.projectId ? (projectMap[plan.projectId]?.name ?? null) : null}
            onMarkPaid={handleMarkPaid}
            onMarkOverdue={handleMarkOverdue}
            onEdit={openEdit}
          />
        ))}
      </div>

      {/* ── Create dialog ── */}
      <Dialog open={showCreate} title="New payment plan" onClose={() => setShowCreate(false)}>
        <form onSubmit={handleCreate} className="space-y-5">

          {/* Row 1 — Client + Project */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="grid gap-1.5">
              <label className="text-sm font-medium text-cream/60">
                Client <span className="text-rose-400">*</span>
              </label>
              <select
                className={`${inputBase} appearance-none bg-[#0d1420]`}
                value={form.clientId}
                onChange={(e) => setForm((f) => ({ ...f, clientId: e.target.value, projectId: "" }))}
                required
              >
                <option value="">Select client…</option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>{c.name || c.companyName}</option>
                ))}
              </select>
            </div>

            <div className="grid gap-1.5">
              <label className="text-sm font-medium text-cream/60">Project (optional)</label>
              <select
                className={`${inputBase} appearance-none bg-[#0d1420] disabled:opacity-40`}
                value={form.projectId}
                onChange={(e) => setForm((f) => ({ ...f, projectId: e.target.value }))}
                disabled={!form.clientId}
              >
                <option value="">None</option>
                {clientProjects.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Row 2 — Description */}
          <div className="grid gap-1.5">
            <label className="text-sm font-medium text-cream/60">Description</label>
            <input
              className={inputBase}
              placeholder="e.g. Website + POS System development"
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            />
          </div>

          {/* Row 3 — Amounts */}
          <div className="grid grid-cols-3 gap-4">
            <div className="grid gap-1.5">
              <label className="text-sm font-medium text-cream/60">
                Quote amount (R) <span className="text-rose-400">*</span>
              </label>
              <input
                className={inputBase}
                placeholder="9000"
                value={form.quoteAmount}
                onChange={(e) => setForm((f) => ({ ...f, quoteAmount: e.target.value }))}
                required
              />
            </div>
            <div className="grid gap-1.5">
              <label className="text-sm font-medium text-cream/60">Extra charges (R)</label>
              <input
                className={inputBase}
                placeholder="0"
                value={form.extraCharges}
                onChange={(e) => setForm((f) => ({ ...f, extraCharges: e.target.value }))}
              />
            </div>
            <div className="grid gap-1.5">
              <label className="text-sm font-medium text-cream/60">Total</label>
              <input
                className={`${inputBase} cursor-default opacity-60`}
                readOnly
                value={totalMinor ? fmt(totalMinor) : "—"}
              />
            </div>
          </div>

          {/* Row 4 — Installments */}
          <div className="grid grid-cols-3 gap-4">
            <div className="grid gap-1.5">
              <label className="text-sm font-medium text-cream/60">
                Installments <span className="text-rose-400">*</span>
              </label>
              <input
                className={inputBase}
                type="number"
                min="1"
                placeholder="15"
                value={form.totalInstallments}
                onChange={(e) => setForm((f) => ({ ...f, totalInstallments: e.target.value }))}
                required
              />
            </div>
            <div className="grid gap-1.5">
              <label className="text-sm font-medium text-cream/60">Per installment</label>
              <input
                className={`${inputBase} cursor-default opacity-60`}
                readOnly
                value={installmentMinor ? fmt(installmentMinor) : "—"}
              />
            </div>
            <div className="grid gap-1.5">
              <label className="text-sm font-medium text-cream/60">
                Start date <span className="text-rose-400">*</span>
              </label>
              <input
                className={inputBase}
                type="date"
                value={form.startDate}
                onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))}
                required
              />
            </div>
          </div>

          {remainder !== 0 && numInstallments > 0 && totalMinor > 0 && (
            <p className="rounded-lg border border-amber-500/20 bg-amber-500/[0.06] px-3 py-2 text-xs text-amber-400">
              Last installment adjusted to {fmt(installmentMinor + remainder)} to cover rounding difference.
            </p>
          )}

          {/* Row 5 — Notes */}
          <div className="grid gap-1.5">
            <label className="text-sm font-medium text-cream/60">Notes</label>
            <textarea
              className={textareaBase}
              rows={2}
              placeholder="Any additional notes…"
              value={form.notes}
              onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
            />
          </div>

          {error && <p className="text-sm text-rose-400">{error}</p>}

          <div className="flex justify-end gap-3 border-t border-cream/[0.08] pt-4">
            <button type="button" onClick={() => setShowCreate(false)} className={buttonGhost}>
              Cancel
            </button>
            <button type="submit" disabled={saving} className={buttonPrimary}>
              {saving ? "Saving…" : "Create plan"}
            </button>
          </div>
        </form>
      </Dialog>

      {/* ── Edit dialog ── */}
      <Dialog open={!!editPlan} title={`Edit — ${editPlan?.planRef}`} onClose={() => setEditPlan(null)}>
        {editPlan && (
          <form onSubmit={handleEditSave} className="space-y-4">
            <div className="grid gap-1.5">
              <label className="text-sm font-medium text-cream/60">Status</label>
              <select
                className={`${inputBase} appearance-none bg-[#0d1420]`}
                value={editPlan.status}
                onChange={(e) => setEditPlan((p) => ({ ...p, status: e.target.value }))}
              >
                {paymentPlanStatuses.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div className="grid gap-1.5">
              <label className="text-sm font-medium text-cream/60">Notes</label>
              <textarea
                className={textareaBase}
                rows={3}
                value={editPlan.notes ?? ""}
                onChange={(e) => setEditPlan((p) => ({ ...p, notes: e.target.value }))}
              />
            </div>

            {/* Read-only summary */}
            <div className={`${rowCard} grid grid-cols-2 gap-3 p-4 text-xs`}>
              <div>
                <p className="text-cream/35">Total amount</p>
                <p className="font-semibold text-cream">{fmt(editPlan.totalAmountMinor)}</p>
              </div>
              <div>
                <p className="text-cream/35">Installments</p>
                <p className="font-semibold text-cream">{editPlan.totalInstallments} × {fmt(editPlan.installmentAmountMinor)}</p>
              </div>
              <div>
                <p className="text-cream/35">Original quote</p>
                <p className="font-semibold text-cream">{fmt(editPlan.quoteAmountMinor)}</p>
              </div>
              <div>
                <p className="text-cream/35">Extra charges</p>
                <p className="font-semibold text-cream">{fmt(editPlan.extraChargesMinor)}</p>
              </div>
            </div>
            <p className="text-[0.7rem] text-cream/30">Amounts and schedule are locked after creation.</p>

            {error && <p className="text-sm text-rose-400">{error}</p>}

            <div className="flex justify-end gap-3 border-t border-cream/[0.08] pt-4">
              <button type="button" onClick={() => setEditPlan(null)} className={buttonGhost}>
                Cancel
              </button>
              <button type="submit" disabled={saving} className={buttonPrimary}>
                {saving ? "Saving…" : "Save changes"}
              </button>
            </div>
          </form>
        )}
      </Dialog>
    </div>
  );
}
