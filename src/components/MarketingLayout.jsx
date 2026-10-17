import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import BrandLogo from "./BrandLogo.jsx";
import FloatingWhatsApp from "./FloatingWhatsApp.jsx";
import useRevealOnScroll from "../hooks/useRevealOnScroll.js";
import "../styles/studio.css";
import "../styles/public-site.css";

const services = [
  ["/services/website-design-development", "Websites & design"],
  ["/services/business-systems", "Software & systems"],
  ["/services/ecommerce-integrations", "E-commerce & integrations"],
  ["/services/website-maintenance", "Website maintenance"],
];
const pages = [["/portfolio", "The work"], ["/about", "The studio"], ["/blog", "Journal"], ["/contact", "Contact"]];
export default function MarketingLayout({ children }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const { pathname } = useLocation();
  const progressRef = useRef(null);
  const menuButtonRef = useRef(null);
  const serviceButtonRef = useRef(null);
  useRevealOnScroll();
  useEffect(() => {
    setMenuOpen(false);setServicesOpen(false);
    if (!window.location.hash) window.scrollTo({ top: 0, behavior: "instant" });
    let frame=0;
    const update=()=>{const distance=document.documentElement.scrollHeight-innerHeight;if(progressRef.current)progressRef.current.style.transform=`scaleX(${distance>0?Math.min(1,Math.max(0,scrollY/distance)):0})`;frame=0;};
    const onScroll=()=>{if(!frame)frame=requestAnimationFrame(update);};
    update();window.addEventListener("scroll",onScroll,{passive:true});window.addEventListener("resize",onScroll);
    return()=>{cancelAnimationFrame(frame);window.removeEventListener("scroll",onScroll);window.removeEventListener("resize",onScroll);};
  },[pathname]);
  useEffect(()=>{
    const onKey=(event)=>{if(event.key==="Escape"){if(menuOpen){setMenuOpen(false);menuButtonRef.current?.focus();}else if(servicesOpen){setServicesOpen(false);serviceButtonRef.current?.focus();}}};
    window.addEventListener("keydown",onKey);return()=>window.removeEventListener("keydown",onKey);
  },[menuOpen,servicesOpen]);
  return <div className="marketing-site">
    <a className="studio-skip" href="#main-content">Skip to content</a>
    <header className="public-header"><div className="public-nav-wrap">
      <Link className="public-brand" to="/" aria-label="Binary Baker home"><BrandLogo /><span>binary baker<small>Independent digital studio</small></span></Link>
      <nav className="public-desktop-nav" aria-label="Primary"><NavLink to="/" end>Home</NavLink><div className="public-services-nav" onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget))setServicesOpen(false);}}><div><NavLink to="/services">Services</NavLink><button ref={serviceButtonRef} type="button" aria-label="Browse services" aria-expanded={servicesOpen} aria-controls="desktop-services" onClick={()=>setServicesOpen(!servicesOpen)}>⌄</button></div>{servicesOpen&&<div id="desktop-services" className="public-services-menu" onClick={() => setServicesOpen(false)}>{services.map(([to,label])=><NavLink key={to} to={to}>{label}<span aria-hidden="true">↗</span></NavLink>)}</div>}</div>{pages.map(([to,label])=><NavLink key={to} to={to}>{label}</NavLink>)}</nav>
      <div className="public-nav-actions"><Link className="public-client-link" to="/portal">Client login</Link><Link className="public-nav-quote" to="/free-quote">Let's talk <span aria-hidden="true">↗</span></Link><button className="public-menu-toggle" ref={menuButtonRef} type="button" aria-controls="mobile-nav" aria-expanded={menuOpen} onClick={()=>setMenuOpen(!menuOpen)} aria-label={menuOpen?"Close navigation":"Open navigation"}>{menuOpen?"Close −":"Menu +"}</button></div>
    </div>{menuOpen&&<nav className="public-mobile-nav" id="mobile-nav" aria-label="Mobile navigation" onClick={event => { if (event.target.closest("a")) setMenuOpen(false); }}><NavLink to="/" end>Home</NavLink><NavLink to="/services">All services</NavLink><div className="public-mobile-services">{services.map(([to,label])=><NavLink key={to} to={to}>{label} <span aria-hidden="true">↗</span></NavLink>)}</div>{pages.map(([to,label])=><NavLink key={to} to={to}>{label}</NavLink>)}<NavLink to="/free-quote">Start a project ↗</NavLink><NavLink to="/portal">Client login</NavLink></nav>}<div className="site-scroll-progress" ref={progressRef} aria-hidden="true" /></header>
    <div className="public-page-shell"><main id="main-content" className={pathname==="/"?"public-home-content":"public-content"} tabIndex={-1} data-page={pathname}>{children}</main></div>
    <footer className="public-footer"><div className="public-footer-top"><div><Link className="public-footer-name" to="/">binary baker<span aria-hidden="true">.</span></Link><p>A small studio for good ideas.<br />Built with care, by Bradley Baker.</p><span>Gauteng, South Africa · Working remotely</span></div><div><h2>Take a look around</h2>{[["/","Home"],...pages,["/newsletter","Studio newsletter"]].map(([to,label])=><Link key={to} to={to}>{label}</Link>)}</div><div><h2>What we can make</h2><Link to="/services">All services</Link>{services.map(([to,label])=><Link key={to} to={to}>{label}</Link>)}<Link to="/free-quote">Start a project ↗</Link></div><div><h2>A direct connection</h2><a href="mailto:bradley@binarybaker.co.za">bradley@binarybaker.co.za</a><a href="https://wa.me/27611011669">WhatsApp ↗</a><Link to="/portal">Client login</Link><Link to="/contact">Contact details</Link></div></div><div className="public-footer-bottom"><span>© {new Date().getFullYear()} Binary Baker</span><div><Link to="/privacy-policy">Privacy policy</Link><Link to="/terms-and-conditions">Terms & conditions</Link></div><span>Good things are built together.</span></div></footer><FloatingWhatsApp />
  </div>;
}
