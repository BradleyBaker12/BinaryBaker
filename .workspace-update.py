from pathlib import Path
# Keep every data subscription and Outlet context; replace only presentation shells.
p=Path('src/pages/AdminLayout.jsx');s=p.read_text(encoding='utf-8-sig')
s=s.replace('import BrandLogo from "../components/BrandLogo.jsx";', 'import WorkspaceFrame from "../components/WorkspaceFrame.jsx";')
s=s.replace('Link, NavLink, Outlet,','Outlet,')
start=s.index('const navLinkCls =');end=s.index('export default function AdminLayout()',start);s=s[:start]+s[end:]
s=s.replace('  const [sidebarOpen, setSidebarOpen] = useState(false);\n','')
start=s.index('  useEffect(() => { setSidebarOpen(false); }');end=s.index('  const navigate = useNavigate();',start);s=s[:start]+s[end:]
start=s.index('  return (\n    <div className="workspace-shell',s.index('export default function AdminLayout'))
outlet=s[s.index('          <Outlet',start):s.index('          />',s.index('          <Outlet',start))+len('          />')]
s=s[:start]+'''  return <WorkspaceFrame mode="admin" navGroups={navGroups} userLabel="Binary Baker" roleLabel={role || "Staff"} onSignOut={handleSignOut}>
    {!orgLoading && orgError && <div role="alert" className="workspace-alert workspace-alert-error">{orgError}</div>}
'''+outlet+'''\n  </WorkspaceFrame>;
}
''';p.write_text(s,encoding='utf-8')
p=Path('src/pages/ClientDashboard.jsx');s=p.read_text(encoding='utf-8-sig')
s=s.replace('import { useEffect, useState } from "react";\n','').replace('Link, NavLink, Outlet,','Link, Outlet,')
s=s.replace('import BrandLogo from "../components/BrandLogo.jsx";','import WorkspaceFrame from "../components/WorkspaceFrame.jsx";')
s=s.replace('import { pillBase } from "../styles/uiTokens.js";\n','')
start=s.index('const navLinkCls =');end=s.index('export default function ClientDashboard()',start);s=s[:start]+s[end:]
s=s.replace('  const [sidebarOpen, setSidebarOpen] = useState(false);\n','')
start=s.index('  useEffect(() => { setSidebarOpen(false); }');end=s.index('  const navigate = useNavigate();',start);s=s[:start]+s[end:]
s=s.replace('  const closeSidebar = () => setSidebarOpen(false);\n','')
start=s.index('  return (\n    <div className="workspace-shell',s.index('export default function ClientDashboard'))
outlet=s[s.index('                <Outlet',start):s.index('                />',s.index('                <Outlet',start))+len('                />')]
s=s[:start]+'''  const activeProjects = projects.filter(project => project.status !== "Complete").length;
  return <WorkspaceFrame mode="client" navGroups={navGroups} userLabel={clientName === "there" ? "Your account" : clientName} counts={counts} onSignOut={handleSignOut}>
    {loading ? <div className="workspace-loading" role="status">Loading your workspace…</div> : error ? <div role="alert" className="workspace-alert workspace-alert-error">{error}</div> : <>
      <section className="workspace-welcome"><div><p className="workspace-eyebrow">Your projects, in one place</p><h1>Welcome, {clientName}.</h1><p>See how your projects are taking shape, find your documents and keep track of billing.</p></div><div className="workspace-welcome-facts"><div><span>Active projects</span><strong>{activeProjects}</strong></div><div><span>Shared documents</span><strong>{documents.length}</strong></div></div></section>
      <nav className="workspace-section-tabs" aria-label="Workspace pages">{navItems.map(item => <Link key={item.to} to={item.to} aria-current={location.pathname === item.to ? "page" : undefined}>{item.label}<span>{counts[item.countKey]}</span></Link>)}</nav>
      <div className="workspace-client-page">
'''+outlet+'''\n      </div>
    </>}
  </WorkspaceFrame>;
}
''';p.write_text(s,encoding='utf-8')
# Named component classes give the private theme stable targets while keeping public pages intact.
p=Path('src/styles/uiTokens.js');s=p.read_text(encoding='utf-8-sig')
s=s.replace('`${buttonBase} rounded-xl bg-blue','`${buttonBase} ws-button ws-button-primary rounded-xl bg-blue')
s=s.replace('`${buttonBase} rounded-xl border','`${buttonBase} ws-button ws-button-secondary rounded-xl border')
s=s.replace('"inline-flex items-center gap-1.5 rounded-lg border','"ws-button ws-button-subtle inline-flex items-center gap-1.5 rounded-lg border')
s=s.replace('"rounded-2xl border border-cream','"ws-card rounded-2xl border border-cream',1)
s=s.replace('"rounded-xl border border-cream','"ws-row rounded-xl border border-cream',1)
s=s.replace('"w-full rounded-xl border border-cream','"ws-field w-full rounded-xl border border-cream',1)
s=s.replace('"grid gap-1.5 text-sm font-medium','"ws-label grid gap-1.5 text-sm font-medium',1)
s=s.replace('"inline-flex items-center rounded-full','"ws-pill inline-flex items-center rounded-full',1)
p.write_text(s,encoding='utf-8')
p=Path('src/components/Dialog.jsx');s=p.read_text(encoding='utf-8-sig');s=s.replace('className="fixed inset-0','className="workspace-dialog-backdrop fixed inset-0',1).replace('className="w-full md:max-w-2xl','className="workspace-dialog w-full md:max-w-2xl',1);p.write_text(s,encoding='utf-8')
