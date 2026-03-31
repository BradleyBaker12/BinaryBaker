import MarketingLayout from "../../components/MarketingLayout.jsx";
import RelatedPages from "../../components/RelatedPages.jsx";
import HeroSplitSection from "../../components/marketing/HeroSplitSection.jsx";
import { getSeoRoute } from "../../seo/routes.js";
import useSeoPage from "../../seo/useSeoPage.js";
import { CtaStrip } from "../../ds";

const IcoBag = () => (
  <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 2h8l2 5H4L6 2z" /><path d="M4 7h12v10a1 1 0 01-1 1H5a1 1 0 01-1-1V7z" />
    <path d="M8 11a2 2 0 104 0" />
  </svg>
);
const IcoBox = () => (
  <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10 2l8 4v8l-8 4-8-4V6l8-4z" /><path d="M10 2v16M2 6l8 4 8-4" />
  </svg>
);
const IcoTruck = () => (
  <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <rect x="1" y="4" width="12" height="10" rx="1" /><path d="M13 8h4l2 4v2h-6V8z" />
    <circle cx="5" cy="16" r="1.5" /><circle cx="15" cy="16" r="1.5" />
  </svg>
);
const IcoLink = () => (
  <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M8.5 11.5a4.5 4.5 0 006 0l2-2a4.5 4.5 0 00-6-6l-1 1" />
    <path d="M11.5 8.5a4.5 4.5 0 00-6 0l-2 2a4.5 4.5 0 006 6l1-1" />
  </svg>
);

const integrationAreas = [
  { Icon: IcoBag,  title: "Checkout & Payments",      detail: "Secure checkout flows with payment providers that match your sales model — card, EFT, or buy-now-pay-later.", accent: "text-blue",         border: "border-blue/20",         bg: "bg-blue/[0.07]" },
  { Icon: IcoBox,  title: "Product & Inventory",      detail: "Structured catalogue management with visibility for operational control — no more stock surprises.",            accent: "text-violet",       border: "border-violet/20",       bg: "bg-violet/[0.07]" },
  { Icon: IcoTruck, title: "Fulfilment Workflow",     detail: "Order processing flows and status visibility for faster delivery coordination across your team.",                accent: "text-emerald-400",  border: "border-emerald-500/20",  bg: "bg-emerald-500/[0.07]" },
  { Icon: IcoLink, title: "Third-Party Integrations", detail: "Connect your store to your internal systems, CRM, or logistics tools without building it yourself.",           accent: "text-amber-400",    border: "border-amber-500/20",    bg: "bg-amber-500/[0.07]" },
];

const outcomes = [
  { num: "01", text: "Reduce checkout abandonment with clear purchase pathways." },
  { num: "02", text: "Improve operational visibility for order and inventory management." },
  { num: "03", text: "Create scalable infrastructure for catalogue and transaction growth." },
];

export default function EcommerceIntegrationsPage() {
  const page = getSeoRoute("serviceEcommerceIntegrations");
  useSeoPage("serviceEcommerceIntegrations");

  return (
    <MarketingLayout>
      <HeroSplitSection
        breadcrumbs={page.breadcrumbs}
        eyebrow="E-commerce & integrations"
        title="Sell online properly, not just technically."
        description="A connected store with a checkout that works, inventory you can trust, and fulfilment you can actually manage."
        primaryAction={{ to: "/free-quote", label: "Get an e-commerce quote" }}
        secondaryAction={{ to: "/contact", label: "Talk to us first" }}
        stats={[
          { value: "SA", label: "payment providers" },
          { value: "Custom", label: "not templates" },
        ]}
        panel={{
          type: "studio",
          label: "What we cover",
          facts: [
            { key: "Checkout",     value: "Custom, conversion-first" },
            { key: "Payments",     value: "SA-compatible providers" },
            { key: "Inventory",    value: "Managed & visible" },
            { key: "Fulfilment",   value: "Order status flows" },
            { key: "Integrations", value: "CRM, logistics, more" },
            { key: "Pricing",      value: "Fixed quote" },
          ],
        }}
      />

      {/* ── What we implement ── */}
      <section className="reveal border-t border-cream/[0.07] py-16 sm:py-20">
        <div className="mb-12">
          <p className="mb-3 font-mono text-[0.62rem] uppercase tracking-[0.32em] text-blue/80">Implementation areas</p>
          <h2 className="font-sans text-3xl font-bold tracking-tight text-cream sm:text-4xl">Key areas we implement</h2>
          <p className="mt-3 max-w-xl text-sm text-cream/45">From payment to fulfilment — we build the full commerce stack.</p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          {integrationAreas.map((item) => (
            <div key={item.title} className="flex items-start gap-4 rounded-2xl border border-cream/[0.09] bg-cream/[0.02] p-6">
              <div className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${item.border} ${item.bg} ${item.accent}`}>
                <item.Icon />
              </div>
              <div>
                <h3 className="font-semibold text-cream/90">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-cream/45">{item.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Outcomes ── */}
      <section className="reveal border-t border-cream/[0.07] py-16 sm:py-20">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.5fr]">
          <div>
            <p className="mb-3 font-mono text-[0.62rem] uppercase tracking-[0.32em] text-blue/80">Outcomes</p>
            <h2 className="font-sans text-3xl font-bold tracking-tight text-cream sm:text-4xl">What success looks like</h2>
          </div>
          <div className="grid gap-4">
            {outcomes.map(({ num, text }) => (
              <div key={num} className="flex items-start gap-4">
                <span className="mt-0.5 font-mono text-[0.6rem] font-bold text-blue/60 tabular-nums">{num}</span>
                <p className="text-sm leading-relaxed text-cream/60">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CtaStrip
        variant="gradient"
        eyebrow="Ready to scope it?"
        heading="Tell us your product, payment, and fulfilment requirements."
        body="We'll map a practical implementation plan and issue a fixed quote."
        primaryLabel="Scope my store"
        primaryHref="/free-quote"
      />

      <RelatedPages pageId="serviceEcommerceIntegrations" />
    </MarketingLayout>
  );
}
