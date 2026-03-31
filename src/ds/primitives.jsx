/**
 * BINARY BAKER — PRIMITIVE COMPONENTS
 * The atomic building blocks: typography, buttons, pills, dividers.
 * Import from here, never inline the same class strings in page files.
 */
import { forwardRef } from "react";
import { btn, pill, text } from "./tokens";

// ─────────────────────────────────────────────────────────────────────────────
// EYEBROW
// Small monospaced label displayed above section headings.
// ─────────────────────────────────────────────────────────────────────────────
/**
 * @param {{ children: React.ReactNode, muted?: boolean, className?: string }} props
 */
export function Eyebrow({ children, muted = false, className = "" }) {
  return (
    <p className={`${muted ? text.eyebrowMuted : text.eyebrow} ${className}`}>
      {children}
    </p>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// HEADING
// Semantic heading with pre-set type scale. level = 1-5.
// ─────────────────────────────────────────────────────────────────────────────
const headingScale = { 1: text.h1, 2: text.h2, 3: text.h3, 4: text.h4, 5: text.h5 };
const headingTags  = { 1: "h1",    2: "h2",    3: "h3",    4: "h4",    5: "h5"    };

/**
 * @param {{ level?: 1|2|3|4|5, children: React.ReactNode, className?: string }} props
 */
export function Heading({ level = 2, children, className = "" }) {
  const Tag = headingTags[level] || "h2";
  const base = headingScale[level] || text.h2;
  return <Tag className={`${base} ${className}`}>{children}</Tag>;
}

// ─────────────────────────────────────────────────────────────────────────────
// TEXT
// Body copy with size variants.
// ─────────────────────────────────────────────────────────────────────────────
const textScale = { lg: text.bodyLg, md: text.body, sm: text.bodySm, caption: text.caption, mono: text.mono };

/**
 * @param {{ size?: 'lg'|'md'|'sm'|'caption'|'mono', as?: string, children: React.ReactNode, className?: string }} props
 */
export function Text({ size = "md", as: Tag = "p", children, className = "" }) {
  const base = textScale[size] || text.body;
  return <Tag className={`${base} ${className}`}>{children}</Tag>;
}

// ─────────────────────────────────────────────────────────────────────────────
// BUTTON
// All visual button styles. Use `as="a"` for links or pass `href`.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @param {{
 *   variant?: 'primary'|'secondary'|'outline'|'ghost'|'cta'|'subtle'|'icon',
 *   as?: string,
 *   href?: string,
 *   children: React.ReactNode,
 *   className?: string,
 *   [key: string]: any
 * }} props
 */
export const Button = forwardRef(function Button(
  { variant = "primary", as: Tag = "button", href, children, className = "", ...rest },
  ref
) {
  const base = btn[variant] || btn.primary;
  const el = href ? "a" : Tag;
  return (
    <Tag
      ref={ref}
      href={href}
      className={`${base} ${className}`}
      {...rest}
    >
      {children}
    </Tag>
  );
});

// ─────────────────────────────────────────────────────────────────────────────
// PILL / BADGE
// Small status or category badge.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @param {{ color?: 'default'|'blue'|'violet'|'green'|'amber'|'rose', children: React.ReactNode, className?: string }} props
 */
export function Pill({ color = "default", children, className = "" }) {
  const base = pill[color] || pill.default;
  return <span className={`${base} ${className}`}>{children}</span>;
}

// ─────────────────────────────────────────────────────────────────────────────
// DIVIDER
// Horizontal rule that matches the dark theme.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @param {{ className?: string }} props
 */
export function Divider({ className = "" }) {
  return <hr className={`border-t border-cream/[0.07] ${className}`} />;
}

// ─────────────────────────────────────────────────────────────────────────────
// ICON WRAPPER
// Wraps inline SVG icons with consistent sizing.
// ─────────────────────────────────────────────────────────────────────────────
const iconSizes = { sm: "h-4 w-4", md: "h-5 w-5", lg: "h-6 w-6", xl: "h-8 w-8" };

/**
 * @param {{ size?: 'sm'|'md'|'lg'|'xl', className?: string, children: React.ReactNode }} props
 */
export function Icon({ size = "md", className = "", children }) {
  return (
    <span className={`inline-flex shrink-0 ${iconSizes[size]} ${className}`}>
      {children}
    </span>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ARROW LINK
// Text link with animated arrow — used for "Learn more" style CTAs.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @param {{ href: string, children: React.ReactNode, className?: string }} props
 */
export function ArrowLink({ href, children, className = "" }) {
  return (
    <a
      href={href}
      className={`group inline-flex items-center gap-1.5 text-sm font-semibold text-blue transition hover:gap-2.5 ${className}`}
    >
      {children}
      <svg
        className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden="true"
      >
        <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </a>
  );
}
