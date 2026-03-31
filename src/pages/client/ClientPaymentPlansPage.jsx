import { Fragment, useState } from "react";
import {
  cap,
  EmptyCard,
  fmtDate,
  fmtMoney,
  installmentStatusStyles,
  PaymentPlanCard,
  planStatusStyles,
  SectionHeading,
  tableCell,
  tableClass,
  tableHeadCell,
  tableHeadRow,
  tableRow,
  tableShell,
  useClientPortalPage
} from "../clientPortalShared.jsx";
import { pillBase } from "../../styles/uiTokens.js";

export default function ClientPaymentPlansPage() {
  const { paymentPlans } = useClientPortalPage();
  const [expandedPlanId, setExpandedPlanId] = useState(null);

  return (
    <section>
      <SectionHeading>Payment plan{paymentPlans.length === 1 ? "" : "s"}</SectionHeading>
      {paymentPlans.length === 0 ? (
        <EmptyCard>No payment plans are active right now.</EmptyCard>
      ) : (
        <>
          <div className="grid gap-5 lg:hidden">
            {paymentPlans.map((plan) => (
              <PaymentPlanCard key={plan.id} plan={plan} />
            ))}
          </div>

          <div className={tableShell}>
            <table className={tableClass}>
              <thead>
                <tr className={tableHeadRow}>
                  <th className={tableHeadCell}>Plan</th>
                  <th className={tableHeadCell}>Status</th>
                  <th className={tableHeadCell}>Total</th>
                  <th className={tableHeadCell}>Paid</th>
                  <th className={tableHeadCell}>Remaining</th>
                  <th className={tableHeadCell}>Next due</th>
                  <th className={tableHeadCell}>Installments</th>
                </tr>
              </thead>
              <tbody>
                {paymentPlans.map((plan) => {
                  const installments = plan.installments ?? [];
                  const paidMinor = installments
                    .filter((item) => item.status === "paid")
                    .reduce((sum, item) => sum + (item.amountMinor || 0), 0);
                  const overdueCount = installments.filter((item) => item.status === "overdue").length;
                  const nextDue = installments.find(
                    (item) => item.status === "pending" || item.status === "overdue"
                  );
                  const remaining = (plan.totalAmountMinor || 0) - paidMinor;
                  const isExpanded = expandedPlanId === plan.id;

                  return (
                    <Fragment key={plan.id}>
                      <tr className={tableRow}>
                        <td className={tableCell}>
                          <div>
                            <p className="font-semibold text-cream">
                              {plan.planRef || "Payment plan"}
                            </p>
                            <p className="mt-1 max-w-sm text-sm text-cream/45">
                              {plan.description || "Structured payment arrangement."}
                            </p>
                          </div>
                        </td>
                        <td className={tableCell}>
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`${pillBase} ${planStatusStyles[plan.status] || "bg-cream/[0.08] text-cream/50"}`}
                            >
                              {cap(plan.status)}
                            </span>
                            {overdueCount > 0 && (
                              <span className="rounded-full border border-rose-500/30 bg-rose-500/[0.08] px-2 py-0.5 text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-rose-400">
                                {overdueCount} overdue
                              </span>
                            )}
                          </div>
                        </td>
                        <td className={tableCell}>
                          <span className="font-semibold text-cream">
                            {fmtMoney(plan.totalAmountMinor, plan.currency)}
                          </span>
                        </td>
                        <td className={tableCell}>
                          <span className="font-semibold text-emerald-400">
                            {fmtMoney(paidMinor, plan.currency)}
                          </span>
                        </td>
                        <td className={tableCell}>{fmtMoney(remaining, plan.currency)}</td>
                        <td className={tableCell}>{fmtDate(nextDue?.dueDateStr)}</td>
                        <td className={tableCell}>
                          <button
                            type="button"
                            className="rounded-xl border border-cream/[0.12] bg-cream/[0.05] px-3 py-1.5 text-xs font-semibold text-cream/60 transition hover:bg-cream/[0.08] hover:text-cream"
                            onClick={() =>
                              setExpandedPlanId((current) => (current === plan.id ? null : plan.id))
                            }
                          >
                            {isExpanded ? "Hide schedule" : `View schedule (${installments.length})`}
                          </button>
                        </td>
                      </tr>
                      {isExpanded && (
                        <tr className="border-t border-cream/[0.06] bg-[#050913]">
                          <td className="px-4 py-4" colSpan={7}>
                            {installments.length === 0 ? (
                              <p className="text-sm text-cream/35">No installments added yet.</p>
                            ) : (
                              <div className="overflow-hidden rounded-xl border border-cream/[0.08] bg-cream/[0.02]">
                                <table className="min-w-full text-sm">
                                  <thead>
                                    <tr className="border-b border-cream/[0.08] bg-cream/[0.03]">
                                      <th className={tableHeadCell}>#</th>
                                      <th className={tableHeadCell}>Due</th>
                                      <th className={tableHeadCell}>Amount</th>
                                      <th className={tableHeadCell}>Status</th>
                                      <th className={tableHeadCell}>Paid on</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {installments.map((item, index) => (
                                      <tr
                                        key={item.number ?? `${plan.id}-${index}`}
                                        className={tableRow}
                                      >
                                        <td className={tableCell}>
                                          {String(item.number ?? index + 1).padStart(2, "0")}
                                        </td>
                                        <td className={tableCell}>{fmtDate(item.dueDateStr)}</td>
                                        <td className={tableCell}>
                                          <span className="font-semibold text-cream/80">
                                            {fmtMoney(item.amountMinor, plan.currency)}
                                          </span>
                                        </td>
                                        <td className={tableCell}>
                                          <span
                                            className={`${pillBase} ${installmentStatusStyles[item.status] || "bg-cream/[0.08] text-cream/50"}`}
                                          >
                                            {cap(item.status)}
                                          </span>
                                        </td>
                                        <td className={tableCell}>{fmtDate(item.paidOn)}</td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            )}
                          </td>
                        </tr>
                      )}
                    </Fragment>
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
