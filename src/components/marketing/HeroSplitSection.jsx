import { Link } from "react-router-dom";

export default function HeroSplitSection({ breadcrumbs = [], eyebrow, title, description, primaryAction, secondaryAction, panel, stats }) {
  const steps = panel?.steps || [];
  const facts = panel?.facts || [];
  const points = panel?.points || [];
  return <div className="inner-hero-band full-bleed"><section className="inner-hero">
    <div className="inner-hero-copy">
      {breadcrumbs.length > 0 && <nav className="inner-breadcrumbs" aria-label="Breadcrumb">{breadcrumbs.map((crumb, index) => <span key={crumb.path || index}>{index > 0 && <span aria-hidden="true"> / </span>}{index === breadcrumbs.length - 1 ? <span aria-current="page">{crumb.name}</span> : <Link to={crumb.path}>{crumb.name}</Link>}</span>)}</nav>}
      {eyebrow && <p className="inner-eyebrow fade-up">{eyebrow}</p>}
      <h1 className="fade-up fade-up-delay-1">{title}</h1>
      {description && <p className="inner-description fade-up fade-up-delay-2">{description}</p>}
      {(primaryAction || secondaryAction) && <div className="inner-actions fade-up fade-up-delay-3">{primaryAction && <Link className="public-button" to={primaryAction.to}>{primaryAction.label}<span aria-hidden="true">↗</span></Link>}{secondaryAction && <Link className="public-link" to={secondaryAction.to}>{secondaryAction.label} <span aria-hidden="true">↗</span></Link>}</div>}
    </div>
    {panel && <aside className="inner-notes fade-up fade-up-delay-2">
      <p className="inner-notes-label">{panel.label || panel.eyebrow || "From the studio"}</p>
      {panel.title && <h2>{panel.title}</h2>}{panel.body && <p>{panel.body}</p>}
      {steps.length > 0 && <ol>{steps.map((step, i) => <li key={i}><span className="note-number">0{i + 1}</span><div><h3>{step.title}</h3><p>{step.detail}</p></div></li>)}</ol>}
      {facts.length > 0 && <dl>{facts.map(fact => <div key={fact.key}><dt>{fact.key}</dt><dd>{fact.value}</dd></div>)}</dl>}
      {points.length > 0 && <ul>{points.map((point, i) => <li key={i}>{point}</li>)}</ul>}
      {panel.type === "studio-snapshot" && <><h2>Bradley Baker</h2><p>Developer. Designer. The person on the other end of the call.</p><p>Based in Gauteng. Working remotely across South Africa.</p><Link className="public-link" to="/contact">Let's talk ↗</Link></>}
      {panel.type === "contact" && <><h2>A direct line.</h2><p>{panel.responseTime || "Have a question? Start with a conversation."}</p><a className="public-link" href="mailto:bradley@binarybaker.co.za">Email Bradley ↗</a><a className="public-link" href="https://wa.me/27611011669">WhatsApp ↗</a></>}
      {panel.projects?.map(project => <div className="inner-project-note" key={project.name}><h3>{project.name}</h3><p>{project.description}</p></div>)}
      {panel.categories && <p>{panel.categories.join(" · ")}</p>}
      {(panel.footnote || panel.note || panel.footer) && <p className="inner-footnote">{panel.footnote || panel.note || panel.footer}</p>}
      {stats?.length > 0 && <div className="inner-facts">{stats.map(stat => <p key={stat.label}><strong>{stat.value}</strong> {stat.label}</p>)}</div>}
    </aside>}
  </section></div>;
}
