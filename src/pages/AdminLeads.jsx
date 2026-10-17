import { doc, serverTimestamp, updateDoc } from "firebase/firestore";
import { useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { db } from "../firebase.js";
import {
  buttonPrimary,
  cardBase,
  inputBase,
  labelBase,
  pillBase,
  textareaBase
} from "./adminData";

const leadStatuses = ["new", "in_review", "replied", "closed"];
const inquiryTypes = ["system_quote", "general_enquiry", "support"];
const contactMethods = ["email", "phone", "whatsapp"];
const budgetRangeLabels = {
  under_5k: "Lite - Showcase",
  "5k_15k": "Starter - Business",
  "15k_50k": "Business - Growth",
  "50k_100k": "Advanced - Authority",
  "100k_plus": "E-Commerce or Custom Web App",
  not_sure: "Not sure yet"
};

const statusStyles = {
  new: "bg-blue/[0.15] text-blue",
  in_review: "bg-violet/[0.15] text-violet",
  replied: "bg-emerald-500/[0.15] text-emerald-400",
  closed: "bg-cream/[0.08] text-cream/40"
};

const statusDotColors = {
  new: "bg-blue",
  in_review: "bg-violet",
  replied: "bg-emerald-400",
  closed: "bg-cream/30"
};

const typeColors = {
  system_quote: "bg-amber-500/[0.12] text-amber-400",
  general_enquiry: "bg-cream/[0.08] text-cream/50",
  support: "bg-rose-500/[0.12] text-rose-400"
};

const formatLabel = (value) =>
  String(value || "")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());

const formatTimestamp = (value) => {
  if (!value) return "Unknown";
  if (typeof value?.toDate === "function") return value.toDate().toLocaleString();
  if (typeof value?.seconds === "number") return new Date(value.seconds * 1000).toLocaleString();
  const parsed = new Date(value);
  if (!Number.isNaN(parsed.getTime())) return parsed.toLocaleString();
  return "Unknown";
};

const resolveMessage = (lead) => {
  if (lead.inquiryType === "system_quote") return lead.requirementsSummary || "";
  return lead.message || "";
};

const resolveStatus = (value) =>
  leadStatuses.includes(value) ? value : "new";

const formatBudgetRange = (value) =>
  budgetRangeLabels[value] || formatLabel(value || "not specified");

const countByStatus = (leads) =>
  leadStatuses.reduce((acc, s) => {
    acc[s] = leads.filter((l) => resolveStatus(l.status) === s).length;
    return acc;
  }, {});

export default function AdminLeads() {
  const { inquiries = [], orgId } = useOutletContext();
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [drafts, setDrafts] = useState({});
  const [savingId, setSavingId] = useState("");
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  const filteredInquiries = useMemo(() => {
    return inquiries.filter((lead) => {
      const typeMatches = typeFilter === "all" || lead.inquiryType === typeFilter;
      const statusMatches = statusFilter === "all" || resolveStatus(lead.status) === statusFilter;
      return typeMatches && statusMatches;
    });
  }, [inquiries, statusFilter, typeFilter]);

  const counts = useMemo(() => countByStatus(inquiries), [inquiries]);

  const getDraft = (lead) =>
    drafts[lead.id] || {
      status: resolveStatus(lead.status),
      adminNotes: lead.adminNotes || "",
      fullName: lead.fullName || "",
      companyName: lead.companyName || "",
      email: lead.email || "",
      phone: lead.phone || "",
      preferredContactMethod: lead.preferredContactMethod || "email",
      message: resolveMessage(lead),
      budgetRange: lead.budgetRange || "",
      timeline: lead.timeline || "",
    };

  const updateDraft = (leadId, patch) =>
    setDrafts((prev) => ({
      ...prev,
      [leadId]: { ...(prev[leadId] || getDraft(inquiries.find((l) => l.id === leadId) || {})), ...patch }
    }));

  const handleSave = async (lead) => {
    if (!orgId) {
      setFeedback({ type: "error", message: "Assign this user to an org to manage leads." });
      return;
    }
    const draft = getDraft(lead);
    setSavingId(lead.id);
    setFeedback({ type: "", message: "" });
    try {
      const patch = {
        status: resolveStatus(draft.status),
        adminNotes: String(draft.adminNotes || "").trim(),
        fullName: String(draft.fullName || "").trim(),
        companyName: String(draft.companyName || "").trim(),
        email: String(draft.email || "").trim().toLowerCase(),
        phone: String(draft.phone || "").trim(),
        preferredContactMethod: draft.preferredContactMethod || "email",
        updatedAt: serverTimestamp()
      };
      if (lead.inquiryType === "system_quote") {
        patch.requirementsSummary = String(draft.message || "").trim();
        if (draft.budgetRange) patch.budgetRange = draft.budgetRange;
        if (draft.timeline) patch.timeline = draft.timeline;
      } else {
        patch.message = String(draft.message || "").trim();
      }
      await updateDoc(doc(db, "orgs", orgId, "inquiries", lead.id), patch);
      setFeedback({ type: "success", message: `Lead saved.` });
    } catch {
      setFeedback({ type: "error", message: "Failed to save lead." });
    } finally {
      setSavingId("");
    }
  };

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-cream/[0.07] pb-6">
        <div>
          <p className="font-mono text-[0.65rem] uppercase tracking-[0.3em] text-blue">Pipeline</p>
          <h1 className="mt-1 font-serif text-3xl text-cream">Leads</h1>
          <p className="mt-1.5 text-sm text-cream/45">
            Review inbound requests, update status, and capture internal notes.
          </p>
        </div>
        <span className="rounded-full bg-cream/[0.06] px-3 py-1 text-xs font-semibold text-cream/40">
          {inquiries.length} total
        </span>
      </div>

      {/* Status summary tiles */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {leadStatuses.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setStatusFilter(statusFilter === s ? "all" : s)}
            className={`rounded-xl border px-4 py-3 text-left transition ${
              statusFilter === s
                ? "border-blue/40 bg-blue/[0.1]"
                : "border-cream/[0.09] bg-cream/[0.03] hover:bg-cream/[0.06]"
            }`}
          >
            <div className="flex items-center gap-2">
              <span className={`h-2 w-2 rounded-full ${statusDotColors[s]}`} />
              <span className="font-mono text-[0.6rem] uppercase tracking-[0.15em] text-cream/40">
                {formatLabel(s)}
              </span>
            </div>
            <p className={`mt-2 text-2xl font-semibold ${statusFilter === s ? "text-blue" : "text-cream"}`}>
              {counts[s] || 0}
            </p>
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className={cardBase}>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={labelBase}>
            Inquiry type
            <select
              className={inputBase}
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="all">All types</option>
              {inquiryTypes.map((t) => (
                <option key={t} value={t}>{formatLabel(t)}</option>
              ))}
            </select>
          </label>
          <label className={labelBase}>
            Status
            <select
              className={inputBase}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All statuses</option>
              {leadStatuses.map((s) => (
                <option key={s} value={s}>{formatLabel(s)}</option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {/* Feedback banner */}
      {feedback.message && (
        <p
          className={`rounded-xl px-4 py-3 text-sm ${
            feedback.type === "error"
              ? "border border-rose-500/30 bg-rose-500/[0.08] text-rose-400"
              : "border border-emerald-500/30 bg-emerald-500/[0.08] text-emerald-400"
          }`}
        >
          {feedback.message}
        </p>
      )}

      {/* Lead cards */}
      <div className="grid gap-5">
        {filteredInquiries.length === 0 && (
          <div className={cardBase}>
            <p className="text-sm text-cream/40">No leads found for the current filters.</p>
          </div>
        )}

        {filteredInquiries.map((lead) => {
          const draft = getDraft(lead);
          const status = resolveStatus(draft.status);
          return (
            <article key={lead.id} className={cardBase}>
              {/* Lead header — read-only badges + submitted date */}
              <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-[0.58rem] uppercase tracking-[0.2em] text-cream/30">
                    Submitted {formatTimestamp(lead.submittedAt || lead.createdAt)}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`${pillBase} ${typeColors[lead.inquiryType] || "bg-cream/[0.08] text-cream/50"}`}>
                    {formatLabel(lead.inquiryType || "enquiry")}
                  </span>
                  <span className={`${pillBase} ${statusStyles[status]}`}>
                    {formatLabel(status)}
                  </span>
                </div>
              </div>

              {/* Editable contact fields */}
              <div className="grid gap-4 sm:grid-cols-2">
                <label className={labelBase}>
                  Full name
                  <input
                    className={inputBase}
                    value={draft.fullName}
                    onChange={(e) => updateDraft(lead.id, { fullName: e.target.value })}
                    placeholder="Contact name"
                  />
                </label>
                <label className={labelBase}>
                  Company
                  <input
                    className={inputBase}
                    value={draft.companyName}
                    onChange={(e) => updateDraft(lead.id, { companyName: e.target.value })}
                    placeholder="Company name"
                  />
                </label>
                <label className={labelBase}>
                  Email
                  <input
                    className={inputBase}
                    type="email"
                    value={draft.email}
                    onChange={(e) => updateDraft(lead.id, { email: e.target.value })}
                    placeholder="email@example.com"
                  />
                </label>
                <label className={labelBase}>
                  Phone
                  <input
                    className={inputBase}
                    value={draft.phone}
                    onChange={(e) => updateDraft(lead.id, { phone: e.target.value })}
                    placeholder="+27 …"
                  />
                </label>
                <label className={labelBase}>
                  Preferred contact method
                  <select
                    className={inputBase}
                    value={draft.preferredContactMethod}
                    onChange={(e) => updateDraft(lead.id, { preferredContactMethod: e.target.value })}
                  >
                    {contactMethods.map((m) => (
                      <option key={m} value={m}>{formatLabel(m)}</option>
                    ))}
                  </select>
                </label>
                <label className={labelBase}>
                  Status
                  <select
                    className={inputBase}
                    value={status}
                    onChange={(e) => updateDraft(lead.id, { status: e.target.value })}
                  >
                    {leadStatuses.map((s) => (
                      <option key={s} value={s}>{formatLabel(s)}</option>
                    ))}
                  </select>
                </label>
              </div>

              {/* Budget + timeline for quotes */}
              {lead.inquiryType === "system_quote" && (
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <label className={labelBase}>
                    Budget range
                    <select
                      className={inputBase}
                      value={draft.budgetRange}
                      onChange={(e) => updateDraft(lead.id, { budgetRange: e.target.value })}
                    >
                      <option value="">Not specified</option>
                      {Object.entries(budgetRangeLabels).map(([k, v]) => (
                        <option key={k} value={k}>{v}</option>
                      ))}
                    </select>
                  </label>
                  <label className={labelBase}>
                    Timeline
                    <input
                      className={inputBase}
                      value={draft.timeline}
                      onChange={(e) => updateDraft(lead.id, { timeline: e.target.value })}
                      placeholder="ASAP / 1–3 months…"
                    />
                  </label>
                </div>
              )}

              {/* Message / requirements */}
              <div className="mt-4 grid gap-4 lg:grid-cols-2">
                <label className={labelBase}>
                  {lead.inquiryType === "system_quote" ? "Requirements" : "Message"}
                  <textarea
                    className={`${textareaBase} min-h-[96px]`}
                    value={draft.message}
                    onChange={(e) => updateDraft(lead.id, { message: e.target.value })}
                    placeholder="What did the client write?"
                  />
                </label>
                <label className={labelBase}>
                  Internal notes
                  <textarea
                    className={`${textareaBase} min-h-[96px]`}
                    value={draft.adminNotes || ""}
                    onChange={(e) => updateDraft(lead.id, { adminNotes: e.target.value })}
                    placeholder="Follow-up notes, next actions, owner."
                  />
                </label>
              </div>

              <div className="mt-4">
                <button
                  className={`${buttonPrimary} ${savingId === lead.id ? "cursor-not-allowed opacity-60" : ""}`}
                  type="button"
                  disabled={savingId === lead.id}
                  onClick={() => handleSave(lead)}
                >
                  {savingId === lead.id ? "Saving…" : "Save changes"}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
