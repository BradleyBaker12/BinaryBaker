import { Link } from "react-router-dom";
import MarketingLayout from "../components/MarketingLayout.jsx";
import useSeoPage from "../seo/useSeoPage.js";
import {
  Button,
  ArrowLink,
  Heading,
  Text,
  Eyebrow,
  Card,
  Pill,
  Divider,
  FaqAccordion,
  CtaStrip,
} from "../ds";

// ─── Dashboard Mockup ────────────────────────────────────────────────────────

function DashboardMockup() {
  const pipeline = [
    { label: "New", count: 3, dot: "bg-blue", bar: "bg-blue" },
    { label: "Contact", count: 2, dot: "bg-violet", bar: "bg-violet" },
    { label: "Proposal", count: 1, dot: "bg-amber-500", bar: "bg-amber-500" },
    { label: "Won", count: 2, dot: "bg-emerald-500", bar: "bg-emerald-500" },
  ];

  const projects = [
    { name: "Website Build", dot: "bg-blue" },
    { name: "CRM Dev", dot: "bg-violet" },
    { name: "Client Portal", dot: "bg-emerald-500" },
  ];

  const tasks = [
    { name: "Design Landing", done: true },
    { name: "Build API", done: false },
    { name: "Deploy System", done: false },
  ];

  return (
    <div
      className="animate-float relative w-full select-none"
      aria-hidden="true"
    >
      {/* Ambient glow */}
      <div className="pointer-events-none absolute -inset-10 rounded-3xl bg-blue/[0.10] blur-3xl" />

      {/* ── Main window ── */}
      <div className="relative overflow-hidden rounded-2xl border border-white/[0.12] bg-[#0b0d18]/95 shadow-[0_32px_80px_rgba(0,0,0,0.70)]">
        {/* Title bar */}
        <div className="flex items-center gap-4 border-b border-white/[0.06] bg-white/[0.03] px-5 py-3.5">
          <div className="flex gap-2" aria-hidden="true">
            <span className="h-3 w-3 rounded-full bg-[#ff5f57]/65" />
            <span className="h-3 w-3 rounded-full bg-[#febc2e]/65" />
            <span className="h-3 w-3 rounded-full bg-[#28c840]/65" />
          </div>
          <p className="flex-1 text-center font-mono text-[0.67rem] uppercase tracking-[0.2em] text-cream/25">
            Binary Baker Platform
          </p>
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
            <span className="font-mono text-[0.62rem] text-emerald-400/65">
              live
            </span>
          </div>
        </div>

        {/* Body */}
        <div className="flex">
          {/* Sidebar */}
          <div className="flex flex-col items-center gap-2.5 border-r border-white/[0.05] px-3 py-4">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue/20">
              <span className="h-2 w-2 rounded-sm bg-blue" />
            </span>
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="flex h-8 w-8 items-center justify-center rounded-lg"
              >
                <span className="h-2 w-2 rounded-sm bg-cream/15" />
              </span>
            ))}
          </div>

          {/* Panels */}
          <div className="flex-1 space-y-3 p-4">
            {/* CRM Pipeline */}
            <div className="cursor-default rounded-xl border border-white/[0.07] bg-white/[0.025] p-4 transition-colors duration-200 hover:border-blue/30 hover:bg-blue/[0.05]">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-semibold text-cream/70">
                  CRM Pipeline
                </span>
                <span className="rounded-full bg-blue/[0.18] px-2 py-0.5 font-mono text-[0.6rem] text-blue/75">
                  8 leads
                </span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {pipeline.map(({ label, count, dot, bar }) => (
                  <div key={label} className="space-y-1.5">
                    <div className="flex items-center gap-1">
                      <span
                        className={`h-1.5 w-1.5 shrink-0 rounded-full opacity-75 ${dot}`}
                      />
                      <span className="truncate font-mono text-[0.58rem] text-cream/35">
                        {label}
                      </span>
                    </div>
                    <div
                      className={`h-0.5 w-full rounded-full opacity-50 ${bar}`}
                    />
                    {Array.from({ length: count }).map((_, j) => (
                      <div
                        key={j}
                        className="h-5 rounded-[5px] border border-white/[0.07] bg-white/[0.04]"
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>

            {/* Projects + Tasks */}
            <div className="grid grid-cols-2 gap-3">
              <div className="cursor-default rounded-xl border border-white/[0.07] bg-white/[0.025] p-4 transition-colors duration-200 hover:border-violet/30 hover:bg-violet/[0.05]">
                <span className="mb-3 block text-xs font-semibold text-cream/70">
                  Projects
                </span>
                <div className="space-y-2.5">
                  {projects.map(({ name, dot }) => (
                    <div key={name} className="flex items-center gap-2">
                      <span
                        className={`h-2 w-2 shrink-0 rounded-full opacity-75 ${dot}`}
                      />
                      <span className="truncate font-mono text-[0.65rem] text-cream/45">
                        {name}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="cursor-default rounded-xl border border-white/[0.07] bg-white/[0.025] p-4 transition-colors duration-200 hover:border-emerald-500/30 hover:bg-emerald-500/[0.05]">
                <span className="mb-3 block text-xs font-semibold text-cream/70">
                  Tasks
                </span>
                <div className="space-y-2.5">
                  {tasks.map(({ name, done }) => (
                    <div key={name} className="flex items-center gap-2">
                      <span
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border text-[0.5rem] ${done ? "border-emerald-500/55 bg-emerald-500/20 text-emerald-400" : "border-cream/20"}`}
                      >
                        {done ? "✓" : ""}
                      </span>
                      <span
                        className={`truncate font-mono text-[0.65rem] ${done ? "text-cream/30 line-through" : "text-cream/45"}`}
                      >
                        {name}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Analytics strip */}
            <div className="cursor-default rounded-xl border border-white/[0.07] bg-white/[0.025] p-4 transition-colors duration-200 hover:border-white/[0.12]">
              <div className="grid grid-cols-3 divide-x divide-white/[0.06]">
                {[
                  { label: "Active Clients", value: "12" },
                  { label: "Projects", value: "5" },
                  { label: "Uptime", value: "99.9%" },
                ].map(({ label, value }) => (
                  <div
                    key={label}
                    className="px-4 text-center first:pl-0 last:pr-0"
                  >
                    <p className="font-mono text-xl font-bold text-cream/80">
                      {value}
                    </p>
                    <p className="mt-1 font-mono text-[0.57rem] uppercase tracking-wider text-cream/30">
                      {label}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Floating badges ── */}
      <div className="absolute -right-5 top-8 rounded-xl border border-white/[0.11] bg-[#0b0d18]/90 px-3.5 py-2 shadow-lg backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
          <span className="font-mono text-[0.65rem] text-cream/60">
            CRM Active
          </span>
        </div>
      </div>

      <div className="absolute -left-5 top-[38%] rounded-xl border border-white/[0.11] bg-[#0b0d18]/90 px-3.5 py-2 shadow-lg backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-violet/90" />
          <span className="font-mono text-[0.65rem] text-cream/60">
            Automation
          </span>
        </div>
      </div>

      <div className="absolute -bottom-4 right-[18%] rounded-xl border border-white/[0.11] bg-[#0b0d18]/90 px-3.5 py-2 shadow-lg backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-blue/90" />
          <span className="font-mono text-[0.65rem] text-cream/60">
            API Connected
          </span>
        </div>
      </div>
    </div>
  );
}

// ─── Icons ───────────────────────────────────────────────────────────────────

function StudioIllustration() {
  return (
    <div className="animate-float relative w-full max-w-[640px] select-none" aria-hidden="true">
      <div className="pointer-events-none absolute left-8 top-10 h-36 w-36 rounded-full bg-blue/[0.14] blur-3xl" />
      <div className="pointer-events-none absolute bottom-8 right-10 h-40 w-40 rounded-full bg-violet/[0.12] blur-3xl" />
      <div className="pointer-events-none absolute inset-x-[28%] top-[18%] h-20 rounded-full bg-amber-500/[0.12] blur-3xl" />

      <div className="relative mx-auto w-full max-w-[620px]">
        <div className="mx-auto w-[92%] rounded-[2rem] border border-white/[0.12] bg-[#0a0d15]/95 p-4 shadow-[0_34px_90px_rgba(0,0,0,0.68)] sm:p-5">
          <div className="overflow-hidden rounded-[1.5rem] border border-white/[0.08] bg-[#10131d]">
            <div className="flex items-center gap-3 border-b border-white/[0.06] bg-white/[0.03] px-4 py-3">
              <div className="flex gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#ff6b6b]/70" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#f3b63f]/70" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#27c884]/70" />
              </div>
              <p className="flex-1 text-center font-mono text-[0.6rem] uppercase tracking-[0.26em] text-cream/28">
                Binary Baker Studio
              </p>
            </div>

            <div className="grid gap-4 bg-[radial-gradient(circle_at_top_left,rgba(29,153,242,0.16),transparent_38%),radial-gradient(circle_at_bottom_right,rgba(124,92,255,0.14),transparent_34%),#121722] p-4 sm:grid-cols-[1.08fr_0.92fr] sm:p-5">
              <div className="rounded-[1.25rem] border border-white/[0.08] bg-white/[0.03] p-4">
                <div className="mb-4 flex items-center gap-2">
                  <span className="rounded-full border border-blue/20 bg-blue/[0.08] px-2.5 py-1 font-mono text-[0.56rem] uppercase tracking-[0.18em] text-blue/80">
                    Design
                  </span>
                </div>

                <div className="relative h-40 overflow-hidden rounded-[1.05rem] border border-white/[0.08] bg-gradient-to-br from-[#1e2740] via-[#1a2033] to-[#311f3f]">
                  <div className="absolute left-5 top-5 h-14 w-14 rounded-full bg-[#ff8a5b]" />
                  <div className="absolute left-12 top-16 h-16 w-20 rounded-[1.2rem] bg-[#1d99f2]" />
                  <div className="absolute right-6 top-7 h-12 w-16 rounded-[1rem] border border-white/15 bg-white/[0.08]" />
                  <div className="absolute right-7 top-11 h-2 w-10 rounded-full bg-white/55" />
                  <div className="absolute right-7 top-16 h-2 w-12 rounded-full bg-white/18" />
                  <div className="absolute bottom-5 left-5 h-8 w-28 rounded-full bg-[#27c884]" />
                  <div className="absolute bottom-5 right-6 h-8 w-20 rounded-full border border-white/15 bg-white/[0.08]" />
                </div>
              </div>

              <div className="space-y-4">
                <div className="rounded-[1.25rem] border border-white/[0.08] bg-white/[0.03] p-4">
                  <div className="mb-4 flex items-center gap-2">
                    <span className="rounded-full border border-violet/20 bg-violet/[0.09] px-2.5 py-1 font-mono text-[0.56rem] uppercase tracking-[0.18em] text-violet/85">
                      System
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    <div className="rounded-[0.95rem] border border-white/[0.08] bg-[#141a28] px-3 py-2.5">
                      <div className="h-2 w-12 rounded-full bg-blue/45" />
                      <div className="mt-2 h-2 w-full rounded-full bg-white/10" />
                    </div>
                    <div className="rounded-[0.95rem] border border-white/[0.08] bg-[#141a28] px-3 py-2.5">
                      <div className="h-2 w-14 rounded-full bg-violet/45" />
                      <div className="mt-2 h-2 w-5/6 rounded-full bg-white/10" />
                    </div>
                    <div className="rounded-[0.95rem] border border-white/[0.08] bg-[#141a28] px-3 py-2.5">
                      <div className="h-2 w-10 rounded-full bg-emerald-500/45" />
                      <div className="mt-2 h-2 w-4/6 rounded-full bg-white/10" />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className="rounded-[1rem] border border-white/[0.08] bg-white/[0.03] p-3">
                    <div className="h-9 rounded-[0.8rem] bg-[#ff8a5b]" />
                  </div>
                  <div className="rounded-[1rem] border border-white/[0.08] bg-white/[0.03] p-3">
                    <div className="h-9 rounded-[0.8rem] bg-[#1d99f2]" />
                  </div>
                  <div className="rounded-[1rem] border border-white/[0.08] bg-white/[0.03] p-3">
                    <div className="h-9 rounded-[0.8rem] bg-[#7c5cff]" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mx-auto h-5 w-32 rounded-b-[1.2rem] border border-t-0 border-white/[0.08] bg-white/[0.05]" />
        <div className="mx-auto h-11 w-16 rounded-b-[1.4rem] bg-gradient-to-b from-white/[0.10] to-white/[0.03]" />
        <div className="mx-auto -mt-1 h-4 w-56 rounded-full bg-white/[0.08]" />

        <div className="mx-auto mt-4 w-[78%] rounded-[1.3rem] border border-white/[0.08] bg-[#0e121c]/90 px-5 py-3 shadow-[0_16px_40px_rgba(0,0,0,0.4)]">
          <div className="grid grid-cols-9 gap-1.5">
            {Array.from({ length: 27 }).map((_, index) => (
              <span
                key={index}
                className={`h-2.5 rounded-full ${index % 9 === 4 ? "bg-blue/30" : "bg-white/[0.08]"}`}
              />
            ))}
          </div>
        </div>

        <div className="absolute right-[7%] top-[18%] rotate-[18deg]">
          <div className="relative h-5 w-40 rounded-full bg-gradient-to-r from-[#f4d35e] via-[#ffbf47] to-[#f59e0b] shadow-[0_18px_40px_rgba(245,158,11,0.18)]">
            <div className="absolute -left-5 top-0 h-5 w-7 rounded-l-full bg-[#f4b8c5]" />
            <div className="absolute left-1 top-0 h-5 w-2 bg-[#d4dae6]" />
            <div className="absolute -right-5 top-0 border-y-[10px] border-l-[18px] border-y-transparent border-l-[#f2d0b1]" />
            <div className="absolute -right-6 top-[6px] h-2 w-2 rotate-45 bg-[#23273a]" />
          </div>
        </div>
      </div>
    </div>
  );
}

const IcoMonitor = () => (
  <svg
    viewBox="0 0 20 20"
    className="h-4 w-4"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect x="2" y="3" width="16" height="11" rx="1.5" />
    <path d="M6 18h8M10 14v4" />
  </svg>
);
const IcoGrid = () => (
  <svg
    viewBox="0 0 20 20"
    className="h-4 w-4"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect x="2" y="2" width="7" height="7" rx="1" />
    <rect x="11" y="2" width="7" height="7" rx="1" />
    <rect x="2" y="11" width="7" height="7" rx="1" />
    <rect x="11" y="11" width="7" height="7" rx="1" />
  </svg>
);
const IcoBag = () => (
  <svg
    viewBox="0 0 20 20"
    className="h-4 w-4"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M6 2h8l2 5H4L6 2z" />
    <path d="M4 7h12v10a1 1 0 01-1 1H5a1 1 0 01-1-1V7z" />
    <path d="M8 11a2 2 0 104 0" />
  </svg>
);
const IcoWrench = () => (
  <svg
    viewBox="0 0 20 20"
    className="h-4 w-4"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="10" cy="10" r="2.5" />
    <path d="M10 2v2M10 16v2M3.51 5.51l1.42 1.42M15.07 14.07l1.42 1.42M2 10h2M16 10h2M3.51 14.49l1.42-1.42M15.07 5.93l1.42-1.42" />
  </svg>
);
const IcoPalette = () => (
  <svg
    viewBox="0 0 20 20"
    className="h-4 w-4"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M10 2a8 8 0 100 16h1.2a1.8 1.8 0 001.8-1.8c0-.87-.6-1.6-1.42-1.77l-.28-.05a1.8 1.8 0 01-1.5-1.77V12a2 2 0 012-2h1a5 5 0 000-10h-3z" />
    <circle cx="6.2" cy="7" r="0.7" />
    <circle cx="8.7" cy="5.6" r="0.7" />
    <circle cx="6.7" cy="10.2" r="0.7" />
  </svg>
);
const IcoSearch = () => (
  <svg
    viewBox="0 0 20 20"
    className="h-4 w-4"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="8.5" cy="8.5" r="4.5" />
    <path d="M12 12l4 4" />
    <path d="M8.5 6.5v4M6.5 8.5h4" />
  </svg>
);
const IcoPhone = () => (
  <svg
    viewBox="0 0 20 20"
    className="h-4 w-4"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect x="6" y="2.5" width="8" height="15" rx="2" />
    <path d="M9 5h2M8.5 14.5h3" />
  </svg>
);

// ─── Data ─────────────────────────────────────────────────────────────────────

const services = [
  {
    id: "01",
    title: "Website Design & Development",
    description:
      "A clean, fast website that looks professional and actually brings in customers.",
    href: "/services/website-design-development",
    Icon: IcoMonitor,
  },
  {
    id: "02",
    title: "Custom Business Software",
    description:
      "Apps, portals, and tools built around how your business actually works — not how a template assumes it does.",
    href: "/services/business-systems",
    Icon: IcoGrid,
  },
  {
    id: "03",
    title: "E-Commerce & Integrations",
    description:
      "Sell online properly — payments, product management, and the works.",
    href: "/services/ecommerce-integrations",
    Icon: IcoBag,
  },
  {
    id: "04",
    title: "Website Maintenance",
    description:
      "We keep your site running while you focus on the actual business.",
    href: "/services/website-maintenance",
    Icon: IcoWrench,
  },
];

const homepageServices = [
  {
    id: "01",
    title: "Graphic Design",
    description:
      "Brand visuals, campaign graphics, and digital assets that make your business look polished and consistent.",
    href: "/services/website-design-development",
    Icon: IcoPalette,
  },
  {
    id: "02",
    title: "SEO",
    description:
      "Technical SEO and on-page improvements that help the right people find your business online.",
    href: "/services/website-design-development",
    Icon: IcoSearch,
  },
  {
    id: "03",
    title: "Mobile Applications",
    description:
      "Mobile apps for staff or customers that stay connected to the systems your business depends on.",
    href: "/services/business-systems",
    Icon: IcoPhone,
  },
  {
    id: "04",
    title: "Websites",
    description:
      "Fast, clear websites built to show what you do properly and turn visitors into enquiries.",
    href: "/services/website-design-development",
    Icon: IcoMonitor,
  },
  {
    id: "05",
    title: "Custom Software",
    description:
      "Portals, dashboards, and internal tools built around how your business actually works.",
    href: "/services/business-systems",
    Icon: IcoGrid,
  },
];

const showcaseProjects = [
  {
    id: "bethany-blooms",
    name: "Bethany Blooms",
    websiteUrl: "https://www.bethanyblooms.co.za/",
    websiteLabel: "bethanyblooms.co.za",
    logoUrl: "https://www.bethanyblooms.co.za/bradb-favicon.png",
    category: "Creative commerce",
    summary:
      "Flower art workshops, DIY kits, and custom floral keepsakes — now with an online shop to match.",
  },
  {
    id: "the-crooked-fence",
    name: "The Crooked Fence",
    websiteUrl: "https://www.thecrookedfence.co.za/",
    websiteLabel: "thecrookedfence.co.za",
    logoUrl: "https://www.thecrookedfence.co.za/TCFLogoWhiteBackground.png",
    category: "Agricultural ordering",
    summary:
      "A purpose-built ordering system for fertile eggs — delivery routes, schedules, and all.",
  },
];

const homeFaqItems = [
  {
    question: "Do you only work with businesses in Gauteng?",
    answer:
      "No. We're based in Gauteng, but most of our work happens over video calls anyway. If you're in Cape Town, Durban, or anywhere else in South Africa — reach out.",
  },
  {
    question: "How do I get a price?",
    answer:
      "We start with a basic demo for R1500 — no styling, just built to match what you give us. Once you've seen it and you're happy, we quote for the full build from there.",
  },
  {
    question: "Can you look after the site after it goes live?",
    answer:
      "Yes. We offer ongoing maintenance for clients who want someone to handle updates, fixes, and keep things running without the stress.",
  },
];

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function Home() {
  useSeoPage("home");

  return (
    <MarketingLayout>
      {/* ── Hero ── */}
      <section className="full-bleed relative -mt-10 overflow-hidden bg-[#08090e] sm:-mt-14">
        {/* ── Background: radial glows ── */}
        <div
          className="pointer-events-none absolute inset-0"
          aria-hidden="true"
        >
          {/* Blue — left-centre */}
          <div className="absolute left-[8%] top-[18%] h-[560px] w-[560px] rounded-full bg-blue/[0.14] blur-[140px]" />
          {/* Violet — bottom-right */}
          <div className="absolute bottom-[10%] right-[6%] h-[380px] w-[380px] rounded-full bg-violet/[0.11] blur-[110px]" />
          {/* Subtle noise grid */}
          <svg
            className="absolute inset-0 h-full w-full opacity-[0.035]"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <pattern
                id="hero-grid"
                x="0"
                y="0"
                width="32"
                height="32"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 32 0 L 0 0 0 32"
                  fill="none"
                  stroke="white"
                  strokeWidth="0.5"
                />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#hero-grid)" />
          </svg>
        </div>

        {/* ── Inner container — max 1280px, centered ── */}
        <div className="relative mx-auto max-w-[1280px] px-6 sm:px-10 lg:px-16">
          <div className="flex h-[calc(100vh-65px)] flex-col justify-center gap-10 py-10 lg:flex-row lg:items-center lg:gap-20">
            {/* ── Left: text content ── */}
            <div className="flex-1 lg:max-w-[600px]">
              {/* Status badge */}
              <div className="fade-up mb-8 inline-flex items-center gap-2.5 rounded-full border border-green-400/[0.22] bg-green-400/[0.07] px-3.5 py-1.5">
                <span
                  className="h-1.5 w-1.5 animate-pulse rounded-full bg-green-400"
                  aria-hidden="true"
                />
                <span className="font-mono text-[0.62rem] uppercase tracking-widest text-green-400/90">
                  Available · Taking on new projects
                </span>
              </div>

              {/* Headline */}
              <h1 className="fade-up fade-up-delay-1 font-sans text-[2.75rem] font-bold leading-[1.05] tracking-[-0.02em] text-cream sm:text-5xl lg:text-[3.5rem] xl:text-[3.75rem]">
                Productivity, Powered by
                <br />
                <span className="bg-gradient-to-r from-[#1d99f2] to-[#5336ef] bg-clip-text text-transparent">
                  Intelligent Systems
                </span>
              </h1>

              {/* Supporting text */}
              <p className="fade-up fade-up-delay-2 mt-6 max-w-[540px] text-[1.1rem] leading-[1.7] text-cream/50 sm:text-[1.15rem]">
                From design to development, we create reliable digital solutions
                that streamline your business and unlock growth.
              </p>

              {/* CTA row */}
              <div className="fade-up fade-up-delay-3 mt-9 flex flex-wrap items-center gap-4">
                <Button as={Link} to="/free-quote" variant="primary">
                  Get a Free Quote
                </Button>
                <Link
                  to="/portfolio"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-cream/60 transition-colors duration-200 hover:text-cream"
                >
                  See Our Work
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
                    <path d="M3 8h10M9 4l4 4-4 4" />
                  </svg>
                </Link>
              </div>

              {/* Trust strip */}
              <div className="fade-up fade-up-delay-3 mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-cream/[0.07] pt-7">
                {[
                  { value: "R1500", label: "to get started" },
                  { value: "≤ 48hrs", label: "first response" },
                  { value: "SA", label: "based team" },
                ].map(({ value, label }) => (
                  <div key={value} className="flex items-baseline gap-1.5">
                    <span className="font-mono text-sm font-bold text-cream/70">
                      {value}
                    </span>
                    <span className="text-[0.72rem] text-cream/30">
                      {label}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* ── Right: dashboard mockup ── */}
            <div className="flex flex-1 items-center justify-center py-10 lg:py-0">
              <DashboardMockup />
            </div>
          </div>
        </div>
      </section>

      {/* ── What we do ── */}
      <section className="reveal py-14 sm:py-16" id="services">
        <div className="mb-10 flex items-end justify-between gap-4">
          <Heading level={2}>What we do</Heading>
          <ArrowLink href="/services">All services</ArrowLink>
        </div>

        <div className="divide-y divide-cream/[0.08]">
          {homepageServices.map((service) => (
            <Link
              key={service.id}
              to={service.href}
              className="group -mx-2 flex items-center gap-5 px-2 py-5 transition-colors hover:bg-cream/[0.04]"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[9px] border border-blue/20 bg-blue/[0.08] text-blue transition-colors group-hover:border-blue/40 group-hover:bg-blue/[0.14]">
                <service.Icon />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-cream transition-colors group-hover:text-blue">
                  {service.title}
                </p>
                <Text size="sm" className="mt-0.5">
                  {service.description}
                </Text>
              </div>
              <span
                aria-hidden="true"
                className="shrink-0 text-cream/30 transition-colors group-hover:text-blue"
              >
                →
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* ── Recent work ── */}
      <section className="reveal py-14 sm:py-16" id="work">
        <div className="mb-8 flex items-end justify-between gap-4">
          <Heading level={2}>Recent work</Heading>
          <ArrowLink href="/portfolio">Full portfolio</ArrowLink>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          {showcaseProjects.map((project) => (
            <Card key={project.id} variant="hover" as="article">
              <Eyebrow muted className="text-violet/80">
                {project.category}
              </Eyebrow>
              <div className="mt-4 flex h-20 items-center justify-center rounded-[10px] border border-black/[0.06] bg-[#f8f5ef] px-6">
                <img
                  src={project.logoUrl}
                  alt={`${project.name} logo`}
                  className="max-h-11 w-auto object-contain"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <Heading level={4} className="mt-4">
                {project.name}
              </Heading>
              <Text size="sm" className="mt-1.5">
                {project.summary}
              </Text>
              <a
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-blue transition hover:text-blue/75"
                href={project.websiteUrl}
                target="_blank"
                rel="noreferrer"
              >
                {project.websiteLabel} →
              </a>
            </Card>
          ))}
        </div>
      </section>

      {/* ── FAQ ── */}
      <section
        className="reveal border-t border-cream/[0.10] py-14 sm:py-16"
        id="faq"
      >
        <div className="grid gap-12 lg:grid-cols-[1fr_1.5fr]">
          <div>
            <Heading level={2}>Got questions?</Heading>
            <Text size="sm" className="mt-3">
              The ones we hear most often. If yours isn't here,{" "}
              <Link
                className="text-blue underline underline-offset-2"
                to="/contact"
              >
                just ask
              </Link>
              .
            </Text>
          </div>
          <FaqAccordion items={homeFaqItems} bare />
        </div>
      </section>

      {/* ── Bottom CTA ── */}
      <CtaStrip
        variant="gradient"
        eyebrow="Let's talk"
        heading="Tell us what you need built."
        body="We start with a basic demo for R1500 so you can see exactly what you're getting. If you're happy, we quote for the full build from there. No risk, no pressure."
        primaryLabel="Start with a demo"
        primaryHref="/free-quote"
        secondaryLabel="Send us a message"
        secondaryHref="/contact"
      />
    </MarketingLayout>
  );
}
