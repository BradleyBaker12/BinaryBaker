import { Link } from "react-router-dom";
import MarketingLayout from "../components/MarketingLayout.jsx";
import RelatedPages from "../components/RelatedPages.jsx";
import HeroSplitSection from "../components/marketing/HeroSplitSection.jsx";
import { getSeoRoute } from "../seo/routes.js";
import useSeoPage from "../seo/useSeoPage.js";
import { CtaStrip } from "../ds";

// ─── Icons ───────────────────────────────────────────────────────────────────

const IcoMonitor = () => (
  <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="3" width="16" height="11" rx="1.5" /><path d="M6 18h8M10 14v4" />
  </svg>
);
const IcoGrid = () => (
  <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width="7" height="7" rx="1" /><rect x="11" y="2" width="7" height="7" rx="1" />
    <rect x="2" y="11" width="7" height="7" rx="1" /><rect x="11" y="11" width="7" height="7" rx="1" />
  </svg>
);
const IcoBag = () => (
  <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 2h8l2 5H4L6 2z" /><path d="M4 7h12v10a1 1 0 01-1 1H5a1 1 0 01-1-1V7z" />
    <path d="M8 11a2 2 0 104 0" />
  </svg>
);
const IcoWrench = () => (
  <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="10" cy="10" r="2.5" />
    <path d="M10 2v2M10 16v2M3.51 5.51l1.42 1.42M15.07 14.07l1.42 1.42M2 10h2M16 10h2M3.51 14.49l1.42-1.42M15.07 5.93l1.42-1.42" />
  </svg>
);
const IcoPalette = () => (
  <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10 2a8 8 0 100 16h1.2a1.8 1.8 0 001.8-1.8c0-.87-.6-1.6-1.42-1.77l-.28-.05a1.8 1.8 0 01-1.5-1.77V12a2 2 0 012-2h1a5 5 0 000-10h-3z" />
    <circle cx="6.2" cy="7" r="0.7" />
    <circle cx="8.7" cy="5.6" r="0.7" />
    <circle cx="6.7" cy="10.2" r="0.7" />
  </svg>
);
const IcoSearch = () => (
  <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="8.5" cy="8.5" r="4.5" />
    <path d="M12 12l4 4" />
    <path d="M8.5 6.5v4M6.5 8.5h4" />
  </svg>
);
const IcoPhone = () => (
  <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <rect x="6" y="2.5" width="8" height="15" rx="2" />
    <path d="M9 5h2M8.5 14.5h3" />
  </svg>
);

// ─── Data ─────────────────────────────────────────────────────────────────────

const serviceCards = [
  {
    id: "01",
    to: "/services/website-design-development",
    title: "Graphic Design",
    summary: "Brand visuals, campaign graphics, and digital assets that keep your business looking sharp and consistent.",
    points: ["Brand visuals", "Marketing collateral", "Social assets"],
    Icon: IcoPalette,
  },
  {
    id: "02",
    to: "/services/website-design-development",
    title: "SEO",
    summary: "Technical SEO, on-page improvements, and content structure to help the right people find you online.",
    points: ["Technical SEO", "On-page improvements", "Content structure"],
    Icon: IcoSearch,
  },
  {
    id: "03",
    to: "/services/business-systems",
    title: "Mobile Applications",
    summary: "Apps for staff or customers that connect properly with your processes, data, and operations.",
    points: ["Customer apps", "Internal apps", "Connected systems"],
    Icon: IcoPhone,
  },
  {
    id: "04",
    to: "/services/website-design-development",
    title: "Websites",
    summary: "Fast, clear websites designed to communicate what you do properly and turn visitors into enquiries.",
    points: ["Custom websites", "Mobile-first build", "Conversion-focused pages"],
    Icon: IcoMonitor,
  },
  {
    id: "05",
    to: "/services/business-systems",
    title: "Custom Software",
    summary: "Systems, portals, dashboards, and tools built around how your business actually works.",
    points: ["Portals & dashboards", "Workflow automation", "Custom tooling"],
    Icon: IcoGrid,
  },
];

const deliverySteps = [
  {
    step: "01",
    title: "You tell us what you need",
    detail: "Fill in the quote form or send us a message. We review it and come back within 48 hours.",
  },
  {
    step: "02",
    title: "We issue a fixed quote",
    detail: "No hourly rates. A straight number before we touch anything — you decide before we start.",
  },
  {
    step: "03",
    title: "Build with staging access",
    detail: "You review progress at every stage. Nothing is hidden, nothing is a surprise.",
  },
  {
    step: "04",
    title: "Go live + handover",
    detail: "We handle deployment, make sure everything works, and hand it over clearly.",
  },
];

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function Services() {
  const page = getSeoRoute("services");
  useSeoPage("services");

  return (
    <MarketingLayout>
      <HeroSplitSection
        breadcrumbs={page.breadcrumbs}
        eyebrow="What we build"
        title="Graphic design, SEO, mobile apps, websites, and custom software."
        description="If it needs to look better, rank better, or work better, we scope it clearly, quote it properly, and build it with intent."
        primaryAction={{ to: "/free-quote", label: "Get a free quote" }}
        secondaryAction={{ to: "/contact", label: "Ask a question" }}
        stats={[
          { value: "Fixed price", label: "always quoted upfront" },
          { value: "5 focus areas", label: "one studio" },
        ]}
        panel={{
          type: "workflow",
          label: "How every project runs",
          steps: [
            { title: "Discovery",             detail: "Define your goals, audience, and what a successful outcome looks like." },
            { title: "Fixed Quote",           detail: "No hourly rates. A straight number before we touch anything — you decide." },
            { title: "Build with Staging",    detail: "You review progress at every stage on a live staging environment." },
            { title: "Go Live + Handover",    detail: "Deployment, domain setup, testing, and a clean post-launch handover." },
          ],
        }}
      />

      {/* ── Services ── */}
      <section className="reveal border-t border-cream/[0.07] py-16 sm:py-20">
        <div className="mb-12">
          <p className="mb-3 font-mono text-[0.62rem] uppercase tracking-[0.32em] text-blue/80">Services</p>
          <h2 className="font-sans text-3xl font-bold tracking-tight text-cream sm:text-4xl">Everything your business needs online</h2>
          <p className="mt-3 max-w-xl text-base text-cream/45">One studio, five core offers across design, search, apps, websites, and custom software.</p>
        </div>

        <div className="divide-y divide-cream/[0.07]">
          {serviceCards.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="group -mx-2 flex items-start gap-6 px-2 py-8 transition-colors hover:bg-cream/[0.025]"
            >
              {/* Number */}
              <span className="w-12 shrink-0 font-mono text-4xl font-bold leading-none text-cream/[0.06] transition-colors group-hover:text-cream/[0.11] sm:text-5xl">
                {item.id}
              </span>

              {/* Icon */}
              <div className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-blue/20 bg-blue/[0.07] text-blue transition group-hover:border-blue/40 group-hover:bg-blue/[0.12]">
                <item.Icon />
              </div>

              {/* Text */}
              <div className="min-w-0 flex-1">
                <h3 className="font-sans text-lg font-bold text-cream/90 transition group-hover:text-blue">
                  {item.title}
                </h3>
                <p className="mt-1.5 max-w-lg text-sm leading-relaxed text-cream/45">{item.summary}</p>
                <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
                  {item.points.map((p) => (
                    <span key={p} className="font-mono text-[0.65rem] uppercase tracking-wider text-cream/25">{p}</span>
                  ))}
                </div>
              </div>

              {/* Arrow */}
              <span className="mt-1 shrink-0 text-cream/20 transition duration-200 group-hover:translate-x-1 group-hover:text-blue" aria-hidden="true">
                →
              </span>
            </Link>
          ))}
        </div>

        <p className="mt-8 text-sm leading-relaxed text-cream/45">
          Need e-commerce or ongoing support as well? We also handle{" "}
          <Link className="font-semibold text-cream/70 underline underline-offset-2 hover:text-cream transition" to="/services/ecommerce-integrations">
            e-commerce builds
          </Link>{" "}
          and{" "}
          <Link className="font-semibold text-cream/70 underline underline-offset-2 hover:text-cream transition" to="/services/website-maintenance">
            website maintenance
          </Link>.
        </p>
      </section>

      {/* ── How it runs ── */}
      <section className="reveal border-t border-cream/[0.07] py-16 sm:py-20">
        <div className="mb-12">
          <p className="mb-3 font-mono text-[0.62rem] uppercase tracking-[0.32em] text-blue/80">Process</p>
          <h2 className="font-sans text-3xl font-bold tracking-tight text-cream sm:text-4xl">How a project actually runs</h2>
        </div>

        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {deliverySteps.map((step) => (
            <div key={step.step}>
              <span className="block font-mono text-[4.5rem] font-bold leading-none text-cream/[0.04] select-none">
                {step.step}
              </span>
              <h3 className="mt-3 font-semibold text-cream/85">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-cream/45">{step.detail}</p>
            </div>
          ))}
        </div>
      </section>

      <CtaStrip
        variant="gradient"
        eyebrow="Not sure what you need?"
        heading="Tell us what you're trying to do."
        body="We'll figure out the right approach and come back with a clear plan."
        primaryLabel="Start with a free quote"
        primaryHref="/free-quote"
      />

      <RelatedPages pageId="services" />
    </MarketingLayout>
  );
}
