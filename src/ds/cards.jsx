/**
 * BINARY BAKER — CARD COMPONENTS
 * Card, ServiceCard, PortfolioCard, TestimonialCard, FeatureCard, StatCard.
 * All card layouts are defined here — import, never recreate.
 */
import { card, text, pill } from "./tokens";
import { Eyebrow, Heading, Text, Pill, ArrowLink } from "./primitives";

// ─────────────────────────────────────────────────────────────────────────────
// BASE CARD
// Wrapper with variant support. Use for custom card content.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @param {{
 *   variant?: 'base'|'elevated'|'row'|'hover'|'gradient'|'violet',
 *   as?: string,
 *   children: React.ReactNode,
 *   className?: string,
 *   [key: string]: any
 * }} props
 */
export function Card({ variant = "base", as: Tag = "div", children, className = "", ...rest }) {
  const base = card[variant] || card.base;
  return (
    <Tag className={`${base} ${className}`} {...rest}>
      {children}
    </Tag>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// SERVICE CARD
// Used on the Services page and home page grid.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @param {{
 *   icon: React.ReactNode,
 *   eyebrow?: string,
 *   title: string,
 *   description: string,
 *   href?: string,
 *   tag?: string,
 *   tagColor?: string,
 *   className?: string
 * }} props
 */
export function ServiceCard({ icon, eyebrow, title, description, href, tag, tagColor = "blue", className = "" }) {
  return (
    <article className={`${card.hover} flex flex-col ${className}`}>
      {/* Icon container */}
      <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-xl border border-blue/20 bg-blue/[0.1] text-blue">
        {icon}
      </div>
      <div className="flex-1">
        {eyebrow && <Eyebrow muted className="mb-2">{eyebrow}</Eyebrow>}
        <Heading level={4} className="mb-3">{title}</Heading>
        <Text size="sm">{description}</Text>
      </div>
      <div className="mt-5 flex items-center justify-between gap-3 pt-5 border-t border-cream/[0.07]">
        {tag && <Pill color={tagColor}>{tag}</Pill>}
        {href && <ArrowLink href={href}>Learn more</ArrowLink>}
      </div>
    </article>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PORTFOLIO CARD
// Case study / work sample card for the Portfolio page.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @param {{
 *   image?: string,
 *   title: string,
 *   client?: string,
 *   tags?: string[],
 *   description: string,
 *   href?: string,
 *   outcome?: string,
 *   className?: string
 * }} props
 */
export function PortfolioCard({ image, title, client, tags = [], description, href, outcome, className = "" }) {
  return (
    <article className={`${card.hover} flex flex-col overflow-hidden p-0 ${className}`}>
      {/* Image / accent strip */}
      {image ? (
        <div className="h-48 w-full overflow-hidden">
          <img src={image} alt={title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
        </div>
      ) : (
        <div className="h-2 w-full bg-gradient-to-r from-blue to-violet" />
      )}
      <div className="flex flex-1 flex-col p-6">
        {client && <Eyebrow muted className="mb-2">{client}</Eyebrow>}
        <Heading level={4} className="mb-3">{title}</Heading>
        <Text size="sm" className="flex-1">{description}</Text>
        {outcome && (
          <div className="mt-4 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.07] px-3 py-2">
            <p className="font-mono text-[0.6rem] uppercase tracking-[0.15em] text-emerald-400/70">Outcome</p>
            <p className="mt-0.5 text-xs font-semibold text-emerald-400">{outcome}</p>
          </div>
        )}
        {tags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {tags.map((t) => <Pill key={t} color="default">{t}</Pill>)}
          </div>
        )}
        {href && (
          <div className="mt-5 pt-4 border-t border-cream/[0.07]">
            <ArrowLink href={href}>View case study</ArrowLink>
          </div>
        )}
      </div>
    </article>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// TESTIMONIAL CARD
// Client quote card with avatar initials fallback.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @param {{
 *   quote: string,
 *   name: string,
 *   role?: string,
 *   company?: string,
 *   avatar?: string,
 *   className?: string
 * }} props
 */
export function TestimonialCard({ quote, name, role, company, avatar, className = "" }) {
  const initials = name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  return (
    <article className={`${card.base} flex flex-col ${className}`}>
      {/* Quote mark */}
      <svg className="mb-4 h-7 w-7 text-blue/40" viewBox="0 0 28 28" fill="currentColor" aria-hidden="true">
        <path d="M7 4C4.8 4 3 5.8 3 8v4c0 2.2 1.8 4 4 4h2l-2 6h4l2-6V8c0-2.2-1.8-4-4-4H7zm14 0c-2.2 0-4 1.8-4 4v4c0 2.2 1.8 4 4 4h2l-2 6h4l2-6V8c0-2.2-1.8-4-4-4h-2z"/>
      </svg>
      <blockquote className={`flex-1 text-[0.95rem] leading-relaxed text-cream/75 italic`}>
        "{quote}"
      </blockquote>
      <footer className="mt-5 flex items-center gap-3 pt-5 border-t border-cream/[0.07]">
        {avatar ? (
          <img src={avatar} alt={name} className="h-9 w-9 rounded-full object-cover" />
        ) : (
          <div className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue/[0.15] font-mono text-xs font-bold text-blue">
            {initials}
          </div>
        )}
        <div>
          <p className="text-sm font-semibold text-cream">{name}</p>
          {(role || company) && (
            <p className="text-xs text-cream/40">
              {[role, company].filter(Boolean).join(" · ")}
            </p>
          )}
        </div>
      </footer>
    </article>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// FEATURE CARD
// Icon + title + description — used in FeatureGrid.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @param {{
 *   icon?: React.ReactNode,
 *   title: string,
 *   description: string,
 *   accent?: 'blue'|'violet'|'green'|'amber',
 *   className?: string
 * }} props
 */
export function FeatureCard({ icon, title, description, accent = "blue", className = "" }) {
  const accentMap = {
    blue:   { bg: "bg-blue/[0.1]",   border: "border-blue/20",   text: "text-blue"   },
    violet: { bg: "bg-violet/[0.1]", border: "border-violet/20", text: "text-violet" },
    green:  { bg: "bg-emerald-500/[0.1]", border: "border-emerald-500/20", text: "text-emerald-400" },
    amber:  { bg: "bg-amber-500/[0.08]", border: "border-amber-500/20", text: "text-amber-400" },
  };
  const a = accentMap[accent] || accentMap.blue;
  return (
    <div className={`${card.base} ${className}`}>
      {icon && (
        <div className={`mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl border ${a.border} ${a.bg} ${a.text}`}>
          {icon}
        </div>
      )}
      <Heading level={4} className="mb-2">{title}</Heading>
      <Text size="sm">{description}</Text>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// STAT CARD
// Single metric with optional label and delta.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @param {{
 *   value: string,
 *   label: string,
 *   delta?: string,
 *   deltaPositive?: boolean,
 *   accent?: 'blue'|'violet'|'green',
 *   className?: string
 * }} props
 */
export function StatCard({ value, label, delta, deltaPositive = true, accent = "blue", className = "" }) {
  const accentText = { blue: "text-blue", violet: "text-violet", green: "text-emerald-400" };
  return (
    <div className={`${card.base} ${className}`}>
      <p className="font-mono text-[0.6rem] uppercase tracking-[0.2em] text-cream/35">{label}</p>
      <p className={`mt-2 font-serif text-4xl font-semibold ${accentText[accent] || accentText.blue}`}>{value}</p>
      {delta && (
        <p className={`mt-1.5 text-xs font-semibold ${deltaPositive ? "text-emerald-400" : "text-rose-400"}`}>
          {deltaPositive ? "↑" : "↓"} {delta}
        </p>
      )}
    </div>
  );
}
