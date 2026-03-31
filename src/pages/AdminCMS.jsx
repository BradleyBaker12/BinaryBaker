import { useEffect, useMemo, useState } from "react";
import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc
} from "firebase/firestore";
import { ref, uploadBytesResumable } from "firebase/storage";
import { useOutletContext } from "react-router-dom";
import Dialog from "../components/Dialog.jsx";
import StorageDownloadButton from "../components/StorageDownloadButton.jsx";
import { auth, db, storage } from "../firebase.js";
import {
  buildDocumentClientIds,
  syncDocumentMirrors
} from "../utils/clientAccess.js";
import {
  buttonGhost,
  buttonPrimary,
  buttonSubtle,
  cardBase,
  contentSections,
  documentTypes,
  inputBase,
  labelBase,
  pillBase,
  rowCard,
  textareaBase
} from "./adminData";
import { isOrgAdminRole } from "../utils/roles.js";

const TAB_DOCS = "documents";
const TAB_CONTENT = "website";

const sectionLabels = {
  hero: "Hero Section",
  services: "Services",
  testimonials: "Testimonials",
  team: "Team",
  faqs: "FAQs"
};

const sectionFields = {
  services: [
    { key: "title", label: "Service title", placeholder: "Website Design" },
    { key: "description", label: "Description", placeholder: "What this service covers…", multiline: true }
  ],
  testimonials: [
    { key: "name", label: "Name", placeholder: "Jane Doe" },
    { key: "company", label: "Company", placeholder: "Acme Corp" },
    { key: "quote", label: "Quote", placeholder: "Working with Binary Baker was…", multiline: true }
  ],
  team: [
    { key: "name", label: "Name", placeholder: "Bradley Smith" },
    { key: "role", label: "Role", placeholder: "Founder & Developer" },
    { key: "bio", label: "Bio", placeholder: "Short bio…", multiline: true }
  ],
  faqs: [
    { key: "question", label: "Question", placeholder: "What is your turnaround time?" },
    { key: "answer", label: "Answer", placeholder: "Typically 4–6 weeks…", multiline: true }
  ]
};

const formatTs = (v) => {
  if (!v) return "—";
  if (typeof v?.toDate === "function") return v.toDate().toLocaleDateString();
  if (typeof v?.seconds === "number") return new Date(v.seconds * 1000).toLocaleDateString();
  return "—";
};

const isAdmin = (role) => isOrgAdminRole(role);

// ── Hero Editor ───────────────────────────────────────────────────────────────
function HeroEditor({ orgId }) {
  const [data, setData] = useState({ title: "", subtitle: "", ctaLabel: "", ctaHref: "" });
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    if (!orgId) return;
    getDoc(doc(db, "orgs", orgId, "content", "hero")).then((snap) => {
      if (snap.exists()) setData((p) => ({ ...p, ...snap.data() }));
    });
  }, [orgId]);

  const handleSave = async () => {
    if (!orgId) return;
    setSaving(true);
    try {
      await setDoc(
        doc(db, "orgs", orgId, "content", "hero"),
        { ...data, updatedAt: serverTimestamp(), updatedBy: auth.currentUser?.uid || "" },
        { merge: true }
      );
      setFeedback("Saved.");
    } catch {
      setFeedback("Failed to save.");
    } finally {
      setSaving(false);
      setTimeout(() => setFeedback(""), 3000);
    }
  };

  return (
    <div className="grid gap-4">
      <label className={labelBase}>
        Headline
        <input
          className={inputBase}
          value={data.title}
          onChange={(e) => setData((p) => ({ ...p, title: e.target.value }))}
          placeholder="We build digital systems…"
        />
      </label>
      <label className={labelBase}>
        Subtitle
        <textarea
          className={textareaBase}
          value={data.subtitle}
          onChange={(e) => setData((p) => ({ ...p, subtitle: e.target.value }))}
          placeholder="Short supporting description…"
        />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className={labelBase}>
          CTA label
          <input
            className={inputBase}
            value={data.ctaLabel}
            onChange={(e) => setData((p) => ({ ...p, ctaLabel: e.target.value }))}
            placeholder="Get a free quote"
          />
        </label>
        <label className={labelBase}>
          CTA link
          <input
            className={inputBase}
            value={data.ctaHref}
            onChange={(e) => setData((p) => ({ ...p, ctaHref: e.target.value }))}
            placeholder="/free-quote"
          />
        </label>
      </div>
      <div className="flex items-center gap-3">
        <button
          className={`${buttonPrimary} ${saving ? "opacity-60" : ""}`}
          type="button"
          onClick={handleSave}
          disabled={saving}
        >
          {saving ? "Saving…" : "Save hero"}
        </button>
        {feedback && (
          <span className="text-sm text-emerald-400">{feedback}</span>
        )}
      </div>
    </div>
  );
}

// ── Array Section Editor ──────────────────────────────────────────────────────
function ArraySectionEditor({ orgId, sectionKey, fields }) {
  const [items, setItems] = useState([]);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    if (!orgId) return;
    getDoc(doc(db, "orgs", orgId, "content", sectionKey)).then((snap) => {
      if (snap.exists()) setItems(snap.data().items || []);
    });
  }, [orgId, sectionKey]);

  const updateItem = (i, field, value) =>
    setItems((p) => p.map((item, idx) => (idx === i ? { ...item, [field]: value } : item)));

  const addItem = () =>
    setItems((p) => [...p, Object.fromEntries(fields.map((f) => [f.key, ""]))]);

  const removeItem = (i) => setItems((p) => p.filter((_, idx) => idx !== i));

  const handleSave = async () => {
    if (!orgId) return;
    setSaving(true);
    try {
      await setDoc(
        doc(db, "orgs", orgId, "content", sectionKey),
        { items, updatedAt: serverTimestamp(), updatedBy: auth.currentUser?.uid || "" },
        { merge: true }
      );
      setFeedback("Saved.");
    } catch {
      setFeedback("Failed to save.");
    } finally {
      setSaving(false);
      setTimeout(() => setFeedback(""), 3000);
    }
  };

  return (
    <div className="grid gap-4">
      {items.map((item, i) => (
        <div
          key={i}
          className="relative grid gap-3 rounded-xl border border-cream/[0.09] bg-cream/[0.03] p-4"
        >
          <button
            type="button"
            className="absolute right-3 top-3 text-xs text-cream/25 hover:text-rose-400 transition"
            onClick={() => removeItem(i)}
          >
            Remove
          </button>
          {fields.map((f) => (
            <label key={f.key} className={labelBase}>
              {f.label}
              {f.multiline ? (
                <textarea
                  className={textareaBase}
                  value={item[f.key] || ""}
                  onChange={(e) => updateItem(i, f.key, e.target.value)}
                  placeholder={f.placeholder || ""}
                />
              ) : (
                <input
                  className={inputBase}
                  value={item[f.key] || ""}
                  onChange={(e) => updateItem(i, f.key, e.target.value)}
                  placeholder={f.placeholder || ""}
                />
              )}
            </label>
          ))}
        </div>
      ))}
      <button
        type="button"
        className="text-sm font-semibold text-blue hover:underline underline-offset-2"
        onClick={addItem}
      >
        + Add item
      </button>
      <div className="flex items-center gap-3">
        <button
          className={`${buttonPrimary} ${saving ? "opacity-60" : ""}`}
          type="button"
          onClick={handleSave}
          disabled={saving}
        >
          {saving ? "Saving…" : `Save ${sectionLabels[sectionKey] || sectionKey}`}
        </button>
        {feedback && <span className="text-sm text-emerald-400">{feedback}</span>}
      </div>
    </div>
  );
}

// ── Document Vault ────────────────────────────────────────────────────────────
function DocumentVault({ orgId, orgRole, projects }) {
  const [documents, setDocuments] = useState([]);
  const [projectFilter, setProjectFilter] = useState("all");
  const [showUpload, setShowUpload] = useState(false);
  const [uploadFile, setUploadFile] = useState(null);
  const [uploadForm, setUploadForm] = useState({ projectId: "", type: "other", visibleToClient: false });
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  useEffect(() => {
    if (!orgId) { setDocuments([]); return; }
    const q = query(collection(db, "orgs", orgId, "documents"), orderBy("createdAt", "desc"));
    return onSnapshot(q, (snap) => {
      setDocuments(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
  }, [orgId]);

  const projectLookup = useMemo(
    () => projects.reduce((acc, project) => {
      acc[project.id] = project;
      return acc;
    }, {}),
    [projects]
  );

  const filtered =
    projectFilter === "all"
      ? documents
      : documents.filter((d) => d.projectId === projectFilter);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!uploadFile || !orgId) return;
    setUploading(true);
    setUploadProgress(0);
    setFeedback({ type: "", message: "" });
    try {
      const path = `orgs/${orgId}/docs/${uploadForm.projectId || "general"}/${Date.now()}_${uploadFile.name}`;
      const documentRef = doc(collection(db, "orgs", orgId, "documents"));
      const documentClientIds = buildDocumentClientIds({
        project: projectLookup[uploadForm.projectId]
      });
      const visibleToClient = uploadForm.visibleToClient && documentClientIds.length > 0;
      const storageRef = ref(storage, path);
      const task = uploadBytesResumable(storageRef, uploadFile, {
        contentType: uploadFile.type || undefined,
        customMetadata: {
          documentId: documentRef.id
        }
      });
      await new Promise((resolve, reject) => {
        task.on(
          "state_changed",
          (snap) => setUploadProgress(Math.round((snap.bytesTransferred / snap.totalBytes) * 100)),
          reject,
          resolve
        );
      });
      await setDoc(documentRef, {
        name: uploadFile.name,
        type: uploadForm.type,
        storagePath: path,
        projectId: uploadForm.projectId || "",
        clientIds: documentClientIds,
        clientId: documentClientIds[0] || "",
        visibleToClient,
        uploadedBy: auth.currentUser?.uid || "",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      await syncDocumentMirrors({
        db,
        orgId,
        documentId: documentRef.id,
        clientIds: documentClientIds
      });
      setFeedback({
        type: "success",
        message: visibleToClient || !uploadForm.visibleToClient
          ? `${uploadFile.name} uploaded.`
          : `${uploadFile.name} uploaded. Client visibility was disabled because that project has no linked clients.`
      });
      setUploadFile(null);
      setUploadForm({ projectId: "", type: "other", visibleToClient: false });
      setShowUpload(false);
    } catch {
      setFeedback({ type: "error", message: "Upload failed. Check Firebase Storage rules." });
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const toggleVisibility = async (docItem) => {
    if (!docItem.visibleToClient && (!Array.isArray(docItem.clientIds) || docItem.clientIds.length === 0)) {
      setFeedback({
        type: "error",
        message: "Link the document to a project with assigned clients before making it client visible."
      });
      return;
    }

    try {
      await updateDoc(doc(db, "orgs", orgId, "documents", docItem.id), {
        visibleToClient: !docItem.visibleToClient,
        updatedAt: serverTimestamp()
      });
      await syncDocumentMirrors({
        db,
        orgId,
        documentId: docItem.id,
        clientIds: docItem.clientIds || [],
        previousClientIds: docItem.clientIds || []
      });
    } catch {
      console.error("Failed to toggle visibility");
    }
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <select
          className={`${inputBase} max-w-[200px]`}
          value={projectFilter}
          onChange={(e) => setProjectFilter(e.target.value)}
        >
          <option value="all">All projects</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => {
            setUploadFile(null);
            setUploadForm({ projectId: "", type: "other", visibleToClient: false });
            setFeedback({ type: "", message: "" });
            setShowUpload(true);
          }}
          className={buttonPrimary}
        >
          Upload document
        </button>
      </div>

      {feedback.message && (
        <p
          className={`rounded-xl px-3 py-2 text-sm ${
            feedback.type === "error"
              ? "border border-rose-500/30 bg-rose-500/[0.08] text-rose-400"
              : "border border-emerald-500/30 bg-emerald-500/[0.08] text-emerald-400"
          }`}
        >
          {feedback.message}
        </p>
      )}

      {/* Document list */}
      <div className={cardBase}>
        <div className="space-y-3">
          {filtered.length === 0 && (
            <p className="text-sm text-cream/40">No documents uploaded yet.</p>
          )}
          {filtered.map((d) => (
            <article key={d.id} className={rowCard}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-cream">{d.name}</p>
                  <p className="mt-0.5 text-xs text-cream/35">
                    {d.type} · {formatTs(d.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    className={`${pillBase} cursor-pointer transition ${
                      d.visibleToClient
                        ? "bg-emerald-500/15 text-emerald-400"
                        : "bg-cream/[0.08] text-cream/40"
                    }`}
                    onClick={() => toggleVisibility(d)}
                    title="Toggle client visibility"
                  >
                    {d.visibleToClient ? "Client visible" : "Internal"}
                  </button>
                  <StorageDownloadButton
                    storagePath={d.storagePath}
                    filename={d.name}
                    fallbackHref={d.downloadUrl || ""}
                    className={buttonSubtle}
                  >
                    Download
                  </StorageDownloadButton>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Upload dialog */}
      <Dialog open={showUpload} title="Upload document" onClose={() => setShowUpload(false)}>
        <form className="grid gap-4" onSubmit={handleUpload}>
          <label className={labelBase}>
            File
            <input
              className={inputBase}
              type="file"
              onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
              required
            />
          </label>
          <label className={labelBase}>
            Project
            <select
              className={inputBase}
              value={uploadForm.projectId}
              onChange={(e) => setUploadForm((p) => ({ ...p, projectId: e.target.value }))}
            >
              <option value="">General / No project</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </label>
          <label className={labelBase}>
            Document type
            <select
              className={inputBase}
              value={uploadForm.type}
              onChange={(e) => setUploadForm((p) => ({ ...p, type: e.target.value }))}
            >
              {documentTypes.map((t) => (
                <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
              ))}
            </select>
          </label>
          <label className="flex cursor-pointer items-center gap-3 text-sm font-medium text-cream/60">
            <input
              type="checkbox"
              checked={uploadForm.visibleToClient}
              onChange={(e) =>
                setUploadForm((p) => ({ ...p, visibleToClient: e.target.checked }))
              }
              className="rounded accent-blue"
            />
            Visible to client in portal
          </label>
          {uploading && (
            <div className="h-1.5 overflow-hidden rounded-full bg-cream/[0.08]">
              <div
                className="h-full bg-blue transition-all"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          )}
          <div className="flex justify-end gap-3 border-t border-cream/[0.08] pt-4">
            <button type="button" onClick={() => setShowUpload(false)} className={buttonGhost}>
              Cancel
            </button>
            <button
              className={`${buttonPrimary} ${uploading ? "cursor-not-allowed opacity-60" : ""}`}
              type="submit"
              disabled={uploading}
            >
              {uploading ? `Uploading ${uploadProgress}%…` : "Upload"}
            </button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}

// ── AdminCMS ──────────────────────────────────────────────────────────────────
export default function AdminCMS() {
  const { orgId, orgRole, projects } = useOutletContext();
  const [tab, setTab] = useState(TAB_DOCS);
  const [activeSection, setActiveSection] = useState("hero");

  const canEdit = isAdmin(orgRole);

  const tabCls = (t) =>
    `rounded-xl px-4 py-2 text-xs font-semibold transition ${
      tab === t
        ? "bg-cream/[0.12] text-cream"
        : "text-cream/40 hover:bg-cream/[0.06] hover:text-cream"
    }`;

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="border-b border-cream/[0.07] pb-6">
        <p className="font-mono text-[0.65rem] uppercase tracking-[0.3em] text-blue">System</p>
        <h1 className="mt-1 font-serif text-3xl text-cream">Content management</h1>
        <p className="mt-1.5 text-sm text-cream/45">
          Edit website sections and manage client-facing documents.
        </p>
      </div>

      {/* Tab bar */}
      <div className="flex gap-2">
        <button type="button" className={tabCls(TAB_DOCS)} onClick={() => setTab(TAB_DOCS)}>
          Documents
        </button>
        <button type="button" className={tabCls(TAB_CONTENT)} onClick={() => setTab(TAB_CONTENT)}>
          Website content
        </button>
      </div>

      {tab === TAB_DOCS && (
        <DocumentVault orgId={orgId} orgRole={orgRole} projects={projects} />
      )}

      {tab === TAB_CONTENT && !canEdit && (
        <div className={`${cardBase} text-center`}>
          <p className="text-sm font-semibold text-cream/70">Access restricted</p>
          <p className="mt-1.5 text-sm text-cream/40">
            Website content editing requires admin or super-admin role.
          </p>
        </div>
      )}

      {tab === TAB_CONTENT && canEdit && (
        <div className="grid gap-6 lg:grid-cols-[200px_minmax(0,1fr)]">
          {/* Section nav */}
          <nav className={cardBase}>
            <p className="mb-3 font-mono text-[0.6rem] uppercase tracking-[0.25em] text-cream/25">
              Sections
            </p>
            <div className="space-y-0.5">
              {contentSections.map((section) => (
                <button
                  key={section}
                  type="button"
                  className={`w-full rounded-xl px-3 py-2 text-left text-sm font-medium transition ${
                    activeSection === section
                      ? "bg-blue/[0.15] text-blue"
                      : "text-cream/45 hover:bg-cream/[0.06] hover:text-cream"
                  }`}
                  onClick={() => setActiveSection(section)}
                >
                  {sectionLabels[section]}
                </button>
              ))}
            </div>
          </nav>

          {/* Section editor */}
          <div className={cardBase}>
            <h3 className="mb-5 text-sm font-semibold uppercase tracking-[0.15em] text-cream/40">
              {sectionLabels[activeSection]}
            </h3>
            {activeSection === "hero" && <HeroEditor orgId={orgId} />}
            {activeSection !== "hero" && sectionFields[activeSection] && (
              <ArraySectionEditor
                orgId={orgId}
                sectionKey={activeSection}
                fields={sectionFields[activeSection]}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
