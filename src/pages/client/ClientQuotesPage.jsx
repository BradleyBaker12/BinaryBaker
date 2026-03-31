import {
  EmptyCard,
  fmtDate,
  fmtMoney,
  SectionHeading,
  tableCell,
  tableClass,
  tableHeadCell,
  tableHeadRow,
  tableRow,
  tableShell,
  useClientPortalPage
} from "../clientPortalShared.jsx";
import { rowCard } from "../../styles/uiTokens.js";

export default function ClientQuotesPage() {
  const { quotes, handleQuoteResponse } = useClientPortalPage();

  return (
    <section>
      <SectionHeading>Quotes awaiting your response ({quotes.length})</SectionHeading>
      {quotes.length === 0 ? (
        <EmptyCard>No quotes need your response right now.</EmptyCard>
      ) : (
        <>
          <div className="grid gap-4 lg:hidden">
            {quotes.map((quote) => (
              <article key={quote.id} className={rowCard}>
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-lg font-semibold text-cream">
                      {fmtMoney(quote.totals?.totalMinor, quote.currency)}
                    </p>
                    <p className="mt-1 text-sm text-cream/50">
                      Issued {fmtDate(quote.issueDate)}
                      {quote.expiryDate ? ` | Expires ${fmtDate(quote.expiryDate)}` : ""}
                    </p>
                    {quote.notes && <p className="mt-2 text-sm text-cream/60">{quote.notes}</p>}
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
                      onClick={() => handleQuoteResponse(quote.id, "accepted")}
                    >
                      Accept
                    </button>
                    <button
                      type="button"
                      className="rounded-xl border border-cream/[0.15] bg-cream/[0.06] px-4 py-2 text-sm font-semibold text-cream/70 transition hover:bg-cream/[0.1]"
                      onClick={() => handleQuoteResponse(quote.id, "declined")}
                    >
                      Decline
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className={tableShell}>
            <table className={tableClass}>
              <thead>
                <tr className={tableHeadRow}>
                  <th className={tableHeadCell}>Amount</th>
                  <th className={tableHeadCell}>Issued</th>
                  <th className={tableHeadCell}>Expires</th>
                  <th className={tableHeadCell}>Notes</th>
                  <th className={tableHeadCell}>Response</th>
                </tr>
              </thead>
              <tbody>
                {quotes.map((quote) => (
                  <tr key={quote.id} className={tableRow}>
                    <td className={tableCell}>
                      <p className="font-semibold text-cream">
                        {fmtMoney(quote.totals?.totalMinor, quote.currency)}
                      </p>
                    </td>
                    <td className={tableCell}>{fmtDate(quote.issueDate)}</td>
                    <td className={tableCell}>{fmtDate(quote.expiryDate)}</td>
                    <td className={tableCell}>
                      <p className="max-w-lg text-sm text-cream/50">
                        {quote.notes || "No notes added."}
                      </p>
                    </td>
                    <td className={tableCell}>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
                          onClick={() => handleQuoteResponse(quote.id, "accepted")}
                        >
                          Accept
                        </button>
                        <button
                          type="button"
                          className="rounded-xl border border-cream/[0.15] bg-cream/[0.06] px-4 py-2 text-sm font-semibold text-cream/70 transition hover:bg-cream/[0.1]"
                          onClick={() => handleQuoteResponse(quote.id, "declined")}
                        >
                          Decline
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
