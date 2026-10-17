import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  collection,
  onSnapshot,
  query,
  where,
} from "firebase/firestore";
import HeroSplitSection from "../components/marketing/HeroSplitSection.jsx";
import MarketingLayout from "../components/MarketingLayout.jsx";
import RelatedPages from "../components/RelatedPages.jsx";
import { db } from "../firebase.js";
import { getSeoRoute } from "../seo/routes.js";
import useSeoPage from "../seo/useSeoPage.js";
import { getOrgId } from "../utils/org.js";
import {
  createExcerpt,
  estimateReadingTime,
  formatBlogDate,
  sortBlogPosts,
} from "../utils/blog.js";
import { CtaStrip } from "../ds";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function PostMeta({ post }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[0.72rem] uppercase tracking-[0.22em] text-cream/35">
      <span>{post.category || "Insights"}</span>
      <span>{formatBlogDate(post.publishedAt || post.updatedAt || post.createdAt)}</span>
      <span>{estimateReadingTime(post.body)} min read</span>
    </div>
  );
}

function CategoryPill({ label }) {
  return (
    <span className="inline-flex rounded-full border border-blue/20 bg-blue/[0.09] px-3 py-0.5 font-mono text-[0.58rem] uppercase tracking-widest text-blue/80">
      {label || "Insights"}
    </span>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function Blog() {
  const page = getSeoRoute("blog");
  useSeoPage("blog");

  const orgId = getOrgId();

  const [posts, setPosts] = useState([]);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    setLoadingPosts(true);
    setLoadError("");
    const q = query(
      collection(db, "orgs", orgId, "blogPosts"),
      where("status", "==", "published")
    );
    return onSnapshot(
      q,
      (snap) => {
        setPosts(sortBlogPosts(snap.docs.map((d) => ({ id: d.id, ...d.data() }))));
        setLoadingPosts(false);
      },
      (err) => {
        console.error("[Blog] load error", err);
        setLoadError("We could not load blog posts right now.");
        setLoadingPosts(false);
      }
    );
  }, [orgId]);

  const featuredPost = useMemo(() => posts[0] || null, [posts]);
  const secondaryPosts = useMemo(() => posts.slice(1), [posts]);

  return (
    <MarketingLayout>

      {/* ── Page Hero ── */}
      <HeroSplitSection eyebrow="The studio journal" title="Notes from the workbench." description="Things I'm learning, making and thinking about. Practical notes on design, code and running a better website." />

      {/* ── Articles ── */}
      <section className="py-10 sm:py-12">
        <div className="mb-10 flex items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[0.58rem] uppercase tracking-[0.28em] text-blue/80">
              Latest Articles
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-cream sm:text-4xl">
              Recent thinking from the studio
            </h2>
          </div>
          {posts.length > 0 && (
            <span className="shrink-0 text-sm text-cream/40">
              {posts.length} published post
              {posts.length === 1 ? "" : "s"}
            </span>
          )}
        </div>

        {loadError && (
          <div className="rounded-2xl border border-rose-500/30 bg-rose-500/[0.08] px-5 py-4 text-sm text-rose-300">
            {loadError}
          </div>
        )}

        {loadingPosts && (
          <div className="rounded-[1.8rem] border border-cream/[0.09] bg-cream/[0.03] px-6 py-4 text-center text-sm text-cream/45">
            Loading blog posts…
          </div>
        )}

        {!loadingPosts && !loadError && posts.length === 0 && (
          <div className="rounded-[1.8rem] border border-cream/[0.09] bg-cream/[0.03] px-6 py-8 text-center">
            <p className="text-base font-semibold text-cream/72">No published posts yet.</p>
            <p className="mt-2 text-sm text-cream/40">Check back soon for new articles.</p>
          </div>
        )}

        {!loadingPosts && !loadError && featuredPost && (
          <>
            {/* Featured article — large horizontal card */}
            <Link
              to={`/blog/${featuredPost.slug || featuredPost.id}`}
              className="group block overflow-hidden rounded-[2rem] border border-cream/[0.09] bg-cream/[0.03] transition hover:border-blue/25 hover:bg-cream/[0.045]"
            >
              <div className="grid lg:grid-cols-[45fr_55fr]">
                {/* Image side */}
                <div className="relative h-56 overflow-hidden lg:h-auto">
                  <img
                    src="https://images.unsplash.com/photo-1547658719-da2b51169166?w=800&q=80&auto=format&fit=crop"
                    alt={`Illustration for: ${featuredPost.title}`}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    loading="lazy"
                    decoding="async"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent to-ink/60 lg:bg-gradient-to-r lg:from-transparent lg:to-ink/60" />
                </div>

                {/* Content side */}
                <div className="flex flex-col justify-center p-7 sm:p-9">
                  <CategoryPill label={featuredPost.category} />
                  <PostMeta post={featuredPost} />
                  <h3 className="mt-4 text-2xl font-bold leading-tight tracking-tight text-cream transition group-hover:text-blue sm:text-3xl">
                    {featuredPost.title}
                  </h3>
                  <p className="mt-4 text-[0.95rem] leading-relaxed text-cream/50">
                    {featuredPost.excerpt || createExcerpt(featuredPost.body, 200)}
                  </p>
                  <p className="mt-6 text-sm font-semibold text-blue transition group-hover:translate-x-1">
                    Read article →
                  </p>
                </div>
              </div>
            </Link>

            {/* Secondary articles — 3-col grid */}
            {secondaryPosts.length > 0 && (
              <div className="mt-5 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {secondaryPosts.map((post) => (
                  <Link
                    key={post.id}
                    to={`/blog/${post.slug || post.id}`}
                    className="group flex flex-col rounded-[1.6rem] border border-cream/[0.09] bg-cream/[0.03] p-5 transition hover:border-blue/25 hover:bg-cream/[0.045] hover:-translate-y-1 duration-200"
                  >
                    <CategoryPill label={post.category} />
                    <PostMeta post={post} />
                    <h3 className="mt-3 text-lg font-bold leading-snug tracking-tight text-cream transition group-hover:text-blue">
                      {post.title}
                    </h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-cream/45">
                      {post.excerpt || createExcerpt(post.body, 140)}
                    </p>
                    <p className="mt-5 text-sm font-semibold text-blue">Read article →</p>
                  </Link>
                ))}
              </div>
            )}
          </>
        )}
      </section>

      {/* ── Newsletter Teaser ── */}
      <section className="reveal border-t border-cream/[0.07] py-16 sm:py-20">
        <div className="relative overflow-hidden rounded-2xl border border-cream/[0.09] bg-cream/[0.02]">
          <div
            className="absolute inset-y-0 left-0 w-1 rounded-l-2xl bg-gradient-to-b from-blue to-violet"
            aria-hidden="true"
          />
          <div className="grid items-center gap-8 px-8 py-10 sm:px-10 lg:grid-cols-[1fr_auto]">
            <div>
              <p className="mb-2 font-mono text-[0.62rem] uppercase tracking-[0.32em] text-blue/80">
                Newsletter
              </p>
              <h2 className="font-sans text-2xl font-bold tracking-tight text-cream sm:text-3xl">
                More notes are on the way.
              </h2>
              <p className="mt-3 text-[0.95rem] leading-relaxed text-cream/50">
                The newsletter is still taking shape. In the meantime, the journal is where I share
                practical thinking on design, code and websites.
              </p>
              <p className="mt-2 text-xs text-cream/30">Email subscriptions are not open yet.</p>
            </div>
            <div className="shrink-0">
              <Link
                to="/newsletter"
                className="inline-flex items-center gap-2 rounded-full bg-deep-blue px-7 py-3 text-sm font-semibold text-cream shadow-[0_2px_20px_rgba(25,50,187,0.30)] transition hover:bg-deep-blue/90"
              >
                About studio updates
                <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M3 8h10M9 4l4 4-4 4" />
                </svg>
              </Link>
            </div>
          </div>
        </div>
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
