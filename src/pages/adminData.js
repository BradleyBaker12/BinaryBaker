import { staffRoles as sharedStaffRoles } from "../utils/roles.js";

export {
  brandBadge,
  brandLink,
  buttonBase,
  buttonGhost,
  buttonPrimary,
  buttonSubtle,
  cardBase,
  inputBase,
  labelBase,
  pageHeader,
  pageShell,
  pillBase,
  rowCard,
  textareaBase
} from "../styles/uiTokens.js";

export const projectServices = [
  "Lite - Showcase",
  "Starter - Business",
  "Business - Growth",
  "Advanced - Authority",
  "E-Commerce",
  "Custom Web App",
  "Hosting & Maintenance"
];
export const projectStages = [
  "Discovery",
  "Design sprint",
  "Prototype + UI",
  "Build + QA",
  "Launch"
];
export const projectStatuses = ["Planned", "In progress", "Review", "On hold", "Complete"];
export const clientStatuses = ["active", "inactive"];
export const accessLevels = ["Viewer", "Billing", "Full access", "Owner"];
export const invoiceStatuses = [
  "draft",
  "sent",
  "viewed",
  "partially_paid",
  "paid",
  "overdue",
  "void"
];
export const taskStatuses = ["Backlog", "In progress", "Review", "Done"];

export const defaultBoardColumns = [
  "Brainstorm",
  "To-Do",
  "In-Progress",
  "In Review",
  "Completed",
  "On-Hold"
];

export const projectStatusStyles = {
  Planned: "bg-ink/5 text-ink/70",
  "In progress": "bg-blue/15 text-deep-blue",
  Review: "bg-violet/15 text-violet",
  "On hold": "bg-amber-100 text-amber-700",
  Complete: "bg-emerald-100 text-emerald-700"
};

export const clientStatusStyles = {
  active: "bg-emerald-100 text-emerald-700",
  inactive: "bg-amber-100 text-amber-700"
};

export const invoiceStatusStyles = {
  draft: "bg-ink/5 text-ink/70",
  sent: "bg-blue/15 text-deep-blue",
  viewed: "bg-violet/15 text-violet",
  partially_paid: "bg-amber-100 text-amber-700",
  paid: "bg-emerald-100 text-emerald-700",
  overdue: "bg-rose-100 text-rose-600",
  void: "bg-ink/10 text-ink/60"
};

export const accessStyles = {
  Viewer: "bg-ink/5 text-ink/70",
  Billing: "bg-blue/15 text-deep-blue",
  "Full access": "bg-violet/15 text-violet",
  Owner: "bg-amber-100 text-amber-700"
};

export const staffRoles = sharedStaffRoles;
export const staffMemberStatuses = ["active", "invited", "disabled"];

export const staffRoleStyles = {
  "super-admin": "bg-violet/15 text-violet",
  owner: "bg-amber-100 text-amber-700",
  admin: "bg-blue/15 text-deep-blue",
  finance: "bg-sky-100 text-sky-700",
  sales: "bg-emerald-100 text-emerald-700",
  support: "bg-amber-100 text-amber-700",
  viewer: "bg-ink/10 text-ink/60"
};

export const staffMemberStatusStyles = {
  active: "bg-emerald-100 text-emerald-700",
  invited: "bg-blue/15 text-deep-blue",
  disabled: "bg-ink/10 text-ink/60"
};

export const quoteStatuses = ["draft", "sent", "accepted", "declined", "converted"];

export const quoteStatusStyles = {
  draft: "bg-ink/5 text-ink/70",
  sent: "bg-blue/15 text-deep-blue",
  accepted: "bg-emerald-100 text-emerald-700",
  declined: "bg-rose-100 text-rose-600",
  converted: "bg-violet/15 text-violet"
};

export const crmStages = ["New Lead", "Qualified", "Proposal Sent", "Negotiation", "Won", "Lost"];

export const crmStageStyles = {
  "New Lead": "bg-blue/15 text-deep-blue",
  Qualified: "bg-violet/15 text-violet",
  "Proposal Sent": "bg-amber-100 text-amber-700",
  Negotiation: "bg-orange-100 text-orange-700",
  Won: "bg-emerald-100 text-emerald-700",
  Lost: "bg-rose-100 text-rose-600"
};

export const contentSections = ["hero", "services", "testimonials", "team", "faqs"];

export const documentTypes = ["contract", "brief", "design", "invoice", "other"];

export const paymentPlanStatuses = ["active", "completed", "paused", "defaulted"];
export const installmentStatuses = ["pending", "paid", "overdue"];

export const paymentPlanStatusStyles = {
  active:    "bg-blue/15 text-deep-blue",
  completed: "bg-emerald-100 text-emerald-700",
  paused:    "bg-amber-100 text-amber-700",
  defaulted: "bg-rose-100 text-rose-600"
};

export const installmentStatusStyles = {
  pending: "bg-ink/5 text-ink/70",
  paid:    "bg-emerald-100 text-emerald-700",
  overdue: "bg-rose-100 text-rose-600"
};
