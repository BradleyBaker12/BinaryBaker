import { useMemo, useState } from "react";
import {
  addDoc,
  collection,
  doc,
  serverTimestamp,
  updateDoc
} from "firebase/firestore";
import { useOutletContext } from "react-router-dom";
import Dialog from "../components/Dialog.jsx";
import { db } from "../firebase.js";
import {
  getProjectClientIdsFromProject,
  syncTaskMirrors
} from "../utils/clientAccess.js";
import {
  buttonGhost,
  buttonPrimary,
  buttonSubtle,
  cardBase,
  defaultBoardColumns,
  inputBase,
  labelBase,
  textareaBase
} from "./adminData";

// ── Helpers ────────────────────────────────────────────────────────────────────
const genColId = () => Math.random().toString(36).slice(2, 11);
const makeDefaultColumns = () =>
  defaultBoardColumns.map((name, i) => ({ id: genColId(), name, order: i }));

const columnColors = {
  "Brainstorm":  "border-violet/20 bg-violet/[0.04]",
  "To-Do":       "border-cream/[0.08] bg-cream/[0.02]",
  "In-Progress": "border-blue/20 bg-blue/[0.04]",
  "In Review":   "border-amber-500/20 bg-amber-500/[0.04]",
  "Completed":   "border-emerald-500/20 bg-emerald-500/[0.04]",
  "On-Hold":     "border-rose-500/20 bg-rose-500/[0.04]"
};
const columnDots = {
  "Brainstorm":  "bg-violet",
  "To-Do":       "bg-cream/30",
  "In-Progress": "bg-blue",
  "In Review":   "bg-amber-400",
  "Completed":   "bg-emerald-500",
  "On-Hold":     "bg-rose-400"
};

const defaultTaskForm = { title: "", ownerUid: "", dueDate: "", description: "" };

// ── BoardColumn ────────────────────────────────────────────────────────────────
function BoardColumn({ column, tasks, getMemberName, onAddTask, onEditTask, onRequestDelete }) {
  const colStyle = columnColors[column.name] || "border-cream/[0.08] bg-cream/[0.02]";
  const dotStyle = columnDots[column.name] || "bg-cream/20";

  return (
    <div className={`flex w-72 shrink-0 flex-col rounded-xl border p-3 ${colStyle}`}>
      {/* Header */}
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2 min-w-0">
          <span className={`h-2 w-2 shrink-0 rounded-full ${dotStyle}`} />
          <span className="truncate text-xs font-semibold text-cream/70">{column.name}</span>
          <span className="text-xs text-cream/30">{tasks.length}</span>
        </div>
        <button
          type="button"
          onClick={() => onRequestDelete(column)}
          className="ml-2 shrink-0 rounded-md border border-cream/[0.1] px-2 py-0.5 text-[0.6rem] text-cream/30 transition hover:border-rose-500/40 hover:text-rose-400"
          aria-label={`Delete ${column.name} column`}
        >
          ✕
        </button>
      </div>

      {/* Tasks */}
      <div className="flex flex-1 flex-col gap-2">
        {tasks.length === 0 && (
          <p className="text-[0.7rem] text-cream/25">No tasks.</p>
        )}
        {tasks.map((task) => {
          const ownerName = getMemberName(task.ownerUid) || task.owner || null;
          return (
            <article
              key={task.id}
              className="rounded-lg border border-cream/[0.08] bg-ink/40 p-2.5"
            >
              <div className="flex items-start justify-between gap-1.5">
                <p className="text-xs font-semibold leading-snug text-cream/85">
                  {task.title}
                </p>
                <button
                  type="button"
                  className="shrink-0 rounded border border-cream/[0.1] px-1.5 py-0.5 text-[0.6rem] font-semibold text-cream/35 transition hover:text-cream"
                  onClick={() => onEditTask(task)}
                >
                  Edit
                </button>
              </div>
              {task.description && (
                <p className="mt-1 line-clamp-2 text-[0.68rem] text-cream/40">
                  {task.description}
                </p>
              )}
              <div className="mt-1.5 flex items-center justify-between text-[0.65rem] text-cream/30">
                <span>{ownerName || "Unassigned"}</span>
                {task.dueDate && <span>{task.dueDate}</span>}
              </div>
            </article>
          );
        })}
      </div>

      {/* Add task */}
      <button
        type="button"
        onClick={() => onAddTask(column.id)}
        className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-cream/[0.12] py-2 text-[0.7rem] font-semibold text-cream/30 transition hover:border-cream/25 hover:text-cream/60"
      >
        + Task
      </button>
    </div>
  );
}

// ── AdminManagement ────────────────────────────────────────────────────────────
export default function AdminManagement() {
  const { tasks, projects, members, orgId } = useOutletContext();

  const [selectedProjectId, setSelectedProjectId] = useState(null);

  // Column state
  const [showAddColumn, setShowAddColumn] = useState(false);
  const [newColumnName, setNewColumnName] = useState("");
  const [deletingColumn, setDeletingColumn] = useState(null);

  // Task state
  const [showCreateTask, setShowCreateTask] = useState(false);
  const [createTaskColumnId, setCreateTaskColumnId] = useState(null);
  const [taskForm, setTaskForm] = useState(defaultTaskForm);
  const [editingTask, setEditingTask] = useState(null);
  const [editTaskForm, setEditTaskForm] = useState({ ...defaultTaskForm, columnId: "" });

  // ── Derived data ─────────────────────────────────────────────────────────────
  const selectedProject = useMemo(
    () => projects.find((p) => p.id === selectedProjectId),
    [projects, selectedProjectId]
  );

  const boardColumns = useMemo(
    () => [...(selectedProject?.columns || [])].sort((a, b) => a.order - b.order),
    [selectedProject]
  );

  const projectTasks = useMemo(
    () => tasks.filter((t) => t.projectId === selectedProjectId),
    [tasks, selectedProjectId]
  );

  // Tasks grouped by column — legacy tasks (no columnId) fall into first column
  const tasksByColumn = useMemo(() => {
    const map = {};
    boardColumns.forEach((col) => { map[col.id] = []; });
    projectTasks.forEach((task) => {
      const col = boardColumns.find((c) => c.id === task.columnId) || boardColumns[0];
      if (col) map[col.id].push(task);
    });
    return map;
  }, [boardColumns, projectTasks]);

  const memberLookup = useMemo(
    () => members.reduce((acc, m) => { acc[m.uid || m.id] = m; return acc; }, {}),
    [members]
  );
  const activeMembers = useMemo(
    () => members.filter((m) => m.status !== "disabled" && m.status !== "invited"),
    [members]
  );
  const getMemberName = (uid) => {
    if (!uid) return null;
    const m = memberLookup[uid];
    return m?.displayName || m?.email || null;
  };

  // ── Column operations ─────────────────────────────────────────────────────────
  const handleInitializeBoard = async () => {
    if (!selectedProject || !orgId) return;
    try {
      await updateDoc(doc(db, "orgs", orgId, "projects", selectedProjectId), {
        columns: makeDefaultColumns()
      });
    } catch (err) {
      console.error("Failed to initialize board:", err);
    }
  };

  const handleAddColumn = async (e) => {
    e.preventDefault();
    const name = newColumnName.trim();
    if (!name || !selectedProject || !orgId) return;
    const newCol = { id: genColId(), name, order: boardColumns.length };
    try {
      await updateDoc(doc(db, "orgs", orgId, "projects", selectedProjectId), {
        columns: [...boardColumns, newCol]
      });
      setNewColumnName("");
      setShowAddColumn(false);
    } catch (err) {
      console.error("Failed to add column:", err);
    }
  };

  const handleDeleteColumn = async (column) => {
    if (!selectedProject || !orgId) return;
    const remaining = boardColumns
      .filter((c) => c.id !== column.id)
      .map((c, i) => ({ ...c, order: i }));
    const fallbackCol = remaining[0] || null;
    try {
      await updateDoc(doc(db, "orgs", orgId, "projects", selectedProjectId), {
        columns: remaining
      });
      // Reassign tasks that were in the deleted column
      const affected = projectTasks.filter((t) => t.columnId === column.id);
      await Promise.all(
        affected.map((task) =>
          updateDoc(doc(db, "orgs", orgId, "tasks", task.id), {
            columnId: fallbackCol?.id || null,
            status: fallbackCol?.name || "Backlog",
            updatedAt: serverTimestamp()
          })
        )
      );
    } catch (err) {
      console.error("Failed to delete column:", err);
    }
    setDeletingColumn(null);
  };

  // ── Task operations ───────────────────────────────────────────────────────────
  const openCreateTask = (columnId) => {
    setCreateTaskColumnId(columnId || boardColumns[0]?.id || null);
    setTaskForm(defaultTaskForm);
    setShowCreateTask(true);
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    const title = taskForm.title.trim();
    const columnId = createTaskColumnId || boardColumns[0]?.id;
    const column = boardColumns.find((c) => c.id === columnId);
    if (!title || !columnId || !orgId) return;
    try {
      const clientIds = getProjectClientIdsFromProject(selectedProject);
      const ownerName = getMemberName(taskForm.ownerUid);
      const taskRef = await addDoc(collection(db, "orgs", orgId, "tasks"), {
        title,
        projectId: selectedProjectId,
        columnId,
        status: column?.name || "To-Do",
        clientIds,
        ownerUid: taskForm.ownerUid || null,
        owner: ownerName || (taskForm.ownerUid ? taskForm.ownerUid : ""),
        dueDate: taskForm.dueDate || "",
        description: taskForm.description || "",
        createdAt: serverTimestamp()
      });
      await syncTaskMirrors({ db, orgId, taskId: taskRef.id, clientIds });
      setShowCreateTask(false);
      setTaskForm(defaultTaskForm);
    } catch (err) {
      console.error("Failed to create task:", err);
    }
  };

  const openEditTask = (task) => {
    const resolvedUid =
      task.ownerUid ||
      members.find((m) => (m.displayName || m.email) === task.owner)?.uid ||
      "";
    const resolvedColumnId =
      task.columnId && boardColumns.find((c) => c.id === task.columnId)
        ? task.columnId
        : boardColumns[0]?.id || "";
    setEditingTask(task);
    setEditTaskForm({
      title: task.title || "",
      columnId: resolvedColumnId,
      ownerUid: resolvedUid,
      dueDate: task.dueDate || "",
      description: task.description || ""
    });
  };

  const handleEditTask = async (e) => {
    e.preventDefault();
    const title = editTaskForm.title.trim();
    if (!title || !editingTask || !orgId) return;
    const columnId = editTaskForm.columnId || boardColumns[0]?.id;
    const column = boardColumns.find((c) => c.id === columnId);
    const ownerName = getMemberName(editTaskForm.ownerUid);
    try {
      const clientIds = getProjectClientIdsFromProject(selectedProject);
      await updateDoc(doc(db, "orgs", orgId, "tasks", editingTask.id), {
        title,
        columnId,
        status: column?.name || editingTask.status,
        clientIds,
        ownerUid: editTaskForm.ownerUid || null,
        owner: ownerName || (editTaskForm.ownerUid ? editTaskForm.ownerUid : ""),
        dueDate: editTaskForm.dueDate || "",
        description: editTaskForm.description || "",
        updatedAt: serverTimestamp()
      });
      await syncTaskMirrors({
        db,
        orgId,
        taskId: editingTask.id,
        clientIds,
        previousClientIds: editingTask.clientIds || []
      });
      setEditingTask(null);
    } catch (err) {
      console.error("Failed to update task:", err);
    }
  };

  // ── Project list view ─────────────────────────────────────────────────────────
  if (!selectedProject) {
    return (
      <div className="space-y-7">
        <div className="border-b border-cream/[0.07] pb-6">
          <p className="font-mono text-[0.65rem] uppercase tracking-[0.3em] text-blue">Operations</p>
          <h1 className="mt-1 font-serif text-3xl text-cream">Management boards</h1>
          <p className="mt-1.5 text-sm text-cream/45">
            Select a project to open its task board.
          </p>
        </div>

        {projects.length === 0 ? (
          <div className={cardBase}>
            <p className="text-sm text-cream/40">No projects found. Create a project first.</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {projects.map((project) => {
              const taskCount = tasks.filter((t) => t.projectId === project.id).length;
              const colCount = (project.columns || []).length;
              return (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => setSelectedProjectId(project.id)}
                  className="group rounded-2xl border border-cream/[0.09] bg-cream/[0.03] p-5 text-left transition-all hover:border-cream/[0.18] hover:bg-cream/[0.06] active:scale-[0.99]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-mono text-[0.6rem] uppercase tracking-[0.2em] text-blue/70">
                        {project.service}
                      </p>
                      <h3 className="mt-1 truncate text-sm font-semibold text-cream">
                        {project.name}
                      </h3>
                    </div>
                    <svg
                      viewBox="0 0 16 16"
                      className="mt-0.5 h-4 w-4 shrink-0 text-cream/25 transition-transform group-hover:translate-x-0.5 group-hover:text-cream/60"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M6 4l4 4-4 4" />
                    </svg>
                  </div>
                  <div className="mt-4 flex items-center gap-4 text-xs text-cream/40">
                    <span>{colCount} {colCount === 1 ? "column" : "columns"}</span>
                    <span>{taskCount} {taskCount === 1 ? "task" : "tasks"}</span>
                    {project.status && (
                      <span className="capitalize">{project.status}</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // ── Board view ────────────────────────────────────────────────────────────────
  return (
    <div className="flex flex-col">
      {/* Board header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-cream/[0.07] pb-6">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setSelectedProjectId(null)}
            className="flex shrink-0 items-center gap-1.5 rounded-xl border border-cream/[0.12] bg-cream/[0.05] px-3 py-1.5 text-xs font-semibold text-cream/50 transition hover:text-cream"
          >
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M10 4L6 8l4 4" />
            </svg>
            Boards
          </button>
          <div className="min-w-0">
            <p className="font-mono text-[0.65rem] uppercase tracking-[0.3em] text-blue">
              {selectedProject.service}
            </p>
            <h1 className="mt-0.5 truncate font-serif text-2xl text-cream">
              {selectedProject.name}
            </h1>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={() => { setNewColumnName(""); setShowAddColumn(true); }}
            className={buttonSubtle}
          >
            + Column
          </button>
          <button
            type="button"
            onClick={() => openCreateTask(boardColumns[0]?.id || null)}
            className={buttonPrimary}
          >
            New task
          </button>
        </div>
      </div>

      {/* Board — no columns yet */}
      {boardColumns.length === 0 && (
        <div className={`${cardBase} flex flex-col items-start gap-4`}>
          <p className="text-sm text-cream/50">
            This project has no columns yet. Initialize with the default template or add a custom column.
          </p>
          <div className="flex items-center gap-3">
            <button type="button" onClick={handleInitializeBoard} className={buttonPrimary}>
              Use default template
            </button>
            <button
              type="button"
              onClick={() => { setNewColumnName(""); setShowAddColumn(true); }}
              className={buttonGhost}
            >
              Add custom column
            </button>
          </div>
        </div>
      )}

      {/* Board — columns */}
      {boardColumns.length > 0 && (
        <div className="overflow-x-auto pb-6">
          <div className="flex gap-4" style={{ minWidth: "max-content" }}>
            {boardColumns.map((col) => (
              <BoardColumn
                key={col.id}
                column={col}
                tasks={tasksByColumn[col.id] || []}
                getMemberName={getMemberName}
                onAddTask={openCreateTask}
                onEditTask={openEditTask}
                onRequestDelete={setDeletingColumn}
              />
            ))}
          </div>
        </div>
      )}

      {/* ── Dialogs ────────────────────────────────────────────────────────────── */}

      {/* Add column */}
      <Dialog open={showAddColumn} title="Add column" onClose={() => setShowAddColumn(false)}>
        <form className="grid gap-4" onSubmit={handleAddColumn}>
          <label className={labelBase}>
            Column name
            <input
              className={inputBase}
              value={newColumnName}
              onChange={(e) => setNewColumnName(e.target.value)}
              placeholder="e.g. Feedback"
              required
              autoFocus
            />
          </label>
          <div className="flex justify-end gap-3 border-t border-cream/[0.08] pt-4">
            <button type="button" onClick={() => setShowAddColumn(false)} className={buttonGhost}>
              Cancel
            </button>
            <button type="submit" className={buttonPrimary}>Add column</button>
          </div>
        </form>
      </Dialog>

      {/* Delete column confirm */}
      <Dialog
        open={Boolean(deletingColumn)}
        title="Delete column"
        onClose={() => setDeletingColumn(null)}
      >
        <div className="grid gap-4">
          <p className="text-sm text-cream/60">
            Delete{" "}
            <span className="font-semibold text-cream">{deletingColumn?.name}</span>?{" "}
            {projectTasks.filter((t) => t.columnId === deletingColumn?.id).length > 0
              ? "Tasks in this column will be moved to the first column."
              : "This column is empty."}
          </p>
          <div className="flex justify-end gap-3 border-t border-cream/[0.08] pt-4">
            <button type="button" onClick={() => setDeletingColumn(null)} className={buttonGhost}>
              Cancel
            </button>
            <button
              type="button"
              onClick={() => handleDeleteColumn(deletingColumn)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-500/80 px-5 py-2.5 text-sm font-semibold text-cream transition hover:bg-rose-500 active:scale-[0.97]"
            >
              Delete
            </button>
          </div>
        </div>
      </Dialog>

      {/* Create task */}
      <Dialog open={showCreateTask} title="New task" onClose={() => setShowCreateTask(false)}>
        <form className="grid gap-4" onSubmit={handleCreateTask}>
          <label className={labelBase}>
            Task title
            <input
              className={inputBase}
              value={taskForm.title}
              onChange={(e) => setTaskForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="Describe the task"
              required
              autoFocus
            />
          </label>
          <label className={labelBase}>
            Column
            <select
              className={inputBase}
              value={createTaskColumnId || ""}
              onChange={(e) => setCreateTaskColumnId(e.target.value)}
            >
              {boardColumns.map((col) => (
                <option key={col.id} value={col.id}>{col.name}</option>
              ))}
            </select>
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={labelBase}>
              Owner
              <select
                className={inputBase}
                value={taskForm.ownerUid}
                onChange={(e) => setTaskForm((p) => ({ ...p, ownerUid: e.target.value }))}
              >
                <option value="">Unassigned</option>
                {activeMembers.map((m) => (
                  <option key={m.uid || m.id} value={m.uid || m.id}>
                    {m.displayName || m.email}
                  </option>
                ))}
              </select>
            </label>
            <label className={labelBase}>
              Due date
              <input
                className={inputBase}
                type="date"
                value={taskForm.dueDate}
                onChange={(e) => setTaskForm((p) => ({ ...p, dueDate: e.target.value }))}
              />
            </label>
          </div>
          <label className={labelBase}>
            Notes
            <textarea
              className={`${textareaBase} min-h-[72px] resize-none`}
              value={taskForm.description}
              onChange={(e) => setTaskForm((p) => ({ ...p, description: e.target.value }))}
              placeholder="Optional notes"
            />
          </label>
          <div className="flex justify-end gap-3 border-t border-cream/[0.08] pt-4">
            <button type="button" onClick={() => setShowCreateTask(false)} className={buttonGhost}>
              Cancel
            </button>
            <button type="submit" className={buttonPrimary}>Add task</button>
          </div>
        </form>
      </Dialog>

      {/* Edit task */}
      <Dialog open={Boolean(editingTask)} title="Edit task" onClose={() => setEditingTask(null)}>
        <form className="grid gap-4" onSubmit={handleEditTask}>
          <label className={labelBase}>
            Task title
            <input
              className={inputBase}
              value={editTaskForm.title}
              onChange={(e) => setEditTaskForm((p) => ({ ...p, title: e.target.value }))}
              required
            />
          </label>
          <label className={labelBase}>
            Column
            <select
              className={inputBase}
              value={editTaskForm.columnId || ""}
              onChange={(e) => setEditTaskForm((p) => ({ ...p, columnId: e.target.value }))}
            >
              {boardColumns.map((col) => (
                <option key={col.id} value={col.id}>{col.name}</option>
              ))}
            </select>
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={labelBase}>
              Owner
              <select
                className={inputBase}
                value={editTaskForm.ownerUid}
                onChange={(e) => setEditTaskForm((p) => ({ ...p, ownerUid: e.target.value }))}
              >
                <option value="">Unassigned</option>
                {activeMembers.map((m) => (
                  <option key={m.uid || m.id} value={m.uid || m.id}>
                    {m.displayName || m.email}
                  </option>
                ))}
              </select>
            </label>
            <label className={labelBase}>
              Due date
              <input
                className={inputBase}
                type="date"
                value={editTaskForm.dueDate}
                onChange={(e) => setEditTaskForm((p) => ({ ...p, dueDate: e.target.value }))}
              />
            </label>
          </div>
          <label className={labelBase}>
            Notes
            <textarea
              className={`${textareaBase} min-h-[72px] resize-none`}
              value={editTaskForm.description}
              onChange={(e) => setEditTaskForm((p) => ({ ...p, description: e.target.value }))}
            />
          </label>
          <div className="flex justify-end gap-3 border-t border-cream/[0.08] pt-4">
            <button type="button" onClick={() => setEditingTask(null)} className={buttonGhost}>
              Cancel
            </button>
            <button type="submit" className={buttonPrimary}>Save changes</button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
