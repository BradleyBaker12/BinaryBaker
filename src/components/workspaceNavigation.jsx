// Shared route destinations and icons for the staff and client workspaces.
const Ic = ({ children }) => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className="shrink-0"
  >
    {children}
  </svg>
);

const IconDashboard = () => (
  <Ic>
    <rect x="1" y="1" width="6" height="6" rx="1.5" />
    <rect x="9" y="1" width="6" height="6" rx="1.5" />
    <rect x="1" y="9" width="6" height="6" rx="1.5" />
    <rect x="9" y="9" width="6" height="6" rx="1.5" />
  </Ic>
);
const IconCRM = () => (
  <Ic>
    <circle cx="3.5" cy="8" r="2" />
    <circle cx="12.5" cy="8" r="2" />
    <path d="M5.5 8h5" />
    <path d="M3.5 6V3M12.5 6V3M3.5 10v3M12.5 10v3" />
  </Ic>
);
const IconQuote = () => (
  <Ic>
    <rect x="2" y="1" width="12" height="14" rx="2" />
    <path d="M5 5h6M5 8h6M5 11h4" />
  </Ic>
);
const IconBilling = () => (
  <Ic>
    <rect x="1" y="3" width="14" height="10" rx="2" />
    <path d="M1 6.5h14M4.5 10h3" />
  </Ic>
);
const IconInbox = () => (
  <Ic>
    <path d="M1.5 10h3.5l2 3h5l2-3h3.5" />
    <rect x="1.5" y="2" width="13" height="11" rx="2" />
  </Ic>
);
const IconFolder = () => (
  <Ic>
    <path d="M1 4.5A1.5 1.5 0 012.5 3h3.5l2 2h6A1.5 1.5 0 0115.5 6.5v7A1.5 1.5 0 0114 15H2a1.5 1.5 0 01-1-1.5v-9z" />
  </Ic>
);
const IconTask = () => (
  <Ic>
    <rect x="2" y="2" width="12" height="12" rx="2" />
    <path d="M5 8l2.5 2.5L11 5.5" />
  </Ic>
);
const IconChart = () => (
  <Ic>
    <path d="M2 13V7M6 13V4M10 13V9M14 13V2" />
  </Ic>
);
const IconBuilding = () => (
  <Ic>
    <rect x="2" y="3" width="12" height="12" rx="1" />
    <path d="M2 7h12M6 11v4M10 11v4M6 3V1M10 3V1" />
  </Ic>
);
const IconKey = () => (
  <Ic>
    <circle cx="5.5" cy="8" r="3.5" />
    <path d="M9 8h6M13 6v4" />
  </Ic>
);
const IconEdit = () => (
  <Ic>
    <path d="M11 2.5a2.12 2.12 0 013 3L4.5 15H1.5v-3L11 2.5z" />
  </Ic>
);
const IconNote = () => (
  <Ic>
    <path d="M3 2.5h7l3 3v8A1.5 1.5 0 0111.5 15h-8A1.5 1.5 0 012 13.5V4A1.5 1.5 0 013.5 2.5z" />
    <path d="M10 2.5V6h3" />
    <path d="M5 8h5M5 10.5h5M5 13h3" />
  </Ic>
);
const IconGlobe = () => (
  <Ic>
    <circle cx="8" cy="8" r="6.5" />
    <path d="M8 1.5C6.5 3.5 5.5 5.6 5.5 8s1 4.5 2.5 6.5" />
    <path d="M8 1.5c1.5 2 2.5 4.1 2.5 6.5s-1 4.5-2.5 6.5" />
    <path d="M1.5 8h13" />
    <path d="M2 5h12M2 11h12" />
  </Ic>
);
const IconTeam = () => (
  <Ic>
    <circle cx="6" cy="5" r="2.5" />
    <path d="M1.5 14.5c0-2.49 2.01-4.5 4.5-4.5s4.5 2.01 4.5 4.5" />
    <circle cx="12.5" cy="5.5" r="2" />
    <path d="M15.5 13c0-1.66-.9-2.5-2-2.5" />
  </Ic>
);
const IconWallet = () => (
  <Ic>
    <rect x="1" y="4" width="14" height="10" rx="2" />
    <path d="M1 8h14" />
    <circle cx="11.5" cy="12" r="1" fill="currentColor" stroke="none" />
  </Ic>
);
const IconLogout = () => (
  <Ic>
    <path d="M6 3H3a1 1 0 00-1 1v8a1 1 0 001 1h3" />
    <path d="M10 11l3-3-3-3M13 8H6" />
  </Ic>
);
const IconMenu = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 20 20"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    aria-hidden="true"
  >
    <path d="M3 5h14M3 10h14M3 15h14" />
  </svg>
);
const IconClose = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 18 18"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    aria-hidden="true"
  >
    <path d="M4 4l10 10M14 4L4 14" />
  </svg>
);

// ── Nav config ────────────────────────────────────────────────────────────────
export const adminNavigation = [
  {
    label: "Overview",
    items: [{ label: "Dashboard", to: "/admin", icon: IconDashboard, end: true }]
  },
  {
    label: "Pipeline",
    items: [
      { label: "CRM", to: "/admin/crm", icon: IconCRM },
      { label: "Quotes", to: "/admin/quotes", icon: IconQuote },
      { label: "Billing", to: "/admin/billing", icon: IconBilling },
      { label: "Payments", to: "/admin/payments", icon: IconWallet },
      { label: "Leads", to: "/admin/leads", icon: IconInbox }
    ]
  },
  {
    label: "Operations",
    items: [
      { label: "Projects", to: "/admin/projects", icon: IconFolder },
      { label: "Tasks", to: "/admin/management", icon: IconTask },
      { label: "Resources", to: "/admin/resources", icon: IconChart }
    ]
  },
  {
    label: "Clients",
    items: [
      { label: "Clients", to: "/admin/clients", icon: IconBuilding },
      { label: "Access", to: "/admin/access", icon: IconKey }
    ]
  },
  {
    label: "System",
    items: [
      { label: "Content", to: "/admin/content", icon: IconEdit },
      { label: "Portfolio", to: "/admin/portfolio", icon: IconGlobe },
      { label: "Blog", to: "/admin/blog", icon: IconNote },
      { label: "Team", to: "/admin/team", icon: IconTeam }
    ]
  }
];


export const clientNavigationItems = [
  { label: "Projects", to: "/client/projects", icon: IconFolder, countKey: "projects" },
  { label: "Documents", to: "/client/documents", icon: IconNote, countKey: "documents" },
  { label: "Quotes", to: "/client/quotes", icon: IconQuote, countKey: "quotes" },
  { label: "Payment plans", to: "/client/payment-plans", icon: IconBilling, countKey: "paymentPlans" },
  { label: "Invoices", to: "/client/invoices", icon: IconBilling, countKey: "invoices" },
  { label: "Payments", to: "/client/payments", icon: IconWallet, countKey: "standalonePayments" },
];
export const clientNavigation = [
  { label: "Your work", items: clientNavigationItems.filter(item => ["Projects", "Documents"].includes(item.label)) },
  { label: "Billing", items: clientNavigationItems.filter(item => !["Projects", "Documents"].includes(item.label)) },
];
