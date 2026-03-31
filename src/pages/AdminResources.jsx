import { useEffect, useState } from "react";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import { useOutletContext } from "react-router-dom";
import { db } from "../firebase.js";
import { cardBase, pillBase, rowCard, staffRoleStyles } from "./adminData";

const formatRole = (r) =>
  String(r || "").replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

const workloadBand = (count) => {
  if (count <= 3) return { label: "Low", color: "text-emerald-400", bar: "bg-emerald-500" };
  if (count <= 6) return { label: "Medium", color: "text-amber-400", bar: "bg-amber-500" };
  return { label: "High", color: "text-rose-400", bar: "bg-rose-500" };
};

export default function AdminResources() {
  const { orgId, projects, tasks, assignments } = useOutletContext();
  const [members, setMembers] = useState([]);

  useEffect(() => {
    if (!orgId) { setMembers([]); return; }
    const q = query(collection(db, "orgs", orgId, "members"), orderBy("createdAt", "desc"));
    return onSnapshot(
      q,
      (snap) => setMembers(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      (err) => console.error("[AdminResources]", err)
    );
  }, [orgId]);

  const activeMembers = members.filter((m) => m.status !== "disabled");
  const activeProjects = projects.filter((p) => p.status !== "Complete");

  const openTasksByOwner = tasks
    .filter((t) => t.status !== "Done")
    .reduce((acc, t) => {
      const owner = (t.owner || "").trim();
      if (!owner) return acc;
      acc[owner] = (acc[owner] || 0) + 1;
      return acc;
    }, {});

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="border-b border-cream/[0.07] pb-6">
        <p className="font-mono text-[0.65rem] uppercase tracking-[0.3em] text-blue">Resources</p>
        <h1 className="mt-1 font-serif text-3xl text-cream">Team capacity</h1>
        <p className="mt-1.5 text-sm text-cream/45">
          Open task counts and project workload per team member.
        </p>
      </div>

      <div className="rounded-xl border border-amber-500/20 bg-amber-500/[0.06] px-4 py-3 text-sm text-amber-400/80">
        Task ownership is tracked by free-text name. For accurate allocation, tasks should store an{" "}
        <code className="font-mono text-amber-400">ownerUid</code> field.
      </div>

      {/* Member workload */}
      <section>
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-[0.15em] text-cream/40">
          Member workload
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {activeMembers.length === 0 && (
            <div className={cardBase}>
              <p className="text-sm text-cream/40">No active team members found.</p>
            </div>
          )}
          {activeMembers.map((member) => {
            const name = member.displayName || member.email || member.id;
            const openTasks = openTasksByOwner[name] || 0;
            const band = workloadBand(openTasks);
            const barPct = Math.min(100, (openTasks / 10) * 100);
            return (
              <div key={member.id} className={cardBase}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-cream">{name}</p>
                    <p className="mt-0.5 font-mono text-[0.68rem] text-cream/35">{member.email}</p>
                  </div>
                  <span
                    className={`${pillBase} ${staffRoleStyles[member.role] || "bg-cream/10 text-cream/60"}`}
                  >
                    {formatRole(member.role)}
                  </span>
                </div>
                <div className="mt-5">
                  <div className="flex items-end justify-between">
                    <div>
                      <p className="font-mono text-[0.6rem] uppercase tracking-[0.2em] text-cream/30">
                        Open tasks
                      </p>
                      <p className={`mt-1 text-3xl font-semibold ${band.color}`}>{openTasks}</p>
                    </div>
                    <span className={`text-xs font-semibold uppercase tracking-[0.15em] ${band.color}`}>
                      {band.label}
                    </span>
                  </div>
                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-cream/[0.08]">
                    <div
                      className={`h-full rounded-full transition-all ${band.bar}`}
                      style={{ width: `${barPct}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Active projects */}
      <section>
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-[0.15em] text-cream/40">
          Active project overview
        </h2>
        <div className="grid gap-3">
          {activeProjects.length === 0 && (
            <div className={cardBase}>
              <p className="text-sm text-cream/40">No active projects.</p>
            </div>
          )}
          {activeProjects.map((project) => {
            const projectTasks = tasks.filter(
              (t) =>
                String(t.projectId || "").includes(project.id) ||
                String(t.project || "").includes(project.name)
            );
            const openCount = projectTasks.filter((t) => t.status !== "Done").length;
            const band = workloadBand(openCount);
            return (
              <article key={project.id} className={rowCard}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-cream">{project.name}</p>
                    <p className="mt-0.5 text-xs text-cream/45">
                      {project.service} · Lead: {project.lead || "Unassigned"} · Due:{" "}
                      {project.dueDate || "TBD"}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-[0.6rem] uppercase tracking-[0.2em] text-cream/30">
                      Open tasks
                    </p>
                    <p className={`mt-0.5 text-2xl font-semibold ${band.color}`}>{openCount}</p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
