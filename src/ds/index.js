/**
 * BINARY BAKER — DESIGN SYSTEM BARREL EXPORT
 *
 * Import EVERYTHING from here:
 *   import { Button, ServiceCard, FeatureGrid, tokens } from "../ds"
 *
 * Never import directly from sub-files in page components — always use this barrel.
 */

// Tokens (raw design values)
export * as tokens from "./tokens";
export * from "./tokens";

// Primitive components
export { Eyebrow, Heading, Text, Button, Pill, Divider, Icon, ArrowLink } from "./primitives";

// Layout components
export { Container, Section, SectionHeader, Grid, TwoColumn, Stack, PageShell } from "./layout";

// Form components
export { Label, Input, Textarea, Select, FormField, FormRow } from "./forms";

// Card components
export { Card, ServiceCard, PortfolioCard, TestimonialCard, FeatureCard, StatCard } from "./cards";

// Marketing block components
export {
  Hero,
  CtaStrip,
  FeatureGrid,
  FaqAccordion,
  StatsRow,
  ProcessSteps,
  TestimonialGrid,
  ProblemSolution,
} from "./marketing";
