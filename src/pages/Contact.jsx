import { httpsCallable } from "firebase/functions";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import HeroSplitSection from "../components/marketing/HeroSplitSection.jsx";
import MarketingLayout from "../components/MarketingLayout.jsx";
import RelatedPages from "../components/RelatedPages.jsx";
import { functions } from "../firebase.js";
import { getSeoRoute } from "../seo/routes.js";
import useSeoPage from "../seo/useSeoPage.js";
import { CtaStrip } from "../ds";

// ─── Constants ────────────────────────────────────────────────────────────────

const whatsappLink = "https://wa.me/27611011669";

// ─── Icons ───────────────────────────────────────────────────────────────────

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

const IcoChevron = ({ open }) => (
  <svg
    viewBox="0 0 20 20"
    className={`h-5 w-5 shrink-0 text-cream/40 transition-transform duration-300 ${open ? "rotate-180" : ""}`}
    fill="none"
    aria-hidden="true"
  >
    <path d="M5 7.5l5 5 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// ─── Data ─────────────────────────────────────────────────────────────────────

const contactChannels = [
  {
    title: "Email",
    detail: "Best for detailed requirements, documents, and project context.",
    actionLabel: "bradley@binarybaker.co.za",
    actionHref: "mailto:bradley@binarybaker.co.za",
    Icon: IcoMail,
    accent: {
      border: "border-blue/20",
      bg: "bg-blue/[0.07]",
      text: "text-blue",
      hover: "hover:border-blue/35",
    },
  },
  {
    title: "WhatsApp",
    detail: "Best for quick coordination and short project clarifications.",
    actionLabel: "+27 61 101 1669",
    actionHref: whatsappLink,
    Icon: IcoWhatsApp,
    accent: {
      border: "border-emerald-500/20",
      bg: "bg-emerald-500/[0.07]",
      text: "text-emerald-400",
      hover: "hover:border-emerald-500/35",
    },
  },
];

const faqItems = [
  {
    question: "How long does a typical project take?",
    answer:
      "It depends on scope, but most website and design projects land between 1–4 weeks. Custom software and portals can take 4–10 weeks. We give a realistic timeline in the quote before we start — not a stretch goal.",
  },
  {
    question: "What does your process look like from day one?",
    answer:
      "Discovery call or form, then a full scope within 48 hours. Once approved we set up a staging environment and work in stages — you see progress throughout, not at the end.",
  },
  {
    question: "Do you work with early-stage businesses?",
    answer:
      "Yes. We've built for businesses ranging from pre-launch startups to established operations. The main requirement is that you know the problem you're trying to solve — we help figure out the right solution.",
  },
  {
    question: "Can I hire you for just design or just development?",
    answer:
      "Absolutely. All five service areas can be scoped independently. Graphic design, SEO, mobile apps, websites, and custom software each have their own quote and delivery path.",
  },
  {
    question: "Do you offer ongoing support or maintenance?",
    answer:
      "Yes — through our website maintenance service. We offer structured plans for businesses that need regular updates, technical health checks, and priority response.",
  },
  {
    question: "What happens to all the files when the project ends?",
    answer:
      "Everything transfers to you — source files, repositories, design files, domain credentials. You own 100% of what we built. There's no lock-in, no ongoing licence fee, no access wall.",
  },
];

// ─── Form state & logic ───────────────────────────────────────────────────────

const defaultValues = {
  name: "",
  email: "",
  whatsapp: "",
  subject: "",
  message: "",
  consent: false,
  website: "",
};

const inputCls =
  "h-11 w-full rounded-xl border border-cream/[0.18] bg-cream/[0.06] px-4 text-[0.93rem] text-cream placeholder:text-cream/35 transition focus:border-blue/50 focus:outline-none focus:ring-1 focus:ring-blue/20";
const textareaCls =
  "w-full resize-y rounded-xl border border-cream/[0.18] bg-cream/[0.06] px-4 py-3 text-[0.93rem] text-cream placeholder:text-cream/35 transition focus:border-blue/50 focus:outline-none focus:ring-1 focus:ring-blue/20 min-h-[140px]";
const labelCls = "grid gap-2 text-sm font-medium text-cream/65";

function resolveError(error) {
  const code = error?.code || "";
  if (code === "functions/invalid-argument") return "Please review your details and try again.";
  if (code === "functions/resource-exhausted") return "Too many requests. Please wait a moment and try again.";
  return "We could not send your message right now. Please try again in a moment.";
}

// ─── FAQ accordion item ───────────────────────────────────────────────────────

function FaqItem({ question, answer }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-cream/[0.07] last:border-0">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-4 py-5 text-left"
      >
        <span
          className={`text-[0.95rem] font-semibold transition-colors duration-200 ${
            open ? "text-blue" : "text-cream"
          }`}
        >
          {question}
        </span>
        <IcoChevron open={open} />
      </button>
      <div
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden"><p className="pb-5 text-sm leading-relaxed text-cream/55">{answer}</p></div>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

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
      inquiryType: "general_enquiry",
      fullName: values.name.trim(),
      email: values.email.trim(),
      phone: values.whatsapp.trim(),
      subject: values.subject.trim(),
      message: values.message.trim(),
      consentToContact: true,
      website: values.website,
    };

    try {
      await submitInquiry(payload);
      setValues(defaultValues);
      setStatus({ loading: false, error: "", success: "Message sent — we'll be back within 48 hours." });
    } catch (error) {
      setStatus({ loading: false, error: resolveError(error), success: "" });
    }
  };

  return (
    <MarketingLayout>

      {/* ── Hero ── */}
      <HeroSplitSection eyebrow="A direct connection" title="Let's talk about your idea." description="A question, a rough sketch or a project ready to go. Send me a note and we'll work out a sensible next step." />

      {/* ── Contact form + sidebar ── */}
      <section id="contact-form" className="reveal border-t border-cream/[0.07] py-16 sm:py-20">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.85fr)]">

          {/* Left — Form */}
          <div>
            <div className="mb-10">
              <p className="mb-3 font-mono text-[0.62rem] uppercase tracking-[0.32em] text-blue/80">Send a message</p>
              <h2 className="font-sans text-3xl font-bold tracking-tight text-cream sm:text-4xl">
                We'd like to hear from you
              </h2>
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-cream/45">
                Use this form for design, SEO, mobile app, website, and custom software enquiries,
                or just to introduce yourself. For a detailed quote, use the{" "}
                <Link
                  className="font-semibold text-cream/70 underline underline-offset-2 transition hover:text-cream"
                  to="/free-quote"
                >
                  quote form
                </Link>
                .
              </p>
            </div>

            {status.success ? (
              <div className="flex flex-col items-center gap-4 rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.06] px-8 py-12 text-center">
                <div className="inline-flex h-14 w-14 items-center justify-center rounded-full border border-emerald-500/30 bg-emerald-500/[0.10]">
                  <svg viewBox="0 0 24 24" className="h-7 w-7 text-emerald-400" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <p role="status" className="text-lg font-semibold text-cream">{status.success}</p>
                <p className="text-sm text-cream/45">We respond with a clear next step — not a generic reply.</p>
                <button
                  type="button"
                  onClick={() => setStatus({ loading: false, error: "", success: "" })}
                  className="mt-2 text-sm font-semibold text-blue transition hover:text-blue/75"
                >
                  Send another message
                </button>
              </div>
            ) : (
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
                      placeholder="e.g. Website quote, quick question…"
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

                {/* Honeypot */}
                <label className="hidden" aria-hidden="true">
                  Website
                  <textarea name="website" tabIndex="-1" autoComplete="off" value={values.website} onChange={handleChange} />
                </label>

                <button
                  type="submit"
                  disabled={status.loading}
                  className={`inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue px-5 py-3.5 text-sm font-semibold text-cream transition hover:bg-blue/90 ${
                    status.loading ? "cursor-not-allowed opacity-70" : ""
                  }`}
                >
                  {status.loading ? (
                    <>
                      <span className="inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-cream/30 border-t-cream" aria-hidden="true" />
                      Sending…
                    </>
                  ) : (
                    "Send Message"
                  )}
                </button>

                {status.error && (
                  <p role="alert" className="rounded-xl border border-red-400/30 bg-red-900/15 px-4 py-3 text-sm text-red-300">
                    {status.error}
                  </p>
                )}
              </form>
            )}
          </div>

          {/* Right — Contact info sidebar */}
          <div className="flex flex-col gap-5 lg:pt-[88px]">

            {/* Direct channels */}
            <div className="rounded-2xl border border-cream/[0.09] bg-cream/[0.02] p-6">
              <p className="mb-5 font-mono text-[0.62rem] uppercase tracking-[0.32em] text-blue/80">
                Other ways to reach us
              </p>
              <div className="grid gap-3">
                {contactChannels.map((ch) => (
                  <a
                    key={ch.title}
                    href={ch.actionHref}
                    className={`flex items-center gap-4 rounded-xl border border-cream/[0.08] bg-cream/[0.03] px-4 py-3.5 transition duration-200 ${ch.accent.hover} hover:bg-cream/[0.05]`}
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${ch.accent.border} ${ch.accent.bg} ${ch.accent.text}`}
                    >
                      <ch.Icon />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-cream/85">{ch.title}</p>
                      <p className="truncate font-mono text-[0.68rem] text-cream/40">{ch.actionLabel}</p>
                      <p className="mt-0.5 text-[0.72rem] text-cream/35">{ch.detail}</p>
                    </div>
                  </a>
                ))}
              </div>
              <p className="mt-4 font-mono text-[0.62rem] text-cream/25">
                We reply within 48 hours.
              </p>
            </div>

            {/* What happens next */}
            <div className="rounded-2xl border border-cream/[0.09] bg-cream/[0.02] p-6">
              <p className="mb-4 font-mono text-[0.62rem] uppercase tracking-[0.32em] text-blue/80">
                What happens next
              </p>
              <div className="space-y-3">
                {[
                  { num: "01", text: "We read your message within 48 hours." },
                  { num: "02", text: "We reply with a clear, practical next step — not a generic response." },
                  { num: "03", text: "If your project fits, we set up a short call or send a scoped quote." },
                ].map(({ num, text }) => (
                  <div key={num} className="flex items-start gap-3">
                    <span className="mt-0.5 font-mono text-[0.58rem] font-bold text-blue/50">{num}</span>
                    <p className="text-sm leading-relaxed text-cream/50">{text}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Availability badge */}
            <div className="flex items-center gap-3 rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.04] px-5 py-4">
              <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-emerald-400" aria-hidden="true" />
              <p className="text-sm text-emerald-400/80">
                Currently accepting new projects
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── FAQ — 2-column accordion ── */}
      <section className="reveal border-t border-cream/[0.07] py-16 sm:py-20">
        <div className="mb-12">
          <p className="mb-3 font-mono text-[0.62rem] uppercase tracking-[0.32em] text-blue/80">FAQ</p>
          <h2 className="font-sans text-3xl font-bold tracking-tight text-cream sm:text-4xl">
            Common questions
          </h2>
        </div>

        <div className="grid gap-x-12 gap-y-0 lg:grid-cols-2">
          {/* Column 1 */}
          <div className="divide-y divide-cream/[0.07]">
            {faqItems.slice(0, 3).map((item) => (
              <FaqItem key={item.question} {...item} />
            ))}
          </div>
          {/* Column 2 */}
          <div className="divide-y divide-cream/[0.07]">
            {faqItems.slice(3).map((item) => (
              <FaqItem key={item.question} {...item} />
            ))}
          </div>
        </div>
      </section>

      <CtaStrip
        variant="gradient"
        eyebrow="Still not sure?"
        heading="Just send us a message."
        body="No pressure. If we're not the right fit we'll tell you straight — and point you in the right direction."
        primaryLabel="Send a message"
        primaryHref="#contact-form"
        secondaryLabel="See our work first"
        secondaryHref="/portfolio"
      />

      <RelatedPages pageId="contact" />
    </MarketingLayout>
  );
}
