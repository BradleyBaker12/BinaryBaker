import { Fragment, useState } from "react";
import {
  EmptyCard,
  fmtDate,
  ProjectCard,
  projectStatusStyles,
  SectionHeading,
  tableCell,
  tableClass,
  tableHeadCell,
  tableHeadRow,
  tableRow,
  tableShell,
  taskStatusStyles,
  useClientPortalPage
} from "../clientPortalShared.jsx";
import { pillBase } from "../../styles/uiTokens.js";

export default function ClientProjectsPage() {
  const { projects, tasksByProject } = useClientPortalPage();
  const [expandedProjectId, setExpandedProjectId] = useState(null);

  return (
    <section>
      <SectionHeading>Projects ({projects.length})</SectionHeading>
      {projects.length === 0 ? (
        <EmptyCard>No projects assigned yet. Contact your account manager.</EmptyCard>
      ) : (
        <>
          <div className="grid gap-5 xl:grid-cols-2 lg:hidden">
            {projects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                tasks={tasksByProject[project.id] || []}
              />
            ))}
          </div>

          <div className={tableShell}>
            <table className={tableClass}>
              <thead>
                <tr className={tableHeadRow}>
                  <th className={tableHeadCell}>Project</th>
                  <th className={tableHeadCell}>Service</th>
                  <th className={tableHeadCell}>Stage</th>
                  <th className={tableHeadCell}>Status</th>
                  <th className={tableHeadCell}>Due</th>
                  <th className={tableHeadCell}>Tasks</th>
                </tr>
              </thead>
              <tbody>
                {projects.map((project) => {
                  const tasks = tasksByProject[project.id] || [];
                  const doneTasks = tasks.filter((task) => task.status === "Done").length;
                  const pct = tasks.length ? Math.round((doneTasks / tasks.length) * 100) : 0;
                  const isExpanded = expandedProjectId === project.id;

                  return (
                    <Fragment key={project.id}>
                      <tr className={tableRow}>
                        <td className={tableCell}>
                          <p className="font-semibold text-cream">{project.name}</p>
                        </td>
                        <td className={tableCell}>{project.service || "Project"}</td>
                        <td className={tableCell}>{project.stage || "In planning"}</td>
                        <td className={tableCell}>
                          <span
                            className={`${pillBase} ${projectStatusStyles[project.status] || "bg-cream/[0.08] text-cream/50"}`}
                          >
                            {project.status || "Planned"}
                          </span>
                        </td>
                        <td className={tableCell}>{fmtDate(project.dueDate)}</td>
                        <td className={tableCell}>
                          <div className="flex items-center gap-3">
                            <div className="min-w-[140px]">
                              <div className="mb-1 flex items-center justify-between text-xs text-cream/35">
                                <span>
                                  {doneTasks}/{tasks.length || 0} complete
                                </span>
                                <span>{pct}%</span>
                              </div>
                              <div className="h-1.5 overflow-hidden rounded-full bg-cream/[0.08]">
                                <div
                                  className="h-full rounded-full bg-blue transition-all"
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                            </div>
                            <button
                              type="button"
                              className="rounded-xl border border-cream/[0.12] bg-cream/[0.05] px-3 py-1.5 text-xs font-semibold text-cream/60 transition hover:bg-cream/[0.08] hover:text-cream"
                              onClick={() =>
                                setExpandedProjectId((current) =>
                                  current === project.id ? null : project.id
                                )
                              }
                            >
                              {isExpanded ? "Hide tasks" : "View tasks"}
                            </button>
                          </div>
                        </td>
                      </tr>
                      {isExpanded && (
                        <tr className="border-t border-cream/[0.06] bg-[#050913]">
                          <td className="px-4 py-4" colSpan={6}>
                            {tasks.length === 0 ? (
                              <p className="text-sm text-cream/35">No tasks added yet.</p>
                            ) : (
                              <div className="overflow-hidden rounded-xl border border-cream/[0.08] bg-cream/[0.02]">
                                <table className="min-w-full text-sm">
                                  <thead>
                                    <tr className="border-b border-cream/[0.08] bg-cream/[0.03]">
                                      <th className={tableHeadCell}>Task</th>
                                      <th className={tableHeadCell}>Status</th>
                                      <th className={tableHeadCell}>Due</th>
                                      <th className={tableHeadCell}>Notes</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {tasks.map((task) => (
                                      <tr key={task.id} className={tableRow}>
                                        <td className={tableCell}>
                                          <p className="font-medium text-cream">
                                            {task.title || task.name || "Unnamed task"}
                                          </p>
                                        </td>
                                        <td className={tableCell}>
                                          <span
                                            className={`${pillBase} ${taskStatusStyles[task.status] || "bg-cream/[0.08] text-cream/50"}`}
                                          >
                                            {task.status || "Backlog"}
                                          </span>
                                        </td>
                                        <td className={tableCell}>{fmtDate(task.dueDate)}</td>
                                        <td className={tableCell}>
                                          <p className="max-w-xl text-sm text-cream/45">
                                            {task.description || "No notes added."}
                                          </p>
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            )}
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
