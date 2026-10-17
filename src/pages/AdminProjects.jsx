import { useMemo, useState } from "react";
import { addDoc, collection, doc, serverTimestamp, Timestamp, updateDoc } from "firebase/firestore";
import { useOutletContext } from "react-router-dom";
import Dialog from "../components/Dialog.jsx";
import { db } from "../firebase.js";
import {
  normalizeClientIds,
  syncProjectClientAccess,
  syncProjectMirrors
} from "../utils/clientAccess.js";
import {
  buttonGhost,
  buttonPrimary,
  buttonSubtle,
  cardBase,
  defaultBoardColumns,
  inputBase,
  labelBase,
  pillBase,
  projectServices,
  projectStages,
  projectStatuses,
  projectStatusStyles,
  rowCard
} from "./adminData";

const genColId = () => Math.random().toString(36).slice(2, 11);
const makeDefaultColumns = () =>
  defaultBoardColumns.map((name, i) => ({ id: genColId(), name, order: i }));

const defaultCurrency = "ZAR";

const parseAmountToMinor = (value) => {
  if (!value) return 0;
  const n = Number(String(value).replace(/[^0-9.]/g, ""));
  return Number.isNaN(n) ? 0 : Math.round(n * 100);
};

const buildClientSnapshot = (client) => {
  if (!client) return { name: "Unknown client" };
  const email =
    Array.isArray(client.emails) && client.emails.length > 0
      ? client.emails[0]
      : client.email || "";
  return {
    name: client.name || client.companyName || "Client",
    ...(email && { email }),
    ...(client.taxNumber && { taxNumber: client.taxNumber }),
    ...(client.billingAddress && { billingAddress: client.billingAddress })
  };
};

const defaultProjectForm = {
  name: "",
  service: projectServices[0],
  stage: projectStages[0],
  status: projectStatuses[0],
  dueDate: "",
  budget: "",
  lead: "",
  clientId: ""
};

const defaultEditForm = {
  name: "",
  service: projectServices[0],
  stage: projectStages[0],
  status: projectStatuses[0],
  dueDate: "",
  budget: "",
  lead: "",
  clientId: ""
};

export default function AdminProjects() {
  const { projects, clients, assignments, orgId } = useOutletContext();
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState(defaultProjectForm);
  const [editingProject, setEditingProject] = useState(null);
  const [editForm, setEditForm] = useState(defaultEditForm);

  const clientLookup = useMemo(
    () => clients.reduce((acc, c) => { acc[c.id] = c; return acc; }, {}),
    [clients]
  );

  const assignmentsByProject = useMemo(() => {
    const map = {};
    assignments.forEach((a) => {
      if (!a.projectId || !a.clientId) return;
      if (!map[a.projectId]) map[a.projectId] = [];
      if (!map[a.projectId].includes(a.clientId)) map[a.projectId].push(a.clientId);
    });
    return map;
  }, [assignments]);

  const handleChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
  const handleEditChange = (e) => setEditForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const name = form.name.trim();
    if (!name || !orgId) return;
    try {
      const initialClientIds = normalizeClientIds(form.clientId ? [form.clientId] : []);
      const projectRef = await addDoc(collection(db, "orgs", orgId, "projects"), {
        name,
        service: form.service,
        stage: form.stage,
        status: form.status,
        dueDate: form.dueDate || "",
        budget: form.budget || "",
        lead: form.lead || "",
        clientIds: initialClientIds,
        columns: makeDefaultColumns(),
        createdAt: serverTimestamp()
      });

      if (form.clientId) {
        await addDoc(collection(db, "orgs", orgId, "assignments"), {
          projectId: projectRef.id,
          clientId: form.clientId,
          access: "Owner",
          lastActive: "Just added",
          createdAt: serverTimestamp()
        });

        await syncProjectClientAccess({
          db,
          orgId,
          projectId: projectRef.id,
          clientIds: initialClientIds
        });
      }

      const client = form.clientId ? clientLookup[form.clientId] : null;
      const unitPriceMinor = parseAmountToMinor(form.budget);
      const dueDate =
        form.dueDate && !Number.isNaN(new Date(form.dueDate).getTime())
          ? Timestamp.fromDate(new Date(form.dueDate))
          : null;

      await addDoc(collection(db, "orgs", orgId, "invoices"), {
        invoiceNumber: "",
        status: "draft",
        clientId: form.clientId || "",
        clientSnapshot: buildClientSnapshot(client),
        currency: client?.currencyOverride || defaultCurrency,
        issueDate: Timestamp.now(),
        dueDate,
        lineItems: [
          {
            itemId: null,
            name: `Project kickoff: ${name}`,
            description: "",
            quantity: 1,
            unitPriceMinor,
            taxId: null,
            computed: {
              baseMinor: unitPriceMinor,
              discountMinor: 0,
              netMinor: unitPriceMinor,
              taxMinor: 0,
              totalMinor: unitPriceMinor
            }
          }
        ],
        totals: {
          subtotalMinor: unitPriceMinor,
          discountTotalMinor: 0,
          taxTotalMinor: 0,
          totalMinor: unitPriceMinor
        },
        amountPaidMinor: 0,
        balanceDueMinor: unitPriceMinor,
        notes: "",
        projectId: projectRef.id,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });

      setForm(defaultProjectForm);
      setShowCreate(false);
    } catch (err) {
      console.error("Failed to create project:", err);
    }
  };

  const openEdit = (project) => {
    setEditingProject(project);
    const existingClientIds = assignmentsByProject[project.id] || project.clientIds || [];
    setEditForm({
      name: project.name || "",
      service: projectServices.includes(project.service) ? project.service : projectServices[0],
      stage: projectStages.includes(project.stage) ? project.stage : projectStages[0],
      status: projectStatuses.includes(project.status) ? project.status : projectStatuses[0],
      dueDate: project.dueDate || "",
      budget: project.budget || "",
      lead: project.lead || "",
      clientId: existingClientIds[0] || ""
    });
  };

  const closeEdit = () => {
    setEditingProject(null);
    setEditForm(defaultEditForm);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    const name = editForm.name.trim();
    if (!name || !editingProject) return;
    try {
      const prevClientIds = normalizeClientIds(
        assignmentsByProject[editingProject.id] || editingProject.clientIds || []
      );

      // Build the new client list — merge existing with newly selected client
      let nextClientIds = [...prevClientIds];
      if (editForm.clientId && !nextClientIds.includes(editForm.clientId)) {
        nextClientIds = normalizeClientIds([editForm.clientId, ...nextClientIds]);
        // Create the assignment for the new client
        await addDoc(collection(db, "orgs", orgId, "assignments"), {
          projectId: editingProject.id,
          clientId: editForm.clientId,
          access: "Owner",
          lastActive: "Just added",
          createdAt: serverTimestamp()
        });
        await syncProjectClientAccess({
          db,
          orgId,
          projectId: editingProject.id,
          clientIds: nextClientIds
        });
      }

      await updateDoc(doc(db, "orgs", orgId, "projects", editingProject.id), {
        name,
        service: editForm.service,
        stage: editForm.stage,
        status: editForm.status,
        dueDate: editForm.dueDate || "",
        budget: editForm.budget || "",
        lead: editForm.lead || "",
        clientIds: nextClientIds,
        updatedAt: serverTimestamp()
      });
      await syncProjectMirrors({
        db,
        orgId,
        projectId: editingProject.id,
        clientIds: nextClientIds,
        previousClientIds: prevClientIds
      });
      closeEdit();
    } catch (err) {
      console.error("Failed to update project:", err);
    }
  };

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-cream/[0.07] pb-6">
        <div>
          <p className="font-mono text-[0.65rem] uppercase tracking-[0.3em] text-blue">Projects</p>
          <h1 className="mt-1 font-serif text-3xl text-cream">Project roster</h1>
          <p className="mt-1.5 text-sm text-cream/45">
            Create projects, set timelines, and link clients.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="rounded-full bg-cream/[0.06] px-3 py-1 text-xs font-semibold text-cream/40">
            {projects.length} total
          </span>
          <button
            type="button"
            onClick={() => { setForm(defaultProjectForm); setShowCreate(true); }}
            className={buttonPrimary}
          >
            New project
          </button>
        </div>
      </div>

      {/* Desktop table */}
      <div className={`${cardBase} hidden md:block`}>
        {projects.length === 0 ? (
          <p className="text-sm text-cream/40">No projects yet. Create your first one.</p>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-cream/[0.08]">
                <th className="pb-3 text-left font-mono text-[0.62rem] uppercase tracking-[0.15em] text-cream/35">Project</th>
                <th className="pb-3 text-left font-mono text-[0.62rem] uppercase tracking-[0.15em] text-cream/35">Service</th>
                <th className="pb-3 text-left font-mono text-[0.62rem] uppercase tracking-[0.15em] text-cream/35">Lead</th>
                <th className="pb-3 text-left font-mono text-[0.62rem] uppercase tracking-[0.15em] text-cream/35">Due</th>
                <th className="pb-3 text-left font-mono text-[0.62rem] uppercase tracking-[0.15em] text-cream/35">Budget</th>
                <th className="pb-3 text-left font-mono text-[0.62rem] uppercase tracking-[0.15em] text-cream/35">Status</th>
                <th className="pb-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-cream/[0.05]">
              {projects.map((project) => {
                const clientIds = assignmentsByProject[project.id] || [];
                return (
                  <tr key={project.id} className="group">
                    <td className="py-3 pr-4">
                      <p className="text-sm font-semibold text-cream">{project.name}</p>
                      <p className="text-xs text-cream/40">{project.stage}</p>
                    </td>
                    <td className="py-3 pr-4 text-sm text-cream/55">{project.service}</td>
                    <td className="py-3 pr-4 text-sm text-cream/55">{project.lead || "—"}</td>
                    <td className="py-3 pr-4 text-sm text-cream/50">{project.dueDate || "TBD"}</td>
                    <td className="py-3 pr-4 text-sm text-cream/50">{project.budget || "TBD"}</td>
                    <td className="py-3 pr-4">
                      <div className="flex flex-wrap gap-1">
                        <span className={`${pillBase} ${projectStatusStyles[project.status] || "bg-cream/10 text-cream/60"}`}>
                          {project.status}
                        </span>
                        {clientIds.map((cid) => {
                          const c = clientLookup[cid];
                          return (
                            <span key={`${project.id}-${cid}`} className={`${pillBase} bg-cream/[0.07] text-cream/50`}>
                              {c?.companyName || c?.name || "Unknown"}
                            </span>
                          );
                        })}
                      </div>
                    </td>
                    <td className="py-3 text-right">
                      <button className={buttonSubtle} type="button" onClick={() => openEdit(project)}>Edit</button>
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
        {projects.length === 0 && (
          <p className="text-sm text-cream/40">No projects yet. Create your first one.</p>
        )}
        {projects.map((project) => {
          const clientIds = assignmentsByProject[project.id] || [];
          return (
            <article
              key={project.id}
              className={`${rowCard} cursor-pointer active:scale-[0.99] transition-transform`}
              onClick={() => openEdit(project)}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-[0.62rem] uppercase tracking-[0.18em] text-cream/35">{project.service}</p>
                  <h4 className="mt-0.5 font-semibold text-cream">{project.name}</h4>
                  <p className="mt-0.5 text-xs text-cream/45">{project.stage}</p>
                </div>
                <span className={`${pillBase} ${projectStatusStyles[project.status] || "bg-cream/10 text-cream/60"}`}>
                  {project.status}
                </span>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-3 text-xs">
                <div>
                  <p className="text-cream/35 uppercase tracking-[0.15em]">Lead</p>
                  <p className="mt-0.5 font-medium text-cream/75">{project.lead || "—"}</p>
                </div>
                <div>
                  <p className="text-cream/35 uppercase tracking-[0.15em]">Due</p>
                  <p className="mt-0.5 font-medium text-cream/75">{project.dueDate || "TBD"}</p>
                </div>
                <div>
                  <p className="text-cream/35 uppercase tracking-[0.15em]">Budget</p>
                  <p className="mt-0.5 font-medium text-cream/75">{project.budget || "TBD"}</p>
                </div>
              </div>
              {clientIds.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {clientIds.map((cid) => {
                    const c = clientLookup[cid];
                    return (
                      <span key={`${project.id}-${cid}`} className={`${pillBase} bg-cream/[0.07] text-cream/50`}>
                        {c?.companyName || c?.name || "Unknown"}
                      </span>
                    );
                  })}
                </div>
              )}
            </article>
          );
        })}
      </div>

      {/* Create dialog */}
      <Dialog open={showCreate} title="New project" onClose={() => setShowCreate(false)}>
        <form className="grid gap-4" onSubmit={handleSubmit}>
          <label className={labelBase}>
            Project name
            <input
              className={inputBase}
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Launch kit redesign"
              required
            />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={labelBase}>
              Service track
              <select className={inputBase} name="service" value={form.service} onChange={handleChange}>
                {projectServices.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </label>
            <label className={labelBase}>
              Stage
              <select className={inputBase} name="stage" value={form.stage} onChange={handleChange}>
                {projectStages.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={labelBase}>
              Project lead
              <input
                className={inputBase}
                name="lead"
                value={form.lead}
                onChange={handleChange}
                placeholder="Owner or PM"
              />
            </label>
            <label className={labelBase}>
              Due date
              <input
                className={inputBase}
                type="date"
                name="dueDate"
                value={form.dueDate}
                onChange={handleChange}
              />
            </label>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={labelBase}>
              Budget
              <input
                className={inputBase}
                name="budget"
                value={form.budget}
                onChange={handleChange}
                placeholder="R 12 000"
              />
            </label>
            <label className={labelBase}>
              Status
              <select className={inputBase} name="status" value={form.status} onChange={handleChange}>
                {projectStatuses.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </label>
          </div>
          <label className={labelBase}>
            Primary client
            <select className={inputBase} name="clientId" value={form.clientId} onChange={handleChange}>
              <option value="">Select client (optional)</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.companyName || c.name}
                </option>
              ))}
            </select>
          </label>
          <p className="text-xs text-cream/30">
            A draft invoice is created automatically for every new project.
          </p>
          <div className="flex justify-end gap-3 border-t border-cream/[0.08] pt-4">
            <button type="button" onClick={() => setShowCreate(false)} className={buttonGhost}>
              Cancel
            </button>
            <button className={buttonPrimary} type="submit">
              Create project
            </button>
          </div>
        </form>
      </Dialog>

      {/* Edit dialog */}
      <Dialog open={Boolean(editingProject)} title="Edit project" onClose={closeEdit}>
        <form className="grid gap-4" onSubmit={handleEditSubmit}>
          <label className={labelBase}>
            Project name
            <input
              className={inputBase}
              name="name"
              value={editForm.name}
              onChange={handleEditChange}
              required
            />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={labelBase}>
              Service track
              <select className={inputBase} name="service" value={editForm.service} onChange={handleEditChange}>
                {projectServices.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </label>
            <label className={labelBase}>
              Stage
              <select className={inputBase} name="stage" value={editForm.stage} onChange={handleEditChange}>
                {projectStages.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={labelBase}>
              Lead
              <input className={inputBase} name="lead" value={editForm.lead} onChange={handleEditChange} />
            </label>
            <label className={labelBase}>
              Due date
              <input
                className={inputBase}
                type="date"
                name="dueDate"
                value={editForm.dueDate}
                onChange={handleEditChange}
              />
            </label>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={labelBase}>
              Budget
              <input className={inputBase} name="budget" value={editForm.budget} onChange={handleEditChange} />
            </label>
            <label className={labelBase}>
              Status
              <select className={inputBase} name="status" value={editForm.status} onChange={handleEditChange}>
                {projectStatuses.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </label>
          </div>
          <label className={labelBase}>
            Primary client
            <select className={inputBase} name="clientId" value={editForm.clientId} onChange={handleEditChange}>
              <option value="">No client / keep existing</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.companyName || c.name}
                </option>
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
