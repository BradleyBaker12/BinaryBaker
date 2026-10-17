import { Link } from "react-router-dom";
import MarketingLayout from "../components/MarketingLayout.jsx";
import HeroSplitSection from "../components/marketing/HeroSplitSection.jsx";
import RelatedPages from "../components/RelatedPages.jsx";
import useSeoPage from "../seo/useSeoPage.js";
import { CtaStrip } from "../ds";

const services = [
  ["01", "Website design & development", "A website that sounds, looks and works like your business. From your first online home to a more ambitious platform.", "/services/website-design-development", "Business websites · Landing pages · UI/UX · SEO foundations"],
  ["02", "Business systems & software", "Less time working around your tools. More time getting things done. Custom software shaped around your day-to-day work.", "/services/business-systems", "Client portals · Dashboards · CRM · Mobile apps · Workflows"],
  ["03", "E-commerce & integrations", "Give customers a simpler way to buy, and give yourself fewer things to manage by hand.", "/services/ecommerce-integrations", "Online shops · Ordering · Payments · API integrations"],
  ["04", "Website maintenance", "Keep the good work going. Practical help with the updates, fixes and improvements your website needs after launch.", "/services/website-maintenance", "Updates · Content changes · Monitoring · Ongoing support"],
];
export default function Services() {
  useSeoPage("services");
  return <MarketingLayout><HeroSplitSection eyebrow="What we can make together" title="Good ideas deserve a proper build." description="Websites, software and the design that brings them together. Tell me where you want to get to; we'll work out what you actually need." panel={{label:"One studio, a direct connection",title:"Start with the problem.",body:"You don't need a technical brief. A conversation about your business is enough to get us started.",points:["Design and development together", "A clear scope before the build", "Reviews as the work takes shape"]}} primaryAction={{to:"/free-quote",label:"Tell me about your idea"}} />
  <section className="service-index">{services.map(([n,title,description,to,detail]) => <Link to={to} key={n} className="service-index-row reveal"><span>{n}</span><div><h2>{title}</h2><p>{description}</p><small>{detail}</small></div><span aria-hidden="true">↗</span></Link>)}</section>
  <section className="public-split-section reveal"><div><p className="inner-eyebrow">The design belongs in the build</p><h2>No brand assets?<br />We can start there.</h2></div><div><p>Logos, colour systems, imagery, marketing collateral and social assets can be part of your project. We'll agree on what's needed when we scope the work.</p><p>Good design and useful software should feel like they belong together. That means thinking about the way it looks, reads and works from the start.</p></div></section>
  <section className="public-process-section"><p className="inner-eyebrow">How we get there</p><h2>One clear step at a time.</h2><div className="public-process-grid">{[["01","Talk it through","Your goals, your customers and the things that aren't working yet."],["02","Agree on the scope","A clear plan and quote before the build begins."],["03","Build and review","See the work, try it out and give feedback along the way."],["04","Launch and hand over","Deployment, documentation and source files, with support after launch."]].map(([n,t,b]) => <div key={n} className="reveal"><span>{n}</span><h3>{t}</h3><p>{b}</p></div>)}</div></section>
  <CtaStrip variant="gradient" heading="Let's figure out what you need." body="A rough idea is a perfectly good starting point." primaryLabel="Start a conversation" primaryHref="/free-quote" secondaryLabel="See the work" secondaryHref="/portfolio" /><RelatedPages pageId="services" /></MarketingLayout>;
}
