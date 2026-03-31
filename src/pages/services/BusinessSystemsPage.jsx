import MarketingLayout from "../../components/MarketingLayout.jsx";
import RelatedPages from "../../components/RelatedPages.jsx";
import HeroSplitSection from "../../components/marketing/HeroSplitSection.jsx";
import { getSeoRoute } from "../../seo/routes.js";
import useSeoPage from "../../seo/useSeoPage.js";
import { CtaStrip } from "../../ds";

const IcoPortal = () => (
  <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="3" width="16" height="14" rx="2" />
    <path d="M2 7h16M6 3v4M14 3v4" />
  </svg>
);

const IcoPhone = () => (
  <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <rect x="6" y="2.5" width="8" height="15" rx="1.8" />
    <path d="M8.5 5h3M9 14.5h2" />
  </svg>
);

const IcoDashboard = () => (
  <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width="7" height="10" rx="1" />
    <rect x="11" y="2" width="7" height="5" rx="1" />
    <rect x="11" y="9" width="7" height="9" rx="1" />
    <rect x="2" y="14" width="7" height="4" rx="1" />
  </svg>
);

const IcoZap = () => (
  <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 2L3 11h7l-1 7 8-9h-7l1-7z" />
  </svg>
);

const IcoTool = () => (
  <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14.7 2.3a4 4 0 00-5.4 5.4L2 15l3 3 7.3-7.3a4 4 0 005.4-5.4l-2.3 2.3L13 6l2.3-2.3z" />
  </svg>
);

const capabilities = [
  {
    Icon: IcoPhone,
    title: "Mobile Applications",
    detail: "Apps for customers, field teams, drivers, technicians, or internal staff who need to submit, track, and update work while they are on the move.",
    accent: "text-blue",
    border: "border-blue/20",
    bg: "bg-blue/[0.07]",
  },
  {
    Icon: IcoPortal,
    title: "Client & Staff Portals",
    detail: "Secure login areas for clients or teams to view jobs, upload documents, approve work, and check statuses without endless back-and-forth.",
    accent: "text-blue",
    border: "border-blue/20",
    bg: "bg-blue/[0.07]",
  },
  {
    Icon: IcoDashboard,
    title: "Dashboards & Reporting",
    detail: "See what is happening in your business in real time. Jobs, orders, approvals, and bottlenecks in one place instead of five spreadsheets.",
    accent: "text-violet",
    border: "border-violet/20",
    bg: "bg-violet/[0.07]",
  },
  {
    Icon: IcoZap,
    title: "Workflow Automation",
    detail: "If your team repeats the same admin steps every day, we can automate them. Less manual work, fewer mistakes, and cleaner handoffs.",
    accent: "text-emerald-400",
    border: "border-emerald-500/20",
    bg: "bg-emerald-500/[0.07]",
  },
  {
    Icon: IcoTool,
    title: "Custom Software Tools",
    detail: "Internal or client-facing software built around how your business actually runs, not a generic subscription product you need to work around.",
    accent: "text-blue",
    border: "border-blue/20",
    bg: "bg-blue/[0.07]",
  },
];

const useCases = [
  "You need a mobile app for staff or customers but off-the-shelf tools do not fit",
  "Your process lives in spreadsheets, WhatsApp chats, and paper forms",
  "Your team wastes time on repetitive manual steps that should be automated",
  "You want one system for jobs, clients, statuses, and reporting instead of patching tools together",
];

export default function BusinessSystemsPage() {
  const page = getSeoRoute("serviceBusinessSystems");
  useSeoPage("serviceBusinessSystems");

  return (
    <MarketingLayout>
      <HeroSplitSection
        breadcrumbs={page.breadcrumbs}
        eyebrow="Mobile apps & custom software"
        title="Software built around how your business actually works."
        description="From internal tools to client-facing mobile applications, we build custom software that replaces manual admin, disconnected tools, and patchwork workflows."
        primaryAction={{ to: "/free-quote", label: "Tell us what you need" }}
        secondaryAction={{ to: "/contact", label: "Ask a question" }}
        stats={[
          { value: "Web + mobile", label: "delivery options" },
          { value: "Fixed", label: "scope & price" },
        ]}
        panel={{
          type: "process",
          label: "Signs you need this",
          steps: [
            { title: "Spreadsheet is running the business", detail: "Too many people editing the same file." },
            { title: "You need a mobile workflow", detail: "Staff or customers need access away from a desk." },
            { title: "Manual steps happen every day", detail: "The same information is copied into multiple places." },
            { title: "No single source of truth", detail: "Each team member has a different version of events." },
          ],
        }}
      />

      <section className="reveal border-t border-cream/[0.07] py-16 sm:py-20">
        <div className="mb-12">
          <p className="mb-3 font-mono text-[0.62rem] uppercase tracking-[0.32em] text-blue/80">Capabilities</p>
          <h2 className="font-sans text-3xl font-bold tracking-tight text-cream sm:text-4xl">What we build</h2>
          <p className="mt-3 max-w-xl text-sm text-cream/45">Every system is different, but these are the mobile app and software projects we build most often.</p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          {capabilities.map((item) => (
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

      <section className="reveal border-t border-cream/[0.07] py-16 sm:py-20">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.5fr]">
          <div>
            <p className="mb-3 font-mono text-[0.62rem] uppercase tracking-[0.32em] text-blue/80">Is this you?</p>
            <h2 className="font-sans text-3xl font-bold tracking-tight text-cream sm:text-4xl">Signs you need this</h2>
            <p className="mt-4 text-sm leading-relaxed text-cream/45">
              If any of these sound familiar, get in touch. We'll ask a few questions and tell you whether we can help, and roughly what it would cost.
            </p>
          </div>
          <ul className="grid gap-4">
            {useCases.map((item, i) => (
              <li key={i} className="flex items-start gap-4">
                <span className="mt-0.5 font-mono text-[0.6rem] font-bold text-blue/60 tabular-nums">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <p className="text-sm leading-relaxed text-cream/60">{item}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <CtaStrip
        variant="gradient"
        eyebrow="Describe the problem"
        heading="We'll tell you what the software needs to do and what it will cost."
        primaryLabel="Get a free quote"
        primaryHref="/free-quote"
      />

      <RelatedPages pageId="serviceBusinessSystems" />
    </MarketingLayout>
  );
}
