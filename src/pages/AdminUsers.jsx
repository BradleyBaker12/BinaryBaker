import { useEffect, useMemo, useState } from "react";
import {
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc
} from "firebase/firestore";
import { useOutletContext } from "react-router-dom";
import Dialog from "../components/Dialog.jsx";
import { db } from "../firebase.js";
import {
  buttonGhost,
  buttonPrimary,
  buttonSubtle,
  cardBase,
  inputBase,
  labelBase,
  pillBase,
  rowCard,
  staffMemberStatusStyles,
  staffMemberStatuses,
  staffRoleStyles
} from "./adminData";
import {
  canEditStaffMember,
  getAssignableStaffRoles,
  isOrgAdminRole
} from "../utils/roles.js";

const defaultInviteForm = { email: "", displayName: "", role: "viewer" };
const defaultEditForm = { role: "viewer", status: "active" };

const formatRole = (r) =>
  String(r || "").replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

const toTimestampMillis = (value) => {
  if (typeof value?.toMillis === "function") return value.toMillis();
  if (typeof value?.seconds === "number") return value.seconds * 1000;
  return 0;
};

export default function AdminUsers() {
  const { orgId, orgRole } = useOutletContext();
  const canManageTeam = isOrgAdminRole(orgRole);
  const assignableRoles = useMemo(() => getAssignableStaffRoles(orgRole), [orgRole]);
  const [memberRecords, setMemberRecords] = useState([]);
  const [inviteRecords, setInviteRecords] = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [inviteForm, setInviteForm] = useState(defaultInviteForm);
  const [inviting, setInviting] = useState(false);
  const [editingMember, setEditingMember] = useState(null);
  const [editForm, setEditForm] = useState(defaultEditForm);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  const members = useMemo(() => (
    [
      ...memberRecords.map((record) => ({ ...record, recordType: "member" })),
      ...inviteRecords
        .filter((record) => record.status !== "claimed")
        .map((record) => ({ ...record, recordType: "invite" }))
    ].sort((a, b) => toTimestampMillis(b.createdAt) - toTimestampMillis(a.createdAt))
  ), [inviteRecords, memberRecords]);

  useEffect(() => {
    if (!orgId) {
      setMemberRecords([]);
      setInviteRecords([]);
      return;
    }

    const membersQuery = query(collection(db, "orgs", orgId, "members"), orderBy("createdAt", "desc"));
    const invitesQuery = query(collection(db, "orgs", orgId, "staffInvites"), orderBy("createdAt", "desc"));

    const unsubMembers = onSnapshot(
      membersQuery,
      (snap) => setMemberRecords(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      (err) => console.error("[AdminUsers:members]", err)
    );

    const unsubInvites = onSnapshot(
      invitesQuery,
      (snap) => setInviteRecords(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      (err) => console.error("[AdminUsers:invites]", err)
    );

    return () => {
      unsubMembers();
      unsubInvites();
    };
  }, [orgId]);

  const handleInviteChange = (e) =>
    setInviteForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleInviteSubmit = async (e) => {
    e.preventDefault();
    if (!orgId || !canManageTeam) return;
    const email = inviteForm.email.trim().toLowerCase();
    if (!email) return;
    setInviting(true);
    setFeedback({ type: "", message: "" });
    try {
      await setDoc(
        doc(db, "orgs", orgId, "staffInvites", email),
        {
          email,
          displayName: inviteForm.displayName.trim() || email,
          role: inviteForm.role,
          status: "invited",
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        },
        { merge: true }
      );
      setFeedback({
        type: "success",
        message: `Invite saved for ${email}. Their membership will be claimed automatically after first sign-in.`
      });
      setInviteForm(defaultInviteForm);
      setShowCreate(false);
    } catch {
      setFeedback({ type: "error", message: "Failed to create invite." });
    } finally {
      setInviting(false);
    }
  };

  const openEdit = (member) => {
    setEditingMember(member);
    setEditForm({ role: member.role || "viewer", status: member.status || "active" });
  };

  const closeEdit = () => {
    setEditingMember(null);
    setEditForm(defaultEditForm);
  };

  const handleEditChange = (e) =>
    setEditForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editingMember || !orgId) return;
    try {
      const collectionName = editingMember.recordType === "invite" ? "staffInvites" : "members";
      await updateDoc(doc(db, "orgs", orgId, collectionName, editingMember.id), {
        role: editForm.role,
        status: editForm.status,
        updatedAt: serverTimestamp()
      });
      setFeedback({
        type: "success",
        message: `${editingMember.displayName || editingMember.email} updated.`
      });
      closeEdit();
    } catch {
      setFeedback({ type: "error", message: "Failed to save changes." });
    }
  };

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-cream/[0.07] pb-6">
        <div>
          <p className="font-mono text-[0.65rem] uppercase tracking-[0.3em] text-blue">Team</p>
          <h1 className="mt-1 font-serif text-3xl text-cream">Team members</h1>
          <p className="mt-1.5 text-sm text-cream/45">
            Invite staff, assign roles, and manage admin access.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="rounded-full bg-cream/[0.06] px-3 py-1 text-xs font-semibold text-cream/40">
            {members.length} members
          </span>
          {canManageTeam && (
            <button
              type="button"
              onClick={() => { setInviteForm(defaultInviteForm); setShowCreate(true); }}
              className={buttonPrimary}
            >
              Invite member
            </button>
          )}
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
        {members.length === 0 ? (
          <p className="text-sm text-cream/40">No members yet. Invite your first team member.</p>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-cream/[0.08]">
                <th className="pb-3 text-left font-mono text-[0.62rem] uppercase tracking-[0.15em] text-cream/35">Name</th>
                <th className="pb-3 text-left font-mono text-[0.62rem] uppercase tracking-[0.15em] text-cream/35">Email</th>
                <th className="pb-3 text-left font-mono text-[0.62rem] uppercase tracking-[0.15em] text-cream/35">Role</th>
                <th className="pb-3 text-left font-mono text-[0.62rem] uppercase tracking-[0.15em] text-cream/35">Status</th>
                <th className="pb-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-cream/[0.05]">
              {members.map((member) => (
                <tr key={member.id} className="group">
                  <td className="py-3 pr-4 text-sm font-semibold text-cream">{member.displayName || member.email}</td>
                  <td className="py-3 pr-4 font-mono text-[0.72rem] text-cream/40">{member.email}</td>
                  <td className="py-3 pr-4">
                    <span className={`${pillBase} ${staffRoleStyles[member.role] || "bg-cream/10 text-cream/60"}`}>
                      {formatRole(member.role)}
                    </span>
                  </td>
                  <td className="py-3 pr-4">
                    <span className={`${pillBase} ${staffMemberStatusStyles[member.status] || "bg-cream/10 text-cream/60"}`}>
                      {member.status || "active"}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    {canEditStaffMember(orgRole, member.role) && (
                      <button className={buttonSubtle} type="button" onClick={() => openEdit(member)}>Edit</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Mobile cards */}
      <div className="md:hidden space-y-3">
        {members.length === 0 && (
          <p className="text-sm text-cream/40">No members yet. Invite your first team member.</p>
        )}
        {members.map((member) => (
          <article
            key={member.id}
            className={`${rowCard} ${canEditStaffMember(orgRole, member.role) ? "cursor-pointer active:scale-[0.99] transition-transform" : ""}`}
            onClick={() => canEditStaffMember(orgRole, member.role) && openEdit(member)}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h4 className="font-semibold text-cream">{member.displayName || member.email}</h4>
                <p className="mt-0.5 font-mono text-[0.68rem] text-cream/35">{member.email}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className={`${pillBase} ${staffRoleStyles[member.role] || "bg-cream/10 text-cream/60"}`}>
                  {formatRole(member.role)}
                </span>
                <span className={`${pillBase} ${staffMemberStatusStyles[member.status] || "bg-cream/10 text-cream/60"}`}>
                  {member.status || "active"}
                </span>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Create (invite) dialog */}
      <Dialog open={showCreate} title="Invite staff member" onClose={() => setShowCreate(false)}>
        <form className="grid gap-4" onSubmit={handleInviteSubmit}>
          <label className={labelBase}>
            Full name
            <input
              className={inputBase}
              type="text"
              name="displayName"
              placeholder="Bradley Smith"
              value={inviteForm.displayName}
              onChange={handleInviteChange}
            />
          </label>
          <label className={labelBase}>
            Email address
            <input
              className={inputBase}
              type="email"
              name="email"
              placeholder="bradley@binarybaker.co.za"
              value={inviteForm.email}
              onChange={handleInviteChange}
              required
            />
          </label>
          <label className={labelBase}>
            Role
            <select
              className={inputBase}
              name="role"
              value={inviteForm.role}
              onChange={handleInviteChange}
            >
              {assignableRoles.map((r) => (
                <option key={r} value={r}>{formatRole(r)}</option>
              ))}
            </select>
          </label>
          <p className="text-xs text-cream/30">
            Save the invite with the same email address the user will use to sign in. Their real
            membership record will be created automatically on first login.
          </p>
          <div className="flex justify-end gap-3 border-t border-cream/[0.08] pt-4">
            <button type="button" onClick={() => setShowCreate(false)} className={buttonGhost}>
              Cancel
            </button>
            <button
              className={`${buttonPrimary} ${inviting ? "cursor-not-allowed opacity-60" : ""}`}
              type="submit"
              disabled={inviting}
            >
              {inviting ? "Saving…" : "Create invite record"}
            </button>
          </div>
        </form>
      </Dialog>

      {/* Edit dialog */}
      <Dialog open={Boolean(editingMember)} title="Edit team member" onClose={closeEdit}>
        <form className="grid gap-4" onSubmit={handleEditSubmit}>
          <div className="rounded-xl border border-cream/[0.09] bg-cream/[0.04] px-3 py-2.5 text-sm text-cream/55">
            {editingMember?.displayName || editingMember?.email}
          </div>
          <label className={labelBase}>
            Role
            <select
              className={inputBase}
              name="role"
              value={editForm.role}
              onChange={handleEditChange}
            >
              {assignableRoles.map((r) => (
                <option key={r} value={r}>{formatRole(r)}</option>
              ))}
            </select>
          </label>
          <label className={labelBase}>
            Status
            <select
              className={inputBase}
              name="status"
              value={editForm.status}
              onChange={handleEditChange}
            >
              {staffMemberStatuses.map((s) => (
                <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
              ))}
            </select>
          </label>
          <div className="flex justify-end gap-3 border-t border-cream/[0.08] pt-4">
            <button className={buttonGhost} type="button" onClick={closeEdit}>Cancel</button>
            <button className={buttonPrimary} type="submit">Save changes</button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
