// ── Shared (used by MarketingLayout — keep stable) ────────────────────────────
export const pageShell = "mx-auto max-w-6xl px-5 sm:px-8";
export const pageHeader = "flex items-center justify-between";
export const brandLink =
  "flex items-center gap-2.5 font-serif text-[1.05rem] font-bold tracking-tight text-cream";
export const brandBadge =
  "inline-flex h-8 w-8 items-center justify-center rounded-[7px] bg-blue font-mono text-[0.65rem] uppercase text-cream";

// ── Buttons ───────────────────────────────────────────────────────────────────
export const buttonBase =
  "inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold transition-all duration-200 active:scale-[0.97]";
export const buttonPrimary = `${buttonBase} ws-button ws-button-primary rounded-xl bg-blue text-cream hover:bg-blue/90`;
export const buttonGhost = `${buttonBase} ws-button ws-button-secondary rounded-xl border border-cream/[0.18] text-cream/70 hover:border-cream/[0.3] hover:text-cream`;
export const buttonSubtle =
  "ws-button ws-button-subtle inline-flex items-center gap-1.5 rounded-lg border border-cream/[0.12] bg-cream/[0.05] px-3 py-1.5 text-xs font-semibold text-cream/55 transition hover:border-cream/[0.2] hover:text-cream";

// ── Cards ─────────────────────────────────────────────────────────────────────
export const cardBase =
  "ws-card rounded-2xl border border-cream/[0.1] bg-cream/[0.04] p-6";
export const rowCard =
  "ws-row rounded-xl border border-cream/[0.09] bg-cream/[0.03] p-4 transition-colors hover:bg-cream/[0.055]";

// ── Form elements ─────────────────────────────────────────────────────────────
export const inputBase =
  "ws-field w-full rounded-xl border border-cream/[0.15] bg-cream/[0.07] px-4 py-2.5 text-sm text-cream placeholder:text-cream/30 focus:outline-none focus:border-blue/50 focus:ring-1 focus:ring-blue/20 transition [&>option]:bg-[#0d1426] [&>option]:text-[#F8F5EF]";
export const textareaBase = `${inputBase} min-h-[96px] resize-y`;
export const labelBase = "ws-label grid gap-1.5 text-sm font-medium text-cream/60";

// ── Pills / badges ────────────────────────────────────────────────────────────
export const pillBase =
  "ws-pill inline-flex items-center rounded-full px-2.5 py-0.5 text-[0.62rem] font-semibold uppercase tracking-[0.12em]";
