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

// ─── Form data ───────────────────────────────────────────────────────────────

const defaultValues = {
  fullName: "",
  company: "",
  email: "",
  whatsapp: "",
  preferredContactMethod: "either",
  systemType: "",
  systemTypeOther: "",
  budget: "",
  timeline: "",
  summary: "",
  consentToContact: false,
  website: "",
};

const contactMethodOptions = [
  { value: "email",   label: "Email" },
  { value: "whatsapp", label: "WhatsApp" },
  { value: "either",  label: "Either" },
];

const systemTypeOptions = [
  { value: "crm",              label: "CRM" },
  { value: "erp",              label: "ERP" },
  { value: "ecommerce",        label: "E-commerce" },
  { value: "booking",          label: "Booking platform" },
  { value: "internal_tool",    label: "Internal tool" },
  { value: "mobile_app",       label: "Mobile app" },
  { value: "website_platform", label: "Website platform" },
  { value: "automation",       label: "Automation" },
  { value: "other",            label: "Other" },
];

const budgetOptions = [
  { value: "under_5k",   label: "Simple website" },
  { value: "5k_15k",     label: "Business website" },
  { value: "15k_50k",    label: "Growth website" },
  { value: "50k_100k",   label: "Advanced platform" },
  { value: "100k_plus",  label: "E-commerce or web app" },
  { value: "not_sure",   label: "Not sure yet" },
];

const timelineOptions = [
  { value: "asap",           label: "ASAP" },
  { value: "1_2_months",     label: "1–2 months" },
  { value: "3_6_months",     label: "3–6 months" },
  { value: "6_plus_months",  label: "6+ months" },
  { value: "not_sure",       label: "Not sure yet" },
];

// ─── Shared class strings ─────────────────────────────────────────────────────

const inputCls = "h-11 w-full rounded-xl border border-cream/[0.18] bg-cream/[0.06] px-4 text-[0.93rem] text-cream placeholder:text-cream/35 transition focus:border-blue/50 focus:outline-none focus:ring-1 focus:ring-blue/20";
const textareaCls = "w-full resize-y rounded-xl border border-cream/[0.18] bg-cream/[0.06] px-4 py-3 text-[0.93rem] text-cream placeholder:text-cream/35 transition focus:border-blue/50 focus:outline-none focus:ring-1 focus:ring-blue/20 min-h-[130px]";
const labelCls = "grid gap-2 text-sm font-medium text-cream/65";

// ─── Helpers ─────────────────────────────────────────────────────────────────

function resolveContactError(error) {
  const code = error?.code || "";
  if (code === "functions/invalid-argument")   return "Please review your details and try again.";
  if (code === "functions/resource-exhausted") return "Too many requests. Please wait a moment and try again.";
  return "We could not send your request right now. Please try again in a moment.";
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function FreeQuote() {
  const page = getSeoRoute("freeQuote");
  useSeoPage("freeQuote");

  const [values, setValues] = useState(defaultValues);
  const [status, setStatus] = useState({ loading: false, error: "", success: "" });
  const submitWebsiteInquiry = useMemo(() => httpsCallable(functions, "submitWebsiteInquiry"), []);

  const handleChange = (event) => {
    const { name, type, checked, value } = event.target;
    const nextValue = type === "checkbox" ? checked : value;
    setValues((prev) => {
      const next = { ...prev, [name]: nextValue };
      if (name === "systemType" && value !== "other") next.systemTypeOther = "";
      return next;
    });
    if (status.error || status.success) setStatus({ loading: false, error: "", success: "" });
  };

  const validateForm = () => {
    const email = values.email.trim();
    const whatsapp = values.whatsapp.trim();
    const hasEmail = Boolean(email);
    const hasWhatsapp = Boolean(whatsapp);
    if (!values.fullName.trim())  return "Full name is required.";
    if (!values.company.trim())   return "Company name is required.";
    if (!hasEmail && !hasWhatsapp) return "Please provide at least one contact method: Email or WhatsApp.";
    if (hasEmail && !/\S+@\S+\.\S+/.test(email)) return "Please enter a valid email address.";
    if (hasWhatsapp && !/^[+]?[0-9()\-\s]{7,}$/.test(whatsapp)) return "Please enter a valid WhatsApp number.";
    if (values.preferredContactMethod === "email" && !hasEmail)       return "Preferred contact is Email — please provide an email address.";
    if (values.preferredContactMethod === "whatsapp" && !hasWhatsapp) return "Preferred contact is WhatsApp — please provide a WhatsApp number.";
    if (!values.systemType) return "Please select a system type.";
    if (values.systemType === "other" && !values.systemTypeOther.trim()) return "Please specify your system type.";
    if (!values.budget)   return "Please select a project type.";
    if (!values.timeline) return "Please select a timeline.";
    if (!values.summary.trim()) return "Requirements summary is required.";
    if (!values.consentToContact) return "Please confirm consent so we can contact you.";
    return "";
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus({ loading: true, error: "", success: "" });
    const validationError = validateForm();
    if (validationError) {
      setStatus({ loading: false, error: validationError, success: "" });
      return;
    }
    const payload = {
      inquiryType: "system_quote",
      fullName: values.fullName.trim(),
      email: values.email.trim(),
      phone: values.whatsapp.trim(),
      preferredContactMethod: values.preferredContactMethod,
      consentToContact: true,
      website: values.website,
      companyName: values.company.trim(),
      systemType: values.systemType,
      budgetRange: values.budget,
      timeline: values.timeline,
      requirementsSummary: values.summary.trim(),
    };
    if (values.systemType === "other") payload.systemTypeOther = values.systemTypeOther.trim();
    try {
      await submitWebsiteInquiry(payload);
      setValues(defaultValues);
      setStatus({ loading: false, error: "", success: "Thanks — we've received your request. We'll be in touch within 48 hours." });
    } catch (error) {
      setStatus({ loading: false, error: resolveContactError(error), success: "" });
    }
  };

  return (
    <MarketingLayout>
      <HeroSplitSection
        breadcrumbs={page.breadcrumbs}
        eyebrow="Start your project"
        title="See it before you commit."
        description="We build you a working demo based on your requirements. Structure and function — so you can see exactly what you're getting before we quote for the full build."
        primaryAction={{ to: "/services", label: "Review services first" }}
        secondaryAction={{ to: "/contact", label: "Contact directly" }}
        stats={[
          { value: "48hrs", label: "first response" },
          { value: "100%", label: "remote-capable" },
        ]}
        panel={{
          type: "process",
          label: "How it works",
          steps: [
            { title: "Fill in your requirements",  detail: "Tell us what you need. We'll review it within 48 hours." },
            { title: "We build a working demo",    detail: "Structure and function first — so you can see exactly what you're getting." },
            { title: "You review and decide",      detail: "Happy with the demo? We then scope and quote for the full build." },
          ],
        }}
      />

      {/* ── Form + sidebar ── */}
      <section className="reveal border-t border-cream/[0.07] py-16 sm:py-20">
        <div className="mb-12">
          <p className="mb-3 font-mono text-[0.62rem] uppercase tracking-[0.32em] text-blue/80">Project brief</p>
          <h2 className="font-sans text-3xl font-bold tracking-tight text-cream sm:text-4xl">Tell us what you need</h2>
          <p className="mt-3 max-w-xl text-sm text-cream/45">
            Fill in as much as you know. We'll review it and come back with a clear next step within 48 hours.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">

          {/* ── Form ── */}
          <form className="grid gap-5" onSubmit={handleSubmit}>

            <div className="grid gap-5 sm:grid-cols-2">
              <label className={labelCls}>
                Full name *
                <input className={inputCls} name="fullName" value={values.fullName} onChange={handleChange} required />
              </label>
              <label className={labelCls}>
                Company name *
                <input className={inputCls} name="company" value={values.company} onChange={handleChange} required />
              </label>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <label className={labelCls}>
                Email (optional)
                <input className={inputCls} type="email" name="email" value={values.email} onChange={handleChange} placeholder="you@business.co.za" />
              </label>
              <label className={labelCls}>
                WhatsApp number (optional)
                <input className={inputCls} type="tel" name="whatsapp" value={values.whatsapp} onChange={handleChange} placeholder="+27 82 123 4567" />
              </label>
            </div>

            <p className="text-xs text-cream/35">Provide at least one contact method — email or WhatsApp.</p>

            <label className={labelCls}>
              Preferred contact method *
              <select className={inputCls} name="preferredContactMethod" value={values.preferredContactMethod} onChange={handleChange} required>
                {contactMethodOptions.map((o) => (
                  <option key={o.value} value={o.value} className="bg-ink text-cream">{o.label}</option>
                ))}
              </select>
            </label>

            <div className="grid gap-5 sm:grid-cols-2">
              <label className={labelCls}>
                System type *
                <select className={inputCls} name="systemType" value={values.systemType} onChange={handleChange} required>
                  <option value="" className="bg-ink text-cream">Select system type</option>
                  {systemTypeOptions.map((o) => (
                    <option key={o.value} value={o.value} className="bg-ink text-cream">{o.label}</option>
                  ))}
                </select>
              </label>
              <label className={labelCls}>
                Project type *
                <select className={inputCls} name="budget" value={values.budget} onChange={handleChange} required>
                  <option value="" className="bg-ink text-cream">Select option</option>
                  {budgetOptions.map((o) => (
                    <option key={o.value} value={o.value} className="bg-ink text-cream">{o.label}</option>
                  ))}
                </select>
              </label>
            </div>

            {values.systemType === "other" && (
              <label className={labelCls}>
                Other system type *
                <input className={inputCls} type="text" name="systemTypeOther" value={values.systemTypeOther} onChange={handleChange} placeholder="Describe the system" required />
              </label>
            )}

            <label className={labelCls}>
              Timeline *
              <select className={inputCls} name="timeline" value={values.timeline} onChange={handleChange} required>
                <option value="" className="bg-ink text-cream">Select timeline</option>
                {timelineOptions.map((o) => (
                  <option key={o.value} value={o.value} className="bg-ink text-cream">{o.label}</option>
                ))}
              </select>
            </label>

            <label className={labelCls}>
              Requirements summary *
              <textarea
                className={textareaCls}
                name="summary"
                value={values.summary}
                onChange={handleChange}
                placeholder="Describe your goals, audience, features, and integrations."
                required
              />
            </label>

            <label className="flex items-start gap-3 rounded-xl border border-cream/[0.12] bg-cream/[0.04] px-4 py-3 text-sm text-cream/75 cursor-pointer">
              <input
                className="mt-0.5 h-4 w-4 shrink-0 accent-blue"
                type="checkbox"
                name="consentToContact"
                checked={values.consentToContact}
                onChange={handleChange}
                required
              />
              <span>I consent to Binary Baker contacting me about this enquiry.</span>
            </label>

            {/* Honeypot */}
            <label className="hidden" aria-hidden="true">
              Website
              <textarea name="website" tabIndex="-1" autoComplete="off" value={values.website} onChange={handleChange} />
            </label>

            <button
              type="submit"
              disabled={status.loading}
              className={`inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue px-5 py-3.5 text-sm font-semibold text-cream transition hover:bg-blue/90 ${status.loading ? "cursor-not-allowed opacity-70" : ""}`}
            >
              {status.loading ? "Sending…" : "Submit your project brief"}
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

          {/* ── Sidebar ── */}
          <div className="flex flex-col gap-5">
            <div className="rounded-2xl border border-cream/[0.09] bg-cream/[0.02] p-6 sm:p-7">
              <p className="mb-5 font-mono text-[0.62rem] uppercase tracking-[0.32em] text-blue/80">What to expect</p>
              <h3 className="font-sans text-xl font-bold text-cream">Demo first, full quote after</h3>
              <div className="mt-5 grid gap-4">
                {[
                  { label: "Step 1 — Working demo",  body: "We build a working demo based on your info — no polish, just structure and function so you can see the direction." },
                  { label: "Step 2 — You review it", body: "If you're happy and want to move forward, we scope the full build and send a proper quote." },
                  { label: "No surprises",           body: "The full quote only comes once you've seen what we can do. No commitment until you're ready." },
                ].map(({ label, body }) => (
                  <div key={label} className="rounded-xl border border-cream/[0.08] bg-cream/[0.03] px-4 py-4">
                    <p className="text-sm font-semibold text-cream/80">{label}</p>
                    <p className="mt-1.5 text-sm leading-relaxed text-cream/45">{body}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-cream/[0.09] bg-cream/[0.02] p-6">
              <p className="text-sm text-cream/45">
                Want to talk it through first?{" "}
                <Link className="font-semibold text-blue underline underline-offset-2 hover:text-blue/75 transition" to="/contact">
                  Contact us
                </Link>{" "}
                and we can chat before you commit to anything.
              </p>
            </div>
          </div>

        </div>
      </section>

      <CtaStrip
        variant="gradient"
        eyebrow="Not sure what you need?"
        heading="Browse our services and see what fits."
        primaryLabel="View services"
        primaryHref="/services"
      />

      <RelatedPages pageId="freeQuote" />
    </MarketingLayout>
  );
}
