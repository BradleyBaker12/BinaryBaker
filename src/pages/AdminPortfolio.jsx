import { useEffect, useState } from "react";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import Dialog from "../components/Dialog.jsx";
import { db } from "../firebase.js";
import {
  buttonGhost,
  buttonPrimary,
  buttonSubtle,
  inputBase,
  labelBase,
  rowCard,
  textareaBase,
} from "./adminData";

// ─── Constants ────────────────────────────────────────────────────────────────

const PORTFOLIO_COL = "portfolioProjects";

const CATEGORIES = [
  { id: "websites", label: "Websites" },
  { id: "systems", label: "Systems" },
  { id: "branding", label: "Branding" },
  { id: "apps", label: "Mobile Apps" },
];

const SPANS = [
  { id: "wide", label: "Wide — 2/3 grid column" },
  { id: "narrow", label: "Narrow — 1/3 grid column" },
  { id: "full", label: "Full width" },
];

const emptyForm = {
  url: "",
  urlLabel: "",
  name: "",
  category: "websites",
  categoryLabel: "Web Design",
  year: new Date().getFullYear().toString(),
  summary: "",
  screenshot: "",
  outcomes: "",
  featured: false,
  featuredTitle: "",
  featuredBody: "",
  span: "wide",
};

// ─── Microlink helper ─────────────────────────────────────────────────────────

async function fetchMicrolinkData(url) {
  const res = await fetch(
    `https://api.microlink.io?url=${encodeURIComponent(url)}&screenshot=true`
  );
  const json = await res.json();
  if (json.status !== "success") throw new Error("Preview fetch failed");
  return {
    title: json.data?.title ?? "",
    description: json.data?.description ?? "",
    screenshot: json.data?.screenshot?.url ?? "",
  };
}

// ─── Field wrapper ────────────────────────────────────────────────────────────

function Field({ label, children }) {
  return (
    <div>
      <label className={labelBase}>{label}</label>
      {children}
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function AdminPortfolio() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [editProject, setEditProject] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [fetching, setFetching] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState("");

  // ── Subscribe to Firestore ──────────────────────────────────────────────────
  useEffect(() => {
    const q = query(collection(db, PORTFOLIO_COL), orderBy("order", "asc"));
    const unsub = onSnapshot(
      q,
      (snap) => {
        setProjects(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        setLoading(false);
      },
      () => setLoading(false)
    );
    return unsub;
  }, []);

  // ── Helpers ────────────────────────────────────────────────────────────────

  const resetForm = () => {
    setForm(emptyForm);
    setFeedback("");
  };

  const openAdd = () => {
    resetForm();
    setShowAdd(true);
  };

  const openEdit = (project) => {
    setEditProject(project);
    setForm({
      url: project.url || "",
      urlLabel: project.urlLabel || "",
      name: project.name || "",
      category: project.category || "websites",
      categoryLabel: project.categoryLabel || "Web Design",
      year: project.year || new Date().getFullYear().toString(),
      summary: project.summary || "",
      screenshot: project.screenshot || "",
      outcomes: Array.isArray(project.outcomes)
        ? project.outcomes.join(", ")
        : project.outcomes || "",
      featured: project.featured || false,
      featuredTitle: project.featuredTitle || "",
      featuredBody: project.featuredBody || "",
      span: project.span || "wide",
    });
    setFeedback("");
  };

  const closeDialog = () => {
    setShowAdd(false);
    setEditProject(null);
    resetForm();
  };

  // ── Microlink fetch ────────────────────────────────────────────────────────

  const handleFetch = async () => {
    if (!form.url) return;
    setFetching(true);
    setFeedback("");
    try {
      const data = await fetchMicrolinkData(form.url);
      let hostname = "";
      try {
        hostname = new URL(form.url).hostname.replace(/^www\./, "");
      } catch {}
      setForm((f) => ({
        ...f,
        name: f.name || data.title,
        summary: data.description || f.summary,
        screenshot: data.screenshot || f.screenshot,
        urlLabel: f.urlLabel || hostname,
      }));
      setFeedback("preview_ok");
    } catch {
      setFeedback("preview_err");
    } finally {
      setFetching(false);
    }
  };

  // ── Save ──────────────────────────────────────────────────────────────────

  const handleSave = async () => {
    if (!form.url || !form.name) {
      setFeedback("validation_err");
      return;
    }
    setSaving(true);
    try {
      let hostname = form.urlLabel;
      if (!hostname) {
        try {
          hostname = new URL(form.url).hostname.replace(/^www\./, "");
        } catch {}
      }
      const payload = {
        url: form.url,
        urlLabel: hostname,
        name: form.name,
        category: form.category,
        categoryLabel: form.categoryLabel,
        year: form.year,
        summary: form.summary,
        screenshot: form.screenshot,
        outcomes: form.outcomes
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        featured: form.featured,
        featuredTitle: form.featuredTitle,
        featuredBody: form.featuredBody,
        span: form.span,
        updatedAt: serverTimestamp(),
      };

      if (editProject) {
        await updateDoc(doc(db, PORTFOLIO_COL, editProject.id), payload);
        setEditProject(null);
      } else {
        await addDoc(collection(db, PORTFOLIO_COL), {
          ...payload,
          order: projects.length,
          createdAt: serverTimestamp(),
        });
        setShowAdd(false);
      }
      resetForm();
    } catch (err) {
      setFeedback("save_err_" + err.message);
    } finally {
      setSaving(false);
    }
  };

  // ── Delete ────────────────────────────────────────────────────────────────

  const handleDelete = async (id) => {
    await deleteDoc(doc(db, PORTFOLIO_COL, id));
    setDeleteTarget(null);
  };

  // ── Reorder ───────────────────────────────────────────────────────────────

  const handleReorder = async (index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= projects.length) return;
    const updated = [...projects];
    [updated[index], updated[targetIndex]] = [updated[targetIndex], updated[index]];
    await Promise.all(
      updated.map((p, i) => updateDoc(doc(db, PORTFOLIO_COL, p.id), { order: i }))
    );
  };

  // ── Derived ───────────────────────────────────────────────────────────────

  const formIsOpen = showAdd || !!editProject;
  const feedbackIsOk = feedback === "preview_ok";
  const feedbackIsErr =
    feedback === "preview_err" ||
    feedback === "validation_err" ||
    feedback.startsWith("save_err_");
  const feedbackText = {
    preview_ok: "Preview fetched — fields auto-filled below.",
    preview_err: "Could not fetch preview. Fill the fields manually.",
    validation_err: "URL and project name are required.",
  }[feedback] || (feedback.startsWith("save_err_") ? "Save failed. Try again." : "");

  // ─────────────────────────────────────────────────────────────────────────

  return (
    <div className="space-y-6">

      {/* ── Header ── */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-cream/[0.07] pb-6">
        <div>
          <p className="font-mono text-[0.65rem] uppercase tracking-[0.3em] text-blue">System</p>
          <h1 className="mt-1 font-serif text-3xl text-cream sm:text-4xl">Portfolio Manager</h1>
          <p className="mt-1.5 text-sm text-cream/45">
            Add, edit, and reorder projects shown on the public portfolio page. Paste a URL and
            click&nbsp;"Fetch Preview" to auto-fill details.
          </p>
        </div>
        <button type="button" onClick={openAdd} className={buttonPrimary}>
          + Add Project
        </button>
      </div>

      {/* ── Project list ── */}
      {loading ? (
        <p className="text-sm text-cream/40">Loading projects…</p>
      ) : projects.length === 0 ? (
        <div className="rounded-2xl border border-cream/[0.08] bg-cream/[0.02] py-16 text-center">
          <p className="text-sm text-cream/40">No portfolio projects yet.</p>
          <button type="button" onClick={openAdd} className={`${buttonPrimary} mt-4`}>
            Add your first project
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {projects.map((project, index) => (
            <div
              key={project.id}
              className={`${rowCard} flex flex-wrap items-center gap-3 sm:flex-nowrap`}
            >
              {/* Thumbnail */}
              <div className="hidden h-14 w-20 shrink-0 overflow-hidden rounded-lg sm:block">
                {project.screenshot ? (
                  <img
                    src={project.screenshot}
                    alt={project.name}
                    className="h-full w-full object-cover object-top"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-cream/[0.06]">
                    <span className="font-mono text-[0.5rem] text-cream/20">No img</span>
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold text-cream">{project.name}</p>
                  {project.featured && (
                    <span className="rounded-full bg-blue/[0.15] px-2 py-0.5 font-mono text-[0.55rem] uppercase tracking-widest text-blue/80">
                      Featured
                    </span>
                  )}
                  <span className="rounded-full border border-cream/[0.1] px-2 py-0.5 font-mono text-[0.55rem] uppercase tracking-widest text-cream/35">
                    {project.categoryLabel || project.category}
                  </span>
                  <span className="rounded-full border border-cream/[0.07] px-2 py-0.5 font-mono text-[0.55rem] text-cream/25">
                    {project.span}
                  </span>
                </div>
                <p className="mt-0.5 truncate font-mono text-[0.6rem] text-cream/35">
                  {project.urlLabel || project.url}
                </p>
              </div>

              {/* Actions */}
              <div className="flex shrink-0 items-center gap-2">
                {/* Reorder */}
                <div className="flex flex-col gap-0.5">
                  <button
                    type="button"
                    onClick={() => handleReorder(index, -1)}
                    disabled={index === 0}
                    title="Move up"
                    className="flex h-5 w-5 items-center justify-center rounded font-mono text-[0.6rem] text-cream/30 transition hover:bg-cream/[0.08] hover:text-cream/60 disabled:opacity-20"
                  >
                    ▲
                  </button>
                  <button
                    type="button"
                    onClick={() => handleReorder(index, 1)}
                    disabled={index === projects.length - 1}
                    title="Move down"
                    className="flex h-5 w-5 items-center justify-center rounded font-mono text-[0.6rem] text-cream/30 transition hover:bg-cream/[0.08] hover:text-cream/60 disabled:opacity-20"
                  >
                    ▼
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => openEdit(project)}
                  className={buttonSubtle}
                >
                  Edit
                </button>

                <button
                  type="button"
                  onClick={() => setDeleteTarget(project)}
                  className="rounded-xl border border-red-500/20 bg-red-500/[0.06] px-3 py-1.5 text-xs font-medium text-red-400/70 transition hover:bg-red-500/[0.12] hover:text-red-400"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Add / Edit dialog ── */}
      <Dialog
        open={formIsOpen}
        title={editProject ? `Edit — ${editProject.name}` : "Add Portfolio Project"}
        onClose={closeDialog}
      >
        <div className="space-y-4">

          {/* URL + fetch button */}
          <Field label="Live URL *">
            <div className="flex gap-2">
              <input
                type="url"
                value={form.url}
                onChange={(e) => setForm((f) => ({ ...f, url: e.target.value }))}
                onKeyDown={(e) => e.key === "Enter" && handleFetch()}
                placeholder="https://example.co.za"
                className={`${inputBase} flex-1`}
              />
              <button
                type="button"
                onClick={handleFetch}
                disabled={fetching || !form.url}
                className={`${buttonGhost} shrink-0 whitespace-nowrap`}
              >
                {fetching ? "Fetching…" : "Fetch Preview"}
              </button>
            </div>
          </Field>

          {/* Screenshot preview */}
          {form.screenshot && (
            <div
              className="overflow-hidden rounded-xl border border-cream/[0.09]"
              style={{ height: 150 }}
            >
              <img
                src={form.screenshot}
                alt="Website preview"
                className="h-full w-full object-cover object-top"
              />
            </div>
          )}

          {/* Feedback message */}
          {feedbackText && (
            <p className={`text-sm ${feedbackIsOk ? "text-emerald-400" : feedbackIsErr ? "text-red-400" : "text-cream/50"}`}>
              {feedbackText}
            </p>
          )}

          {/* Name + URL label */}
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Project name *">
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="Bethany Blooms"
                className={inputBase}
              />
            </Field>
            <Field label="URL display label">
              <input
                type="text"
                value={form.urlLabel}
                onChange={(e) => setForm((f) => ({ ...f, urlLabel: e.target.value }))}
                placeholder="bethanyblooms.co.za"
                className={inputBase}
              />
            </Field>
          </div>

          {/* Category + label + year */}
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Category">
              <select
                value={form.category}
                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                className={inputBase}
              >
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Category label (public)">
              <input
                type="text"
                value={form.categoryLabel}
                onChange={(e) => setForm((f) => ({ ...f, categoryLabel: e.target.value }))}
                placeholder="E-Commerce"
                className={inputBase}
              />
            </Field>
            <Field label="Year">
              <input
                type="text"
                value={form.year}
                onChange={(e) => setForm((f) => ({ ...f, year: e.target.value }))}
                placeholder="2025"
                className={inputBase}
              />
            </Field>
          </div>

          {/* Grid span */}
          <Field label="Grid span">
            <select
              value={form.span}
              onChange={(e) => setForm((f) => ({ ...f, span: e.target.value }))}
              className={inputBase}
            >
              {SPANS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </Field>

          {/* Summary */}
          <Field label="Summary">
            <textarea
              value={form.summary}
              onChange={(e) => setForm((f) => ({ ...f, summary: e.target.value }))}
              rows={3}
              placeholder="Short description of the project and what it achieved…"
              className={textareaBase}
            />
          </Field>

          {/* Outcomes */}
          <Field label="Outcomes (comma-separated)">
            <input
              type="text"
              value={form.outcomes}
              onChange={(e) => setForm((f) => ({ ...f, outcomes: e.target.value }))}
              placeholder="Online shop, Workshop bookings, Product catalogue"
              className={inputBase}
            />
          </Field>

          {/* Featured toggle */}
          <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-cream/[0.09] bg-cream/[0.03] p-4">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(e) => setForm((f) => ({ ...f, featured: e.target.checked }))}
              className="h-4 w-4 accent-blue"
            />
            <span className="text-sm text-cream/70">
              Show as featured case study on portfolio page
            </span>
          </label>

          {/* Featured fields */}
          {form.featured && (
            <>
              <Field label="Case study headline">
                <input
                  type="text"
                  value={form.featuredTitle}
                  onChange={(e) => setForm((f) => ({ ...f, featuredTitle: e.target.value }))}
                  placeholder="How [Client] solved [problem] with a new system"
                  className={inputBase}
                />
              </Field>
              <Field label="Case study body">
                <textarea
                  value={form.featuredBody}
                  onChange={(e) => setForm((f) => ({ ...f, featuredBody: e.target.value }))}
                  rows={4}
                  placeholder="Describe the problem, solution, and outcome…"
                  className={textareaBase}
                />
              </Field>
            </>
          )}

          {/* Dialog actions */}
          <div className="flex justify-end gap-3 border-t border-cream/[0.07] pt-4">
            <button type="button" onClick={closeDialog} className={buttonGhost}>
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className={buttonPrimary}
            >
              {saving ? "Saving…" : editProject ? "Save changes" : "Add project"}
            </button>
          </div>
        </div>
      </Dialog>

      {/* ── Delete confirmation ── */}
      <Dialog
        open={!!deleteTarget}
        title="Delete project"
        onClose={() => setDeleteTarget(null)}
      >
        <p className="text-sm leading-relaxed text-cream/60">
          Are you sure you want to remove{" "}
          <span className="font-semibold text-cream">{deleteTarget?.name}</span> from the
          portfolio? This cannot be undone.
        </p>
        <div className="mt-5 flex justify-end gap-3">
          <button type="button" onClick={() => setDeleteTarget(null)} className={buttonGhost}>
            Cancel
          </button>
          <button
            type="button"
            onClick={() => handleDelete(deleteTarget.id)}
            className="rounded-xl bg-red-500/[0.15] px-4 py-2 text-sm font-semibold text-red-400 transition hover:bg-red-500/[0.25]"
          >
            Delete
          </button>
        </div>
      </Dialog>
    </div>
  );
}
