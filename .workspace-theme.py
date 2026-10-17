from pathlib import Path
p=Path('src/pages/AdminDashboard.jsx');s=p.read_text(encoding='utf-8-sig')
s=s.replace('className={`${cardBase} flex flex-col gap-3`}','className="workspace-stat"')
s=s.replace('className="flex flex-wrap items-end justify-between gap-4 border-b border-cream/[0.07] pb-6"','className="workspace-overview-header"')
s=s.replace('className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"','className="workspace-stat-grid"')
s=s.replace('>Admin Overview</h1>','>A clear view of the studio.</h1>')
p.write_text(s,encoding='utf-8')
p=Path('src/components/ClientLayout.jsx');s=p.read_text(encoding='utf-8-sig')
s=s.replace('import BrandLogo from "./BrandLogo.jsx";','import WorkspaceFrame from "./WorkspaceFrame.jsx";')
start=s.index('  return (')
s=s[:start]+'''  return <WorkspaceFrame mode="customer" navGroups={[{ label: "Workspace", items: [{ to: "/customer", label: "Your projects", end: true }, { to: "/contact", label: "Contact the studio" }] }]} userLabel="Your account" onSignOut={handleSignOut}>{children}</WorkspaceFrame>;
}
'''
s=s.replace('import { Link, useNavigate }','import { useNavigate }')
s='\n'.join(line for line in s.split('\n') if 'from "../styles/uiTokens.js"' not in line)
p.write_text(s,encoding='utf-8')
# Leave one owner for the private visual system.
p=Path('src/styles/public-site.css');s=p.read_text(encoding='utf-8-sig');start=s.index('/* Shared workspaces use quieter surfaces');end=s.index('.inner-hero:not(',start);s=s[:start]+s[end:];p.write_text(s,encoding='utf-8')
