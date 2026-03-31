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

export default function ClientPaymentsPage() {
  const { standalonePayments } = useClientPortalPage();

  return (
    <section>
      <SectionHeading>Payment history</SectionHeading>
      {standalonePayments.length === 0 ? (
        <EmptyCard>No payment history yet.</EmptyCard>
      ) : (
        <>
          <div className="grid gap-3 lg:hidden">
            {standalonePayments.map((payment) => (
              <article key={payment.id} className={rowCard}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-cream">
                      {payment.description || payment.note || "Payment"}
                    </p>
                    <p className="mt-1 text-sm text-cream/50">
                      {fmtDate(payment.date || payment.paidAt || payment.createdAt)}
                    </p>
                  </div>
                  <p className="text-lg font-semibold text-emerald-400">
                    {fmtMoney(payment.amountMinor, payment.currency)}
                  </p>
                </div>
              </article>
            ))}
          </div>

          <div className={tableShell}>
            <table className={tableClass}>
              <thead>
                <tr className={tableHeadRow}>
                  <th className={tableHeadCell}>Description</th>
                  <th className={tableHeadCell}>Date</th>
                  <th className={tableHeadCell}>Amount</th>
                </tr>
              </thead>
              <tbody>
                {standalonePayments.map((payment) => (
                  <tr key={payment.id} className={tableRow}>
                    <td className={tableCell}>
                      <p className="font-semibold text-cream">
                        {payment.description || payment.note || "Payment"}
                      </p>
                    </td>
                    <td className={tableCell}>
                      {fmtDate(payment.date || payment.paidAt || payment.createdAt)}
                    </td>
                    <td className={tableCell}>
                      <span className="font-semibold text-emerald-400">
                        {fmtMoney(payment.amountMinor, payment.currency)}
                      </span>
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
