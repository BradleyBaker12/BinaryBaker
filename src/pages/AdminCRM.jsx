import { useMemo, useState } from "react";
import { addDoc, collection, doc, serverTimestamp, updateDoc } from "firebase/firestore";
import { Link, useOutletContext } from "react-router-dom";
import Dialog from "../components/Dialog.jsx";
import { db } from "../firebase.js";
import {
  buttonGhost,
  buttonPrimary,
  buttonSubtle,
  cardBase,
  crmStageStyles,
  crmStages,
  inputBase,
  labelBase,
  pillBase,
  rowCard,
  textareaBase
} from "./adminData";

const formatLabel = (v) =>
  String(v || "").replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

const formatTimestamp = (v) => {
  if (!v) return "Unknown";
  if (typeof v?.toDate === "function") return v.toDate().toLocaleDateString();
  if (typeof v?.seconds === "number") return new Date(v.seconds * 1000).toLocaleDateString();
  return "Unknown";
};

const resolveStage = (inq) => {
  if (inq.pipelineStage && crmStages.includes(inq.pipelineStage)) return inq.pipelineStage;
  const map = { new: "New Lead", in_review: "Qualified", replied: "Proposal Sent", closed: "Lost" };
  return map[inq.status] || "New Lead";
};

export default function AdminCRM() {
  const { inquiries = [], orgId } = useOutletContext();
  const [stageFilter, setStageFilter] = useState("all");
  const [selectedLead, setSelectedLead] = useState(null);
  const [stageDraft, setStageDraft] = useState("");
  const [notesDraft, setNotesDraft] = useState("");
  const [saving, setSaving] = useState(false);
  const [converting, setConverting] = useState(false);
  const [convertedId, setConvertedId] = useState(null);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  const pipeline = useMemo(
    () => inquiries.map((inq) => ({ ...inq, _stage: resolveStage(inq) })),
    [inquiries]
  );

  const filtered = useMemo(
    () => (stageFilter === "all" ? pipeline : pipeline.filter((l) => l._stage === stageFilter)),
    [pipeline, stageFilter]
  );

  const stageCounts = useMemo(
    () =>
      crmStages.reduce((acc, s) => {
        acc[s] = pipeline.filter((l) => l._stage === s).length;
        return acc;
      }, {}),
    [pipeline]
  );

  const openLead = (lead) => {
    setSelectedLead(lead);
    setStageDraft(lead._stage);
    setNotesDraft(lead.adminNotes || "");
    setConvertedId(lead.convertedClientId || null);
    setFeedback({ type: "", message: "" });
  };

  const closeLead = () => {
    setSelectedLead(null);
    setStageDraft("");
    setNotesDraft("");
    setConvertedId(null);
  };

  const handleSaveStage = async () => {
    if (!selectedLead || !orgId) return;
    setSaving(true);
    try {
      await updateDoc(doc(db, "orgs", orgId, "inquiries", selectedLead.id), {
        pipelineStage: stageDraft,
        adminNotes: notesDraft.trim(),
        updatedAt: serverTimestamp()
      });
      setFeedback({ type: "success", message: "Lead updated." });
    } catch {
      setFeedback({ type: "error", message: "Failed to save." });
    } finally {
      setSaving(false);
    }
  };

  const handleConvert = async () => {
    if (!selectedLead || !orgId || convertedId) return;
    setConverting(true);
    try {
      const clientRef = await addDoc(collection(db, "orgs", orgId, "clients"), {
        name: selectedLead.fullName || "Unknown",
        companyName: selectedLead.companyName || "",
        emails: selectedLead.email ? [selectedLead.email] : [],
        phone: selectedLead.phone || "",
        status: "active",
        sourceInquiryId: selectedLead.id,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      await updateDoc(doc(db, "orgs", orgId, "inquiries", selectedLead.id), {
        pipelineStage: "Won",
        convertedClientId: clientRef.id,
        updatedAt: serverTimestamp()
      });
      setConvertedId(clientRef.id);
      setStageDraft("Won");
      setFeedback({
        type: "success",
        message: `${selectedLead.fullName || "Lead"} converted to client.`
      });
    } catch {
      setFeedback({ type: "error", message: "Failed to convert lead." });
    } finally {
      setConverting(false);
    }
  };

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="border-b border-cream/[0.07] pb-6">
        <p className="font-mono text-[0.65rem] uppercase tracking-[0.3em] text-blue">Pipeline</p>
        <h1 className="mt-1 font-serif text-3xl text-cream">CRM lead pipeline</h1>
        <p className="mt-1.5 text-sm text-cream/45">
          Move prospects through your pipeline and convert them to clients.
        </p>
      </div>

      {/* Stage summary */}
      <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {crmStages.map((stage) => (
          <button
            key={stage}
            type="button"
            onClick={() => setStageFilter(stageFilter === stage ? "all" : stage)}
            className={`rounded-xl border p-3 text-left transition ${
              stageFilter === stage
                ? "border-blue/40 bg-blue/[0.12]"
                : "border-cream/[0.08] bg-cream/[0.03] hover:bg-cream/[0.06]"
            }`}
          >
            <p className="font-mono text-[0.58rem] uppercase tracking-[0.18em] text-cream/35">
              {stage}
            </p>
            <p
              className={`mt-1.5 text-2xl font-semibold ${
                stageFilter === stage ? "text-blue" : "text-cream/80"
              }`}
            >
              {stageCounts[stage]}
            </p>
          </button>
        ))}
      </div>

      {/* Filter bar */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setStageFilter("all")}
          className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
            stageFilter === "all"
              ? "bg-cream/[0.12] text-cream"
              : "text-cream/40 hover:bg-cream/[0.06] hover:text-cream"
          }`}
        >
          All ({pipeline.length})
        </button>
        {crmStages.map((stage) => (
          <button
            key={stage}
            type="button"
            onClick={() => setStageFilter(stage)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
              stageFilter === stage
                ? "bg-cream/[0.12] text-cream"
                : "text-cream/40 hover:bg-cream/[0.06] hover:text-cream"
            }`}
          >
            {stage} ({stageCounts[stage]})
          </button>
        ))}
      </div>

      {/* Lead list */}
      <div className="grid gap-3">
        {filtered.length === 0 && (
          <div className={cardBase}>
            <p className="text-sm text-cream/40">No leads in this stage.</p>
          </div>
        )}
        {filtered.map((lead) => (
          <article key={lead.id} className={rowCard}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="font-semibold text-cream">
                  {lead.fullName || "Unknown contact"}
                </h3>
                <p className="mt-0.5 text-sm text-cream/45">
                  {lead.companyName || "No company"} · {formatLabel(lead.inquiryType)} ·{" "}
                  {formatTimestamp(lead.submittedAt || lead.createdAt)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button className={buttonSubtle} type="button" onClick={() => openLead(lead)}>
                  Open
                </button>
                <span
                  className={`${pillBase} ${crmStageStyles[lead._stage] || "bg-cream/10 text-cream/60"}`}
                >
                  {lead._stage}
                </span>
              </div>
            </div>
            {lead.convertedClientId && (
              <p className="mt-2 text-xs text-emerald-400">
                Converted ·{" "}
                <Link className="underline underline-offset-2" to="/admin/clients">
                  View clients
                </Link>
              </p>
            )}
          </article>
        ))}
      </div>

      {/* Lead detail dialog */}
      <Dialog
        open={Boolean(selectedLead)}
        title={selectedLead?.fullName || "Lead detail"}
        onClose={closeLead}
      >
        {selectedLead && (
          <div className="grid gap-5">
            <div className="grid gap-2 text-sm text-cream/60">
              <p>
                <span className="font-semibold text-cream/80">Email:</span>{" "}
                <a
                  className="underline underline-offset-2"
                  href={`mailto:${selectedLead.email}`}
                >
                  {selectedLead.email || "N/A"}
                </a>
              </p>
              <p>
                <span className="font-semibold text-cream/80">Phone:</span>{" "}
                {selectedLead.phone || "N/A"}
              </p>
              <p>
                <span className="font-semibold text-cream/80">Company:</span>{" "}
                {selectedLead.companyName || "None"}
              </p>
              <p>
                <span className="font-semibold text-cream/80">Type:</span>{" "}
                {formatLabel(selectedLead.inquiryType)}
              </p>
              <p>
                <span className="font-semibold text-cream/80">Submitted:</span>{" "}
                {formatTimestamp(selectedLead.submittedAt || selectedLead.createdAt)}
              </p>
            </div>

            {(selectedLead.requirementsSummary || selectedLead.message) && (
              <div className="rounded-xl border border-cream/[0.1] bg-cream/[0.04] px-4 py-3 text-sm text-cream/65">
                {selectedLead.requirementsSummary || selectedLead.message}
              </div>
            )}

            {feedback.message && (
              <p
                className={`rounded-xl px-3 py-2 text-sm ${
                  feedback.type === "error"
                    ? "border border-rose-500/30 bg-rose-500/[0.08] text-rose-400"
                    : "border border-emerald-500/30 bg-emerald-500/[0.08] text-emerald-400"
                }`}
              >
                {feedback.message}
              </p>
            )}

            <label className={labelBase}>
              Pipeline stage
              <select
                className={inputBase}
                value={stageDraft}
                onChange={(e) => setStageDraft(e.target.value)}
              >
                {crmStages.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </label>

            <label className={labelBase}>
              Internal notes
              <textarea
                className={textareaBase}
                value={notesDraft}
                onChange={(e) => setNotesDraft(e.target.value)}
                placeholder="Follow-up actions, next steps, owner…"
              />
            </label>

            <div className="flex flex-wrap gap-3">
              <button
                className={`${buttonPrimary} ${saving ? "cursor-not-allowed opacity-60" : ""}`}
                type="button"
                disabled={saving}
                onClick={handleSaveStage}
              >
                {saving ? "Saving…" : "Save updates"}
              </button>
              {!convertedId ? (
                <button
                  className={`${buttonGhost} ${converting ? "cursor-not-allowed opacity-60" : ""}`}
                  type="button"
                  disabled={converting}
                  onClick={handleConvert}
                >
                  {converting ? "Converting…" : "Convert to client"}
                </button>
              ) : (
                <Link className={buttonGhost} to="/admin/clients">
                  View in Clients
                </Link>
              )}
              <button className={buttonGhost} type="button" onClick={closeLead}>
                Close
              </button>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
