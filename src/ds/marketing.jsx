/**
 * BINARY BAKER — MARKETING BLOCK COMPONENTS
 * Hero, CtaStrip, FeatureGrid, FaqAccordion, StatsRow, ProcessSteps, LogoStrip.
 * These are the large-scale section components assembled from primitives + cards.
 */
import { useState } from "react";
import { btn, card, text } from "./tokens";
import { Button, Eyebrow, Heading, Text, ArrowLink, Divider } from "./primitives";
import { Container, Grid, SectionHeader, TwoColumn } from "./layout";
import { FeatureCard, StatCard, TestimonialCard } from "./cards";

// ─────────────────────────────────────────────────────────────────────────────
// HERO
// Full-width hero section — supports centered or split layout.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @param {{
 *   eyebrow?: string,
 *   heading: React.ReactNode,
 *   subheading?: string,
 *   body?: string,
 *   actions?: React.ReactNode,
 *   aside?: React.ReactNode,
 *   centered?: boolean,
 *   className?: string
 * }} props
 */
export function Hero({
  eyebrow,
  heading,
  subheading,
  body,
  actions,
  aside,
  centered = false,
  className = "",
}) {
  if (aside) {
    // Split layout
    return (
      <section className={`pt-24 pb-20 lg:pt-32 lg:pb-28 ${className}`}>
        <Container>
          <TwoColumn ratio="wide-left">
            <div className="flex flex-col justify-center">
              {eyebrow && <Eyebrow className="mb-5">{eyebrow}</Eyebrow>}
              {subheading && (
                <p className="mb-3 font-mono text-sm font-semibold text-blue/80">{subheading}</p>
              )}
              <Heading level={1}>{heading}</Heading>
              {body && <Text size="lg" className="mt-5">{body}</Text>}
              {actions && <div className="mt-8 flex flex-wrap gap-3">{actions}</div>}
            </div>
            <div>{aside}</div>
          </TwoColumn>
        </Container>
      </section>
    );
  }

  // Centered layout
  return (
    <section className={`py-24 lg:py-32 text-center ${className}`}>
      <Container>
        <div className="mx-auto max-w-3xl">
          {eyebrow && <Eyebrow className="mb-5 mx-auto">{eyebrow}</Eyebrow>}
          <Heading level={1}>{heading}</Heading>
          {body && <Text size="lg" className="mt-5 mx-auto max-w-xl">{body}</Text>}
          {actions && <div className="mt-8 flex flex-wrap items-center justify-center gap-3">{actions}</div>}
        </div>
      </Container>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// CTA STRIP
// Full-width call-to-action band — typically near the page bottom.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @param {{
 *   eyebrow?: string,
 *   heading: string,
 *   body?: string,
 *   primaryLabel?: string,
 *   primaryHref?: string,
 *   secondaryLabel?: string,
 *   secondaryHref?: string,
 *   variant?: 'default'|'gradient',
 *   className?: string
 * }} props
 */
export function CtaStrip({
  eyebrow,
  heading,
  body,
  primaryLabel = "Get started",
  primaryHref = "/free-quote",
  secondaryLabel,
  secondaryHref,
  variant = "default",
  bare = false,
  className = "",
}) {
  // Gradient variant — full-bleed dark section matching the hero style
  if (variant === "gradient") {
    return (
      <section className={`full-bleed relative overflow-hidden bg-[#07090e] py-16 sm:py-20 ${className}`}>
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="absolute left-[15%] top-[10%] h-[320px] w-[320px] rounded-full bg-blue/[0.13] blur-[110px]" />
          <div className="absolute bottom-[5%] right-[10%] h-[220px] w-[220px] rounded-full bg-violet/[0.10] blur-[90px]" />
        </div>
        <div className="relative mx-auto max-w-[1280px] px-6 sm:px-10 lg:px-16">
          <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              {eyebrow && (
                <p className="mb-3 font-mono text-[0.62rem] uppercase tracking-[0.32em] text-blue/80">{eyebrow}</p>
              )}
              <Heading level={2}>{heading}</Heading>
              {body && <Text size="lg" className="mt-4">{body}</Text>}
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <Button as="a" href={primaryHref} variant="cta">{primaryLabel}</Button>
              {secondaryLabel && secondaryHref && (
                <Button as="a" href={secondaryHref} variant="outline">{secondaryLabel}</Button>
              )}
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Default variant — subtle boxed strip
  const inner = (
    <div className="rounded-2xl border border-cream/[0.1] bg-cream/[0.04] px-8 py-12 lg:px-14 lg:py-16">
      <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
        <div className="max-w-xl">
          {eyebrow && <Eyebrow className="mb-4">{eyebrow}</Eyebrow>}
          <Heading level={2}>{heading}</Heading>
          {body && <Text size="lg" className="mt-4">{body}</Text>}
        </div>
        <div className="flex shrink-0 flex-wrap gap-3">
          <Button as="a" href={primaryHref} variant="cta">{primaryLabel}</Button>
          {secondaryLabel && secondaryHref && (
            <Button as="a" href={secondaryHref} variant="outline">{secondaryLabel}</Button>
          )}
        </div>
      </div>
    </div>
  );

  if (bare) return <div className={className}>{inner}</div>;

  return (
    <section className={`py-12 sm:py-14 ${className}`}>
      <Container>{inner}</Container>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// FEATURE GRID
// Eyebrow + heading + N-column grid of FeatureCards.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @param {{
 *   eyebrow?: string,
 *   heading: string,
 *   body?: string,
 *   cols?: 2|3|4,
 *   features: Array<{ icon?: React.ReactNode, title: string, description: string, accent?: string }>,
 *   className?: string
 * }} props
 */
export function FeatureGrid({ eyebrow, heading, body, cols = 3, features = [], className = "" }) {
  return (
    <section className={`py-20 lg:py-24 ${className}`}>
      <Container>
        <SectionHeader eyebrow={eyebrow} heading={heading} body={body} className="mb-12" />
        <Grid cols={cols}>
          {features.map((f, i) => (
            <FeatureCard key={i} {...f} />
          ))}
        </Grid>
      </Container>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// FAQ ACCORDION
// Expandable FAQ items with animated disclosure.
// ─────────────────────────────────────────────────────────────────────────────

function FaqItem({ question, answer }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-cream/[0.07] last:border-0">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-4 py-5 text-left"
      >
        <span className="text-[0.95rem] font-semibold text-cream">{question}</span>
        <svg
          className={`h-5 w-5 shrink-0 text-cream/40 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          viewBox="0 0 20 20"
          fill="none"
          aria-hidden="true"
        >
          <path d="M5 7.5l5 5 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open && (
        <div className="pb-5">
          <Text size="sm">{answer}</Text>
        </div>
      )}
    </div>
  );
}

/**
 * @param {{
 *   eyebrow?: string,
 *   heading?: string,
 *   items: Array<{ question: string, answer: string }>,
 *   className?: string
 * }} props
 */
export function FaqAccordion({ eyebrow, heading, items = [], bare = false, className = "" }) {
  const inner = (
    <>
      {(eyebrow || heading) && (
        <div className="mb-10">
          {eyebrow && <Eyebrow className="mb-4">{eyebrow}</Eyebrow>}
          {heading && <Heading level={2}>{heading}</Heading>}
        </div>
      )}
      <div className={bare ? "" : card.base}>
        {items.map((item, i) => (
          <FaqItem key={i} {...item} />
        ))}
      </div>
    </>
  );

  if (bare) return <div className={className}>{inner}</div>;

  return (
    <section className={`py-20 lg:py-24 ${className}`}>
      <Container narrow>{inner}</Container>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// STATS ROW
// Horizontal row of key metrics.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @param {{
 *   stats: Array<{ value: string, label: string, accent?: string }>,
 *   className?: string
 * }} props
 */
export function StatsRow({ stats = [], className = "" }) {
  return (
    <div className={`grid grid-cols-2 gap-4 lg:grid-cols-4 ${className}`}>
      {stats.map((s, i) => (
        <StatCard key={i} {...s} />
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PROCESS STEPS
// Numbered step-by-step process section.
// ─────────────────────────────────────────────────────────────────────────────

function ProcessStep({ number, title, description }) {
  return (
    <div className="relative flex gap-5">
      <div className="flex flex-col items-center">
        <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-blue/30 bg-blue/[0.1] font-mono text-sm font-bold text-blue">
          {String(number).padStart(2, "0")}
        </div>
        <div className="mt-2 flex-1 w-px bg-cream/[0.07]" />
      </div>
      <div className="pb-10">
        <Heading level={4} className="mb-2">{title}</Heading>
        <Text size="sm">{description}</Text>
      </div>
    </div>
  );
}

/**
 * @param {{
 *   eyebrow?: string,
 *   heading?: string,
 *   steps: Array<{ title: string, description: string }>,
 *   className?: string
 * }} props
 */
export function ProcessSteps({ eyebrow, heading, steps = [], className = "" }) {
  return (
    <section className={`py-20 lg:py-24 ${className}`}>
      <Container>
        <div className="grid gap-16 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-20 items-start">
          <div className="sticky top-28">
            {eyebrow && <Eyebrow className="mb-4">{eyebrow}</Eyebrow>}
            {heading && <Heading level={2}>{heading}</Heading>}
          </div>
          <div>
            {steps.map((s, i) => (
              <ProcessStep key={i} number={i + 1} {...s} />
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// TESTIMONIAL GRID
// 2-3 col grid of TestimonialCards.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @param {{
 *   eyebrow?: string,
 *   heading?: string,
 *   testimonials: Array<{ quote: string, name: string, role?: string, company?: string }>,
 *   className?: string
 * }} props
 */
export function TestimonialGrid({ eyebrow, heading, testimonials = [], className = "" }) {
  return (
    <section className={`py-20 lg:py-24 ${className}`}>
      <Container>
        {(eyebrow || heading) && (
          <div className="mb-12">
            {eyebrow && <Eyebrow className="mb-4">{eyebrow}</Eyebrow>}
            {heading && <Heading level={2}>{heading}</Heading>}
          </div>
        )}
        <Grid cols={3}>
          {testimonials.map((t, i) => (
            <TestimonialCard key={i} {...t} />
          ))}
        </Grid>
      </Container>
    </section>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PROBLEM / SOLUTION STRIP
// "Before" (problems) vs "After" (solutions) two-column block.
// Binary Baker's core value prop.
// ─────────────────────────────────────────────────────────────────────────────

const problemItems = [
  "Operations running on WhatsApp threads",
  "Sales tracked in messy Excel spreadsheets",
  "Manual invoicing and follow-up emails",
  "No single source of truth for client data",
  "Tribal knowledge — processes live in people's heads",
];

const solutionItems = [
  "A single dashboard that runs your operation",
  "Automated pipelines, triggers, and workflows",
  "Real-time visibility across every project",
  "Clients self-serve through branded portals",
  "Scalable infrastructure built to grow with you",
];

/**
 * @param {{ className?: string }} props
 */
export function ProblemSolution({ className = "" }) {
  return (
    <section className={`py-20 lg:py-24 ${className}`}>
      <Container>
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Before */}
          <div className="rounded-2xl border border-rose-500/20 bg-rose-500/[0.04] p-7">
            <p className="mb-5 font-mono text-[0.62rem] uppercase tracking-[0.25em] text-rose-400/70">The problem</p>
            <ul className="space-y-3">
              {problemItems.map((item, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-rose-500/30 bg-rose-500/[0.1]">
                    <svg className="h-3 w-3 text-rose-400" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                      <path d="M3 3l6 6M9 3l-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                    </svg>
                  </span>
                  <span className="text-sm text-cream/65">{item}</span>
                </li>
              ))}
            </ul>
          </div>
          {/* After */}
          <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.04] p-7">
            <p className="mb-5 font-mono text-[0.62rem] uppercase tracking-[0.25em] text-emerald-400/70">The solution</p>
            <ul className="space-y-3">
              {solutionItems.map((item, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-emerald-500/30 bg-emerald-500/[0.1]">
                    <svg className="h-3 w-3 text-emerald-400" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                      <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </span>
                  <span className="text-sm text-cream/65">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Container>
    </section>
  );
}
