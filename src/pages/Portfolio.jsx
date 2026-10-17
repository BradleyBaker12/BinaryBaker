import { useEffect, useMemo, useState } from "react";
import { collection, onSnapshot, orderBy, query } from "firebase/firestore";
import { Link } from "react-router-dom";
import HeroSplitSection from "../components/marketing/HeroSplitSection.jsx";
import MarketingLayout from "../components/MarketingLayout.jsx";
import RelatedPages from "../components/RelatedPages.jsx";
import useSeoPage from "../seo/useSeoPage.js";
import { CtaStrip } from "../ds";
import { db } from "../firebase.js";
import { studioProjects } from "../data/studioProjects.js";

// ─── Live screenshot hook ─────────────────────────────────────────────────────
// Re-fetches a fresh Microlink screenshot on mount; falls back to stored URL.

function useLivePreview(url) {
  const [state, setState] = useState({ screenshot: null, description: null });

  useEffect(() => {
    if (!url) return;
    let cancelled = false;

    fetch(`https://api.microlink.io?url=${encodeURIComponent(url)}&screenshot=true`)
      .then((r) => r.json())
      .then((json) => {
        if (cancelled || json.status !== "success") return;
        setState({
          screenshot: json.data?.screenshot?.url ?? null,
          description: json.data?.description ?? null,
        });
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [url]);

  return state;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const FILTERS = [
  { id: "all", label: "All" },
  { id: "websites", label: "Websites" },
  { id: "systems", label: "Systems" },
  { id: "branding", label: "Branding" },
  { id: "apps", label: "Apps" },
];

function buildShareLinks(url) {
  const enc = encodeURIComponent(url);
  return {
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${enc}`,
    x: `https://twitter.com/intent/tweet?url=${enc}`,
  };
}

// ─── Category pill ────────────────────────────────────────────────────────────

function CategoryPill({ label }) {
  return (
    <span className="inline-flex items-center rounded-full border border-blue/25 bg-blue/[0.12] px-3 py-0.5 font-mono text-[0.58rem] uppercase tracking-widest text-blue/90">
      {label}
    </span>
  );
}

// ─── Project card ─────────────────────────────────────────────────────────────

function ProjectCard({ project, wide = false, full = false }) {
  const live = useLivePreview(project.url);
  const shareLinks = buildShareLinks(project.url);

  // Prefer fresh Microlink screenshot → stored screenshot → null
  const [failedImages, setFailedImages] = useState([]);
  const imageSrc = [live.screenshot, project.screenshot].find(src => src && !failedImages.includes(src)) || null;
  const displaySummary = live.description || project.summary;

  const heightCls = full
    ? "h-56 sm:h-64"
    : wide
    ? "h-64 sm:h-72 lg:h-[400px]"
    : "h-56 sm:h-64 lg:h-[400px]";

  return (
    <article className="portfolio-project group flex h-full flex-col overflow-hidden rounded-2xl border border-cream/[0.09] bg-cream/[0.02] transition duration-200 hover:border-blue/20 hover:bg-cream/[0.04]">
      {/* Image */}
      <div className={`relative overflow-hidden ${heightCls}`}>
        {imageSrc ? (
          <img
            src={imageSrc}
            alt={`${project.name} — website screenshot`}
            onError={() => setFailedImages(previous => [...previous, imageSrc])}
            className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.04]"
            loading="lazy"
            decoding="async"
          />
        ) : (
          <div className={`portfolio-identity portfolio-identity-${project.identity || "default"}`}>
            <span className="portfolio-identity-label">Project identity illustration</span>
            <div className="portfolio-identity-name">{project.name}</div>
            <span className="portfolio-identity-caption">Explore the live website below.</span>
          </div>
        )}
        <div className="hidden" />

        {/* Hover overlay */}
        <div className="absolute inset-x-0 bottom-0 translate-y-full bg-gradient-to-t from-ink/95 to-ink/70 p-5 transition-transform duration-[400ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-0">
          <CategoryPill label={project.categoryLabel || project.category} />
          <p className="mt-2 font-sans text-lg font-bold text-cream">{project.name}</p>
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-cream/60">
            {displaySummary}
          </p>
        </div>

        {/* External link — top right */}
        <div className="absolute right-4 top-4 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100">
          <a
            href={project.url}
            target="_blank"
            rel="noreferrer"
            aria-label={`Visit ${project.name}`}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-cream/20 bg-ink/70 text-cream backdrop-blur-sm transition hover:border-cream/40"
          >
            ↗
          </a>
        </div>

        {/* Live badge */}
        {live.screenshot && (
          <div className="absolute left-4 top-4">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-ink/70 px-2.5 py-1 backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
              <span className="font-mono text-[0.55rem] uppercase tracking-widest text-emerald-400/80">
                Live
              </span>
            </span>
          </div>
        )}
      </div>

      {/* Card footer */}
      <div className="flex flex-1 flex-col gap-4 p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-sans text-base font-bold text-cream">{project.name}</p>
            <p className="mt-0.5 font-mono text-[0.6rem] uppercase tracking-wider text-cream/35">
              {project.categoryLabel || project.category}{project.year ? ` · ${project.year}` : ""}
            </p>
          </div>
          <CategoryPill label={project.categoryLabel || project.category} />
        </div>

        <p className="text-sm leading-relaxed text-cream/55">{displaySummary}</p>

        {Array.isArray(project.outcomes) && project.outcomes.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {project.outcomes.map((o) => (
              <span
                key={o}
                className="rounded-full border border-cream/[0.1] bg-cream/[0.04] px-3 py-0.5 font-mono text-[0.6rem] text-cream/40"
              >
                {o}
              </span>
            ))}
          </div>
        )}

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-cream/[0.07] pt-4">
          <a
            href={project.url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue transition hover:text-blue/75"
          >
            {project.urlLabel || project.url}
            <svg
              viewBox="0 0 16 16"
              className="h-3 w-3"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M4 12L12 4M5 4h7v7" />
            </svg>
          </a>
          <div className="flex gap-2">
            <a
              href={shareLinks.linkedin}
              target="_blank"
              rel="noreferrer"
              className="rounded-lg border border-cream/[0.1] bg-cream/[0.04] px-3 py-1 text-[0.7rem] text-cream/40 transition hover:border-blue/30 hover:text-cream/70"
            >
              LinkedIn
            </a>
            <a
              href={shareLinks.x}
              target="_blank"
              rel="noreferrer"
              className="rounded-lg border border-cream/[0.1] bg-cream/[0.04] px-3 py-1 text-[0.7rem] text-cream/40 transition hover:border-blue/30 hover:text-cream/70"
            >
              X
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}

// ─── Featured case study (dynamic) ───────────────────────────────────────────

function FeaturedCaseStudy({ project }) {
  const live = useLivePreview(project?.url);
  const [failedImages, setFailedImages] = useState([]);
  const imageSrc = [live.screenshot, project?.screenshot].find(src => src && !failedImages.includes(src)) || null;

  if (!project) return null;

  const headline =
    project.featuredTitle ||
    `How ${project.name} took their business online`;
  const body =
    project.featuredBody ||
    project.summary ||
    "A custom platform built around the way this business actually operates.";
  const outcomes = Array.isArray(project.outcomes) ? project.outcomes : [];

  return (
    <section className="reveal full-bleed border-t border-cream/[0.07] bg-[#04060e] py-20 sm:py-28">
      <div className="mx-auto max-w-[1280px] px-6 sm:px-10 lg:px-16">
        <p className="mb-6 font-mono text-[0.62rem] uppercase tracking-[0.32em] text-blue/80">
          Featured project
        </p>

        <div className="grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-20">
          {/* Copy */}
          <div>
            <h2 className="font-sans text-2xl font-bold leading-tight tracking-tight text-cream sm:text-3xl lg:text-4xl">
              {headline}
            </h2>

            <p className="mt-5 text-[0.97rem] leading-[1.85] text-cream/50">{body}</p>

            {outcomes.length > 0 && (
              <div className="mt-8 flex flex-wrap gap-3">
                {outcomes.map((label) => (
                  <span
                    key={label}
                    className="rounded-full border border-blue/20 bg-blue/[0.08] px-4 py-1.5 font-mono text-[0.62rem] uppercase tracking-wider text-blue/80"
                  >
                    {label}
                  </span>
                ))}
              </div>
            )}

            <div className="mt-10 flex flex-wrap gap-4">
              <a
                href={project.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-deep-blue px-7 py-3 text-sm font-semibold text-cream shadow-[0_2px_20px_rgba(25,50,187,0.30)] transition hover:bg-deep-blue/90"
              >
                View live site
                <svg
                  viewBox="0 0 16 16"
                  className="h-3.5 w-3.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M4 12L12 4M5 4h7v7" />
                </svg>
              </a>
              <Link
                to="/free-quote"
                className="inline-flex items-center gap-2 rounded-full border border-cream/[0.18] px-7 py-3 text-sm font-semibold text-cream/70 transition hover:border-cream/30 hover:text-cream"
              >
                Build something similar
              </Link>
            </div>
          </div>

          {/* Live screenshot */}
          <div className="group relative">
            <div className="relative overflow-hidden rounded-2xl border border-cream/[0.09] shadow-[0_24px_60px_rgba(0,0,0,0.5)] transition-all duration-500 group-hover:border-blue/20">
              {imageSrc ? (
                <img
                  src={imageSrc}
                alt={`${project.name} — live website screenshot`}
                  onError={() => setFailedImages(previous => [...previous, imageSrc])}
                  className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]"
                  style={{ aspectRatio: "16/10" }}
                  loading="lazy"
                  decoding="async"
                />
              ) : (
                <div
                  className="flex w-full items-center justify-center bg-cream/[0.04]"
                  style={{ aspectRatio: "16/10" }}
                >
                  <span className="font-mono text-[0.65rem] uppercase tracking-widest text-cream/20">
                    Preview unavailable. Explore the live website.
                  </span>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-tr from-ink/40 via-transparent to-transparent" />
            </div>
            {project.urlLabel && (
              <div className="absolute -bottom-3 -right-3 rounded-xl border border-cream/[0.08] bg-ink px-4 py-2">
                <p className="font-mono text-[0.6rem] uppercase tracking-widest text-cream/35">
                  Live · {project.urlLabel}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Loading skeleton ─────────────────────────────────────────────────────────

function SkeletonCard() {
  return (
    <div className="overflow-hidden rounded-2xl border border-cream/[0.06] bg-cream/[0.02]">
      <div className="h-64 animate-pulse bg-cream/[0.04]" />
      <div className="space-y-3 p-6">
        <div className="h-4 w-2/3 animate-pulse rounded bg-cream/[0.06]" />
        <div className="h-3 w-full animate-pulse rounded bg-cream/[0.04]" />
        <div className="h-3 w-4/5 animate-pulse rounded bg-cream/[0.04]" />
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function Portfolio() {
  useSeoPage("portfolio");

  const [allProjects, setAllProjects] = useState(studioProjects);
  const [loadingProjects, setLoadingProjects] = useState(false);
  const [activeFilter, setActiveFilter] = useState("all");

  // Subscribe to Firestore
  useEffect(() => {
    const q = query(
      collection(db, "portfolioProjects"),
      orderBy("order", "asc")
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        const projects = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setAllProjects(projects.length ? projects : studioProjects);
        setLoadingProjects(false);
      },
      () => setLoadingProjects(false)
    );
    return unsub;
  }, []);

  // Filter by category
  const visible = useMemo(
    () =>
      activeFilter === "all"
        ? allProjects
        : allProjects.filter((p) => p.category === activeFilter),
    [allProjects, activeFilter]
  );

  // First featured project for the case study section
  const featuredProject = useMemo(
    () => allProjects.find((p) => p.featured) ?? null,
    [allProjects]
  );

  // Active filter tabs — "All" plus any categories that have at least one project
  const activeTabs = useMemo(() => {
    const usedCategories = new Set(allProjects.map((p) => p.category));
    return FILTERS.filter((f) => f.id === "all" || usedCategories.has(f.id));
  }, [allProjects]);

  return (
    <MarketingLayout>

      {/* ── Hero ── */}
      <HeroSplitSection eyebrow="Selected work" title="Good work starts with real people." description="A few websites and systems built for South African businesses. Explore the work, then tell me what you're thinking about." /><div className="portfolio-filters" role="group" aria-label="Filter projects"><div className="fade-up fade-up-delay-3 mt-10 flex flex-wrap gap-2">
            {activeTabs.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={activeFilter === f.id}
                onClick={() => setActiveFilter(f.id)}
                className={`rounded-full border px-5 py-2 font-mono text-[0.65rem] uppercase tracking-widest transition ${
                  activeFilter === f.id
                    ? "border-blue/40 bg-blue/[0.12] text-blue"
                    : "border-cream/[0.12] bg-cream/[0.03] text-cream/45 hover:border-cream/25 hover:text-cream/70"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div></div>

      {/* ── Portfolio Grid ── */}
      <section className="reveal border-t border-cream/[0.07] py-16 sm:py-20">
        {loadingProjects ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-2">
            {[1, 2, 3].map((i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : visible.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-sm text-cream/40">No projects in this category yet.</p>
          </div>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {visible.map((project) => (
              <div
                key={project.id}
                className={
                  project.span === "full"
                    ? "lg:col-span-2"
                    : project.span === "wide"
                    ? "lg:col-span-2"
                    : "lg:col-span-1"
                }
              >
                <ProjectCard
                  project={project}
                  wide={project.span === "wide"}
                  full={project.span === "full"}
                />
              </div>
            ))}
          </div>
        )}

        {!loadingProjects && (
          <p className="mt-8 text-center text-sm text-cream/35">
            More project details are available on request.
          </p>
        )}
      </section>

      {/* ── Featured Case Study ── */}
      {featuredProject && <FeaturedCaseStudy project={featuredProject} />}

      {/* ── Outcomes ── */}
      <section className="reveal border-t border-cream/[0.07] py-14 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-[1fr_2fr]">
          <div>
            <p className="mb-3 font-mono text-[0.62rem] uppercase tracking-[0.32em] text-blue/80">
              Outcomes
            </p>
            <h2 className="font-sans text-2xl font-bold tracking-tight text-cream sm:text-3xl">
              What every engagement is built to deliver
            </h2>
          </div>
          <div className="grid gap-4">
            {[
              "Clearer conversion journeys and simplified customer actions.",
              "Operational workflows aligned to real business processes.",
              "Launch-ready experiences with long-term improvement potential.",
            ].map((outcome, i) => (
              <div key={i} className="flex items-start gap-4">
                <span className="mt-1 font-mono text-[0.6rem] font-bold tabular-nums text-blue/60">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <p className="text-sm leading-relaxed text-cream/60">{outcome}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CtaStrip
        variant="gradient"
        eyebrow="Got a project in mind?"
        heading="Let's make it real."
        body="We can scope the right platform and rollout path for your specific operation — starting with a fixed-price demo."
        primaryLabel="Start a project"
        primaryHref="/free-quote"
        secondaryLabel="See all services"
        secondaryHref="/services"
      />

      <RelatedPages pageId="portfolio" />
    </MarketingLayout>
  );
}
