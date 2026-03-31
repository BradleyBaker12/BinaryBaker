import MarketingLayout from "../../components/MarketingLayout.jsx";
import RelatedPages from "../../components/RelatedPages.jsx";
import HeroSplitSection from "../../components/marketing/HeroSplitSection.jsx";
import { getSeoRoute } from "../../seo/routes.js";
import useSeoPage from "../../seo/useSeoPage.js";
import { CtaStrip } from "../../ds";

const carePlans = [
  {
    tier: "01",
    title: "Essential",
    detail: "Routine updates, compatibility checks, and issue resolution for stable day-to-day operation.",
    accent: "text-blue",        border: "border-blue/20",        bg: "bg-blue/[0.04]",
  },
  {
    tier: "02",
    title: "Business",
    detail: "Priority support, deeper performance analysis, and faster turnaround during growth cycles.",
    accent: "text-violet",      border: "border-violet/20",      bg: "bg-violet/[0.04]",
  },
  {
    tier: "03",
    title: "Critical",
    detail: "High-priority response for operationally sensitive websites and systems that cannot afford downtime.",
    accent: "text-emerald-400", border: "border-emerald-500/20", bg: "bg-emerald-500/[0.04]",
  },
];

const maintenanceCoverage = [
  "Scheduled platform and dependency updates",
  "Security hardening and vulnerability response",
  "Performance monitoring with practical optimisation actions",
  "Operational support guidance and issue triage",
];

export default function WebsiteMaintenancePage() {
  const page = getSeoRoute("serviceWebsiteMaintenance");
  useSeoPage("serviceWebsiteMaintenance");

  return (
    <MarketingLayout>
      <HeroSplitSection
        breadcrumbs={page.breadcrumbs}
        eyebrow="Website maintenance"
        title="We keep it running so you don't have to think about it."
        description="Updates, security, performance, and issue triage — handled. You focus on the business, we make sure the site stays live and healthy."
        primaryAction={{ to: "/free-quote", label: "Request a maintenance plan" }}
        secondaryAction={{ to: "/contact", label: "Talk to support" }}
        stats={[
          { value: "3", label: "care plan tiers" },
          { value: "Proactive", label: "not just reactive" },
        ]}
        panel={{
          type: "studio",
          label: "What's covered",
          facts: [
            { key: "Updates",     value: "Scheduled & managed" },
            { key: "Security",    value: "Hardening + response" },
            { key: "Performance", value: "Monitored & optimised" },
            { key: "Support",     value: "Triage + guidance" },
            { key: "Response",    value: "Priority by tier" },
            { key: "Reporting",   value: "Regular check-ins" },
          ],
        }}
      />

      {/* ── Coverage ── */}
      <section className="reveal border-t border-cream/[0.07] py-16 sm:py-20">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.5fr]">
          <div>
            <p className="mb-3 font-mono text-[0.62rem] uppercase tracking-[0.32em] text-blue/80">Coverage</p>
            <h2 className="font-sans text-3xl font-bold tracking-tight text-cream sm:text-4xl">What ongoing maintenance includes</h2>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2">
            {maintenanceCoverage.map((item, i) => (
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

      {/* ── Care plans ── */}
      <section className="reveal border-t border-cream/[0.07] py-16 sm:py-20">
        <div className="mb-12">
          <p className="mb-3 font-mono text-[0.62rem] uppercase tracking-[0.32em] text-blue/80">Plans</p>
          <h2 className="font-sans text-3xl font-bold tracking-tight text-cream sm:text-4xl">Support plans by operational demand</h2>
        </div>

        <div className="grid gap-6 sm:grid-cols-3">
          {carePlans.map((plan) => (
            <div
              key={plan.title}
              className={`rounded-2xl border ${plan.border} ${plan.bg} p-7`}
            >
              <div className="mb-4 flex items-center gap-2.5">
                <span className={`h-2 w-2 rounded-full ${plan.accent === "text-blue" ? "bg-blue/60" : plan.accent === "text-violet" ? "bg-violet/60" : "bg-emerald-500/60"}`} aria-hidden="true" />
                <span className="font-mono text-[0.58rem] uppercase tracking-[0.25em] text-cream/30">{plan.tier}</span>
              </div>
              <h3 className={`font-sans text-xl font-bold ${plan.accent}`}>{plan.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-cream/50">{plan.detail}</p>
            </div>
          ))}
        </div>
      </section>

      <CtaStrip
        variant="gradient"
        eyebrow="Already have a site?"
        heading="Tell us your stack and we'll recommend the right tier."
        primaryLabel="Scope my care plan"
        primaryHref="/free-quote"
      />

      <RelatedPages pageId="serviceWebsiteMaintenance" />
    </MarketingLayout>
  );
}
