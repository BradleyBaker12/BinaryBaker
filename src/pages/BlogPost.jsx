import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { doc, onSnapshot } from "firebase/firestore";
import MarketingLayout from "../components/MarketingLayout.jsx";
import RelatedPages from "../components/RelatedPages.jsx";
import { db } from "../firebase.js";
import { useAuthRole } from "../hooks/useAuthRole.js";
import useSeoPage from "../seo/useSeoPage.js";
import { getOrgId } from "../utils/org.js";
import {
  createExcerpt,
  estimateReadingTime,
  formatBlogDate,
  parseBlogBody,
} from "../utils/blog.js";
import { isOrgAdminRole } from "../utils/roles.js";
import { CtaStrip } from "../ds";

export default function BlogPost() {
  const { slug = "" } = useParams();
  const orgId = getOrgId();
  const { role, loading: roleLoading } = useAuthRole();
  const canManagePosts = isOrgAdminRole(role);

  const [post, setPost] = useState(null);
  const [loadingPost, setLoadingPost] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    if (!slug || roleLoading) {
      return undefined;
    }

    setLoadingPost(true);
    setLoadError("");

    return onSnapshot(
      doc(db, "orgs", orgId, "blogPosts", slug),
      (snapshot) => {
        setPost(snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null);
        setLoadingPost(false);
      },
      (error) => {
        console.error("[BlogPost] failed to load post", error);
        setPost(null);
        setLoadError("This article could not be loaded.");
        setLoadingPost(false);
      }
    );
  }, [orgId, roleLoading, slug]);

  const canViewPost = Boolean(post) && (post.status === "published" || canManagePosts);
  const bodyBlocks = useMemo(() => parseBlogBody(post?.body || ""), [post?.body]);
  const description = post?.seoDescription || post?.excerpt || createExcerpt(post?.body || "", 155);

  useSeoPage("blogPost", {
    title: post ? `${post.title} | Binary Baker Blog` : "Blog Post | Binary Baker",
    description: description || "Read the latest article from Binary Baker.",
    canonicalPath: slug ? `/blog/${slug}` : "/blog",
    ogTitle: post ? `${post.title} | Binary Baker Blog` : "Binary Baker Blog",
    ogDescription: description || "Read the latest article from Binary Baker.",
    indexable: Boolean(post && post.status === "published"),
    pageName: post?.title || "Blog Post",
    schemaType: "Article",
  });

  return (
    <MarketingLayout>
      <section className="reveal pb-10 pt-4">
        <Link
          to="/blog"
          className="inline-flex items-center gap-2 text-sm font-semibold text-cream/50 transition hover:text-cream"
        >
          <span aria-hidden="true">←</span>
          Back to blog
        </Link>
      </section>

      {loadingPost && (
        <section className="reveal rounded-[1.8rem] border border-cream/[0.09] bg-cream/[0.03] px-6 py-16 text-center text-sm text-cream/45">
          Loading article...
        </section>
      )}

      {!loadingPost && (!canViewPost || loadError) && (
        <section className="reveal rounded-[1.8rem] border border-cream/[0.09] bg-cream/[0.03] px-6 py-16 text-center">
          <p className="text-xl font-bold text-cream/80">This article is not available.</p>
          <p className="mt-3 text-sm text-cream/42">
            {loadError || "It may still be in draft, or the link may be wrong."}
          </p>
          <Link
            to="/blog"
            className="mt-6 inline-flex rounded-xl bg-blue px-5 py-3 text-sm font-semibold text-cream transition hover:bg-blue/90"
          >
            Go to blog
          </Link>
        </section>
      )}

      {!loadingPost && canViewPost && post && (
        <>
          <article className="reveal rounded-[2rem] border border-cream/[0.09] bg-cream/[0.03] p-6 sm:p-8 lg:p-10">
            <div className="mx-auto max-w-3xl">
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-full border border-blue/20 bg-blue/[0.08] px-3 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-blue/85">
                  {post.category || "Insights"}
                </span>
                {post.status !== "published" && (
                  <span className="rounded-full border border-amber-500/20 bg-amber-500/[0.1] px-3 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-amber-200">
                    Draft preview
                  </span>
                )}
              </div>

              <h1 className="mt-6 text-4xl font-bold tracking-tight text-cream sm:text-5xl">
                {post.title}
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-relaxed text-cream/48 sm:text-lg">
                {post.excerpt || createExcerpt(post.body, 220)}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-cream/[0.08] pt-6 text-[0.72rem] uppercase tracking-[0.2em] text-cream/35">
                <span>{formatBlogDate(post.publishedAt || post.updatedAt || post.createdAt)}</span>
                <span>{estimateReadingTime(post.body)} min read</span>
                <span>{post.authorName || "Binary Baker"}</span>
              </div>
            </div>

            <div className="mx-auto mt-10 max-w-3xl border-t border-cream/[0.08] pt-10">
              <div className="space-y-6">
                {bodyBlocks.map((block, index) => {
                  if (block.type === "heading2") {
                    return (
                      <h2 key={`${block.type}-${index}`} className="pt-2 text-2xl font-bold tracking-tight text-cream">
                        {block.text}
                      </h2>
                    );
                  }

                  if (block.type === "heading3") {
                    return (
                      <h3 key={`${block.type}-${index}`} className="pt-1 text-xl font-bold tracking-tight text-cream/90">
                        {block.text}
                      </h3>
                    );
                  }

                  if (block.type === "list") {
                    return (
                      <ul key={`${block.type}-${index}`} className="grid gap-3 pl-5 text-base leading-8 text-cream/60">
                        {block.items.map((item) => (
                          <li key={item} className="list-disc">
                            {item}
                          </li>
                        ))}
                      </ul>
                    );
                  }

                  return (
                    <p
                      key={`${block.type}-${index}`}
                      className="whitespace-pre-line text-base leading-8 text-cream/60"
                    >
                      {block.text}
                    </p>
                  );
                })}
              </div>
            </div>
          </article>

          <section className="reveal pt-10">
            <div className="rounded-[1.6rem] border border-cream/[0.09] bg-cream/[0.03] p-6">
              <p className="font-mono text-[0.58rem] uppercase tracking-[0.28em] text-blue/80">Need help with this?</p>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-cream/48">
                If you want the ideas in this article applied properly to your business, we can help with the design, SEO, website, or system work behind it.
              </p>
            </div>
          </section>

          <CtaStrip
            variant="gradient"
            eyebrow="Ready to apply it?"
            heading="Let's turn the idea into real work."
            body="We can scope the design, website, SEO, or software work required and give you a clear next step."
            primaryLabel="Get a free quote"
            primaryHref="/free-quote"
            secondaryLabel="Contact us"
            secondaryHref="/contact"
          />

          <RelatedPages pageId="blogPost" />
        </>
      )}
    </MarketingLayout>
  );
}
