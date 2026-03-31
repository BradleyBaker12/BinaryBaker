/**
 * BINARY BAKER — DESIGN SYSTEM PAGE
 * ─────────────────────────────────────────────────────────────────────────────
 * The single source of truth for every visual component used across the site.
 * Every component shown here is live — edit a component and it updates everywhere.
 *
 * Route: /design-system
 * ─────────────────────────────────────────────────────────────────────────────
 */
import {
  // Primitives
  Eyebrow, Heading, Text, Button, Pill, Divider, ArrowLink,
  // Layout
  Container, Section, SectionHeader, Grid, TwoColumn, Stack,
  // Forms
  Input, Textarea, Select, FormField, FormRow,
  // Cards
  Card, ServiceCard, PortfolioCard, TestimonialCard, FeatureCard, StatCard,
  // Marketing
  Hero, CtaStrip, FeatureGrid, FaqAccordion, ProcessSteps, ProblemSolution,
  // Tokens
  palette,
} from "../ds";

// ─── SAMPLE DATA ─────────────────────────────────────────────────────────────

const sampleFeatures = [
  {
    title: "Replace WhatsApp operations",
    description: "Every team conversation, task, and approval moved into a structured system with audit trails.",
    accent: "blue",
    icon: <SystemIcon />,
  },
  {
    title: "Kill the spreadsheets",
    description: "Sales pipelines, project trackers, and capacity planning — all automated and live.",
    accent: "violet",
    icon: <DatabaseIcon />,
  },
  {
    title: "Client portals, built-in",
    description: "Branded self-service portals for each client. No more chasing emails for approvals.",
    accent: "green",
    icon: <PortalIcon />,
  },
];

const sampleFaq = [
  {
    question: "What kind of businesses does Binary Baker work with?",
    answer: "We work with growing SMEs across South Africa — typically businesses with 5–50 people that have outgrown manual tools like WhatsApp, Excel, and email-based operations. We also build bespoke e-commerce integrations and public-facing websites.",
  },
  {
    question: "How long does a typical project take?",
    answer: "A standard business system implementation takes 6–12 weeks from discovery to launch. Website builds typically land in 3–6 weeks. Complex multi-system integrations are scoped individually.",
  },
  {
    question: "Do you offer ongoing support after launch?",
    answer: "Yes — all projects include a post-launch stabilisation period and we offer monthly maintenance retainers. Clients also get access to our client portal for direct communication and progress tracking.",
  },
];

const sampleTestimonials = [
  {
    quote: "Binary Baker replaced our entire WhatsApp-and-Excel operation with a single dashboard. Game-changing.",
    name: "Sarah M.",
    role: "Operations Director",
    company: "Bethany Blooms",
  },
  {
    quote: "The client portal alone saved us 6 hours a week in status update emails.",
    name: "James T.",
    role: "Founder",
    company: "The Crooked Fence",
  },
  {
    quote: "Clean, fast, and exactly what we asked for. No bloat — just the system we needed.",
    name: "Reba K.",
    role: "CEO",
    company: "Growmore SA",
  },
];

const sampleStats = [
  { value: "48 hrs", label: "Average handoff time", accent: "blue" },
  { value: "6–12w", label: "Typical build timeline", accent: "violet" },
  { value: "100%", label: "SA-based team", accent: "green" },
  { value: "3x",   label: "Avg. efficiency gain", accent: "blue" },
];

// ─── ICONS (inline SVG helpers used only on this page) ────────────────────────

function SystemIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <rect x="3" y="3" width="6" height="6" rx="1.5" />
      <rect x="11" y="3" width="6" height="6" rx="1.5" />
      <rect x="3" y="11" width="6" height="6" rx="1.5" />
      <rect x="11" y="11" width="6" height="6" rx="1.5" />
    </svg>
  );
}
function DatabaseIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <ellipse cx="10" cy="5" rx="7" ry="2.5" />
      <path d="M3 5v5c0 1.38 3.13 2.5 7 2.5s7-1.12 7-2.5V5" />
      <path d="M3 10v5c0 1.38 3.13 2.5 7 2.5s7-1.12 7-2.5v-5" />
    </svg>
  );
}
function PortalIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <circle cx="10" cy="10" r="7" />
      <path d="M10 6v4l3 3" strokeLinecap="round" />
    </svg>
  );
}

// ─── SECTION WRAPPER (for this page only) ─────────────────────────────────────

function DsSection({ title, description, children, id }) {
  return (
    <section id={id} className="py-16 first:pt-0">
      <div className="mb-8 pb-4 border-b border-cream/[0.07]">
        <p className="font-mono text-[0.62rem] uppercase tracking-[0.25em] text-blue/70">Design System</p>
        <h2 className="mt-1.5 font-serif text-2xl text-cream">{title}</h2>
        {description && <p className="mt-1.5 text-sm text-cream/50">{description}</p>}
      </div>
      {children}
    </section>
  );
}

function DsRow({ label, children, className = "" }) {
  return (
    <div className={`mb-8 ${className}`}>
      {label && (
        <p className="mb-3 font-mono text-[0.6rem] uppercase tracking-[0.2em] text-cream/30">{label}</p>
      )}
      {children}
    </div>
  );
}

// ─── PAGE ─────────────────────────────────────────────────────────────────────

export default function DesignSystem() {
  return (
    <div className="min-h-screen bg-ink text-cream">

      {/* ── Sticky page nav ── */}
      <nav className="sticky top-0 z-40 border-b border-cream/[0.07] bg-ink/95 backdrop-blur-sm">
        <Container>
          <div className="flex h-14 items-center gap-6 overflow-x-auto">
            <span className="shrink-0 font-mono text-[0.65rem] uppercase tracking-[0.25em] text-blue">
              DS
            </span>
            {[
              ["Colors",       "#colors"],
              ["Typography",   "#typography"],
              ["Buttons",      "#buttons"],
              ["Pills",        "#pills"],
              ["Cards",        "#cards"],
              ["Forms",        "#forms"],
              ["Layout",       "#layout"],
              ["Marketing",    "#marketing"],
              ["Full Blocks",  "#blocks"],
            ].map(([label, href]) => (
              <a
                key={href}
                href={href}
                className="shrink-0 text-xs text-cream/45 transition hover:text-cream"
              >
                {label}
              </a>
            ))}
          </div>
        </Container>
      </nav>

      <Container>
        {/* ── Page header ── */}
        <div className="py-16 border-b border-cream/[0.07]">
          <Eyebrow className="mb-4">binarybaker.co.za</Eyebrow>
          <Heading level={1} className="max-w-2xl">
            Design System
          </Heading>
          <Text size="lg" className="mt-4 max-w-xl">
            Every component used across the site lives here. Change a component on this page and it updates everywhere.
          </Text>
        </div>

        {/* ══════════════════════════════════════════════════════════════════════
            1. COLORS
        ══════════════════════════════════════════════════════════════════════ */}
        <DsSection id="colors" title="Color System" description="Core palette. These are defined in tailwind.config.js and used as utility classes.">
          <DsRow label="Primary palette">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              {[
                { name: "ink",       hex: palette.ink,      bg: "bg-ink",       border: "border-cream/20" },
                { name: "cream",     hex: palette.cream,    bg: "bg-cream",     border: "" },
                { name: "blue",      hex: palette.blue,     bg: "bg-blue",      border: "" },
                { name: "deep-blue", hex: palette.deepBlue, bg: "bg-deep-blue", border: "" },
                { name: "violet",    hex: palette.violet,   bg: "bg-violet",    border: "" },
              ].map(({ name, hex, bg, border }) => (
                <div key={name}>
                  <div className={`h-20 rounded-xl ${bg} border ${border || "border-transparent"}`} />
                  <p className="mt-2 text-xs font-semibold text-cream">{name}</p>
                  <p className="font-mono text-[0.65rem] text-cream/40">{hex}</p>
                </div>
              ))}
            </div>
          </DsRow>

          <DsRow label="Usage scale — blue">
            <div className="grid grid-cols-5 gap-2 sm:grid-cols-10">
              {["bg-blue/10","bg-blue/20","bg-blue/30","bg-blue/40","bg-blue/50","bg-blue/60","bg-blue/70","bg-blue/80","bg-blue/90","bg-blue"].map((cls) => (
                <div key={cls} className={`h-10 rounded-lg ${cls}`} title={cls} />
              ))}
            </div>
          </DsRow>

          <DsRow label="Semantic">
            <div className="flex flex-wrap gap-3">
              {[
                { label: "Success",  cls: "bg-emerald-500" },
                { label: "Warning",  cls: "bg-amber-500"   },
                { label: "Danger",   cls: "bg-rose-500"    },
                { label: "Info",     cls: "bg-blue"        },
                { label: "Neutral",  cls: "bg-cream/30"    },
              ].map(({ label, cls }) => (
                <div key={label} className="flex items-center gap-2">
                  <div className={`h-5 w-5 rounded-full ${cls}`} />
                  <span className="text-xs text-cream/60">{label}</span>
                </div>
              ))}
            </div>
          </DsRow>
        </DsSection>

        <Divider />

        {/* ══════════════════════════════════════════════════════════════════════
            2. TYPOGRAPHY
        ══════════════════════════════════════════════════════════════════════ */}
        <DsSection id="typography" title="Typography" description="Three typefaces: Fraunces (serif/display), Space Grotesk (sans/body), JetBrains Mono (mono/code).">
          <DsRow label="Scale">
            <Stack gap="sm">
              <Eyebrow>Eyebrow — Mono, 0.63rem, 0.35em tracking</Eyebrow>
              <Heading level={1}>H1 — Fraunces, 5–7xl, tracking-tight</Heading>
              <Heading level={2}>H2 — Fraunces, 3–4xl, tight</Heading>
              <Heading level={3}>H3 — Fraunces, 2xl, snug</Heading>
              <Heading level={4}>H4 — Space Grotesk, lg, semibold</Heading>
              <Heading level={5}>H5 — Space Grotesk, sm, uppercase, tracked</Heading>
              <Text size="lg">Body Large — 1.05rem, 72% cream opacity, relaxed leading</Text>
              <Text size="md">Body — 0.95rem, 65% cream, relaxed leading. The default for paragraphs.</Text>
              <Text size="sm">Body Small — 0.875rem, 55% cream. Metadata, captions, helper text.</Text>
              <Text size="caption">Caption — 0.75rem, 40% cream. Timestamps, labels under images.</Text>
              <Text size="mono">Mono — JetBrains Mono, 0.82rem. API keys, slugs, technical labels.</Text>
            </Stack>
          </DsRow>
        </DsSection>

        <Divider />

        {/* ══════════════════════════════════════════════════════════════════════
            3. BUTTONS
        ══════════════════════════════════════════════════════════════════════ */}
        <DsSection id="buttons" title="Buttons" description="All interactive button variants. Import Button from ds and pass variant prop.">
          <DsRow label="All variants">
            <div className="flex flex-wrap gap-3">
              <Button variant="primary">Primary</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="cta">CTA — gradient</Button>
            </div>
          </DsRow>
          <DsRow label="Subtle (small / inline)">
            <div className="flex flex-wrap gap-3">
              <Button variant="subtle">Subtle</Button>
              <Button variant="icon" aria-label="Settings">
                <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                  <circle cx="8" cy="8" r="2.5" />
                  <path d="M8 1v1.5M8 13.5V15M1 8h1.5M13.5 8H15M3.3 3.3l1 1M11.7 11.7l1 1M11.7 3.3l-1 1M3.3 11.7l1-1" strokeLinecap="round" />
                </svg>
              </Button>
            </div>
          </DsRow>
          <DsRow label="Disabled state">
            <div className="flex flex-wrap gap-3">
              <Button variant="primary" disabled>Primary disabled</Button>
              <Button variant="outline" disabled>Outline disabled</Button>
            </div>
          </DsRow>
          <DsRow label="As link">
            <div className="flex flex-wrap gap-3">
              <Button as="a" href="#" variant="primary">Link — primary</Button>
              <ArrowLink href="#">Arrow link</ArrowLink>
            </div>
          </DsRow>
        </DsSection>

        <Divider />

        {/* ══════════════════════════════════════════════════════════════════════
            4. PILLS / BADGES
        ══════════════════════════════════════════════════════════════════════ */}
        <DsSection id="pills" title="Pills & Badges" description="Inline status, category, and label badges.">
          <DsRow label="Color variants">
            <div className="flex flex-wrap gap-3">
              <Pill color="default">Default</Pill>
              <Pill color="blue">Blue</Pill>
              <Pill color="violet">Violet</Pill>
              <Pill color="green">Green</Pill>
              <Pill color="amber">Amber</Pill>
              <Pill color="rose">Rose</Pill>
            </div>
          </DsRow>
        </DsSection>

        <Divider />

        {/* ══════════════════════════════════════════════════════════════════════
            5. CARDS
        ══════════════════════════════════════════════════════════════════════ */}
        <DsSection id="cards" title="Cards" description="All card surfaces used across the site.">
          <DsRow label="Base card variants">
            <Grid cols={3}>
              <Card variant="base"><Text size="sm" className="text-cream/60">base — standard glass card</Text></Card>
              <Card variant="elevated"><Text size="sm" className="text-cream/60">elevated — dark, deep shadow</Text></Card>
              <Card variant="hover"><Text size="sm" className="text-cream/60">hover — hover:border-blue/30</Text></Card>
            </Grid>
          </DsRow>
          <DsRow label="Accent cards">
            <Grid cols={2}>
              <Card variant="gradient"><Text size="sm">gradient — blue→violet hero panel</Text></Card>
              <Card variant="violet"><Text size="sm">violet — deep blue→violet panel</Text></Card>
            </Grid>
          </DsRow>
          <DsRow label="Service card">
            <Grid cols={3}>
              <ServiceCard
                icon={<SystemIcon />}
                eyebrow="Systems"
                title="Business Systems"
                description="Replace WhatsApp and Excel with a single operational platform built for your team."
                tag="Core"
                tagColor="blue"
                href="/services/business-systems"
              />
              <ServiceCard
                icon={<DatabaseIcon />}
                eyebrow="Integrations"
                title="E-Commerce Integrations"
                description="Connect your store, logistics, and fulfilment into one automated workflow."
                tag="Popular"
                tagColor="violet"
                href="/services/ecommerce-integrations"
              />
              <ServiceCard
                icon={<PortalIcon />}
                eyebrow="Web"
                title="Website Design & Dev"
                description="Fast, accessible, SEO-optimised websites that reflect the quality of your brand."
                tag="Fast"
                tagColor="green"
                href="/services/website-design-development"
              />
            </Grid>
          </DsRow>
          <DsRow label="Portfolio card">
            <Grid cols={3}>
              <PortfolioCard
                title="Bethany Blooms CRM"
                client="Bethany Blooms"
                tags={["CRM", "Systems", "React"]}
                description="Replaced a 3-year-old WhatsApp + Excel operation with a custom order management and client portal system."
                outcome="65% reduction in admin time per week"
              />
              <PortfolioCard
                title="The Crooked Fence Website"
                client="The Crooked Fence"
                tags={["Website", "SEO", "Tailwind"]}
                description="Full brand site with portfolio showcase, contact flow, and blog. Ranked on Google within 4 weeks."
                outcome="Top 3 local search ranking in 4 weeks"
              />
            </Grid>
          </DsRow>
          <DsRow label="Testimonial card">
            <Grid cols={3}>
              {sampleTestimonials.map((t, i) => (
                <TestimonialCard key={i} {...t} />
              ))}
            </Grid>
          </DsRow>
          <DsRow label="Feature card">
            <Grid cols={3}>
              {sampleFeatures.map((f, i) => (
                <FeatureCard key={i} {...f} />
              ))}
            </Grid>
          </DsRow>
          <DsRow label="Stat card">
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {sampleStats.map((s, i) => (
                <StatCard key={i} {...s} />
              ))}
            </div>
          </DsRow>
        </DsSection>

        <Divider />

        {/* ══════════════════════════════════════════════════════════════════════
            6. FORMS
        ══════════════════════════════════════════════════════════════════════ */}
        <DsSection id="forms" title="Forms" description="All form elements. Compose with FormField for label + input + error in one.">
          <div className="grid gap-8 lg:grid-cols-2">
            <Stack gap="sm">
              <DsRow label="Text input">
                <Input placeholder="Your full name" />
              </DsRow>
              <DsRow label="Input — large">
                <Input size="lg" placeholder="Search projects..." />
              </DsRow>
              <DsRow label="Input with error">
                <Input placeholder="Email address" error="Please enter a valid email address." />
              </DsRow>
              <DsRow label="Textarea">
                <Textarea placeholder="Describe your project requirements..." rows={4} />
              </DsRow>
              <DsRow label="Select">
                <Select>
                  <option value="">Select a service</option>
                  <option value="business-systems">Business Systems</option>
                  <option value="website">Website Design & Dev</option>
                  <option value="ecommerce">E-Commerce Integrations</option>
                  <option value="maintenance">Website Maintenance</option>
                </Select>
              </DsRow>
            </Stack>
            <div>
              <p className="mb-3 font-mono text-[0.6rem] uppercase tracking-[0.2em] text-cream/30">FormField — label + input + hint</p>
              <Card variant="base">
                <Stack gap="sm">
                  <FormField label="Full name" hint="As it appears on your ID or company registration." required>
                    <Input placeholder="Bradley Smith" />
                  </FormField>
                  <FormField label="Email address" required>
                    <Input type="email" placeholder="bradley@binarybaker.co.za" />
                  </FormField>
                  <FormRow>
                    <FormField label="Service">
                      <Select>
                        <option>Business Systems</option>
                        <option>Website</option>
                      </Select>
                    </FormField>
                    <FormField label="Budget range">
                      <Select>
                        <option>Under R5k</option>
                        <option>R5k – R15k</option>
                        <option>R15k – R50k</option>
                      </Select>
                    </FormField>
                  </FormRow>
                  <FormField label="Project brief">
                    <Textarea placeholder="Tell us what you're trying to build..." />
                  </FormField>
                  <Button variant="primary" type="submit">Submit quote request</Button>
                </Stack>
              </Card>
            </div>
          </div>
        </DsSection>

        <Divider />

        {/* ══════════════════════════════════════════════════════════════════════
            7. LAYOUT
        ══════════════════════════════════════════════════════════════════════ */}
        <DsSection id="layout" title="Layout System" description="Container, Grid, TwoColumn, Stack — the spatial scaffolding for every page.">
          <DsRow label="Grid — 3 columns (default)">
            <Grid cols={3}>
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="rounded-xl border border-cream/[0.1] bg-cream/[0.03] p-4 text-center">
                  <Text size="sm" className="text-cream/40">col {i + 1}</Text>
                </div>
              ))}
            </Grid>
          </DsRow>
          <DsRow label="Grid — 4 columns">
            <Grid cols={4}>
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="rounded-xl border border-cream/[0.1] bg-cream/[0.03] p-4 text-center">
                  <Text size="sm" className="text-cream/40">col {i + 1}</Text>
                </div>
              ))}
            </Grid>
          </DsRow>
          <DsRow label="TwoColumn — balanced">
            <TwoColumn>
              <Card variant="base"><Text size="sm">Left column — content, text, forms</Text></Card>
              <Card variant="base"><Text size="sm">Right column — aside, panels, visuals</Text></Card>
            </TwoColumn>
          </DsRow>
          <DsRow label="TwoColumn — wide-left">
            <TwoColumn ratio="wide-left">
              <Card variant="base"><Text size="sm">Wide left (1.4fr) — primary content</Text></Card>
              <Card variant="base"><Text size="sm">Narrow right (1fr) — sidebar</Text></Card>
            </TwoColumn>
          </DsRow>
          <DsRow label="Stack — gap variants">
            <div className="grid gap-6 lg:grid-cols-4">
              {["xs","sm","md","lg"].map((gap) => (
                <Stack key={gap} gap={gap}>
                  <div className="rounded-lg border border-cream/10 bg-cream/[0.03] p-3">
                    <Text size="caption">Item 1 (gap={gap})</Text>
                  </div>
                  <div className="rounded-lg border border-cream/10 bg-cream/[0.03] p-3">
                    <Text size="caption">Item 2</Text>
                  </div>
                  <div className="rounded-lg border border-cream/10 bg-cream/[0.03] p-3">
                    <Text size="caption">Item 3</Text>
                  </div>
                </Stack>
              ))}
            </div>
          </DsRow>
        </DsSection>

        <Divider />

        {/* ══════════════════════════════════════════════════════════════════════
            8. MARKETING COMPONENTS
        ══════════════════════════════════════════════════════════════════════ */}
        <DsSection id="marketing" title="Marketing Components" description="Large-scale section blocks assembled from primitives. These build the pages.">

          <DsRow label="FaqAccordion">
            <div className="rounded-2xl border border-cream/[0.1] overflow-hidden">
              <FaqAccordion items={sampleFaq} />
            </div>
          </DsRow>

          <DsRow label="Stats row">
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {sampleStats.map((s, i) => <StatCard key={i} {...s} />)}
            </div>
          </DsRow>

          <DsRow label="Process steps">
            <Card variant="base">
              <ProcessSteps
                eyebrow="How it works"
                heading="From brief to live in weeks, not months."
                steps={[
                  { title: "Discovery call",      description: "We map your current workflow, pain points, and what success looks like in 90 days." },
                  { title: "Scope & proposal",    description: "A fixed-scope proposal with timeline, deliverables, and pricing — no surprises." },
                  { title: "Build & iterate",     description: "Two-week sprints with a staging environment you can access at every step." },
                  { title: "Launch & handover",   description: "Live deployment, staff training, and a 30-day post-launch support window." },
                ]}
              />
            </Card>
          </DsRow>

        </DsSection>

        <Divider />

        {/* ══════════════════════════════════════════════════════════════════════
            9. FULL BLOCKS (preview of assembled sections)
        ══════════════════════════════════════════════════════════════════════ */}
      </Container>

      <DsSection id="blocks" title="Full Blocks — assembled sections as used on live pages" description="These are the actual marketing section components. Each can drop onto any page.">

        {/* Hero — split layout preview */}
        <div className="mb-16 rounded-2xl border border-cream/[0.08] overflow-hidden">
          <p className="border-b border-cream/[0.07] bg-cream/[0.02] px-5 py-2 font-mono text-[0.6rem] uppercase tracking-[0.2em] text-cream/30">
            Hero — split layout
          </p>
          <Hero
            eyebrow="Binary Baker — Software Studio"
            heading={<>Build the systems that<br /><span className="text-blue">run your business.</span></>}
            body="We replace WhatsApp groups, Excel trackers, and manual workflows with custom software that scales."
            actions={
              <>
                <Button as="a" href="/free-quote" variant="cta">Get a free quote</Button>
                <Button as="a" href="/services" variant="outline">Our services</Button>
              </>
            }
            aside={
              <Card variant="gradient">
                <Eyebrow muted className="mb-4">What we replace</Eyebrow>
                <ul className="space-y-3">
                  {["WhatsApp-based operations", "Excel project trackers", "Manual invoicing & follow-up", "Email approval chains"].map((item) => (
                    <li key={item} className="flex items-center gap-2.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-cream/40 shrink-0" />
                      <span className="text-sm text-cream/70">{item}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-6 pt-5 border-t border-white/10">
                  <ArrowLink href="/services/business-systems">See how it works</ArrowLink>
                </div>
              </Card>
            }
          />
        </div>

        {/* Problem / Solution */}
        <div className="mb-16 rounded-2xl border border-cream/[0.08] overflow-hidden">
          <p className="border-b border-cream/[0.07] bg-cream/[0.02] px-5 py-2 font-mono text-[0.6rem] uppercase tracking-[0.2em] text-cream/30">
            Problem / Solution
          </p>
          <ProblemSolution />
        </div>

        {/* Feature Grid */}
        <div className="mb-16 rounded-2xl border border-cream/[0.08] overflow-hidden">
          <p className="border-b border-cream/[0.07] bg-cream/[0.02] px-5 py-2 font-mono text-[0.6rem] uppercase tracking-[0.2em] text-cream/30">
            Feature Grid
          </p>
          <FeatureGrid
            eyebrow="What we build"
            heading="Systems that do the work for you."
            body="Every project we deliver is scoped to replace a manual or fragmented process with something faster, more accurate, and client-facing."
            features={sampleFeatures}
          />
        </div>

        {/* CTA Strip */}
        <div className="mb-16 rounded-2xl border border-cream/[0.08] overflow-hidden">
          <p className="border-b border-cream/[0.07] bg-cream/[0.02] px-5 py-2 font-mono text-[0.6rem] uppercase tracking-[0.2em] text-cream/30">
            CTA Strip — gradient variant
          </p>
          <CtaStrip
            variant="gradient"
            eyebrow="Ready to replace manual ops?"
            heading="Get a scoped proposal in 48 hours."
            body="Tell us what you're running on WhatsApp, Excel, or email — and we'll show you what a proper system looks like."
            primaryLabel="Book a discovery call"
            primaryHref="/free-quote"
            secondaryLabel="View our work"
            secondaryHref="/portfolio"
          />
        </div>

      </DsSection>

      {/* Footer bar */}
      <div className="border-t border-cream/[0.07] py-8">
        <Container>
          <div className="flex items-center justify-between gap-4">
            <Text size="caption">Binary Baker Design System · {new Date().getFullYear()}</Text>
            <Text size="caption">Internal reference only — not indexed</Text>
          </div>
        </Container>
      </div>
    </div>
  );
}
