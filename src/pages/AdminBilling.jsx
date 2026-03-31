import { useMemo, useState } from "react";
import { doc, serverTimestamp, Timestamp, updateDoc } from "firebase/firestore";
import { httpsCallable } from "firebase/functions";
import { useOutletContext } from "react-router-dom";
import Dialog from "../components/Dialog.jsx";
import { db, functions } from "../firebase.js";
import {
  buttonGhost,
  buttonPrimary,
  buttonSubtle,
  cardBase,
  inputBase,
  invoiceStatusStyles,
  invoiceStatuses,
  labelBase,
  pillBase,
  rowCard,
  textareaBase
} from "./adminData";

const defaultCurrency = "ZAR";

const defaultForm = {
  title: "",
  clientId: "",
  projectId: "",
  amount: "",
  status: invoiceStatuses[0],
  dueDate: "",
  note: ""
};

const formatStatus = (s) =>
  String(s || "").replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

const normalizeStatus = (s) => {
  if (!s) return invoiceStatuses[0];
  if (invoiceStatuses.includes(s)) return s;
  const n = String(s).toLowerCase().replace(/\s+/g, "_");
  return invoiceStatuses.includes(n) ? n : invoiceStatuses[0];
};

const parseMinor = (v) => {
  if (!v) return 0;
  const n = Number(String(v).replace(/[^0-9.]/g, ""));
  return Number.isNaN(n) ? 0 : Math.round(n * 100);
};

const formatCurrency = (minor, currency = defaultCurrency) => {
  const amount = (minor || 0) / 100;
  try {
    return new Intl.NumberFormat("en-ZA", { style: "currency", currency }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
};

const formatDate = (v) => {
  if (!v) return "TBD";
  if (typeof v === "string") return v;
  if (typeof v.toDate === "function") return v.toDate().toISOString().slice(0, 10);
  if (typeof v.seconds === "number") return new Date(v.seconds * 1000).toISOString().slice(0, 10);
  return "TBD";
};

const toDateInput = (v) => {
  if (!v) return "";
  if (typeof v === "string") return v;
  if (typeof v.toDate === "function") return v.toDate().toISOString().slice(0, 10);
  if (typeof v.seconds === "number") return new Date(v.seconds * 1000).toISOString().slice(0, 10);
  return "";
};

const buildClientSnapshot = (client) => {
  if (!client) return { name: "Unknown client" };
  const email =
    Array.isArray(client.emails) && client.emails.length > 0 ? client.emails[0] : client.email || "";
  return {
    name: client.name || client.companyName || "Client",
    ...(email && { email }),
    ...(client.taxNumber && { taxNumber: client.taxNumber }),
    ...(client.billingAddress && { billingAddress: client.billingAddress })
  };
};

export default function AdminBilling() {
  const { invoices, projects, clients, orgId } = useOutletContext();
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState(defaultForm);
  const [editingInvoice, setEditingInvoice] = useState(null);
  const [editForm, setEditForm] = useState(defaultForm);
  const hasProjects = projects.length > 0;
  const canCreate = hasProjects && Boolean(orgId);

  const projectLookup = useMemo(
    () => projects.reduce((acc, p) => { acc[p.id] = p; return acc; }, {}),
    [projects]
  );
  const clientLookup = useMemo(
    () => clients.reduce((acc, c) => { acc[c.id] = c; return acc; }, {}),
    [clients]
  );

  const handleChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
  const handleEditChange = (e) => setEditForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!orgId || !form.projectId || !form.clientId || !form.amount.trim()) return;
    try {
      const client = clientLookup[form.clientId];
      const unitPriceMinor = parseMinor(form.amount);
      const lineItem = {
        itemId: null,
        name: form.title.trim() || "Line item",
        description: "",
        quantity: 1,
        unitPriceMinor,
        taxId: null
      };
      const createDraft = httpsCallable(functions, "billingCreateInvoiceDraft");
      await createDraft({
        orgId,
        clientId: form.clientId,
        projectId: form.projectId,
        issueDate: new Date().toISOString(),
        dueDate: form.dueDate || undefined,
        currency: client?.currencyOverride || defaultCurrency,
        lineItems: [lineItem],
        notes: form.note.trim()
      });
      setForm(defaultForm);
      setShowCreate(false);
    } catch (err) {
      console.error("Failed to create invoice:", err);
    }
  };

  const openEdit = (invoice) => {
    const line = Array.isArray(invoice.lineItems) ? invoice.lineItems[0] : null;
    const unitPriceMinor = line?.unitPriceMinor ?? 0;
    setEditingInvoice(invoice);
    setEditForm({
      title: line?.name || invoice.title || "",
      clientId: invoice.clientId || "",
      projectId: invoice.projectId || "",
      amount: unitPriceMinor ? String(unitPriceMinor / 100) : "",
      status: normalizeStatus(invoice.status),
      dueDate: toDateInput(invoice.dueDate),
      note: invoice.notes || invoice.note || ""
    });
  };

  const closeEdit = () => {
    setEditingInvoice(null);
    setEditForm(defaultForm);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editingInvoice || !orgId || !editForm.projectId || !editForm.clientId || !editForm.amount.trim()) return;
    try {
      const client = clientLookup[editForm.clientId];
      const unitPriceMinor = parseMinor(editForm.amount);
      const baseMinor = unitPriceMinor;
      const lineItem = {
        itemId: null,
        name: editForm.title.trim() || "Line item",
        description: "",
        quantity: 1,
        unitPriceMinor,
        taxId: null,
        computed: { baseMinor, discountMinor: 0, netMinor: baseMinor, taxMinor: 0, totalMinor: baseMinor }
      };
      const totals = {
        subtotalMinor: baseMinor,
        discountTotalMinor: 0,
        taxTotalMinor: 0,
        totalMinor: baseMinor
      };
      const dueDateTs =
        editForm.dueDate && !Number.isNaN(new Date(editForm.dueDate).getTime())
          ? Timestamp.fromDate(new Date(editForm.dueDate))
          : null;

      await updateDoc(doc(db, "orgs", orgId, "invoices", editingInvoice.id), {
        status: normalizeStatus(editForm.status),
        clientId: editForm.clientId,
        clientSnapshot: buildClientSnapshot(client),
        currency: client?.currencyOverride || editingInvoice.currency || defaultCurrency,
        dueDate: dueDateTs,
        lineItems: [lineItem],
        totals,
        amountPaidMinor: editingInvoice.amountPaidMinor || 0,
        balanceDueMinor:
          (editingInvoice.amountPaidMinor || 0) > 0
            ? Math.max(0, totals.totalMinor - (editingInvoice.amountPaidMinor || 0))
            : totals.totalMinor,
        notes: editForm.note.trim(),
        projectId: editForm.projectId,
        updatedAt: serverTimestamp()
      });
      closeEdit();
    } catch (err) {
      console.error("Failed to update invoice:", err);
    }
  };

  const InvoiceForm = ({ values, onChange, onSubmit, onCancel, submitLabel }) => (
    <form className="grid gap-4" onSubmit={onSubmit}>
      {(!orgId || !hasProjects) && (
        <p className="rounded-xl border border-cream/[0.1] bg-cream/[0.04] px-3 py-2 text-sm text-cream/45">
          {!orgId ? "Assign to an org to enable billing." : "Create a project first."}
        </p>
      )}
      <label className={labelBase}>
        Invoice title
        <input
          className={inputBase}
          name="title"
          value={values.title}
          onChange={onChange}
          placeholder="Sprint 3 deposit"
          disabled={!canCreate}
        />
      </label>
      <label className={labelBase}>
        Client
        <select
          className={inputBase}
          name="clientId"
          value={values.clientId}
          onChange={onChange}
          required
          disabled={!canCreate}
        >
          <option value="">Select client</option>
          {clients.map((c) => (
            <option key={c.id} value={c.id}>{c.companyName || c.name}</option>
          ))}
        </select>
      </label>
      <label className={labelBase}>
        Project
        <select
          className={inputBase}
          name="projectId"
          value={values.projectId}
          onChange={onChange}
          required
          disabled={!canCreate}
        >
          <option value="">{hasProjects ? "Select project" : "Create a project first"}</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className={labelBase}>
          Amount
          <input
            className={inputBase}
            name="amount"
            value={values.amount}
            onChange={onChange}
            placeholder="R 4 500"
            required
            disabled={!canCreate}
          />
        </label>
        <label className={labelBase}>
          Status
          <select
            className={inputBase}
            name="status"
            value={values.status}
            onChange={onChange}
            disabled={!canCreate}
          >
            {invoiceStatuses.map((s) => (
              <option key={s} value={s}>{formatStatus(s)}</option>
            ))}
          </select>
        </label>
      </div>
      <label className={labelBase}>
        Due date
        <input
          className={inputBase}
          type="date"
          name="dueDate"
          value={values.dueDate}
          onChange={onChange}
          disabled={!canCreate}
        />
      </label>
      <label className={labelBase}>
        Notes
        <textarea
          className={textareaBase}
          name="note"
          value={values.note}
          onChange={onChange}
          placeholder="Internal billing notes"
          disabled={!canCreate}
        />
      </label>
      <div className="flex justify-end gap-3 border-t border-cream/[0.08] pt-4">
        <button type="button" onClick={onCancel} className={buttonGhost}>Cancel</button>
        <button
          className={`${buttonPrimary} ${!canCreate ? "cursor-not-allowed opacity-60" : ""}`}
          type="submit"
          disabled={!canCreate}
        >
          {submitLabel}
        </button>
      </div>
    </form>
  );

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-cream/[0.07] pb-6">
        <div>
          <p className="font-mono text-[0.65rem] uppercase tracking-[0.3em] text-blue">Billing</p>
          <h1 className="mt-1 font-serif text-3xl text-cream">Invoices and payments</h1>
          <p className="mt-1.5 text-sm text-cream/45">
            Track what's sent, what's overdue, and what's been paid.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="rounded-full bg-cream/[0.06] px-3 py-1 text-xs font-semibold text-cream/40">
            {invoices.length} total
          </span>
          <button
            type="button"
            onClick={() => { setForm(defaultForm); setShowCreate(true); }}
            className={buttonPrimary}
            disabled={!canCreate}
          >
            New invoice
          </button>
        </div>
      </div>

      {/* Desktop table */}
      <div className={`${cardBase} hidden md:block`}>
        {invoices.length === 0 ? (
          <p className="text-sm text-cream/40">No invoices yet.</p>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-cream/[0.08]">
                <th className="pb-3 text-left font-mono text-[0.62rem] uppercase tracking-[0.15em] text-cream/35">#</th>
                <th className="pb-3 text-left font-mono text-[0.62rem] uppercase tracking-[0.15em] text-cream/35">Title</th>
                <th className="pb-3 text-left font-mono text-[0.62rem] uppercase tracking-[0.15em] text-cream/35">Client</th>
                <th className="pb-3 text-left font-mono text-[0.62rem] uppercase tracking-[0.15em] text-cream/35">Amount</th>
                <th className="pb-3 text-left font-mono text-[0.62rem] uppercase tracking-[0.15em] text-cream/35">Issued</th>
                <th className="pb-3 text-left font-mono text-[0.62rem] uppercase tracking-[0.15em] text-cream/35">Due</th>
                <th className="pb-3 text-left font-mono text-[0.62rem] uppercase tracking-[0.15em] text-cream/35">Status</th>
                <th className="pb-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-cream/[0.05]">
              {invoices.map((invoice) => {
                const project = projectLookup[invoice.projectId];
                const client = clientLookup[invoice.clientId];
                const statusKey = normalizeStatus(invoice.status);
                const line = Array.isArray(invoice.lineItems) ? invoice.lineItems[0] : null;
                const clientName = client?.companyName || client?.name || invoice.clientSnapshot?.name || "Unknown";
                return (
                  <tr key={invoice.id} className="group">
                    <td className="py-3 pr-4 font-mono text-[0.7rem] text-cream/35">{invoice.invoiceNumber || invoice.id.slice(0, 8)}</td>
                    <td className="py-3 pr-4">
                      <p className="text-sm font-semibold text-cream">{line?.name || "Invoice"}</p>
                      <p className="text-xs text-cream/40">{project?.name || "No project"}</p>
                    </td>
                    <td className="py-3 pr-4 text-sm text-cream/55">{clientName}</td>
                    <td className="py-3 pr-4 text-sm font-semibold text-cream/80">{formatCurrency(invoice.totals?.totalMinor ?? 0, invoice.currency)}</td>
                    <td className="py-3 pr-4 text-sm text-cream/50">{formatDate(invoice.issueDate || invoice.issuedDate)}</td>
                    <td className="py-3 pr-4 text-sm text-cream/50">{formatDate(invoice.dueDate)}</td>
                    <td className="py-3 pr-4">
                      <span className={`${pillBase} ${invoiceStatusStyles[statusKey] || "bg-cream/10 text-cream/60"}`}>
                        {formatStatus(statusKey)}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <button className={buttonSubtle} type="button" onClick={() => openEdit(invoice)}>Edit</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Mobile cards */}
      <div className="md:hidden space-y-3">
        {invoices.length === 0 && (
          <p className="text-sm text-cream/40">No invoices yet.</p>
        )}
        {invoices.map((invoice) => {
          const project = projectLookup[invoice.projectId];
          const client = clientLookup[invoice.clientId];
          const statusKey = normalizeStatus(invoice.status);
          const line = Array.isArray(invoice.lineItems) ? invoice.lineItems[0] : null;
          const clientName = client?.companyName || client?.name || invoice.clientSnapshot?.name || "Unknown";
          return (
            <article
              key={invoice.id}
              className={`${rowCard} cursor-pointer active:scale-[0.99] transition-transform`}
              onClick={() => openEdit(invoice)}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-[0.62rem] uppercase tracking-[0.15em] text-cream/30">
                    {invoice.invoiceNumber || invoice.id.slice(0, 8)}
                  </p>
                  <h4 className="mt-0.5 font-semibold text-cream">{line?.name || "Invoice"}</h4>
                  <p className="mt-0.5 text-xs text-cream/45">{clientName} / {project?.name || "No project"}</p>
                </div>
                <span className={`${pillBase} ${invoiceStatusStyles[statusKey] || "bg-cream/10 text-cream/60"}`}>
                  {formatStatus(statusKey)}
                </span>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-3 text-xs">
                <div>
                  <p className="text-cream/30 uppercase tracking-[0.15em]">Amount</p>
                  <p className="mt-0.5 font-semibold text-cream/80">{formatCurrency(invoice.totals?.totalMinor ?? 0, invoice.currency)}</p>
                </div>
                <div>
                  <p className="text-cream/30 uppercase tracking-[0.15em]">Issued</p>
                  <p className="mt-0.5 font-semibold text-cream/80">{formatDate(invoice.issueDate || invoice.issuedDate)}</p>
                </div>
                <div>
                  <p className="text-cream/30 uppercase tracking-[0.15em]">Due</p>
                  <p className="mt-0.5 font-semibold text-cream/80">{formatDate(invoice.dueDate)}</p>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Create dialog */}
      <Dialog open={showCreate} title="New invoice" onClose={() => setShowCreate(false)}>
        <InvoiceForm
          values={form}
          onChange={handleChange}
          onSubmit={handleSubmit}
          onCancel={() => setShowCreate(false)}
          submitLabel="Create invoice"
        />
      </Dialog>

      {/* Edit dialog */}
      <Dialog open={Boolean(editingInvoice)} title="Edit invoice" onClose={closeEdit}>
        <InvoiceForm
          values={editForm}
          onChange={handleEditChange}
          onSubmit={handleEditSubmit}
          onCancel={closeEdit}
          submitLabel="Save changes"
        />
      </Dialog>
    </div>
  );
}
