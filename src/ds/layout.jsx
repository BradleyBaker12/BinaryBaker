/**
 * BINARY BAKER — LAYOUT COMPONENTS
 * Container, Section, Grid, TwoColumn, Stack.
 * These define all spatial structure on every page.
 */
import { layout, surface } from "./tokens";

// ─────────────────────────────────────────────────────────────────────────────
// CONTAINER
// Standard max-width wrapper. Use `narrow` for prose/form layouts.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @param {{ narrow?: boolean, children: React.ReactNode, className?: string }} props
 */
export function Container({ narrow = false, children, className = "" }) {
  const base = narrow ? layout.containerNarrow : layout.container;
  return <div className={`${base} ${className}`}>{children}</div>;
}

// ─────────────────────────────────────────────────────────────────────────────
// SECTION
// Semantic <section> with vertical rhythm. Wraps a Container automatically.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @param {{
 *   tight?: boolean,
 *   narrow?: boolean,
 *   noContainer?: boolean,
 *   as?: string,
 *   id?: string,
 *   children: React.ReactNode,
 *   className?: string
 * }} props
 */
export function Section({
  tight = false,
  narrow = false,
  noContainer = false,
  as: Tag = "section",
  id,
  children,
  className = "",
}) {
  const padding = tight ? layout.sectionSm : layout.section;
  return (
    <Tag id={id} className={`${padding} ${className}`}>
      {noContainer ? children : <Container narrow={narrow}>{children}</Container>}
    </Tag>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// SECTION HEADER
// Standardized eyebrow + heading + body block at the top of a section.
// ─────────────────────────────────────────────────────────────────────────────
import { Eyebrow, Heading, Text } from "./primitives";

/**
 * @param {{
 *   eyebrow?: string,
 *   heading: React.ReactNode,
 *   body?: string,
 *   centered?: boolean,
 *   headingLevel?: 1|2|3|4,
 *   className?: string
 * }} props
 */
export function SectionHeader({
  eyebrow,
  heading,
  body,
  centered = false,
  headingLevel = 2,
  className = "",
}) {
  return (
    <div className={`${surface.sectionHeader} ${centered ? "text-center mx-auto max-w-2xl" : "max-w-2xl"} ${className}`}>
      {eyebrow && <Eyebrow className="mb-4">{eyebrow}</Eyebrow>}
      <Heading level={headingLevel}>{heading}</Heading>
      {body && <Text size="lg" className="mt-4">{body}</Text>}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// GRID
// Responsive CSS grid with preset column configurations.
// ─────────────────────────────────────────────────────────────────────────────

const gridVariants = {
  2: "grid gap-6 md:grid-cols-2",
  3: "grid gap-6 md:grid-cols-2 lg:grid-cols-3",
  4: "grid gap-5 sm:grid-cols-2 lg:grid-cols-4",
  auto: "grid gap-6 grid-cols-[repeat(auto-fill,minmax(280px,1fr))]",
};

/**
 * @param {{ cols?: 2|3|4|'auto', children: React.ReactNode, className?: string }} props
 */
export function Grid({ cols = 3, children, className = "" }) {
  const base = gridVariants[cols] || gridVariants[3];
  return <div className={`${base} ${className}`}>{children}</div>;
}

// ─────────────────────────────────────────────────────────────────────────────
// TWO COLUMN
// Side-by-side layout with a main content column and a side panel.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @param {{
 *   flip?: boolean,
 *   ratio?: 'balanced'|'wide-left'|'wide-right',
 *   children: [React.ReactNode, React.ReactNode],
 *   className?: string
 * }} props
 */
export function TwoColumn({ flip = false, ratio = "balanced", children, className = "" }) {
  const ratioMap = {
    balanced:   "lg:grid-cols-2",
    "wide-left":  "lg:grid-cols-[1.4fr_1fr]",
    "wide-right": "lg:grid-cols-[1fr_1.4fr]",
  };
  const cols = ratioMap[ratio] || ratioMap.balanced;
  const [left, right] = flip ? [children[1], children[0]] : children;
  return (
    <div className={`grid gap-10 items-start ${cols} lg:gap-16 ${className}`}>
      <div>{left}</div>
      <div>{right}</div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// STACK
// Vertical stack with consistent gap.
// ─────────────────────────────────────────────────────────────────────────────

const stackGaps = { xs: "flex flex-col gap-2", sm: "flex flex-col gap-4", md: "flex flex-col gap-6", lg: "flex flex-col gap-10" };

/**
 * @param {{ gap?: 'xs'|'sm'|'md'|'lg', children: React.ReactNode, className?: string }} props
 */
export function Stack({ gap = "md", children, className = "" }) {
  const base = stackGaps[gap] || stackGaps.md;
  return <div className={`${base} ${className}`}>{children}</div>;
}

// ─────────────────────────────────────────────────────────────────────────────
// PAGE SHELL
// Full-page background wrapper — wraps every marketing page.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @param {{ children: React.ReactNode, className?: string }} props
 */
export function PageShell({ children, className = "" }) {
  return (
    <div className={`${layout.page} ${className}`}>
      {children}
    </div>
  );
}
