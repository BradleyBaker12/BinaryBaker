import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
} from "firebase/firestore";
import MarketingLayout from "../components/MarketingLayout.jsx";
import RelatedPages from "../components/RelatedPages.jsx";
import { auth, db } from "../firebase.js";
import { useAuthRole } from "../hooks/useAuthRole.js";
import { getSeoRoute } from "../seo/routes.js";
import useSeoPage from "../seo/useSeoPage.js";
import { getOrgId } from "../utils/org.js";
import {
  createExcerpt,
  estimateReadingTime,
  formatBlogDate,
  slugifyBlogTitle,
  sortBlogPosts,
} from "../utils/blog.js";
import { isOrgAdminRole } from "../utils/roles.js";
import { CtaStrip } from "../ds";

const emptyForm = {
  title: "",
  slug: "",
  category: "Insights",
  excerpt: "",
  seoDescription: "",
  body: "",
  status: "draft",
  authorName: "",
};

const fieldLabelCls = "grid gap-2 text-sm font-medium text-cream/65";
const inputCls = "h-11 w-full rounded-xl border border-cream/[0.14] bg-cream/[0.04] px-4 text-[0.93rem] text-cream placeholder:text-cream/28 transition focus:border-blue/45 focus:outline-none focus:ring-1 focus:ring-blue/20";
const textareaCls = "min-h-[140px] w-full resize-y rounded-xl border border-cream/[0.14] bg-cream/[0.04] px-4 py-3 text-[0.93rem] text-cream placeholder:text-cream/28 transition focus:border-blue/45 focus:outline-none focus:ring-1 focus:ring-blue/20";

function PostMeta({ post }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[0.72rem] uppercase tracking-[0.22em] text-cream/35">
      <span>{post.category || "Insights"}</span>
      <span>{formatBlogDate(post.publishedAt || post.updatedAt || post.createdAt)}</span>
      <span>{estimateReadingTime(post.body)} min read</span>
    </div>
  );
}

export default function Blog() {
  const page = getSeoRoute("blog");
  useSeoPage("blog");

  const orgId = getOrgId();
  const { role, uid, loading: roleLoading } = useAuthRole();
  const canManagePosts = isOrgAdminRole(role);

  const [posts, setPosts] = useState([]);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  useEffect(() => {
    if (roleLoading) {
      return undefined;
    }

    setLoadingPosts(true);
    setLoadError("");

    const postsRef = collection(db, "orgs", orgId, "blogPosts");
    const postsQuery = canManagePosts
      ? postsRef
      : query(postsRef, where("status", "==", "published"));

    return onSnapshot(
      postsQuery,
      (snapshot) => {
        setPosts(sortBlogPosts(snapshot.docs.map((item) => ({ id: item.id, ...item.data() }))));
        setLoadingPosts(false);
      },
      (error) => {
        console.error("[Blog] failed to load posts", error);
        setLoadError("We could not load blog posts right now.");
        setLoadingPosts(false);
      }
    );
  }, [canManagePosts, orgId, roleLoading]);

  const publishedPosts = useMemo(
    () => posts.filter((post) => post.status === "published"),
    [posts]
  );
  const featuredPost = publishedPosts[0] || null;
  const secondaryPosts = publishedPosts.slice(1);

  const resetComposer = () => {
    setForm(emptyForm);
    setEditingId("");
    setSlugTouched(false);
  };

  const handleTitleChange = (event) => {
    const { value } = event.target;
    setForm((current) => ({
      ...current,
      title: value,
      slug: !slugTouched && !editingId ? slugifyBlogTitle(value) : current.slug,
    }));
  };

  const handleSave = async (event) => {
    event.preventDefault();

    const title = form.title.trim();
    const slug = slugifyBlogTitle(form.slug || form.title);
    const body = form.body.trim();

    if (!title || !slug || !body) {
      setFeedback({ type: "error", message: "Title, slug, and body are required." });
      return;
    }

    setSaving(true);
    setFeedback({ type: "", message: "" });

    try {
      const postRef = doc(db, "orgs", orgId, "blogPosts", slug);
      const existingPost = posts.find((post) => post.id === editingId) || null;

      if (!existingPost) {
        const existingSnapshot = await getDoc(postRef);
        if (existingSnapshot.exists()) {
          setFeedback({ type: "error", message: "That slug already exists. Change the title or slug and try again." });
          setSaving(false);
          return;
        }
      }

      const authorName =
        form.authorName.trim() ||
        existingPost?.authorName ||
        auth.currentUser?.displayName ||
        auth.currentUser?.email ||
        "Binary Baker";

      await setDoc(postRef, {
        title,
        slug,
        category: form.category.trim() || "Insights",
        excerpt: form.excerpt.trim() || createExcerpt(body, 190),
        seoDescription: form.seoDescription.trim() || createExcerpt(body, 155),
        body,
        status: form.status,
        authorName,
        createdAt: existingPost?.createdAt || serverTimestamp(),
        updatedAt: serverTimestamp(),
        updatedBy: uid || auth.currentUser?.uid || "",
        publishedAt:
          form.status === "published"
            ? existingPost?.publishedAt || serverTimestamp()
            : null,
      });

      setFeedback({
        type: "success",
        message: existingPost ? "Post updated." : "Post created.",
      });
      resetComposer();
    } catch (error) {
      console.error("[Blog] failed to save post", error);
      setFeedback({ type: "error", message: "We could not save the post right now." });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (post) => {
    if (!window.confirm(`Delete "${post.title}"?`)) {
      return;
    }

    try {
      await deleteDoc(doc(db, "orgs", orgId, "blogPosts", post.id));
      if (editingId === post.id) {
        resetComposer();
      }
      setFeedback({ type: "success", message: "Post deleted." });
    } catch (error) {
      console.error("[Blog] failed to delete post", error);
      setFeedback({ type: "error", message: "We could not delete the post right now." });
    }
  };

  const startEditing = (post) => {
    setEditingId(post.id);
    setSlugTouched(true);
    setForm({
      title: post.title || "",
      slug: post.slug || post.id,
      category: post.category || "Insights",
      excerpt: post.excerpt || "",
      seoDescription: post.seoDescription || "",
      body: post.body || "",
      status: post.status || "draft",
      authorName: post.authorName || "",
    });
    setFeedback({ type: "", message: "" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <MarketingLayout>
      <section className="reveal border-b border-cream/[0.07] pb-14 pt-4 sm:pb-16">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(320px,0.72fr)] lg:items-end">
          <div>
            <p className="font-mono text-[0.62rem] uppercase tracking-[0.32em] text-blue">Blog</p>
            <h1 className="mt-4 font-sans text-4xl font-bold tracking-tight text-cream sm:text-5xl">
              Practical thinking on design, SEO, systems, and digital growth.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-cream/48 sm:text-lg">
              Clear articles for businesses that want stronger branding, better visibility, and software that actually helps operations move.
            </p>
          </div>

          <div className="rounded-[1.6rem] border border-cream/[0.09] bg-cream/[0.03] p-6">
            <p className="font-mono text-[0.58rem] uppercase tracking-[0.28em] text-cream/30">What you will find here</p>
            <div className="mt-5 grid gap-3">
              {[
                "Brand and graphic design direction",
                "SEO and website strategy",
                "System and workflow thinking",
                "Straight answers without fluff",
              ].map((item) => (
                <div key={item} className="rounded-xl border border-cream/[0.08] bg-cream/[0.02] px-4 py-3 text-sm text-cream/58">
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {canManagePosts && (
        <section className="reveal border-b border-cream/[0.07] py-14 sm:py-16">
          <div className="grid gap-8 xl:grid-cols-[minmax(0,1.25fr)_320px]">
            <div className="rounded-[1.8rem] border border-cream/[0.09] bg-cream/[0.03] p-6 sm:p-7">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-[0.58rem] uppercase tracking-[0.28em] text-blue/80">Admin Composer</p>
                  <h2 className="mt-2 text-2xl font-bold text-cream">
                    {editingId ? "Edit blog post" : "Create a blog post"}
                  </h2>
                </div>
                {editingId && (
                  <button
                    type="button"
                    className="rounded-xl border border-cream/[0.12] px-4 py-2 text-sm font-semibold text-cream/65 transition hover:border-cream/25 hover:text-cream"
                    onClick={resetComposer}
                  >
                    New post
                  </button>
                )}
              </div>

              <form className="grid gap-5" onSubmit={handleSave}>
                <div className="grid gap-5 sm:grid-cols-2">
                  <label className={fieldLabelCls}>
                    Title
                    <input
                      className={inputCls}
                      value={form.title}
                      onChange={handleTitleChange}
                      placeholder="Why most business websites still fail to convert"
                    />
                  </label>
                  <label className={fieldLabelCls}>
                    Category
                    <input
                      className={inputCls}
                      value={form.category}
                      onChange={(event) => setForm((current) => ({ ...current, category: event.target.value }))}
                      placeholder="SEO"
                    />
                  </label>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <label className={fieldLabelCls}>
                    Slug
                    <input
                      className={inputCls}
                      value={form.slug}
                      onChange={(event) => {
                        setSlugTouched(true);
                        setForm((current) => ({ ...current, slug: slugifyBlogTitle(event.target.value) }));
                      }}
                      placeholder="why-most-business-websites-still-fail"
                      readOnly={Boolean(editingId)}
                    />
                  </label>
                  <label className={fieldLabelCls}>
                    Status
                    <select
                      className={inputCls}
                      value={form.status}
                      onChange={(event) => setForm((current) => ({ ...current, status: event.target.value }))}
                    >
                      <option value="draft">Draft</option>
                      <option value="published">Published</option>
                    </select>
                  </label>
                </div>

                <label className={fieldLabelCls}>
                  Excerpt
                  <textarea
                    className={textareaCls}
                    value={form.excerpt}
                    onChange={(event) => setForm((current) => ({ ...current, excerpt: event.target.value }))}
                    placeholder="Short summary for the blog list and social previews."
                  />
                </label>

                <div className="grid gap-5 sm:grid-cols-2">
                  <label className={fieldLabelCls}>
                    SEO description
                    <input
                      className={inputCls}
                      value={form.seoDescription}
                      onChange={(event) => setForm((current) => ({ ...current, seoDescription: event.target.value }))}
                      placeholder="Optional meta description for search."
                    />
                  </label>
                  <label className={fieldLabelCls}>
                    Author name
                    <input
                      className={inputCls}
                      value={form.authorName}
                      onChange={(event) => setForm((current) => ({ ...current, authorName: event.target.value }))}
                      placeholder="Bradley"
                    />
                  </label>
                </div>

                <label className={fieldLabelCls}>
                  Body
                  <textarea
                    className="min-h-[260px] w-full resize-y rounded-xl border border-cream/[0.14] bg-cream/[0.04] px-4 py-3 text-[0.95rem] leading-7 text-cream placeholder:text-cream/28 transition focus:border-blue/45 focus:outline-none focus:ring-1 focus:ring-blue/20"
                    value={form.body}
                    onChange={(event) => setForm((current) => ({ ...current, body: event.target.value }))}
                    placeholder={"Write freely. Use blank lines for paragraphs, '## ' for headings, and '- ' for bullet lists."}
                  />
                </label>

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

                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-cream/[0.07] pt-5">
                  <p className="text-sm text-cream/38">
                    Published posts appear publicly on the blog immediately.
                  </p>
                  <button
                    type="submit"
                    className={`rounded-xl bg-blue px-5 py-3 text-sm font-semibold text-cream transition hover:bg-blue/90 ${
                      saving ? "cursor-not-allowed opacity-70" : ""
                    }`}
                    disabled={saving}
                  >
                    {saving ? "Saving..." : editingId ? "Update post" : "Create post"}
                  </button>
                </div>
              </form>
            </div>

            <div className="rounded-[1.8rem] border border-cream/[0.09] bg-cream/[0.03] p-6">
              <p className="font-mono text-[0.58rem] uppercase tracking-[0.28em] text-blue/80">Manage posts</p>
              <div className="mt-5 space-y-3">
                {posts.length === 0 && (
                  <p className="text-sm text-cream/45">No posts yet.</p>
                )}
                {posts.map((post) => (
                  <div key={post.id} className="rounded-xl border border-cream/[0.08] bg-cream/[0.02] px-4 py-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-cream/85">{post.title}</p>
                        <p className="mt-1 text-[0.72rem] uppercase tracking-[0.18em] text-cream/32">
                          {post.status} · {post.category || "Insights"}
                        </p>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-1 text-[0.62rem] font-semibold uppercase tracking-[0.16em] ${
                          post.status === "published"
                            ? "bg-emerald-500/[0.12] text-emerald-300"
                            : "bg-cream/[0.08] text-cream/45"
                        }`}
                      >
                        {post.status}
                      </span>
                    </div>

                    <div className="mt-4 flex items-center gap-3">
                      <button
                        type="button"
                        className="text-sm font-semibold text-blue transition hover:text-blue/80"
                        onClick={() => startEditing(post)}
                      >
                        Edit
                      </button>
                      <Link
                        className="text-sm font-semibold text-cream/55 transition hover:text-cream"
                        to={`/blog/${post.slug || post.id}`}
                      >
                        View
                      </Link>
                      <button
                        type="button"
                        className="text-sm font-semibold text-rose-300 transition hover:text-rose-200"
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
        </section>
      )}

      <section className="reveal py-14 sm:py-16">
        <div className="mb-10 flex items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[0.58rem] uppercase tracking-[0.28em] text-blue/80">Latest Articles</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-cream sm:text-4xl">
              Recent thinking from the studio
            </h2>
          </div>
          {publishedPosts.length > 0 && (
            <span className="text-sm text-cream/40">{publishedPosts.length} published post{publishedPosts.length === 1 ? "" : "s"}</span>
          )}
        </div>

        {loadError && (
          <div className="rounded-2xl border border-rose-500/30 bg-rose-500/[0.08] px-5 py-4 text-sm text-rose-300">
            {loadError}
          </div>
        )}

        {loadingPosts && (
          <div className="rounded-[1.8rem] border border-cream/[0.09] bg-cream/[0.03] px-6 py-12 text-center text-sm text-cream/45">
            Loading blog posts...
          </div>
        )}

        {!loadingPosts && !loadError && publishedPosts.length === 0 && (
          <div className="rounded-[1.8rem] border border-cream/[0.09] bg-cream/[0.03] px-6 py-12 text-center">
            <p className="text-base font-semibold text-cream/72">No published posts yet.</p>
            <p className="mt-2 text-sm text-cream/40">
              {canManagePosts
                ? "Create and publish the first post from the composer above."
                : "Check back soon for new articles."}
            </p>
          </div>
        )}

        {!loadingPosts && !loadError && featuredPost && (
          <>
            <Link
              to={`/blog/${featuredPost.slug || featuredPost.id}`}
              className="group block rounded-[2rem] border border-cream/[0.09] bg-cream/[0.03] p-6 transition hover:border-blue/25 hover:bg-cream/[0.045] sm:p-8"
            >
              <div className="grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(260px,0.85fr)] lg:items-end">
                <div>
                  <PostMeta post={featuredPost} />
                  <h3 className="mt-5 text-3xl font-bold tracking-tight text-cream transition group-hover:text-blue sm:text-4xl">
                    {featuredPost.title}
                  </h3>
                  <p className="mt-5 max-w-2xl text-base leading-relaxed text-cream/48">
                    {featuredPost.excerpt || createExcerpt(featuredPost.body, 220)}
                  </p>
                </div>

                <div className="rounded-[1.5rem] border border-cream/[0.08] bg-gradient-to-br from-blue/[0.12] via-violet/[0.09] to-amber-500/[0.08] p-5">
                  <p className="font-mono text-[0.58rem] uppercase tracking-[0.24em] text-cream/35">Featured post</p>
                  <p className="mt-6 text-sm leading-relaxed text-cream/55">
                    A practical read for teams trying to improve how they present, market, and run digitally.
                  </p>
                  <p className="mt-8 text-sm font-semibold text-blue transition group-hover:translate-x-1">
                    Read article →
                  </p>
                </div>
              </div>
            </Link>

            {secondaryPosts.length > 0 && (
              <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {secondaryPosts.map((post) => (
                  <Link
                    key={post.id}
                    to={`/blog/${post.slug || post.id}`}
                    className="group rounded-[1.6rem] border border-cream/[0.09] bg-cream/[0.03] p-5 transition hover:border-blue/25 hover:bg-cream/[0.045]"
                  >
                    <PostMeta post={post} />
                    <h3 className="mt-4 text-xl font-bold tracking-tight text-cream transition group-hover:text-blue">
                      {post.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-cream/45">
                      {post.excerpt || createExcerpt(post.body, 170)}
                    </p>
                    <p className="mt-5 text-sm font-semibold text-blue">
                      Read article →
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </>
        )}
      </section>

      <CtaStrip
        variant="gradient"
        eyebrow="Need help applying it?"
        heading="Talk to us about the work behind the article."
        body="If you want the design, SEO, website, or system done properly, we can scope it with you."
        primaryLabel="Start a project"
        primaryHref="/free-quote"
        secondaryLabel="Contact us"
        secondaryHref="/contact"
      />

      <RelatedPages pageId={page?.id || "blog"} />
    </MarketingLayout>
  );
}
