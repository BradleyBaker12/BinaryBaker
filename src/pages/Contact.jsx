import { httpsCallable } from "firebase/functions";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import MarketingLayout from "../components/MarketingLayout.jsx";
import RelatedPages from "../components/RelatedPages.jsx";
import HeroSplitSection from "../components/marketing/HeroSplitSection.jsx";
import { functions } from "../firebase.js";
import { getSeoRoute } from "../seo/routes.js";
import useSeoPage from "../seo/useSeoPage.js";
import { CtaStrip } from "../ds";

const whatsappLink = "https://wa.me/27611011669";

const IcoMail = () => (
  <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="4" width="16" height="12" rx="1.5" />
    <path d="M2 5l8 6 8-6" />
  </svg>
);

const IcoWhatsApp = () => (
  <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10 2a8 8 0 018 8c0 4.42-3.58 8-8 8a7.96 7.96 0 01-4.19-1.18L2 18l1.22-3.72A7.96 7.96 0 012 10a8 8 0 018-8z" />
    <path d="M7 8.5c0 2.5 2 4.5 4.5 4.5.63 0 1.14-.51 1.14-1.14v-.57a.57.57 0 00-.57-.57h-.57a.57.57 0 01-.57-.57v-.57a.57.57 0 00-.57-.57H9.36C7.57 9.57 7 9.14 7 8.5z" />
  </svg>
);

const contactChannels = [
  {
    title: "Email",
    detail: "Best for detailed requirements, documents, and project context.",
    actionLabel: "bradley@binarybaker.co.za",
    actionHref: "mailto:bradley@binarybaker.co.za",
    Icon: IcoMail,
    accent: "blue",
  },
  {
    title: "WhatsApp",
    detail: "Best for quick coordination and short project clarifications.",
    actionLabel: "+27 61 101 1669",
    actionHref: whatsappLink,
    Icon: IcoWhatsApp,
    accent: "green",
  },
];

const serviceAreaCards = [
  { name: "Gauteng", description: "Primary operating base for in-person planning when required." },
  { name: "Johannesburg & Pretoria", description: "Focused support for teams needing direct website, app, or software delivery." },
  { name: "South Africa (Remote)", description: "Professional remote conferencing for teams across all provinces." },
  { name: "International Remote", description: "Remote delivery support for businesses outside South Africa." },
];

const defaultValues = {
  name: "",
  email: "",
  whatsapp: "",
  subject: "",
  message: "",
  consent: false,
  website: "",
};

const inputCls = "h-11 w-full rounded-xl border border-cream/[0.18] bg-cream/[0.06] px-4 text-[0.93rem] text-cream placeholder:text-cream/35 transition focus:border-blue/50 focus:outline-none focus:ring-1 focus:ring-blue/20";
const textareaCls = "w-full resize-y rounded-xl border border-cream/[0.18] bg-cream/[0.06] px-4 py-3 text-[0.93rem] text-cream placeholder:text-cream/35 transition focus:border-blue/50 focus:outline-none focus:ring-1 focus:ring-blue/20 min-h-[140px]";
const labelCls = "grid gap-2 text-sm font-medium text-cream/65";

function resolveError(error) {
  const code = error?.code || "";
  if (code === "functions/invalid-argument") return "Please review your details and try again.";
  if (code === "functions/resource-exhausted") return "Too many requests. Please wait a moment and try again.";
  return "We could not send your message right now. Please try again in a moment.";
}

export default function Contact() {
  const page = getSeoRoute("contact");
  useSeoPage("contact");

  const [values, setValues] = useState(defaultValues);
  const [status, setStatus] = useState({ loading: false, error: "", success: "" });
  const submitInquiry = useMemo(() => httpsCallable(functions, "submitWebsiteInquiry"), []);

  const handleChange = (e) => {
    const { name, type, checked, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
    if (status.error || status.success) {
      setStatus({ loading: false, error: "", success: "" });
    }
  };

  const validate = () => {
    if (!values.name.trim()) return "Your name is required.";
    if (!values.email.trim()) return "Email address is required.";
    if (!/\S+@\S+\.\S+/.test(values.email.trim())) return "Please enter a valid email address.";
    if (!values.message.trim()) return "Message is required.";
    if (!values.consent) return "Please confirm consent so we can reply to you.";
    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ loading: true, error: "", success: "" });

    const validationError = validate();
    if (validationError) {
      setStatus({ loading: false, error: validationError, success: "" });
      return;
    }

    const payload = {
      inquiryType: "general_contact",
      fullName: values.name.trim(),
      email: values.email.trim(),
      phone: values.whatsapp.trim(),
      subject: values.subject.trim(),
      requirementsSummary: values.message.trim(),
      consentToContact: true,
      website: values.website,
    };

    try {
      await submitInquiry(payload);
      setValues(defaultValues);
      setStatus({ loading: false, error: "", success: "Message sent - we'll be back within 48 hours." });
    } catch (error) {
      setStatus({ loading: false, error: resolveError(error), success: "" });
    }
  };

  return (
    <MarketingLayout>
      <HeroSplitSection
        breadcrumbs={page.breadcrumbs}
        eyebrow="Get in touch"
        title="Let's talk about your project."
        description="Tell us whether you need graphic design, SEO, a mobile application, a website, or custom software. Fill in the form below or reach out directly via email or WhatsApp, and we'll come back within 48 hours with a practical next step."
        primaryAction={{ to: "#contact-form", label: "Send a message" }}
        secondaryAction={{ to: "/free-quote", label: "Get a full quote" }}
        panel={{
          type: "contact",
          responseTime: "<= 48 hrs",
          channels: [
            { label: "Email", href: "mailto:bradley@binarybaker.co.za", value: "bradley@binarybaker.co.za" },
            { label: "WhatsApp", href: whatsappLink, value: "+27 61 101 1669" },
          ],
        }}
      />

      <section id="contact-form" className="reveal border-t border-cream/[0.07] py-16 sm:py-20">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.85fr)]">
          <div>
            <div className="mb-10">
              <p className="mb-3 font-mono text-[0.62rem] uppercase tracking-[0.32em] text-blue/80">Send a message</p>
              <h2 className="font-sans text-3xl font-bold tracking-tight text-cream sm:text-4xl">We'd like to hear from you</h2>
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-cream/45">
                Use this form for graphic design, SEO, mobile application, website, and custom software enquiries, general questions, or to introduce your business. For a detailed quote, use the{" "}
                <Link className="font-semibold text-cream/70 underline underline-offset-2 transition hover:text-cream" to="/free-quote">
                  quote form
                </Link>.
              </p>
            </div>

            <form className="grid gap-5" onSubmit={handleSubmit} noValidate>
              <div className="grid gap-5 sm:grid-cols-2">
                <label className={labelCls}>
                  Your name *
                  <input
                    className={inputCls}
                    name="name"
                    value={values.name}
                    onChange={handleChange}
                    placeholder="Jane Smith"
                    required
                  />
                </label>
                <label className={labelCls}>
                  Email address *
                  <input
                    className={inputCls}
                    type="email"
                    name="email"
                    value={values.email}
                    onChange={handleChange}
                    placeholder="you@business.co.za"
                    required
                  />
                </label>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <label className={labelCls}>
                  WhatsApp number (optional)
                  <input
                    className={inputCls}
                    type="tel"
                    name="whatsapp"
                    value={values.whatsapp}
                    onChange={handleChange}
                    placeholder="+27 82 123 4567"
                  />
                </label>
                <label className={labelCls}>
                  Subject (optional)
                  <input
                    className={inputCls}
                    name="subject"
                    value={values.subject}
                    onChange={handleChange}
                    placeholder="e.g. Website quote, quick question..."
                  />
                </label>
              </div>

              <label className={labelCls}>
                Message *
                <textarea
                  className={textareaCls}
                  name="message"
                  value={values.message}
                  onChange={handleChange}
                  placeholder="Tell us what you're working on, what you need, or what question you have."
                  required
                />
              </label>

              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-cream/[0.12] bg-cream/[0.04] px-4 py-3 text-sm text-cream/70">
                <input
                  className="mt-0.5 h-4 w-4 shrink-0 accent-blue"
                  type="checkbox"
                  name="consent"
                  checked={values.consent}
                  onChange={handleChange}
                  required
                />
                <span>I consent to Binary Baker contacting me in response to this message.</span>
              </label>

              <label className="hidden" aria-hidden="true">
                Website
                <textarea name="website" tabIndex="-1" autoComplete="off" value={values.website} onChange={handleChange} />
              </label>

              <button
                type="submit"
                disabled={status.loading}
                className={`inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue px-5 py-3.5 text-sm font-semibold text-cream transition hover:bg-blue/90 ${status.loading ? "cursor-not-allowed opacity-70" : ""}`}
              >
                {status.loading ? "Sending..." : "Send Message"}
              </button>

              {status.error && (
                <p role="alert" className="rounded-xl border border-red-400/30 bg-red-900/15 px-4 py-3 text-sm text-red-300">
                  {status.error}
                </p>
              )}
              {status.success && (
                <p role="status" className="rounded-xl border border-emerald-500/30 bg-emerald-900/15 px-4 py-3 text-sm text-emerald-300">
                  {status.success}
                </p>
              )}
            </form>
          </div>

          <div className="flex flex-col gap-5 lg:pt-[88px]">
            <div className="rounded-2xl border border-cream/[0.09] bg-cream/[0.02] p-6">
              <p className="mb-5 font-mono text-[0.62rem] uppercase tracking-[0.32em] text-blue/80">Prefer direct contact?</p>
              <div className="grid gap-3">
                {contactChannels.map((ch) => {
                  const accentMap = {
                    blue: { border: "border-blue/20", bg: "bg-blue/[0.07]", text: "text-blue", hover: "hover:border-blue/35" },
                    green: { border: "border-emerald-500/20", bg: "bg-emerald-500/[0.07]", text: "text-emerald-400", hover: "hover:border-emerald-500/35" },
                  };
                  const accent = accentMap[ch.accent] || accentMap.blue;

                  return (
                    <a
                      key={ch.title}
                      href={ch.actionHref}
                      className={`flex items-center gap-4 rounded-xl border border-cream/[0.08] bg-cream/[0.03] px-4 py-3.5 transition duration-200 ${accent.hover} hover:bg-cream/[0.05]`}
                    >
                      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${accent.border} ${accent.bg} ${accent.text}`}>
                        <ch.Icon />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-cream/85">{ch.title}</p>
                        <p className="truncate font-mono text-[0.68rem] text-cream/40">{ch.actionLabel}</p>
                      </div>
                    </a>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-cream/[0.09] bg-cream/[0.02] p-6">
              <p className="mb-4 font-mono text-[0.62rem] uppercase tracking-[0.32em] text-blue/80">What happens next</p>
              <div className="space-y-3">
                {[
                  { num: "01", text: "We read your message within 48 hours." },
                  { num: "02", text: "We reply with a clear, practical next step - no generic response." },
                  { num: "03", text: "If your project fits, we set up a short call or send a scoped quote." },
                ].map(({ num, text }) => (
                  <div key={num} className="flex items-start gap-3">
                    <span className="mt-0.5 font-mono text-[0.58rem] font-bold text-blue/50">{num}</span>
                    <p className="text-sm leading-relaxed text-cream/50">{text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="reveal border-t border-cream/[0.07] py-16 sm:py-20">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <p className="mb-3 font-mono text-[0.62rem] uppercase tracking-[0.32em] text-blue/80">Service area</p>
            <h2 className="font-sans text-3xl font-bold tracking-tight text-cream sm:text-4xl">
              Based in Gauteng, delivering across South Africa
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-cream/45">
              Most of our work happens over video calls. If you're ready to scope a full project, the{" "}
              <Link className="font-semibold text-cream/70 underline underline-offset-2 transition hover:text-cream" to="/free-quote">
                quote form
              </Link>{" "}
              is the fastest way to get a structured response.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {serviceAreaCards.map((item) => (
              <div key={item.name} className="rounded-2xl border border-cream/[0.09] bg-cream/[0.02] px-5 py-4">
                <h3 className="font-semibold text-cream/85">{item.name}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-cream/45">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CtaStrip
        variant="gradient"
        eyebrow="Need a full project plan?"
        heading="Submit your goals on our quote form."
        body="We'll review your requirements and come back with a clear scoped proposal."
        primaryLabel="Get a tailored quote"
        primaryHref="/free-quote"
      />

      <RelatedPages pageId="contact" />
    </MarketingLayout>
  );
}
