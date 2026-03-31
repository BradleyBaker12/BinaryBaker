import { Link } from "react-router-dom";
import MarketingLayout from "../../components/MarketingLayout.jsx";
import RelatedPages from "../../components/RelatedPages.jsx";
import HeroSplitSection from "../../components/marketing/HeroSplitSection.jsx";
import { getSeoRoute } from "../../seo/routes.js";
import useSeoPage from "../../seo/useSeoPage.js";
import { CtaStrip } from "../../ds";

const deliverables = [
  "Graphic design direction for pages, campaigns, and key brand touchpoints",
  "Conversion-focused website structure with clear messaging and UX flow",
  "Technical SEO foundations, metadata, and search-friendly page setup",
  "Responsive website build across desktop, tablet, and mobile",
  "Performance checks, QA, and launch readiness review",
];

const processPhases = [
  { step: "01", title: "Strategy",       detail: "Define business goals, audience priorities, keyword direction, and what success should look like." },
  { step: "02", title: "Design + Build", detail: "Create branded layouts, visual assets, and a production-ready website build on a staging environment." },
  { step: "03", title: "SEO + Launch",   detail: "Complete metadata, technical checks, performance review, and launch handover with post-release support." },
];

export default function WebsiteDesignDevelopmentPage() {
  const page = getSeoRoute("serviceWebsiteDesignDevelopment");
  useSeoPage("serviceWebsiteDesignDevelopment");

  return (
    <MarketingLayout>
      <HeroSplitSection
        breadcrumbs={page.breadcrumbs}
        eyebrow="Graphic design, SEO & websites"
        title="Design that looks sharper. Websites that work harder."
        description="We create graphic design, search-ready websites, and polished digital experiences that help your business look credible, get found, and turn visits into enquiries."
        primaryAction={{ to: "/free-quote", label: "Get a custom quote" }}
        secondaryAction={{ to: "/contact", label: "Book a discovery call" }}
        stats={[
          { value: "Graphic design", label: "included" },
          { value: "SEO-ready", label: "foundations included" },
        ]}
        panel={{
          type: "studio",
          label: "What's included",
          facts: [
            { key: "Design",         value: "Brand-led, not template-led" },
            { key: "Delivery",       value: "Websites and landing pages" },
            { key: "SEO",            value: "Technical foundations included" },
            { key: "Devices",        value: "Desktop, tablet, mobile" },
            { key: "Performance",    value: "Optimised at build" },
            { key: "Launch support", value: "Included" },
          ],
        }}
      />

      {/* ── What this service covers ── */}
      <section className="reveal border-t border-cream/[0.07] py-16 sm:py-20">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.5fr]">
          <div>
            <p className="mb-3 font-mono text-[0.62rem] uppercase tracking-[0.32em] text-blue/80">Scope</p>
            <h2 className="font-sans text-3xl font-bold tracking-tight text-cream sm:text-4xl">What this service covers</h2>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2">
            {deliverables.map((item, i) => (
              <li key={i} className="flex items-start gap-3">
                <span className="mt-0.5 font-mono text-[0.6rem] font-bold text-blue/60 tabular-nums">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <p className="text-sm leading-relaxed text-cream/60">{item}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── Process ── */}
      <section className="reveal border-t border-cream/[0.07] py-16 sm:py-20">
        <div className="mb-12">
          <p className="mb-3 font-mono text-[0.62rem] uppercase tracking-[0.32em] text-blue/80">Process</p>
          <h2 className="font-sans text-3xl font-bold tracking-tight text-cream sm:text-4xl">From brief to live</h2>
        </div>

        <div className="grid gap-10 sm:grid-cols-3">
          {processPhases.map((phase) => (
            <div key={phase.step}>
              <span className="block font-mono text-[4.5rem] font-bold leading-none text-cream/[0.04] select-none">
                {phase.step}
              </span>
              <h3 className="mt-3 font-semibold text-cream/85">{phase.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-cream/45">{phase.detail}</p>
            </div>
          ))}
        </div>

        <p className="mt-10 border-t border-cream/[0.07] pt-7 text-sm text-cream/40">
          Need ongoing support after launch or help maintaining SEO and content updates? Review{" "}
          <Link className="font-semibold text-cream/70 underline underline-offset-2 hover:text-cream transition" to="/services/website-maintenance">
            website maintenance plans
          </Link>.
        </p>
      </section>

      <CtaStrip
        variant="gradient"
        eyebrow="Ready to launch?"
        heading="Tell us what you want built."
        body="We'll scope the project, issue a fixed quote, and get moving."
        primaryLabel="Start your quote"
        primaryHref="/free-quote"
      />

      <RelatedPages pageId="serviceWebsiteDesignDevelopment" />
    </MarketingLayout>
  );
}
