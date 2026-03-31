import { useMemo } from "react";
import MarketingLayout from "../components/MarketingLayout.jsx";
import RelatedPages from "../components/RelatedPages.jsx";
import HeroSplitSection from "../components/marketing/HeroSplitSection.jsx";
import { getSeoRoute } from "../seo/routes.js";
import useSeoPage from "../seo/useSeoPage.js";
import { CtaStrip, Pill } from "../ds";

// ─── Data ─────────────────────────────────────────────────────────────────────

const cases = [
  {
    name: "Bethany Blooms",
    url: "https://www.bethanyblooms.co.za/",
    urlLabel: "bethanyblooms.co.za",
    category: "Creative commerce",
    tag: "E-Commerce",
    tagColor: "violet",
    year: "2024",
    summary: "Pressed flower workshop and commerce experience with clear inquiry and purchase flows. Replaced a manual WhatsApp-based ordering process with a proper storefront.",
    outcomes: ["Online shop", "Workshop bookings", "Product catalogue"],
  },
  {
    name: "The Crooked Fence",
    url: "https://www.thecrookedfence.co.za/",
    urlLabel: "thecrookedfence.co.za",
    category: "Agricultural ordering",
    tag: "Custom System",
    tagColor: "blue",
    year: "2024",
    summary: "Structured online ordering experience for agricultural product demand management. Built around delivery routes, weekly schedules, and bulk order handling.",
    outcomes: ["Online ordering", "Delivery scheduling", "Order management"],
  },
];

function buildShareLinks(targetUrl) {
  const encoded = encodeURIComponent(targetUrl);
  return {
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encoded}`,
    x: `https://twitter.com/intent/tweet?url=${encoded}`,
  };
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function Portfolio() {
  const page = getSeoRoute("portfolio");
  useSeoPage("portfolio");

  const shareLinks = useMemo(
    () => cases.reduce((acc, item) => { acc[item.url] = buildShareLinks(item.url); return acc; }, {}),
    []
  );

  return (
    <MarketingLayout>
      <HeroSplitSection
        breadcrumbs={page.breadcrumbs}
        eyebrow="Selected work"
        title="Real projects. Real businesses."
        description="Two live clients, both replacing manual workflows with purpose-built systems. More being documented."
        primaryAction={{ to: "/free-quote", label: "Start a similar project" }}
        secondaryAction={{ to: "/services", label: "Explore services" }}
        panel={{
          type: "showcase",
          label: "Recent projects",
          footer: "All projects live · South Africa",
          projects: [
            {
              name: "Bethany Blooms",
              description: "Flower farm platform",
              status: "Live",
              tags: ["E-Commerce", "Bookings"],
              avatar: "BB",
              avatarBg: "bg-violet/[0.12]",
              avatarBorder: "border-violet/30",
              avatarColor: "text-violet/80",
            },
            {
              name: "The Crooked Fence",
              description: "Farm management system",
              status: "Live",
              tags: ["Custom System", "Agricultural"],
              avatar: "CF",
              avatarBg: "bg-blue/[0.12]",
              avatarBorder: "border-blue/30",
              avatarColor: "text-blue/80",
            },
            {
              name: "Binary Baker",
              description: "Agency website & client portal",
              status: "Live",
              tags: ["Web Design", "Portal"],
              avatar: "BB",
              avatarBg: "bg-emerald-500/[0.10]",
              avatarBorder: "border-emerald-500/30",
              avatarColor: "text-emerald-400",
            },
          ],
        }}
      />

      {/* ── Projects ── */}
      <section className="reveal border-t border-cream/[0.07] py-16 sm:py-20">
        <div className="mb-12">
          <p className="mb-3 font-mono text-[0.62rem] uppercase tracking-[0.32em] text-blue/80">Selected projects</p>
          <h2 className="font-sans text-3xl font-bold tracking-tight text-cream sm:text-4xl">Recent delivery examples</h2>
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          {cases.map((project) => (
            <article
              key={project.name}
              className="group flex flex-col rounded-2xl border border-cream/[0.09] bg-cream/[0.02] p-8 transition duration-200 hover:border-blue/25 hover:bg-cream/[0.04]"
            >
              {/* Meta row */}
              <div className="mb-6 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-[0.6rem] uppercase tracking-widest text-cream/30">
                    {project.category}
                  </span>
                  <span className="text-cream/15" aria-hidden="true">·</span>
                  <span className="font-mono text-[0.6rem] text-cream/25">{project.year}</span>
                </div>
                <Pill color={project.tagColor}>{project.tag}</Pill>
              </div>

              {/* Title */}
              <h3 className="font-sans text-2xl font-bold tracking-tight text-cream">{project.name}</h3>

              {/* Summary */}
              <p className="mt-3 flex-1 text-sm leading-relaxed text-cream/50">{project.summary}</p>

              {/* Outcomes */}
              <div className="mt-5 flex flex-wrap gap-2">
                {project.outcomes.map((o) => (
                  <span
                    key={o}
                    className="rounded-full border border-cream/[0.1] bg-cream/[0.04] px-3 py-1 font-mono text-[0.62rem] text-cream/40"
                  >
                    {o}
                  </span>
                ))}
              </div>

              {/* Footer */}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-cream/[0.07] pt-5">
                <a
                  href={project.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue transition hover:text-blue/75"
                >
                  {project.urlLabel}
                  <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M4 12L12 4M5 4h7v7" />
                  </svg>
                </a>
                <div className="flex gap-2">
                  <a
                    href={shareLinks[project.url].linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-lg border border-cream/[0.1] bg-cream/[0.04] px-3 py-1.5 text-[0.7rem] text-cream/40 transition hover:border-blue/30 hover:text-cream/70"
                  >
                    LinkedIn
                  </a>
                  <a
                    href={shareLinks[project.url].x}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-lg border border-cream/[0.1] bg-cream/[0.04] px-3 py-1.5 text-[0.7rem] text-cream/40 transition hover:border-blue/30 hover:text-cream/70"
                  >
                    X
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ── What every engagement delivers ── */}
      <section className="reveal border-t border-cream/[0.07] py-14 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-[1fr_2fr]">
          <div>
            <p className="mb-3 font-mono text-[0.62rem] uppercase tracking-[0.32em] text-blue/80">Outcomes</p>
            <h2 className="font-sans text-2xl font-bold tracking-tight text-cream sm:text-3xl">What these engagements are built to deliver</h2>
          </div>
          <div className="grid gap-4">
            {[
              "Clearer conversion journeys and simplified customer actions.",
              "Operational workflows aligned to real business processes.",
              "Launch-ready experiences with long-term improvement potential.",
            ].map((outcome, i) => (
              <div key={i} className="flex items-start gap-4">
                <span className="mt-1 font-mono text-[0.6rem] font-bold text-blue/60 tabular-nums">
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
        eyebrow="Liked what you saw?"
        heading="Want this same structure for your business?"
        body="We can scope the right platform and rollout path for your specific operation."
        primaryLabel="Request a portfolio-style build"
        primaryHref="/free-quote"
      />

      <RelatedPages pageId="portfolio" />
    </MarketingLayout>
  );
}
