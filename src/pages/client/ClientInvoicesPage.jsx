import {
  cap,
  EmptyCard,
  fmtDate,
  fmtMoney,
  invoiceStatusStyles,
  SectionHeading,
  tableCell,
  tableClass,
  tableHeadCell,
  tableHeadRow,
  tableRow,
  tableShell,
  useClientPortalPage
} from "../clientPortalShared.jsx";
import { pillBase, rowCard } from "../../styles/uiTokens.js";

export default function ClientInvoicesPage() {
  const { invoices } = useClientPortalPage();

  return (
    <section>
      <SectionHeading>Invoices ({invoices.length})</SectionHeading>
      {invoices.length === 0 ? (
        <EmptyCard>No invoices yet.</EmptyCard>
      ) : (
        <>
          <div className="grid gap-3 lg:hidden">
            {invoices.map((invoice) => {
              const balanceDue = invoice.balanceDueMinor ?? invoice.totals?.totalMinor ?? 0;
              const isPaid = invoice.status === "paid";

              return (
                <article key={invoice.id} className={rowCard}>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-cream">
                        {invoice.invoiceNumber ? `Invoice #${invoice.invoiceNumber}` : "Invoice"}
                      </p>
                      <p className="mt-1 text-sm text-cream/50">
                        {fmtMoney(invoice.totals?.totalMinor, invoice.currency)}
                        {invoice.dueDate ? ` | Due ${fmtDate(invoice.dueDate)}` : ""}
                      </p>
                      {!isPaid && balanceDue > 0 && (
                        <p className="mt-1 text-xs text-amber-400">
                          Balance due: {fmtMoney(balanceDue, invoice.currency)}
                        </p>
                      )}
                    </div>
                    <span
                      className={`${pillBase} ${invoiceStatusStyles[invoice.status] || "bg-cream/[0.08] text-cream/50"}`}
                    >
                      {cap(invoice.status)}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>

          <div className={tableShell}>
            <table className={tableClass}>
              <thead>
                <tr className={tableHeadRow}>
                  <th className={tableHeadCell}>Invoice</th>
                  <th className={tableHeadCell}>Total</th>
                  <th className={tableHeadCell}>Due</th>
                  <th className={tableHeadCell}>Balance due</th>
                  <th className={tableHeadCell}>Status</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((invoice) => {
                  const balanceDue = invoice.balanceDueMinor ?? invoice.totals?.totalMinor ?? 0;

                  return (
                    <tr key={invoice.id} className={tableRow}>
                      <td className={tableCell}>
                        <p className="font-semibold text-cream">
                          {invoice.invoiceNumber ? `Invoice #${invoice.invoiceNumber}` : "Invoice"}
                        </p>
                      </td>
                      <td className={tableCell}>
                        <span className="font-semibold text-cream">
                          {fmtMoney(invoice.totals?.totalMinor, invoice.currency)}
                        </span>
                      </td>
                      <td className={tableCell}>{fmtDate(invoice.dueDate)}</td>
                      <td className={tableCell}>
                        <span
                          className={
                            balanceDue > 0 && invoice.status !== "paid"
                              ? "font-semibold text-amber-400"
                              : "text-cream/45"
                          }
                        >
                          {fmtMoney(balanceDue, invoice.currency)}
                        </span>
                      </td>
                      <td className={tableCell}>
                        <span
                          className={`${pillBase} ${invoiceStatusStyles[invoice.status] || "bg-cream/[0.08] text-cream/50"}`}
                        >
                          {cap(invoice.status)}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
