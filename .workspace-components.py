from pathlib import Path
p=Path('src/pages/AdminLayout.jsx');s=p.read_text(encoding='utf-8-sig');start=s.index('const Ic =');end=s.index('export default function AdminLayout()',start)
navigation=s[start:end].replace('const navGroups =','export const adminNavigation =')
client='''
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
'''
Path('src/components/workspaceNavigation.jsx').write_text('// Shared route destinations and icons for the staff and client workspaces.\n'+navigation+client,encoding='utf-8')
s=s[:start]+s[end:];s=s.replace('import WorkspaceFrame from "../components/WorkspaceFrame.jsx";','import WorkspaceFrame from "../components/WorkspaceFrame.jsx";\nimport { adminNavigation } from "../components/workspaceNavigation.jsx";').replace('navGroups={navGroups}','navGroups={adminNavigation}');p.write_text(s,encoding='utf-8')
p=Path('src/pages/ClientDashboard.jsx');s=p.read_text(encoding='utf-8-sig');start=s.index('const Ic =');end=s.index('export default function ClientDashboard()',start);s=s[:start]+s[end:]
s=s.replace('import WorkspaceFrame from "../components/WorkspaceFrame.jsx";','import WorkspaceFrame, { ClientWorkspaceHeader } from "../components/WorkspaceFrame.jsx";\nimport { clientNavigation, clientNavigationItems } from "../components/workspaceNavigation.jsx";')
s=s.replace('import { Link, Outlet,','import { Outlet,')
s=s.replace('  const activeProjects = projects.filter(project => project.status !== "Complete").length;\n','')
s=s.replace('navGroups={navGroups}','navGroups={clientNavigation}')
start=s.index('      <section className="workspace-welcome">');end=s.index('      <div className="workspace-client-page">',start)
s=s[:start]+'''      <ClientWorkspaceHeader clientName={clientName} projects={projects} documents={documents} counts={counts} navItems={clientNavigationItems} />
'''+s[end:];p.write_text(s,encoding='utf-8')
p=Path('src/components/WorkspaceFrame.jsx');s=p.read_text(encoding='utf-8-sig')
s=s.replace('const close = () => { setMenuOpen(false); menuRef.current?.focus(); };','const close = () => { setMenuOpen(false); requestAnimationFrame(() => menuRef.current?.focus()); };')
s=s.replace('setMenuOpen(false);menuRef.current?.focus();','setMenuOpen(false);requestAnimationFrame(() => menuRef.current?.focus());')
s+='''
export function ClientWorkspaceHeader({ clientName, projects = [], documents = [], counts = {}, navItems = [] }) {
  const { pathname } = useLocation();
  const activeProjects = projects.filter(project => String(project.status || "").toLowerCase() !== "complete").length;
  return <>
    <section className="workspace-welcome"><div><p className="workspace-eyebrow">Your projects, in one place</p><h1>Welcome, {clientName}.</h1><p>See how your projects are taking shape, find your documents and keep track of billing.</p></div><div className="workspace-welcome-facts"><div><span>Active projects</span><strong>{activeProjects}</strong></div><div><span>Shared documents</span><strong>{documents.length}</strong></div></div></section>
    <nav className="workspace-section-tabs" aria-label="Workspace pages">{navItems.map(item => <Link key={item.to} to={item.to} aria-current={pathname === item.to ? "page" : undefined}>{item.label}<span>{counts[item.countKey] ?? 0}</span></Link>)}</nav>
  </>;
}
''';p.write_text(s,encoding='utf-8')
