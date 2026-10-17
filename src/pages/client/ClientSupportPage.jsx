import { useState } from "react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "../../firebase.js";
import { SectionHeading, fmtDate, useClientPortalPage } from "../clientPortalShared.jsx";
import { cardBase, pillBase } from "../../styles/uiTokens.js";

const ticketStatusStyles = {
  Open: "bg-blue/[0.10] text-blue",
  "In Progress": "bg-orange/[0.10] text-orange",
  Waiting: "bg-amber-100 text-amber-700",
  Resolved: "bg-emerald-100 text-emerald-700"
};

const priorityStyles = {
  Low: "bg-charcoal/[0.06] text-charcoal/55",
  Medium: "bg-amber-100 text-amber-700",
  High: "bg-rose-100 text-rose-600"
};

const CATEGORIES = ["General", "Question", "Change Request", "Bug"];
const PRIORITIES = ["Low", "Medium", "High"];

function TicketForm({ clientId, orgId, onSubmitted }) {
  const [form, setForm] = useState({ subject: "", category: "General", priority: "Low", description: "" });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.subject.trim() || !form.description.trim()) {
      setError("Subject and description are required.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await addDoc(collection(db, "orgs", orgId, "clients", clientId, "supportTickets"), {
        ...form,
        status: "Open",
        createdAt: serverTimestamp()
      });
      setForm({ subject: "", category: "General", priority: "Low", description: "" });
      onSubmitted();
    } catch (err) {
      console.error("Failed to submit ticket:", err);
      setError("Submission failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="subject" className="mb-1.5 block text-sm font-medium text-charcoal/70">
          Subject
        </label>
        <input
          id="subject"
          name="subject"
          type="text"
          value={form.subject}
          onChange={handleChange}
          placeholder="Brief description of your issue"
          className="w-full rounded-xl border border-charcoal/[0.15] bg-white px-4 py-2.5 text-sm text-charcoal placeholder:text-charcoal/30 focus:border-blue/50 focus:outline-none focus:ring-2 focus:ring-blue/10"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="category" className="mb-1.5 block text-sm font-medium text-charcoal/70">
            Category
          </label>
          <select
            id="category"
            name="category"
            value={form.category}
            onChange={handleChange}
            className="w-full rounded-xl border border-charcoal/[0.15] bg-white px-4 py-2.5 text-sm text-charcoal focus:border-blue/50 focus:outline-none focus:ring-2 focus:ring-blue/10"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="priority" className="mb-1.5 block text-sm font-medium text-charcoal/70">
            Priority
          </label>
          <select
            id="priority"
            name="priority"
            value={form.priority}
            onChange={handleChange}
            className="w-full rounded-xl border border-charcoal/[0.15] bg-white px-4 py-2.5 text-sm text-charcoal focus:border-blue/50 focus:outline-none focus:ring-2 focus:ring-blue/10"
          >
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="description" className="mb-1.5 block text-sm font-medium text-charcoal/70">
          Description
        </label>
        <textarea
          id="description"
          name="description"
          value={form.description}
          onChange={handleChange}
          rows={5}
          placeholder="Describe the issue or question in detail…"
          className="w-full resize-none rounded-xl border border-charcoal/[0.15] bg-white px-4 py-2.5 text-sm text-charcoal placeholder:text-charcoal/30 focus:border-blue/50 focus:outline-none focus:ring-2 focus:ring-blue/10"
        />
      </div>

      {error && (
        <p className="text-sm text-rose-600">{error}</p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex items-center gap-2 rounded-xl bg-blue px-5 py-2.5 text-sm font-semibold text-white shadow-soft transition hover:bg-blue/90 active:scale-[0.97] disabled:opacity-50"
      >
        {submitting ? "Submitting…" : "Submit ticket"}
      </button>
    </form>
  );
}

function TicketsTable({ tickets }) {
  if (tickets.length === 0) {
    return (
      <p className="text-sm text-charcoal/40">No support tickets yet.</p>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-charcoal/[0.08] bg-white shadow-soft">
      <table className="min-w-full text-sm">
        <thead>
          <tr className="border-b border-charcoal/[0.07] bg-sandDeep">
            <th className="px-4 py-3 text-left font-mono text-[0.6rem] uppercase tracking-[0.16em] text-charcoal/40">
              Ticket
            </th>
            <th className="px-4 py-3 text-left font-mono text-[0.6rem] uppercase tracking-[0.16em] text-charcoal/40">
              Category
            </th>
            <th className="px-4 py-3 text-left font-mono text-[0.6rem] uppercase tracking-[0.16em] text-charcoal/40">
              Status
            </th>
            <th className="px-4 py-3 text-left font-mono text-[0.6rem] uppercase tracking-[0.16em] text-charcoal/40">
              Priority
            </th>
            <th className="px-4 py-3 text-left font-mono text-[0.6rem] uppercase tracking-[0.16em] text-charcoal/40">
              Date
            </th>
          </tr>
        </thead>
        <tbody>
          {tickets.map((ticket, i) => (
            <tr
              key={ticket.id}
              className="border-t border-charcoal/[0.06] transition-colors hover:bg-sandDeep/60"
            >
              <td className="px-4 py-3 align-top">
                <p className="font-semibold text-charcoal">
                  #{String(i + 1).padStart(3, "0")} — {ticket.subject}
                </p>
                {ticket.description && (
                  <p className="mt-0.5 max-w-sm text-xs text-charcoal/40 line-clamp-1">
                    {ticket.description}
                  </p>
                )}
              </td>
              <td className="px-4 py-3 align-top text-charcoal/70">{ticket.category}</td>
              <td className="px-4 py-3 align-top">
                <span className={`${pillBase} ${ticketStatusStyles[ticket.status] || "bg-charcoal/[0.06] text-charcoal/55"}`}>
                  {ticket.status}
                </span>
              </td>
              <td className="px-4 py-3 align-top">
                <span className={`${pillBase} ${priorityStyles[ticket.priority] || "bg-charcoal/[0.06] text-charcoal/55"}`}>
                  {ticket.priority}
                </span>
              </td>
              <td className="px-4 py-3 align-top text-charcoal/55">
                {fmtDate(ticket.createdAt)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function ClientSupportPage() {
  const { client } = useClientPortalPage();
  const [tickets, setTickets] = useState(client?.supportTickets ?? []);
  const [submitted, setSubmitted] = useState(false);

  const orgId = import.meta.env.VITE_ORG_ID || "binarybaker2025";
  const clientId = client?.id;

  const handleSubmitted = () => {
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 4000);
  };

  return (
    <div className="space-y-10">
      <section>
        <SectionHeading>Submit a support request</SectionHeading>
        <div className={`${cardBase} max-w-2xl`}>
          {submitted && (
            <div className="mb-4 rounded-xl bg-emerald-100 px-4 py-3 text-sm font-medium text-emerald-700">
              Ticket submitted. We'll be in touch shortly.
            </div>
          )}
          {clientId ? (
            <TicketForm clientId={clientId} orgId={orgId} onSubmitted={handleSubmitted} />
          ) : (
            <p className="text-sm text-charcoal/40">Unable to load client profile. Please refresh.</p>
          )}
        </div>
      </section>

      <section>
        <SectionHeading>Your tickets</SectionHeading>
        <TicketsTable tickets={tickets} />
      </section>

      <section>
        <SectionHeading>Quick contact</SectionHeading>
        <div className="grid gap-4 sm:grid-cols-2">
          <a
            href="https://wa.me/27611011669"
            target="_blank"
            rel="noopener noreferrer"
            className={`${cardBase} flex items-center gap-4 transition hover:shadow-card`}
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100">
              <svg viewBox="0 0 24 24" className="h-5 w-5 fill-emerald-600" aria-hidden="true">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
              </svg>
            </div>
            <div>
              <p className="font-semibold text-charcoal">WhatsApp</p>
              <p className="text-sm text-charcoal/50">Chat with us directly</p>
            </div>
          </a>

          <a
            href="mailto:bradley@binarybaker.co.za"
            className={`${cardBase} flex items-center gap-4 transition hover:shadow-card`}
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue/[0.08]">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="2" y="4" width="20" height="16" rx="2" className="text-blue" />
                <path d="M2 7l10 7 10-7" className="text-blue" />
              </svg>
            </div>
            <div>
              <p className="font-semibold text-charcoal">Email</p>
              <p className="text-sm text-charcoal/50">bradley@binarybaker.co.za</p>
            </div>
          </a>
        </div>
      </section>
    </div>
  );
}
