import { useMemo, useState } from "react";
import { addDoc, collection, doc, serverTimestamp, updateDoc } from "firebase/firestore";
import { useOutletContext } from "react-router-dom";
import Dialog from "../components/Dialog.jsx";
import { db } from "../firebase.js";
import {
  getProjectClientIdsFromAssignments,
  syncProjectClientAccess
} from "../utils/clientAccess.js";
import {
  accessLevels,
  accessStyles,
  buttonGhost,
  buttonPrimary,
  buttonSubtle,
  cardBase,
  inputBase,
  labelBase,
  pillBase,
  rowCard
} from "./adminData";

const defaultForm = { projectId: "", clientId: "", access: accessLevels[2] };
const defaultEditForm = { projectId: "", clientId: "", access: accessLevels[2], lastActive: "" };

export default function AdminAccess() {
  const { assignments, projects, clients, orgId } = useOutletContext();
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState(defaultForm);
  const [editingAssignment, setEditingAssignment] = useState(null);
  const [editForm, setEditForm] = useState(defaultEditForm);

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

  const syncAffectedProjects = async (nextAssignments, projectIds) => {
    const uniqueProjectIds = [...new Set(projectIds.filter(Boolean))];
    await Promise.all(
      uniqueProjectIds.map((projectId) =>
        syncProjectClientAccess({
          db,
          orgId,
          projectId,
          clientIds: getProjectClientIdsFromAssignments(nextAssignments, projectId)
        })
      )
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.projectId || !form.clientId || !orgId) return;
    const already = assignments.some(
      (a) => a.projectId === form.projectId && a.clientId === form.clientId
    );
    if (already) return;
    try {
      const createdAssignment = {
        projectId: form.projectId,
        clientId: form.clientId,
        access: form.access,
        lastActive: "Just added",
        createdAt: serverTimestamp()
      };
      await addDoc(collection(db, "orgs", orgId, "assignments"), createdAssignment);
      await syncAffectedProjects(
        [...assignments, createdAssignment],
        [form.projectId]
      );
      setForm(defaultForm);
      setShowCreate(false);
    } catch (err) {
      console.error("Failed to assign client:", err);
    }
  };

  const openEdit = (a) => {
    setEditingAssignment(a);
    setEditForm({
      projectId: a.projectId || "",
      clientId: a.clientId || "",
      access: accessLevels.includes(a.access) ? a.access : accessLevels[2],
      lastActive: a.lastActive || ""
    });
  };

  const closeEdit = () => {
    setEditingAssignment(null);
    setEditForm(defaultEditForm);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editingAssignment || !editForm.projectId || !editForm.clientId || !orgId) return;
    const conflict = assignments.some(
      (a) =>
        a.id !== editingAssignment.id &&
        a.projectId === editForm.projectId &&
        a.clientId === editForm.clientId
    );
    if (conflict) return;
    try {
      const nextAssignment = {
        projectId: editForm.projectId,
        clientId: editForm.clientId,
        access: editForm.access,
        lastActive: editForm.lastActive.trim() || "Recently updated",
        updatedAt: serverTimestamp()
      };
      await updateDoc(doc(db, "orgs", orgId, "assignments", editingAssignment.id), nextAssignment);
      const nextAssignments = assignments
        .filter((assignment) => assignment.id !== editingAssignment.id)
        .concat({ ...editingAssignment, ...nextAssignment });
      await syncAffectedProjects(nextAssignments, [
        editingAssignment.projectId,
        editForm.projectId
      ]);
      closeEdit();
    } catch (err) {
      console.error("Failed to update assignment:", err);
    }
  };

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-cream/[0.07] pb-6">
        <div>
          <p className="font-mono text-[0.65rem] uppercase tracking-[0.3em] text-blue">Clients</p>
          <h1 className="mt-1 font-serif text-3xl text-cream">Project access</h1>
          <p className="mt-1.5 text-sm text-cream/45">
            Assign clients to projects and set their visibility level.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="rounded-full bg-cream/[0.06] px-3 py-1 text-xs font-semibold text-cream/40">
            {assignments.length} links
          </span>
          <button
            type="button"
            onClick={() => { setForm(defaultForm); setShowCreate(true); }}
            className={buttonPrimary}
          >
            Assign client
          </button>
        </div>
      </div>

      {/* Desktop table */}
      <div className={`${cardBase} hidden md:block`}>
        {assignments.length === 0 ? (
          <p className="text-sm text-cream/40">No assignments yet.</p>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-cream/[0.08]">
                <th className="pb-3 text-left font-mono text-[0.62rem] uppercase tracking-[0.15em] text-cream/35">Project</th>
                <th className="pb-3 text-left font-mono text-[0.62rem] uppercase tracking-[0.15em] text-cream/35">Client</th>
                <th className="pb-3 text-left font-mono text-[0.62rem] uppercase tracking-[0.15em] text-cream/35">Email</th>
                <th className="pb-3 text-left font-mono text-[0.62rem] uppercase tracking-[0.15em] text-cream/35">Last active</th>
                <th className="pb-3 text-left font-mono text-[0.62rem] uppercase tracking-[0.15em] text-cream/35">Access</th>
                <th className="pb-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-cream/[0.05]">
              {assignments.map((assignment) => {
                const project = projectLookup[assignment.projectId];
                const client = clientLookup[assignment.clientId];
                const primaryEmail = Array.isArray(client?.emails) && client.emails.length > 0 ? client.emails[0] : client?.email;
                return (
                  <tr key={assignment.id} className="group">
                    <td className="py-3 pr-4">
                      <p className="text-sm font-semibold text-cream">{project?.name || "Unknown project"}</p>
                      <p className="text-xs text-cream/40">{project?.service || ""}</p>
                    </td>
                    <td className="py-3 pr-4 text-sm text-cream/55">
                      {client?.name || "Unknown"} {client?.companyName ? `/ ${client.companyName}` : ""}
                    </td>
                    <td className="py-3 pr-4 font-mono text-[0.72rem] text-cream/40">{primaryEmail || "—"}</td>
                    <td className="py-3 pr-4 text-sm text-cream/45">{assignment.lastActive || "Recently added"}</td>
                    <td className="py-3 pr-4">
                      <span className={`${pillBase} ${accessStyles[assignment.access] || "bg-cream/10 text-cream/60"}`}>
                        {assignment.access}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <button className={buttonSubtle} type="button" onClick={() => openEdit(assignment)}>Edit</button>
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
        {assignments.length === 0 && (
          <p className="text-sm text-cream/40">No assignments yet.</p>
        )}
        {assignments.map((assignment) => {
          const project = projectLookup[assignment.projectId];
          const client = clientLookup[assignment.clientId];
          const primaryEmail = Array.isArray(client?.emails) && client.emails.length > 0 ? client.emails[0] : client?.email;
          return (
            <article
              key={assignment.id}
              className={`${rowCard} cursor-pointer active:scale-[0.99] transition-transform`}
              onClick={() => openEdit(assignment)}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-[0.62rem] uppercase tracking-[0.15em] text-cream/30">
                    {project?.service || "Project"}
                  </p>
                  <h4 className="mt-0.5 font-semibold text-cream">{project?.name || "Unknown project"}</h4>
                  <p className="mt-0.5 text-xs text-cream/45">
                    {client?.name || "Unknown client"} / {client?.companyName || client?.company || "No company"}
                  </p>
                </div>
                <span className={`${pillBase} ${accessStyles[assignment.access] || "bg-cream/10 text-cream/60"}`}>
                  {assignment.access}
                </span>
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-cream/30">
                <span>{primaryEmail || "No email on file"}</span>
                <span>Last active: {assignment.lastActive || "Recently added"}</span>
              </div>
            </article>
          );
        })}
      </div>

      {/* Create dialog */}
      <Dialog open={showCreate} title="Assign client to project" onClose={() => setShowCreate(false)}>
        <form className="grid gap-4" onSubmit={handleSubmit}>
          <label className={labelBase}>
            Project
            <select
              className={inputBase}
              name="projectId"
              value={form.projectId}
              onChange={handleChange}
              required
            >
              <option value="">Select project</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </label>
          <label className={labelBase}>
            Client
            <select
              className={inputBase}
              name="clientId"
              value={form.clientId}
              onChange={handleChange}
              required
            >
              <option value="">Select client</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>{c.companyName || c.name}</option>
              ))}
            </select>
          </label>
          <label className={labelBase}>
            Access level
            <select
              className={inputBase}
              name="access"
              value={form.access}
              onChange={handleChange}
            >
              {accessLevels.map((a) => (
                <option key={a} value={a}>{a}</option>
              ))}
            </select>
          </label>
          <div className="flex justify-end gap-3 border-t border-cream/[0.08] pt-4">
            <button type="button" onClick={() => setShowCreate(false)} className={buttonGhost}>
              Cancel
            </button>
            <button className={buttonPrimary} type="submit">Assign client</button>
          </div>
        </form>
      </Dialog>

      {/* Edit dialog */}
      <Dialog open={Boolean(editingAssignment)} title="Edit assignment" onClose={closeEdit}>
        <form className="grid gap-4" onSubmit={handleEditSubmit}>
          <label className={labelBase}>
            Project
            <select
              className={inputBase}
              name="projectId"
              value={editForm.projectId}
              onChange={handleEditChange}
              required
            >
              <option value="">Select project</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </label>
          <label className={labelBase}>
            Client
            <select
              className={inputBase}
              name="clientId"
              value={editForm.clientId}
              onChange={handleEditChange}
              required
            >
              <option value="">Select client</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>{c.companyName || c.name}</option>
              ))}
            </select>
          </label>
          <label className={labelBase}>
            Access level
            <select
              className={inputBase}
              name="access"
              value={editForm.access}
              onChange={handleEditChange}
            >
              {accessLevels.map((a) => (
                <option key={a} value={a}>{a}</option>
              ))}
            </select>
          </label>
          <label className={labelBase}>
            Last active
            <input
              className={inputBase}
              name="lastActive"
              value={editForm.lastActive}
              onChange={handleEditChange}
              placeholder="Recently updated"
            />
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
