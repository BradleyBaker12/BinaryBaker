import { useMemo, useState } from "react";
import { addDoc, collection, doc, serverTimestamp, updateDoc } from "firebase/firestore";
import { httpsCallable } from "firebase/functions";
import { useOutletContext } from "react-router-dom";
import Dialog from "../components/Dialog.jsx";
import { db, functions } from "../firebase.js";

const sendInviteFn = httpsCallable(functions, "clientSendInvite");
import {
  buttonGhost,
  buttonPrimary,
  buttonSubtle,
  cardBase,
  clientStatusStyles,
  clientStatuses,
  inputBase,
  labelBase,
  pillBase,
  rowCard
} from "./adminData";

const defaultForm = { name: "", company: "", email: "", notes: "", status: clientStatuses[0] };
const defaultEditForm = { name: "", company: "", email: "", notes: "", status: clientStatuses[0] };

const formatStatus = (s) =>
  String(s || "").replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

const getPrimaryEmail = (c) =>
  Array.isArray(c.emails) && c.emails.length > 0 ? c.emails[0] : c.email || "";

const getCompany = (c) => c.companyName || c.company || "";

const normalizeStatus = (s) => {
  if (!s) return clientStatuses[0];
  if (clientStatuses.includes(s)) return s;
  const low = String(s).toLowerCase();
  return clientStatuses.includes(low) ? low : clientStatuses[0];
};

export default function AdminClients() {
  const { clients, assignments, orgId } = useOutletContext();
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState(defaultForm);
  const [editingClient, setEditingClient] = useState(null);
  const [editForm, setEditForm] = useState(defaultEditForm);
  const [resetingLink, setResetingLink] = useState(false);
  const [sendingInvite, setSendingInvite] = useState(false);
  const [inviteSent, setInviteSent] = useState(false);
  const canManage = Boolean(orgId);

  const clientProjectCounts = useMemo(() => {
    const counts = {};
    const seen = {};
    assignments.forEach((a) => {
      if (!a.clientId || !a.projectId) return;
      if (!seen[a.clientId]) seen[a.clientId] = new Set();
      if (!seen[a.clientId].has(a.projectId)) {
        seen[a.clientId].add(a.projectId);
        counts[a.clientId] = (counts[a.clientId] || 0) + 1;
      }
    });
    return counts;
  }, [assignments]);

  const handleChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
  const handleEditChange = (e) => setEditForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const name = form.name.trim();
    const email = form.email.trim().toLowerCase();
    if (!name || !email || !orgId) return;
    try {
      const clientRef = await addDoc(collection(db, "orgs", orgId, "clients"), {
        name,
        companyName: form.company.trim() || "",
        contactName: name,
        emails: [email],
        notes: form.notes.trim(),
        status: normalizeStatus(form.status),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      // Auto-send portal invite email
      try {
        await sendInviteFn({ orgId, clientId: clientRef.id });
      } catch (inviteErr) {
        console.error("Failed to send invite email:", inviteErr);
        // Don't block client creation if email fails
      }
      setForm(defaultForm);
      setShowCreate(false);
    } catch (err) {
      console.error("Failed to add client:", err);
    }
  };

  const openEdit = (c) => {
    setEditingClient(c);
    setResetingLink(false);
    setInviteSent(false);
    setEditForm({
      name: c.name || c.contactName || "",
      company: getCompany(c),
      email: getPrimaryEmail(c),
      notes: c.notes || "",
      status: normalizeStatus(c.status)
    });
  };

  const closeEdit = () => {
    setEditingClient(null);
    setEditForm(defaultEditForm);
    setResetingLink(false);
    setInviteSent(false);
  };

  const handleSendInvite = async () => {
    if (!editingClient || !orgId) return;
    setSendingInvite(true);
    setInviteSent(false);
    try {
      await sendInviteFn({ orgId, clientId: editingClient.id });
      setInviteSent(true);
    } catch (err) {
      console.error("Failed to send invite:", err);
    } finally {
      setSendingInvite(false);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    const name = editForm.name.trim();
    const email = editForm.email.trim().toLowerCase(); // lowercase so portal lookup always matches
    if (!name || !email || !editingClient || !orgId) return;
    try {
      await updateDoc(doc(db, "orgs", orgId, "clients", editingClient.id), {
        name,
        companyName: editForm.company.trim() || "",
        contactName: name,
        emails: [email],
        notes: editForm.notes.trim(),
        status: normalizeStatus(editForm.status),
        updatedAt: serverTimestamp()
      });
      closeEdit();
    } catch (err) {
      console.error("Failed to update client:", err);
    }
  };

  const handleResetPortalLink = async () => {
    if (!editingClient || !orgId) return;
    setResetingLink(true);
    try {
      await updateDoc(doc(db, "orgs", orgId, "clients", editingClient.id), {
        linkedUid: null,
        updatedAt: serverTimestamp()
      });
      setEditingClient(prev => ({ ...prev, linkedUid: null }));
    } catch (err) {
      console.error("Failed to reset portal link:", err);
    } finally {
      setResetingLink(false);
    }
  };

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-cream/[0.07] pb-6">
        <div>
          <p className="font-mono text-[0.65rem] uppercase tracking-[0.3em] text-blue">Clients</p>
          <h1 className="mt-1 font-serif text-3xl text-cream">Client directory</h1>
          <p className="mt-1.5 text-sm text-cream/45">
            Manage contacts, company details, and project access.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="rounded-full bg-cream/[0.06] px-3 py-1 text-xs font-semibold text-cream/40">
            {clients.length} clients
          </span>
          <button
            type="button"
            onClick={() => { setForm(defaultForm); setShowCreate(true); }}
            className={buttonPrimary}
            disabled={!canManage}
          >
            New client
          </button>
        </div>
      </div>

      {/* Desktop table */}
      <div className={`${cardBase} hidden md:block`}>
        {clients.length === 0 ? (
          <p className="text-sm text-cream/40">No clients yet.</p>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-cream/[0.08]">
                <th className="pb-3 text-left font-mono text-[0.62rem] uppercase tracking-[0.15em] text-cream/35">Name</th>
                <th className="pb-3 text-left font-mono text-[0.62rem] uppercase tracking-[0.15em] text-cream/35">Company</th>
                <th className="pb-3 text-left font-mono text-[0.62rem] uppercase tracking-[0.15em] text-cream/35">Email</th>
                <th className="pb-3 text-left font-mono text-[0.62rem] uppercase tracking-[0.15em] text-cream/35">Projects</th>
                <th className="pb-3 text-left font-mono text-[0.62rem] uppercase tracking-[0.15em] text-cream/35">Portal</th>
                <th className="pb-3 text-left font-mono text-[0.62rem] uppercase tracking-[0.15em] text-cream/35">Status</th>
                <th className="pb-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-cream/[0.05]">
              {clients.map((c) => {
                const statusKey = normalizeStatus(c.status);
                return (
                  <tr key={c.id} className="group">
                    <td className="py-3 pr-4 text-sm font-semibold text-cream">{c.name}</td>
                    <td className="py-3 pr-4 text-sm text-cream/55">{getCompany(c) || "—"}</td>
                    <td className="py-3 pr-4 font-mono text-[0.72rem] text-cream/40">{getPrimaryEmail(c) || "—"}</td>
                    <td className="py-3 pr-4 text-sm text-cream/55">{clientProjectCounts[c.id] || 0}</td>
                    <td className="py-3 pr-4">
                      {c.linkedUid
                        ? <span className="inline-flex items-center gap-1.5 text-xs text-emerald-400"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />Linked</span>
                        : <span className="inline-flex items-center gap-1.5 text-xs text-cream/30"><span className="h-1.5 w-1.5 rounded-full bg-cream/20" />Not linked</span>}
                    </td>
                    <td className="py-3 pr-4">
                      <span className={`${pillBase} ${clientStatusStyles[statusKey] || "bg-cream/10 text-cream/60"}`}>
                        {formatStatus(statusKey)}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <button className={buttonSubtle} type="button" onClick={() => openEdit(c)}>Edit</button>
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
        {clients.length === 0 && (
          <p className="text-sm text-cream/40">No clients yet.</p>
        )}
        {clients.map((c) => {
          const statusKey = normalizeStatus(c.status);
          return (
            <article
              key={c.id}
              className={`${rowCard} cursor-pointer active:scale-[0.99] transition-transform`}
              onClick={() => openEdit(c)}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h4 className="font-semibold text-cream">{c.name}</h4>
                  <p className="mt-0.5 text-xs text-cream/45">{getCompany(c) || "Independent"}</p>
                  <p className="mt-1.5 font-mono text-[0.62rem] text-cream/30">{getPrimaryEmail(c) || "No email"}</p>
                </div>
                <span className={`${pillBase} ${clientStatusStyles[statusKey] || "bg-cream/10 text-cream/60"}`}>
                  {formatStatus(statusKey)}
                </span>
              </div>
              <div className="mt-3 flex items-center justify-between text-xs text-cream/35">
                <span>{c.notes ? c.notes.slice(0, 40) : "No notes"}</span>
                <span>{clientProjectCounts[c.id] || 0} projects</span>
              </div>
            </article>
          );
        })}
      </div>

      {/* Create dialog */}
      <Dialog open={showCreate} title="Add client" onClose={() => setShowCreate(false)}>
        <form className="grid gap-4" onSubmit={handleSubmit}>
          <label className={labelBase}>
            Full name
            <input
              className={inputBase}
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Jordan Blake"
              required
              disabled={!canManage}
            />
          </label>
          <label className={labelBase}>
            Company
            <input
              className={inputBase}
              name="company"
              value={form.company}
              onChange={handleChange}
              placeholder="Company name"
              disabled={!canManage}
            />
          </label>
          <label className={labelBase}>
            Email address
            <input
              className={inputBase}
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="client@company.com"
              required
              disabled={!canManage}
            />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={labelBase}>
              Notes
              <input
                className={inputBase}
                name="notes"
                value={form.notes}
                onChange={handleChange}
                placeholder="Billing contact, preferences…"
                disabled={!canManage}
              />
            </label>
            <label className={labelBase}>
              Status
              <select
                className={inputBase}
                name="status"
                value={form.status}
                onChange={handleChange}
                disabled={!canManage}
              >
                {clientStatuses.map((s) => (
                  <option key={s} value={s}>{formatStatus(s)}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="flex justify-end gap-3 border-t border-cream/[0.08] pt-4">
            <button type="button" onClick={() => setShowCreate(false)} className={buttonGhost}>
              Cancel
            </button>
            <button
              className={`${buttonPrimary} ${!canManage ? "cursor-not-allowed opacity-60" : ""}`}
              type="submit"
              disabled={!canManage}
            >
              Add client
            </button>
          </div>
        </form>
      </Dialog>

      {/* Edit dialog */}
      <Dialog open={Boolean(editingClient)} title="Edit client" onClose={closeEdit}>
        <form className="grid gap-4" onSubmit={handleEditSubmit}>
          <label className={labelBase}>
            Full name
            <input
              className={inputBase}
              name="name"
              value={editForm.name}
              onChange={handleEditChange}
              required
              disabled={!canManage}
            />
          </label>
          <label className={labelBase}>
            Company
            <input
              className={inputBase}
              name="company"
              value={editForm.company}
              onChange={handleEditChange}
              disabled={!canManage}
            />
          </label>
          <label className={labelBase}>
            Portal login email
            <input
              className={inputBase}
              type="email"
              name="email"
              value={editForm.email}
              onChange={handleEditChange}
              placeholder="Must match their Firebase sign-in email exactly"
              required
              disabled={!canManage}
            />
            <span className="text-[0.68rem] text-cream/35">
              Must match the email they use to sign in. Saved lowercase automatically.
            </span>
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={labelBase}>
              Notes
              <input
                className={inputBase}
                name="notes"
                value={editForm.notes}
                onChange={handleEditChange}
                disabled={!canManage}
              />
            </label>
            <label className={labelBase}>
              Status
              <select
                className={inputBase}
                name="status"
                value={editForm.status}
                onChange={handleEditChange}
                disabled={!canManage}
              >
                {clientStatuses.map((s) => (
                  <option key={s} value={s}>{formatStatus(s)}</option>
                ))}
              </select>
            </label>
          </div>

          {/* Portal access status */}
          <div className="rounded-xl border border-cream/[0.08] bg-cream/[0.03] px-4 py-3 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.15em] text-cream/35">Portal access</p>

            {/* Linked status row */}
            {editingClient?.linkedUid ? (
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  <span className="text-sm text-emerald-400">Account linked</span>
                </div>
                <button
                  type="button"
                  onClick={handleResetPortalLink}
                  disabled={resetingLink || !canManage}
                  className="text-xs text-cream/35 transition hover:text-rose-400 disabled:opacity-40"
                >
                  {resetingLink ? "Resetting…" : "Reset link"}
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-cream/20" />
                <span className="text-sm text-cream/40">Not yet linked</span>
              </div>
            )}

            {/* Invite row */}
            <div className="flex items-center justify-between gap-3 border-t border-cream/[0.07] pt-3">
              <div>
                <p className="text-xs font-medium text-cream/55">
                  {editingClient?.linkedUid ? "Resend portal invite" : "Send portal invite"}
                </p>
                <p className="text-[0.68rem] text-cream/30">
                  Sends a branded email with a 7-day setup link.
                </p>
              </div>
              {inviteSent ? (
                <span className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/[0.08] px-3 py-1.5 text-xs font-semibold text-emerald-400">
                  ✓ Sent
                </span>
              ) : (
                <button
                  type="button"
                  onClick={handleSendInvite}
                  disabled={sendingInvite || !canManage}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-blue/30 bg-blue/[0.1] px-3 py-1.5 text-xs font-semibold text-blue transition hover:bg-blue/[0.18] disabled:opacity-40"
                >
                  {sendingInvite ? "Sending…" : "Send invite"}
                </button>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t border-cream/[0.08] pt-4">
            <button className={buttonGhost} type="button" onClick={closeEdit}>Cancel</button>
            <button
              className={`${buttonPrimary} ${!canManage ? "cursor-not-allowed opacity-60" : ""}`}
              type="submit"
              disabled={!canManage}
            >
              Save changes
            </button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
