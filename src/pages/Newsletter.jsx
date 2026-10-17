import { Link } from "react-router-dom";
import MarketingLayout from "../components/MarketingLayout.jsx";
import HeroSplitSection from "../components/marketing/HeroSplitSection.jsx";
import RelatedPages from "../components/RelatedPages.jsx";
import useSeoPage from "../seo/useSeoPage.js";
export default function Newsletter() {
  useSeoPage("newsletter");
  return <MarketingLayout><HeroSplitSection eyebrow="From the studio" title="A little good reading." description="Practical thoughts on websites, design and the work behind them. The journal is where you'll find the latest notes from Binary Baker." primaryAction={{to:"/blog",label:"Read the journal"}} secondaryAction={{to:"/contact",label:"Ask me a question"}} panel={{label:"Studio updates",title:"The newsletter is still in the oven.",body:"Email subscriptions aren't open yet. You can read the journal now, or get in touch directly if there's something you'd like me to cover."}} /><section className="public-split-section reveal"><div><h2>Useful ideas,<br />from real work.</h2></div><div><p>Website planning, launch checklists, design decisions and the small improvements that make business software easier to use.</p><p>Have a topic in mind? I'd like to hear it.</p><a className="public-link" href="mailto:bradley@binarybaker.co.za?subject=An%20idea%20for%20the%20studio%20journal">Send Bradley a topic ↗</a><br /><Link className="public-link" to="/blog">Browse the journal ↗</Link></div></section><RelatedPages pageId="newsletter" /></MarketingLayout>;
}
