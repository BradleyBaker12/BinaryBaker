import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import BrandLogo from "./BrandLogo.jsx";
import "../styles/workspace.css";

/** Presentation only: data access and permissions stay in each route's owner. */
export default function WorkspaceFrame({ mode = "admin", navGroups = [], userLabel, roleLabel, counts = {}, onSignOut, children }) {
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const drawerRef = useRef(null);
  const mainRef = useRef(null);
  const mountedRef = useRef(false);
  const clientMode = mode !== "admin";
  const label = clientMode ? "Your workspace" : "Studio workspace";
  const active = navGroups.flatMap(group => group.items).find(item => item.to === pathname)
    || navGroups.flatMap(group => group.items).filter(item => !item.end && pathname.startsWith(`${item.to}/`)).sort((a,b) => b.to.length - a.to.length)[0];

  useEffect(() => {
    setMenuOpen(false);
    mainRef.current?.scrollTo({ top: 0, behavior: "instant" });
    if (mountedRef.current) mainRef.current?.focus({ preventScroll: true });
    mountedRef.current = true;
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const drawer = drawerRef.current;
    const frame = requestAnimationFrame(() => drawer?.querySelector("button, a")?.focus());
    const close = () => { setMenuOpen(false); requestAnimationFrame(() => menuRef.current?.focus()); };
    const onKey = event => {
      if (event.key === "Escape") { event.preventDefault(); close(); }
      if (event.key === "Tab") {
        const elements = [...drawer.querySelectorAll('a[href],button:not([disabled]),[tabindex="0"]')];
        const first = elements[0], last = elements[elements.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }
    };
    const breakpoint = window.matchMedia("(min-width: 1024px)");
    const onResize = () => { if (breakpoint.matches) close(); };
    window.addEventListener("keydown", onKey);breakpoint.addEventListener("change", onResize);
    return () => { cancelAnimationFrame(frame);window.removeEventListener("keydown", onKey);breakpoint.removeEventListener("change", onResize); };
  }, [menuOpen]);

  const navigation = (mobile = false) => <aside className="workspace-sidebar">
    <div className="workspace-sidebar-brand"><Link to="/" aria-label="Binary Baker home"><BrandLogo /><span>binary baker<small>{label}</small></span></Link>{mobile && <button className="workspace-drawer-close" type="button" onClick={() => {setMenuOpen(false);requestAnimationFrame(() => menuRef.current?.focus());}} aria-label="Close navigation">×</button>}</div>
    <nav className="workspace-nav" aria-label={clientMode ? "Client workspace" : "Admin workspace"}>{navGroups.map(group => <div className="workspace-nav-group" key={group.label}><p>{group.label}</p>{group.items.map(item => { const Icon = item.icon;return <NavLink key={item.to} to={item.to} end={item.end} className={({isActive}) => `workspace-nav-link${isActive ? " is-active" : ""}`} onClick={() => setMenuOpen(false)}>{Icon && <Icon />}<span>{item.label}</span>{item.countKey && <small>{counts[item.countKey] ?? 0}</small>}</NavLink>;})}</div>)}</nav>
    <div className="workspace-sidebar-bottom"><div className="workspace-person"><span className="workspace-avatar" aria-hidden="true">{(userLabel || (clientMode ? "Client" : "BB")).slice(0,2).toUpperCase()}</span><div><strong>{userLabel || (clientMode ? "Your account" : "Binary Baker")}</strong><small>{roleLabel || (clientMode ? "Client account" : "Staff account")}</small></div></div><div className="workspace-sidebar-actions"><Link to="/">View website ↗</Link><button type="button" onClick={onSignOut}>Sign out</button></div>{clientMode && <a className="workspace-help" href="mailto:bradley@binarybaker.co.za">Need a hand? Email Bradley ↗</a>}</div>
  </aside>;

  return <div className={`workspace-shell workspace-theme workspace-${mode}`}>
    <a href="#workspace-main" className="workspace-skip">Skip to workspace</a>
    <div className="workspace-desktop-sidebar">{navigation()}</div>
    {menuOpen && <div className="workspace-drawer-layer"><div className="workspace-drawer-backdrop" onClick={() => {setMenuOpen(false);requestAnimationFrame(() => menuRef.current?.focus());}} aria-hidden="true" /><div id="workspace-mobile-nav" className="workspace-mobile-drawer" role="dialog" aria-modal="true" aria-label="Workspace navigation" ref={drawerRef}>{navigation(true)}</div></div>}
    <div className="workspace-stage" inert={menuOpen ? "" : undefined}>
      <header className="workspace-topbar"><div><button ref={menuRef} className="workspace-menu-toggle" type="button" aria-label="Open navigation" aria-controls="workspace-mobile-nav" aria-expanded={menuOpen} onClick={() => setMenuOpen(true)}><span aria-hidden="true">☰</span></button><span className="workspace-breadcrumb">{clientMode ? "Client portal" : "Admin"}<span aria-hidden="true">/</span><strong>{active?.label || label}</strong></span></div><div className="workspace-topbar-actions">{clientMode ? <Link to="/contact">Contact the studio ↗</Link> : <Link to="/admin/projects">Projects ↗</Link>}<span className="workspace-mode-badge">{clientMode ? "Client" : "Admin"}</span></div></header>
      <main id="workspace-main" className="workspace-content" ref={mainRef} tabIndex={-1}><div className="workspace-content-inner">{children}</div></main>
    </div>
  </div>;
}

export function ClientWorkspaceHeader({ clientName, projects = [], documents = [], counts = {}, navItems = [] }) {
  const { pathname } = useLocation();
  const activeProjects = projects.filter(project => String(project.status || "").toLowerCase() !== "complete").length;
  return <>
    <section className="workspace-welcome"><div><p className="workspace-eyebrow">Your projects, in one place</p><h1>Welcome, {clientName}.</h1><p>See how your projects are taking shape, find your documents and keep track of billing.</p></div><div className="workspace-welcome-facts"><div><span>Active projects</span><strong>{activeProjects}</strong></div><div><span>Shared documents</span><strong>{documents.length}</strong></div></div></section>
    <nav className="workspace-section-tabs" aria-label="Workspace pages">{navItems.map(item => <Link key={item.to} to={item.to} aria-current={pathname === item.to ? "page" : undefined}>{item.label}<span>{counts[item.countKey] ?? 0}</span></Link>)}</nav>
  </>;
}
