/**
 * BINARY BAKER — DESIGN SYSTEM TOKENS
 * Single source of truth for every visual decision.
 *
 * Usage: import { btn, card, text, ... } from "../ds/tokens"
 * All values are complete Tailwind class strings — never construct them dynamically.
 */

// ─────────────────────────────────────────────────────────────────────────────
// COLOR PALETTE (reference values — use Tailwind classes in components)
// ─────────────────────────────────────────────────────────────────────────────
export const palette = {
  ink:      "#010205",
  cream:    "#F8F5EF",
  blue:     "#1D99F2",
  deepBlue: "#1932BB",
  violet:   "#5336EF",
};

// ─────────────────────────────────────────────────────────────────────────────
// LAYOUT
// ─────────────────────────────────────────────────────────────────────────────
export const layout = {
  /** Full-width page background */
  page: "min-h-screen bg-ink text-cream",
  /** Standard max-width container with horizontal padding */
  container: "mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12",
  /** Narrow container for long-form content */
  containerNarrow: "mx-auto w-full max-w-3xl px-5 sm:px-8",
  /** Section vertical rhythm — standard */
  section: "py-20 lg:py-28",
  /** Section vertical rhythm — tight */
  sectionSm: "py-12 lg:py-16",
  /** Horizontal divider */
  divider: "border-t border-cream/[0.07]",
};

// ─────────────────────────────────────────────────────────────────────────────
// TYPOGRAPHY
// ─────────────────────────────────────────────────────────────────────────────
export const text = {
  /** Tiny monospaced eyebrow above headings */
  eyebrow: "font-mono text-[0.63rem] uppercase tracking-[0.35em] text-blue",
  eyebrowMuted: "font-mono text-[0.63rem] uppercase tracking-[0.35em] text-cream/50",
  /** Display / hero heading — Comfortaa bold */
  h1: "font-sans text-5xl sm:text-6xl lg:text-7xl font-bold leading-[1.1] text-cream",
  /** Section heading */
  h2: "font-sans text-3xl sm:text-4xl font-bold leading-tight text-cream",
  /** Sub-section heading */
  h3: "font-sans text-2xl font-bold leading-snug text-cream",
  /** Card / block heading */
  h4: "font-sans text-lg font-semibold leading-snug text-cream",
  /** Small strong heading */
  h5: "font-sans text-sm font-semibold uppercase tracking-[0.1em] text-cream/70",
  /** Large body */
  bodyLg: "text-[1.05rem] leading-relaxed text-cream/72",
  /** Standard body */
  body: "text-[0.95rem] leading-relaxed text-cream/65",
  /** Small body / meta */
  bodySm: "text-sm leading-relaxed text-cream/55",
  /** Caption / label */
  caption: "text-xs text-cream/40",
  /** Mono code or data label */
  mono: "font-mono text-[0.82rem] text-cream/60",
};

// ─────────────────────────────────────────────────────────────────────────────
// BUTTONS
// ─────────────────────────────────────────────────────────────────────────────
const _btnBase =
  "inline-flex items-center justify-center gap-2 font-semibold transition-all duration-200 active:scale-[0.97] disabled:opacity-50 disabled:pointer-events-none whitespace-nowrap";

export const btn = {
  /** Solid blue — primary action */
  primary:   `${_btnBase} rounded-xl bg-blue px-6 py-3 text-sm text-cream hover:bg-blue/90`,
  /** Subtle glass — secondary action */
  secondary: `${_btnBase} rounded-xl bg-cream/[0.08] px-6 py-3 text-sm text-cream hover:bg-cream/[0.14]`,
  /** Outlined — tertiary action */
  outline:   `${_btnBase} rounded-xl border border-cream/[0.2] px-6 py-3 text-sm text-cream hover:border-cream/40 hover:bg-cream/[0.05]`,
  /** Ghost — subtle navigation action */
  ghost:     `${_btnBase} rounded-xl px-6 py-3 text-sm text-cream/60 hover:text-cream hover:bg-cream/[0.06]`,
  /** Gradient — high-emphasis CTA */
  cta:       `${_btnBase} rounded-xl bg-gradient-to-r from-blue to-violet px-8 py-4 text-base text-cream shadow-lg shadow-blue/20 hover:opacity-90`,
  /** Small inline action */
  subtle:    "inline-flex items-center gap-1.5 rounded-lg border border-cream/[0.12] bg-cream/[0.05] px-3 py-1.5 text-xs font-semibold text-cream/55 transition hover:border-cream/[0.2] hover:text-cream",
  /** Icon-only — square */
  icon:      `${_btnBase} rounded-xl p-2.5 text-cream/50 hover:bg-cream/[0.08] hover:text-cream`,
};

// ─────────────────────────────────────────────────────────────────────────────
// CARDS
// ─────────────────────────────────────────────────────────────────────────────
export const card = {
  /** Standard glass card */
  base:     "rounded-2xl border border-cream/[0.1] bg-cream/[0.04] p-6",
  /** Elevated dark card — modals, featured items */
  elevated: "rounded-2xl border border-cream/[0.12] bg-[#080e1a] p-6 shadow-[0_24px_60px_rgba(0,0,0,0.45)]",
  /** Compact row card — list items */
  row:      "rounded-xl border border-cream/[0.09] bg-cream/[0.03] p-4 transition-colors hover:bg-cream/[0.055]",
  /** Hover-interactive card */
  hover:    "rounded-2xl border border-cream/[0.1] bg-cream/[0.04] p-6 transition-all duration-200 hover:border-blue/30 hover:bg-cream/[0.07] group",
  /** Gradient accent card (hero panels) */
  gradient: "rounded-2xl border border-blue/20 bg-gradient-to-br from-deep-blue to-violet p-7 text-cream",
  /** Violet accent card */
  violet:   "rounded-2xl border border-violet/20 bg-gradient-to-br from-[#0d1875] to-[#2b1a90] p-6 text-cream",
};

// ─────────────────────────────────────────────────────────────────────────────
// FORMS
// ─────────────────────────────────────────────────────────────────────────────
export const form = {
  label:    "grid gap-1.5 text-sm font-medium text-cream/60",
  input:    "w-full rounded-xl border border-cream/[0.15] bg-cream/[0.07] px-4 py-2.5 text-sm text-cream placeholder:text-cream/30 focus:outline-none focus:border-blue/50 focus:ring-1 focus:ring-blue/20 transition",
  inputLg:  "w-full rounded-xl border border-cream/[0.15] bg-cream/[0.07] px-4 py-3.5 text-base text-cream placeholder:text-cream/30 focus:outline-none focus:border-blue/50 focus:ring-1 focus:ring-blue/20 transition",
  textarea: "w-full rounded-xl border border-cream/[0.15] bg-cream/[0.07] px-4 py-3 text-sm text-cream placeholder:text-cream/30 focus:outline-none focus:border-blue/50 focus:ring-1 focus:ring-blue/20 transition resize-y min-h-[100px]",
  select:   "w-full rounded-xl border border-cream/[0.15] bg-cream/[0.07] px-4 py-2.5 text-sm text-cream focus:outline-none focus:border-blue/50 focus:ring-1 focus:ring-blue/20 transition appearance-none",
  hint:     "text-xs text-cream/35",
  error:    "text-xs text-rose-400",
};

// ─────────────────────────────────────────────────────────────────────────────
// PILLS / BADGES
// ─────────────────────────────────────────────────────────────────────────────
const _pillBase =
  "inline-flex items-center rounded-full text-[0.62rem] font-semibold uppercase tracking-[0.12em] px-2.5 py-0.5";

export const pill = {
  default: `${_pillBase} bg-cream/[0.08] text-cream/55`,
  blue:    `${_pillBase} bg-blue/[0.15] text-blue`,
  violet:  `${_pillBase} bg-violet/[0.15] text-violet`,
  green:   `${_pillBase} bg-emerald-500/[0.15] text-emerald-400`,
  amber:   `${_pillBase} bg-amber-500/[0.12] text-amber-400`,
  rose:    `${_pillBase} bg-rose-500/[0.12] text-rose-400`,
};

// ─────────────────────────────────────────────────────────────────────────────
// SURFACES & SECTIONS
// ─────────────────────────────────────────────────────────────────────────────
export const surface = {
  /** Standard page section (used in Section component) */
  sectionHeader: "mb-12 lg:mb-16",
  /** Two-column grid with responsive breakpoint */
  twoCol:  "grid gap-10 lg:grid-cols-2 lg:gap-16 items-start",
  /** Three-column feature grid */
  threeCol: "grid gap-6 md:grid-cols-2 lg:grid-cols-3",
  /** Four-column grid */
  fourCol:  "grid gap-5 sm:grid-cols-2 lg:grid-cols-4",
};

// ─────────────────────────────────────────────────────────────────────────────
// ICON SIZES (for inline SVG icons)
// ─────────────────────────────────────────────────────────────────────────────
export const icon = {
  sm:  "h-4 w-4",
  md:  "h-5 w-5",
  lg:  "h-6 w-6",
  xl:  "h-8 w-8",
  "2xl": "h-10 w-10",
};
