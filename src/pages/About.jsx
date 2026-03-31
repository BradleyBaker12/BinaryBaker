import { Link } from "react-router-dom";
import MarketingLayout from "../components/MarketingLayout.jsx";
import RelatedPages from "../components/RelatedPages.jsx";
import HeroSplitSection from "../components/marketing/HeroSplitSection.jsx";
import { getSeoRoute } from "../seo/routes.js";
import useSeoPage from "../seo/useSeoPage.js";
import { CtaStrip } from "../ds";

// ─── Icons ───────────────────────────────────────────────────────────────────

const IcoTarget = () => (
  <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="10" cy="10" r="8" /><circle cx="10" cy="10" r="4" /><circle cx="10" cy="10" r="1" />
  </svg>
);
const IcoLayers = () => (
  <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M2 10l8 5 8-5M2 14l8 5 8-5M2 6l8-4 8 4-8 5-8-5z" />
  </svg>
);
const IcoShield = () => (
  <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10 2l7 3v5c0 4-3 7-7 8C7 17 4 14 3 10V5l7-3z" /><path d="M7 10l2 2 4-4" />
  </svg>
);
const IcoMapPin = () => (
  <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10 2a6 6 0 016 6c0 5-6 10-6 10S4 13 4 8a6 6 0 016-6z" /><circle cx="10" cy="8" r="2" />
  </svg>
);
const IcoGlobe = () => (
  <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="10" cy="10" r="8" /><path d="M2 10h16M10 2a14 14 0 010 16M10 2a14 14 0 000 16" />
  </svg>
);
const IcoTerminal = () => (
  <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="3" width="16" height="14" rx="2" /><path d="M6 8l3 3-3 3M11 14h4" />
  </svg>
);

// ─── Data ─────────────────────────────────────────────────────────────────────

const principles = [
  {
    Icon: IcoTarget,
    title: "Quote before we touch anything",
    detail: "We don't start building until you've agreed on a price. No surprises at the end.",
    accent: "text-blue",
    border: "border-blue/20",
    bg: "bg-blue/[0.07]",
  },
  {
    Icon: IcoLayers,
    title: "You see progress as it happens",
    detail: "Work is delivered in stages with review points — not handed over all at once at the end.",
    accent: "text-violet",
    border: "border-violet/20",
    bg: "bg-violet/[0.07]",
  },
  {
    Icon: IcoShield,
    title: "Built to last, not just to launch",
    detail: "We build things that are easy to update and maintain — not just good on demo day.",
    accent: "text-emerald-400",
    border: "border-emerald-500/20",
    bg: "bg-emerald-500/[0.07]",
  },
];

const locations = [
  {
    Icon: IcoMapPin,
    title: "Based in Gauteng",
    detail: "We're local — available for in-person meetings where needed.",
  },
  {
    Icon: IcoGlobe,
    title: "Working remotely across SA",
    detail: "Most of our work happens over video calls. If you're not in Joburg, that's no problem.",
  },
  {
    Icon: IcoTerminal,
    title: "Practical over pretty",
    detail: "Design decisions are made with your customers in mind, not design awards.",
  },
];

const studioFacts = [
  { label: "Location",      value: "Gauteng, South Africa" },
  { label: "Delivery",      value: "Remote-first" },
  { label: "Pricing model", value: "Fixed quote, always" },
  { label: "Demo cost",     value: "R1500" },
  { label: "Response time", value: "≤ 48 hours" },
];

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function About() {
  const page = getSeoRoute("about");
  useSeoPage("about");

  return (
    <MarketingLayout>
      <HeroSplitSection
        breadcrumbs={page.breadcrumbs}
        eyebrow="The studio"
        title="A small team that builds things that actually work."
        description="Based in Gauteng. We don't do retainers, hourly billing, or vague scopes. You get a fixed quote, a staging environment to review, and a team that answers messages."
        primaryAction={{ to: "/services", label: "See what we build" }}
        secondaryAction={{ to: "/free-quote", label: "Get a free quote" }}
        panel={{ type: "studio-snapshot" }}
      />

      {/* ── How we work ── */}
      <section className="reveal border-t border-cream/[0.07] py-16 sm:py-20">
        <div className="grid gap-12 lg:grid-cols-[1fr_2fr]">
          <div>
            <p className="mb-3 font-mono text-[0.62rem] uppercase tracking-[0.32em] text-blue/80">Approach</p>
            <h2 className="font-sans text-3xl font-bold tracking-tight text-cream sm:text-4xl">How we work</h2>
            <p className="mt-4 text-sm leading-relaxed text-cream/45">
              Three principles that govern every project we take on, regardless of size or budget.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-3">
            {principles.map((item) => (
              <div key={item.title} className="flex flex-col gap-4">
                <div className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border ${item.border} ${item.bg} ${item.accent}`}>
                  <item.Icon />
                </div>
                <div>
                  <h3 className="font-semibold leading-snug text-cream/90">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-cream/45">{item.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Studio facts strip ── */}
      <section className="reveal border-t border-cream/[0.07] py-14 sm:py-16">
        <div className="flex flex-wrap items-center gap-x-12 gap-y-6">
          {studioFacts.map(({ label, value }) => (
            <div key={label}>
              <p className="font-mono text-[0.58rem] uppercase tracking-widest text-cream/30">{label}</p>
              <p className="mt-1 font-semibold text-cream/80">{value}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Where we work ── */}
      <section className="reveal border-t border-cream/[0.07] py-16 sm:py-20">
        <div className="mb-12">
          <p className="mb-3 font-mono text-[0.62rem] uppercase tracking-[0.32em] text-blue/80">Location</p>
          <h2 className="font-sans text-3xl font-bold tracking-tight text-cream sm:text-4xl">Where we work</h2>
        </div>

        <div className="grid gap-8 sm:grid-cols-3">
          {locations.map((item) => (
            <div key={item.title} className="flex items-start gap-4">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-cream/[0.1] bg-cream/[0.03] text-cream/50">
                <item.Icon />
              </div>
              <div>
                <h3 className="font-semibold text-cream/85">{item.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-cream/45">{item.detail}</p>
              </div>
            </div>
          ))}
        </div>

        <p className="mt-10 border-t border-cream/[0.07] pt-8 text-sm text-cream/40">
          Review real delivery examples on the{" "}
          <Link className="font-semibold text-cream/70 underline underline-offset-2 hover:text-cream transition" to="/portfolio">portfolio page</Link>
          {" "}or move straight into scoping on the{" "}
          <Link className="font-semibold text-cream/70 underline underline-offset-2 hover:text-cream transition" to="/free-quote">free quote form</Link>.
        </p>
      </section>

      <CtaStrip
        variant="gradient"
        eyebrow="Ready to get started?"
        heading="Know what you need? Or just have a rough idea?"
        body="Either way, get in touch. We'll help you figure out the right approach."
        primaryLabel="Get a free quote"
        primaryHref="/free-quote"
        secondaryLabel="Contact us"
        secondaryHref="/contact"
      />

      <RelatedPages pageId="about" />
    </MarketingLayout>
  );
}
