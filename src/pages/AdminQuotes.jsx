import { useEffect, useMemo, useState } from "react";
import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc
} from "firebase/firestore";
import { useOutletContext } from "react-router-dom";
import Dialog from "../components/Dialog.jsx";
import { db } from "../firebase.js";
import {
  buildClientSnapshot,
  computeLineItem,
  computeTotals,
  formatMinorAsCurrency,
  parseAmountToMinor
} from "../utils/billing.js";
import {
  buttonGhost,
  buttonPrimary,
  buttonSubtle,
  cardBase,
  inputBase,
  labelBase,
  pillBase,
  quoteStatusStyles,
  quoteStatuses,
  rowCard,
  textareaBase
} from "./adminData";

const defaultCurrency = "ZAR";

const emptyLine = () => ({
  _key: Math.random().toString(36).slice(2),
  name: "",
  description: "",
  quantity: "1",
  unitPrice: ""
});

const defaultForm = { clientId: "", currency: defaultCurrency, expiryDate: "", notes: "" };

const formatTs = (v) => {
  if (!v) return "—";
  if (typeof v?.toDate === "function") return v.toDate().toLocaleDateString();
  if (typeof v?.seconds === "number") return new Date(v.seconds * 1000).toLocaleDateString();
  return "—";
};

export default function AdminQuotes() {
  const { orgId, clients } = useOutletContext();
  const [quotes, setQuotes] = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState(defaultForm);
  const [lineItems, setLineItems] = useState([emptyLine()]);
  const [saving, setSaving] = useState(false);
  const [editingQuote, setEditingQuote] = useState(null);
  const [editStatus, setEditStatus] = useState("draft");
  const [convertingId, setConvertingId] = useState("");
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  useEffect(() => {
    if (!orgId) { setQuotes([]); return; }
    const q = query(collection(db, "orgs", orgId, "estimates"), orderBy("createdAt", "desc"));
    return onSnapshot(
      q,
      (snap) => setQuotes(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      (err) => console.error("[AdminQuotes]", err)
    );
  }, [orgId]);

  const clientLookup = useMemo(
    () => clients.reduce((acc, c) => { acc[c.id] = c; return acc; }, {}),
    [clients]
  );

  const handleFormChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
  const handleLineChange = (key, field, value) =>
    setLineItems((p) => p.map((li) => (li._key === key ? { ...li, [field]: value } : li)));
  const addLine = () => setLineItems((p) => [...p, emptyLine()]);
  const removeLine = (key) =>
    setLineItems((p) => (p.length > 1 ? p.filter((li) => li._key !== key) : p));

  const computedLines = useMemo(() => lineItems.map(computeLineItem), [lineItems]);
  const totals = useMemo(() => computeTotals(computedLines), [computedLines]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!orgId) return;
    setSaving(true);
    setFeedback({ type: "", message: "" });
    try {
      const client = clientLookup[form.clientId] || null;
      const expiryDate = form.expiryDate ? Timestamp.fromDate(new Date(form.expiryDate)) : null;
      const finalLines = computedLines.map(({ _key, unitPrice, ...li }) => li);
      await addDoc(collection(db, "orgs", orgId, "estimates"), {
        quoteNumber: "",
        status: "draft",
        clientId: form.clientId || "",
        clientSnapshot: buildClientSnapshot(client),
        currency: form.currency || defaultCurrency,
        issueDate: Timestamp.now(),
        expiryDate,
        lineItems: finalLines,
        totals,
        notes: form.notes.trim(),
        convertedInvoiceId: null,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      setForm(defaultForm);
      setLineItems([emptyLine()]);
      setShowCreate(false);
      setFeedback({ type: "success", message: "Quote created as draft." });
    } catch {
      setFeedback({ type: "error", message: "Failed to create quote." });
    } finally {
      setSaving(false);
    }
  };

  const openEdit = (quote) => {
    setEditingQuote(quote);
    setEditStatus(quote.status || "draft");
    setFeedback({ type: "", message: "" });
  };

  const closeEdit = () => {
    setEditingQuote(null);
    setEditStatus("draft");
  };

  const handleStatusSave = async () => {
    if (!editingQuote || !orgId) return;
    try {
      await updateDoc(doc(db, "orgs", orgId, "estimates", editingQuote.id), {
        status: editStatus,
        updatedAt: serverTimestamp()
      });
      setFeedback({ type: "success", message: "Status updated." });
      closeEdit();
    } catch {
      setFeedback({ type: "error", message: "Failed to update." });
    }
  };

  const handleConvertToInvoice = async (quote) => {
    if (!orgId || convertingId) return;
    setConvertingId(quote.id);
    setFeedback({ type: "", message: "" });
    try {
      const invoiceRef = await addDoc(collection(db, "orgs", orgId, "invoices"), {
        invoiceNumber: "",
        status: "draft",
        clientId: quote.clientId || "",
        clientSnapshot: quote.clientSnapshot || {},
        currency: quote.currency || defaultCurrency,
        issueDate: Timestamp.now(),
        dueDate: quote.expiryDate || null,
        lineItems: quote.lineItems || [],
        totals: quote.totals || {},
        amountPaidMinor: 0,
        balanceDueMinor: quote.totals?.totalMinor || 0,
        notes: quote.notes || "",
        sourceEstimateId: quote.id,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      await updateDoc(doc(db, "orgs", orgId, "estimates", quote.id), {
        status: "converted",
        convertedInvoiceId: invoiceRef.id,
        updatedAt: serverTimestamp()
      });
      setFeedback({ type: "success", message: "Quote converted to invoice draft." });
    } catch {
      setFeedback({ type: "error", message: "Failed to convert." });
    } finally {
      setConvertingId("");
    }
  };

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-cream/[0.07] pb-6">
        <div>
          <p className="font-mono text-[0.65rem] uppercase tracking-[0.3em] text-blue">Quotes</p>
          <h1 className="mt-1 font-serif text-3xl text-cream">Create and manage quotes</h1>
          <p className="mt-1.5 text-sm text-cream/45">
            Draft proposals, send for acceptance, and convert to invoices.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="rounded-full bg-cream/[0.06] px-3 py-1 text-xs font-semibold text-cream/40">
            {quotes.length} total
          </span>
          <button
            type="button"
            onClick={() => { setForm(defaultForm); setLineItems([emptyLine()]); setShowCreate(true); }}
            className={buttonPrimary}
          >
            New quote
          </button>
        </div>
      </div>

      {feedback.message && (
        <p
          className={`rounded-xl px-4 py-3 text-sm ${
            feedback.type === "error"
              ? "border border-rose-500/30 bg-rose-500/[0.08] text-rose-400"
              : "border border-emerald-500/30 bg-emerald-500/[0.08] text-emerald-400"
          }`}
        >
          {feedback.message}
        </p>
      )}

      {/* Desktop table */}
      <div className={`${cardBase} hidden md:block`}>
        {quotes.length === 0 ? (
          <p className="text-sm text-cream/40">No quotes yet.</p>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-cream/[0.08]">
                <th className="pb-3 text-left font-mono text-[0.62rem] uppercase tracking-[0.15em] text-cream/35">Client</th>
                <th className="pb-3 text-left font-mono text-[0.62rem] uppercase tracking-[0.15em] text-cream/35">Total</th>
                <th className="pb-3 text-left font-mono text-[0.62rem] uppercase tracking-[0.15em] text-cream/35">Issued</th>
                <th className="pb-3 text-left font-mono text-[0.62rem] uppercase tracking-[0.15em] text-cream/35">Expires</th>
                <th className="pb-3 text-left font-mono text-[0.62rem] uppercase tracking-[0.15em] text-cream/35">Status</th>
                <th className="pb-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-cream/[0.05]">
              {quotes.map((quote) => {
                const client = clientLookup[quote.clientId];
                return (
                  <tr key={quote.id} className="group">
                    <td className="py-3 pr-4 text-sm text-cream/80">
                      {client?.companyName || client?.name || quote.clientSnapshot?.name || "No client"}
                    </td>
                    <td className="py-3 pr-4 text-sm font-semibold text-cream/80">
                      {formatMinorAsCurrency(quote.totals?.totalMinor, quote.currency)}
                    </td>
                    <td className="py-3 pr-4 text-sm text-cream/50">{formatTs(quote.issueDate)}</td>
                    <td className="py-3 pr-4 text-sm text-cream/50">{quote.expiryDate ? formatTs(quote.expiryDate) : "—"}</td>
                    <td className="py-3 pr-4">
                      <span className={`${pillBase} ${quoteStatusStyles[quote.status] || "bg-cream/10 text-cream/60"}`}>
                        {quote.status}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button className={buttonSubtle} type="button" onClick={() => openEdit(quote)}>Status</button>
                        {quote.status !== "converted" && (
                          <button
                            className={`${buttonSubtle} ${convertingId === quote.id ? "opacity-50" : ""}`}
                            type="button"
                            disabled={!!convertingId}
                            onClick={() => handleConvertToInvoice(quote)}
                          >
                            {convertingId === quote.id ? "Converting…" : "→ Invoice"}
                          </button>
                        )}
                      </div>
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
        {quotes.length === 0 && (
          <p className="text-sm text-cream/40">No quotes yet.</p>
        )}
        {quotes.map((quote) => {
          const client = clientLookup[quote.clientId];
          return (
            <article
              key={quote.id}
              className={`${rowCard} cursor-pointer active:scale-[0.99] transition-transform`}
              onClick={() => openEdit(quote)}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-[0.62rem] uppercase tracking-[0.15em] text-cream/35">
                    {client?.companyName || client?.name || quote.clientSnapshot?.name || "No client"}
                  </p>
                  <p className="mt-0.5 font-semibold text-cream">
                    {formatMinorAsCurrency(quote.totals?.totalMinor, quote.currency)}
                  </p>
                  <p className="mt-0.5 text-xs text-cream/40">
                    Issued {formatTs(quote.issueDate)}
                    {quote.expiryDate ? ` · Exp ${formatTs(quote.expiryDate)}` : ""}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className={`${pillBase} ${quoteStatusStyles[quote.status] || "bg-cream/10 text-cream/60"}`}>
                    {quote.status}
                  </span>
                  {quote.status !== "converted" && (
                    <button
                      className={`${buttonSubtle} ${convertingId === quote.id ? "opacity-50" : ""}`}
                      type="button"
                      disabled={!!convertingId}
                      onClick={(e) => { e.stopPropagation(); handleConvertToInvoice(quote); }}
                    >
                      {convertingId === quote.id ? "Converting…" : "→ Invoice"}
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Create dialog */}
      <Dialog open={showCreate} title="New quote" onClose={() => setShowCreate(false)}>
        <form className="grid gap-4" onSubmit={handleSubmit}>
          <label className={labelBase}>
            Client
            <select
              className={inputBase}
              name="clientId"
              value={form.clientId}
              onChange={handleFormChange}
            >
              <option value="">Select client</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>{c.companyName || c.name}</option>
              ))}
            </select>
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={labelBase}>
              Currency
              <input
                className={inputBase}
                name="currency"
                value={form.currency}
                onChange={handleFormChange}
                placeholder="ZAR"
              />
            </label>
            <label className={labelBase}>
              Expiry date
              <input
                className={inputBase}
                type="date"
                name="expiryDate"
                value={form.expiryDate}
                onChange={handleFormChange}
              />
            </label>
          </div>

          {/* Line items */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-medium text-cream/60">Line items</span>
              <button
                type="button"
                className="text-xs font-semibold text-blue hover:underline underline-offset-2"
                onClick={addLine}
              >
                + Add line
              </button>
            </div>
            <div className="space-y-2.5">
              {lineItems.map((li) => (
                <div
                  key={li._key}
                  className="grid gap-2 rounded-xl border border-cream/[0.09] bg-cream/[0.03] p-3"
                >
                  <input
                    className={inputBase}
                    placeholder="Description"
                    value={li.name}
                    onChange={(e) => handleLineChange(li._key, "name", e.target.value)}
                  />
                  <div className="grid grid-cols-[1fr_1fr_auto] gap-2">
                    <input
                      className={inputBase}
                      type="number"
                      placeholder="Qty"
                      min="1"
                      value={li.quantity}
                      onChange={(e) => handleLineChange(li._key, "quantity", e.target.value)}
                    />
                    <input
                      className={inputBase}
                      placeholder="Unit price"
                      value={li.unitPrice}
                      onChange={(e) => handleLineChange(li._key, "unitPrice", e.target.value)}
                    />
                    <button
                      type="button"
                      className="px-2 text-cream/30 hover:text-rose-400 transition"
                      onClick={() => removeLine(li._key)}
                    >
                      ×
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-2.5 flex justify-end">
              <span className="text-sm font-semibold text-cream/70">
                Total: {formatMinorAsCurrency(totals.totalMinor, form.currency || defaultCurrency)}
              </span>
            </div>
          </div>

          <label className={labelBase}>
            Notes
            <textarea
              className={textareaBase}
              name="notes"
              value={form.notes}
              onChange={handleFormChange}
              placeholder="Terms, scope notes, validity period…"
            />
          </label>

          <div className="flex justify-end gap-3 border-t border-cream/[0.08] pt-4">
            <button type="button" onClick={() => setShowCreate(false)} className={buttonGhost}>
              Cancel
            </button>
            <button
              className={`${buttonPrimary} ${saving ? "cursor-not-allowed opacity-60" : ""}`}
              type="submit"
              disabled={saving}
            >
              {saving ? "Saving…" : "Create quote draft"}
            </button>
          </div>
        </form>
      </Dialog>

      {/* Edit status dialog */}
      <Dialog open={Boolean(editingQuote)} title="Update quote status" onClose={closeEdit}>
        <div className="grid gap-4">
          <label className={labelBase}>
            Status
            <select
              className={inputBase}
              value={editStatus}
              onChange={(e) => setEditStatus(e.target.value)}
            >
              {quoteStatuses.map((s) => (
                <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
              ))}
            </select>
          </label>
          <div className="flex justify-end gap-3 border-t border-cream/[0.08] pt-4">
            <button className={buttonGhost} type="button" onClick={closeEdit}>Cancel</button>
            <button className={buttonPrimary} type="button" onClick={handleStatusSave}>Save</button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
