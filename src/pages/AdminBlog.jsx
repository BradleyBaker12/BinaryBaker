import { useEffect, useRef, useState } from "react";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import { ref as storageRef, uploadBytes, getDownloadURL } from "firebase/storage";
import { useOutletContext } from "react-router-dom";
import { auth, db, storage } from "../firebase.js";
import {
  buttonGhost,
  buttonPrimary,
  inputBase,
  labelBase,
  rowCard,
  textareaBase,
} from "./adminData";
import {
  createExcerpt,
  estimateReadingTime,
  formatBlogDate,
  slugifyBlogTitle,
  sortBlogPosts,
} from "../utils/blog.js";
import RichEditor from "../components/RichEditor.jsx";

// ─── Helpers ──────────────────────────────────────────────────────────────────

const emptyForm = {
  title: "",
  category: "Insights",
  excerpt: "",
  status: "draft",
  authorName: "",
};

function statusBadge(status) {
  return status === "published"
    ? "bg-emerald-500/[0.12] text-emerald-300 border-emerald-500/20"
    : "bg-cream/[0.06] text-cream/40 border-cream/[0.08]";
}

// ─── Post Composer Modal ───────────────────────────────────────────────────────

function PostModal({ open, onClose, onSave, saving, feedback, editingPost, orgId }) {
  const [form, setForm] = useState(emptyForm);
  const [uploadingImage, setUploadingImage] = useState(false);
  const titleRef = useRef(null);
  const editorRef = useRef(null);

  useEffect(() => {
    if (open) {
      setForm(
        editingPost
          ? {
              title: editingPost.title || "",
              category: editingPost.category || "Insights",
              excerpt: editingPost.excerpt || "",
              status: editingPost.status || "draft",
              authorName: editingPost.authorName || "",
            }
          : emptyForm
      );
      setTimeout(() => titleRef.current?.focus(), 60);
    }
  }, [open, editingPost]);

  if (!open) return null;

  const handleImageUpload = async (file) => {
    setUploadingImage(true);
    try {
      const ext = file.name.split(".").pop();
      const name = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
      const path = `blog-images/${orgId}/${name}`;
      const fileRef = storageRef(storage, path);
      await uploadBytes(fileRef, file);
      const url = await getDownloadURL(fileRef);
      return url;
    } catch (err) {
      console.error("[AdminBlog] image upload failed", err);
      return null;
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const body = editorRef.current?.getHTML() ?? "";
    onSave({ ...form, body });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-4 pt-8 sm:p-6 sm:pt-10"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="absolute inset-0 bg-ink/80 backdrop-blur-sm" aria-hidden="true" />

      <div className="relative w-full max-w-2xl overflow-hidden rounded-[1.6rem] border border-cream/[0.09] bg-[#080c18] shadow-[0_32px_80px_rgba(0,0,0,0.65)]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-cream/[0.07] px-6 py-4 sm:px-7">
          <div>
            <p className="font-mono text-[0.58rem] uppercase tracking-[0.28em] text-blue/70">
              {editingPost ? "Edit post" : "New post"}
            </p>
            <h2 className="mt-0.5 text-base font-bold text-cream">
              {editingPost ? (editingPost.title || "Edit post") : "Create a new blog post"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-cream/[0.09] text-cream/40 transition hover:border-cream/20 hover:text-cream"
            aria-label="Close"
          >
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M3 3l10 10M13 3L3 13" />
            </svg>
          </button>
        </div>

        {/* Form */}
        <form id="post-form" className="grid gap-4 px-6 py-5 sm:px-7" onSubmit={handleSubmit}>
          {/* Title + Category */}
          <div className="grid gap-4 sm:grid-cols-[1fr_180px]">
            <label className={labelBase}>
              Title *
              <input
                ref={titleRef}
                className={inputBase}
                value={form.title}
                onChange={(e) => setForm((c) => ({ ...c, title: e.target.value }))}
                placeholder="Why most business websites fail to convert"
              />
            </label>
            <label className={labelBase}>
              Category
              <input
                className={inputBase}
                value={form.category}
                onChange={(e) => setForm((c) => ({ ...c, category: e.target.value }))}
                placeholder="SEO, Design…"
              />
            </label>
          </div>

          {/* Author + Status */}
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={labelBase}>
              Author name
              <input
                className={inputBase}
                value={form.authorName}
                onChange={(e) => setForm((c) => ({ ...c, authorName: e.target.value }))}
                placeholder="Bradley"
              />
            </label>
            <label className={labelBase}>
              Status
              <select
                className={inputBase}
                value={form.status}
                onChange={(e) => setForm((c) => ({ ...c, status: e.target.value }))}
              >
                <option value="draft">Draft — not visible yet</option>
                <option value="published">Published — live on site</option>
              </select>
            </label>
          </div>

          {/* Excerpt */}
          <label className={labelBase}>
            Excerpt
            <textarea
              className={`${textareaBase} min-h-[64px]`}
              value={form.excerpt}
              onChange={(e) => setForm((c) => ({ ...c, excerpt: e.target.value }))}
              placeholder="Optional short summary — auto-generated if left blank."
            />
          </label>

          {/* Body — rich text editor */}
          <div className="grid gap-1.5">
            <span className={labelBase} style={{ display: "block" }}>
              Body *
              {uploadingImage && (
                <span className="ml-2 font-mono text-[0.6rem] text-blue/70">Uploading image…</span>
              )}
            </span>
            <RichEditor
              key={editingPost?.id ?? "new"}
              ref={editorRef}
              initialContent={editingPost?.body ?? ""}
              onImageUpload={handleImageUpload}
            />
          </div>

          {/* Feedback */}
          {feedback.message && (
            <p
              className={`rounded-xl border px-4 py-3 text-sm ${
                feedback.type === "error"
                  ? "border-rose-500/30 bg-rose-500/[0.08] text-rose-300"
                  : "border-emerald-500/30 bg-emerald-500/[0.08] text-emerald-300"
              }`}
            >
              {feedback.message}
            </p>
          )}
        </form>

        {/* Footer */}
        <div className="flex items-center justify-between gap-4 border-t border-cream/[0.07] px-6 py-4 sm:px-7">
          <p className="text-xs text-cream/30">
            Slug and SEO description are auto-generated from the title and body.
          </p>
          <div className="flex items-center gap-3">
            <button type="button" className={buttonGhost} onClick={onClose}>
              Cancel
            </button>
            <button
              type="submit"
              form="post-form"
              className={`${buttonPrimary} ${saving || uploadingImage ? "cursor-not-allowed opacity-60" : ""}`}
              disabled={saving || uploadingImage}
            >
              {saving ? "Saving…" : editingPost ? "Update post" : "Publish post"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function AdminBlog() {
  const { orgId } = useOutletContext();

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPost, setEditingPost] = useState(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  useEffect(() => {
    if (!orgId) return;
    setLoading(true);
    const q = query(
      collection(db, "orgs", orgId, "blogPosts"),
      orderBy("createdAt", "desc")
    );
    return onSnapshot(
      q,
      (snap) => {
        setPosts(sortBlogPosts(snap.docs.map((d) => ({ id: d.id, ...d.data() }))));
        setLoading(false);
      },
      (err) => {
        console.error("[AdminBlog] snapshot error", err);
        setLoading(false);
      }
    );
  }, [orgId]);

  const openNew = () => {
    setEditingPost(null);
    setFeedback({ type: "", message: "" });
    setModalOpen(true);
  };

  const openEdit = (post) => {
    setEditingPost(post);
    setFeedback({ type: "", message: "" });
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;
    setModalOpen(false);
    setEditingPost(null);
    setFeedback({ type: "", message: "" });
  };

  const handleSave = async (form) => {
    const title = form.title.trim();
    const slug = slugifyBlogTitle(title);
    const body = (form.body ?? "").trim();

    if (!title || !slug || !body || body === "<p></p>") {
      setFeedback({ type: "error", message: "Title and body are required." });
      return;
    }

    setSaving(true);
    setFeedback({ type: "", message: "" });

    try {
      const targetId = editingPost ? editingPost.id : slug;
      const postRef = doc(db, "orgs", orgId, "blogPosts", targetId);

      if (!editingPost) {
        const snap = await getDoc(postRef);
        if (snap.exists()) {
          setFeedback({ type: "error", message: "A post with that title already exists. Change the title." });
          setSaving(false);
          return;
        }
      }

      const authorName =
        form.authorName.trim() ||
        editingPost?.authorName ||
        auth.currentUser?.displayName ||
        auth.currentUser?.email ||
        "Binary Baker";

      const excerpt = form.excerpt.trim() || createExcerpt(body, 190);

      await setDoc(postRef, {
        title,
        slug: editingPost ? (editingPost.slug || editingPost.id) : slug,
        category: form.category.trim() || "Insights",
        excerpt,
        seoDescription: createExcerpt(body, 155),
        body,
        status: form.status,
        authorName,
        createdAt: editingPost?.createdAt || serverTimestamp(),
        updatedAt: serverTimestamp(),
        updatedBy: auth.currentUser?.uid || "",
        publishedAt:
          form.status === "published"
            ? editingPost?.publishedAt || serverTimestamp()
            : null,
      });

      setFeedback({
        type: "success",
        message: editingPost ? "Post updated." : "Post created.",
      });

      setTimeout(() => {
        setModalOpen(false);
        setEditingPost(null);
        setFeedback({ type: "", message: "" });
      }, 900);
    } catch (err) {
      console.error("[AdminBlog] save error", err);
      setFeedback({ type: "error", message: "Could not save the post right now." });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (post) => {
    if (!window.confirm(`Delete "${post.title}"? This cannot be undone.`)) return;
    try {
      await deleteDoc(doc(db, "orgs", orgId, "blogPosts", post.id));
      setFeedback({ type: "success", message: "Post deleted." });
    } catch (err) {
      console.error("[AdminBlog] delete error", err);
      setFeedback({ type: "error", message: "Could not delete the post." });
    }
  };

  const published = posts.filter((p) => p.status === "published").length;
  const drafts = posts.filter((p) => p.status === "draft").length;

  return (
    <>
      <PostModal
        open={modalOpen}
        onClose={closeModal}
        onSave={handleSave}
        saving={saving}
        feedback={feedback}
        editingPost={editingPost}
        orgId={orgId}
      />

      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-cream">Blog Posts</h1>
            <p className="mt-1 text-sm text-cream/45">
              {loading ? "Loading…" : `${published} published · ${drafts} draft`}
            </p>
          </div>
          <button type="button" className={buttonPrimary} onClick={openNew}>
            + New post
          </button>
        </div>

        {/* Inline feedback (outside modal) */}
        {!modalOpen && feedback.message && (
          <p
            className={`rounded-xl border px-4 py-3 text-sm ${
              feedback.type === "error"
                ? "border-rose-500/30 bg-rose-500/[0.08] text-rose-300"
                : "border-emerald-500/30 bg-emerald-500/[0.08] text-emerald-300"
            }`}
          >
            {feedback.message}
          </p>
        )}

        {/* Post list */}
        <div className="rounded-2xl border border-cream/[0.09] bg-cream/[0.02] p-5">
          <p className="mb-4 font-mono text-[0.58rem] uppercase tracking-[0.28em] text-cream/40">
            All posts ({posts.length})
          </p>

          {loading && (
            <p className="py-6 text-center text-sm text-cream/40">Loading…</p>
          )}

          {!loading && posts.length === 0 && (
            <div className="py-10 text-center">
              <p className="text-sm font-semibold text-cream/60">No posts yet.</p>
              <p className="mt-1 text-xs text-cream/35">
                Click{" "}
                <button
                  type="button"
                  className="text-blue underline underline-offset-2"
                  onClick={openNew}
                >
                  + New post
                </button>{" "}
                to write the first one.
              </p>
            </div>
          )}

          <div className="space-y-2.5">
            {posts.map((post) => (
              <div key={post.id} className={rowCard}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-cream/85">{post.title}</p>
                    <p className="mt-0.5 text-[0.68rem] text-cream/35">
                      {post.category || "Insights"} · {formatBlogDate(post.publishedAt || post.updatedAt || post.createdAt)} · {estimateReadingTime(post.body)} min read
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[0.58rem] font-semibold uppercase tracking-[0.14em] ${statusBadge(post.status)}`}
                  >
                    {post.status}
                  </span>
                </div>
                <div className="mt-3 flex items-center gap-4">
                  <button
                    type="button"
                    className="text-xs font-semibold text-blue transition hover:text-blue/70"
                    onClick={() => openEdit(post)}
                  >
                    Edit
                  </button>
                  <a
                    href={`/blog/${post.slug || post.id}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-semibold text-cream/40 transition hover:text-cream"
                  >
                    View live ↗
                  </a>
                  <button
                    type="button"
                    className="text-xs font-semibold text-rose-400 transition hover:text-rose-300"
                    onClick={() => handleDelete(post)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
