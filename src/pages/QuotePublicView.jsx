import { httpsCallable } from "firebase/functions";
import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { functions } from "../firebase.js";
import bbLogo from "../assets/BinaryBaker SVG.svg";

const fmt = (minor, currency = "ZAR") => {
  const amount = (minor || 0) / 100;
  try {
    return new Intl.NumberFormat("en-ZA", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  } catch {
    return amount.toFixed(2);
  }
};

const fmtCurrency = (minor, currency = "ZAR") => {
  const amount = (minor || 0) / 100;
  try {
    return new Intl.NumberFormat("en-ZA", { style: "currency", currency }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
};

const fmtDate = (millis) => {
  if (!millis) return "—";
  return new Date(millis).toLocaleDateString("en-ZA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  });
};

const statusLabel = {
  draft: "Draft",
  sent: "Sent",
  accepted: "Accepted",
  declined: "Declined",
  expired: "Expired",
  converted: "Converted to Invoice"
};

// ── Hardcoded company info ────────────────────────────────────────────────────
const COMPANY = {
  name: "Binary Baker",
  country: "South Africa",
  email: "bradley@binarybaker.co.za"
};

const BANKING = [
  ["Bank", "FNB/RMB"],
  ["Account Holder", "Binary Baker"],
  ["Account Type", "First Business Zero Account"],
  ["Account Number", "63189235352"],
  ["Branch Code", "250655"]
];

const PAYMENT_NOTE =
  "Thanks for your business. Please make payments via Cash or EFT into the bank account provided below.\n\nPayment plans can be arranged if agreed to in advance.";

const TC_TEXT =
  "If you are happy to proceed with the quote, please confirm acceptance. Please note that acceptance of the quote indicates agreement to our Terms and Conditions, which can be viewed here:";

const TC_LINK = "https://binarybaker.co.za/terms-and-conditions/";

export default function QuotePublicView() {
  const { token } = useParams();
  const [quote, setQuote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const getQuote = useMemo(() => httpsCallable(functions, "quoteGetByShareToken"), []);

  useEffect(() => {
    if (!token) { setError("Missing quote token."); setLoading(false); return; }
    let active = true;
    getQuote({ token })
      .then((res) => { if (active) setQuote(res.data?.quote || null); })
      .catch(() => { if (active) setError("This quote link is invalid or has expired."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [getQuote, token]);

  const hasDiscount = (quote?.totals?.discountTotalMinor || 0) > 0;
  const hasTax = (quote?.totals?.taxTotalMinor || 0) > 0;

  return (
    <>
      <style>{`
        @media print {
          .no-print { display: none !important; }
          html, body { background: white !important; margin: 0 !important; padding: 0 !important; }
          .print-wrapper {
            background: white !important;
            padding: 0 !important;
            margin: 0 !important;
            min-height: unset !important;
          }
          .print-page {
            box-shadow: none !important;
            border-radius: 0 !important;
            max-width: 100% !important;
            width: 100% !important;
            margin: 0 !important;
            font-size: 11pt !important;
          }
          * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
        }
        @page { margin: 1.2cm 1.5cm; size: A4; }
      `}</style>

      {/* ── Action bar ── */}
      <div className="no-print" style={{
        background: "#f3f4f6", borderBottom: "1px solid #e5e7eb",
        padding: "0.65rem 1.5rem", display: "flex",
        justifyContent: "space-between", alignItems: "center",
        position: "sticky", top: 0, zIndex: 10
      }}>
        <span style={{ fontWeight: 700, fontSize: "0.9rem", color: "#111827" }}>
          Binary Baker — Quote
        </span>
        {!loading && !error && quote && (
          <button
            onClick={() => window.print()}
            style={{
              display: "inline-flex", alignItems: "center", gap: 6,
              padding: "0.45rem 1rem", borderRadius: 8,
              background: "#1D99F2", color: "#fff", border: "none",
              fontSize: "0.82rem", fontWeight: 600, cursor: "pointer",
              fontFamily: "inherit"
            }}
          >
            <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8"
              strokeLinecap="round" strokeLinejoin="round" style={{ width: 14, height: 14 }}>
              <polyline points="5 7 5 1 15 1 15 7" />
              <path d="M5 15H3a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2" />
              <rect x="5" y="13" width="10" height="6" rx="1" />
            </svg>
            Download PDF
          </button>
        )}
      </div>

      {/* ── Page wrapper ── */}
      <div className="print-wrapper" style={{ background: "#f3f4f6", minHeight: "100vh", padding: "2rem 1rem 4rem" }}>
        <div className="print-page" style={{
          maxWidth: 860, margin: "0 auto", background: "#fff",
          boxShadow: "0 4px 24px rgba(0,0,0,0.10)",
          fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
          fontSize: 13, color: "#111827"
        }}>

          {loading && (
            <div style={{ padding: "4rem 2.5rem", textAlign: "center", color: "#6b7280" }}>
              Loading quote…
            </div>
          )}

          {!loading && error && (
            <div style={{ padding: "4rem 2.5rem", textAlign: "center" }}>
              <p style={{ fontSize: "1.1rem", fontWeight: 700, color: "#dc2626" }}>Quote not found</p>
              <p style={{ marginTop: 8, color: "#6b7280" }}>{error}</p>
            </div>
          )}

          {!loading && !error && quote && (
            <>
              {/* ── Header: logo + company info / Quote heading ── */}
              <div style={{
                padding: "2rem 2.5rem 1.5rem",
                display: "flex", justifyContent: "space-between", alignItems: "flex-start",
                borderBottom: "1px solid #e5e7eb", flexWrap: "wrap", gap: "1.5rem"
              }}>
                {/* Left: logo + company */}
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  <img
                    src={bbLogo}
                    alt="Binary Baker"
                    style={{ width: 64, height: 64, objectFit: "contain" }}
                  />
                  <div>
                    <p style={{ fontWeight: 800, fontSize: 15, margin: 0, color: "#111827" }}>
                      {COMPANY.name}
                    </p>
                    <p style={{ margin: "2px 0 0", color: "#6b7280", fontSize: 12 }}>{COMPANY.country}</p>
                    <p style={{ margin: "1px 0 0", color: "#6b7280", fontSize: 12 }}>{COMPANY.email}</p>
                  </div>
                </div>

                {/* Right: Quote title */}
                <div style={{ textAlign: "right" }}>
                  <p style={{ fontSize: 42, fontWeight: 900, color: "#111827", margin: 0, lineHeight: 1 }}>
                    Quote
                  </p>
                  {quote.quoteNumber && (
                    <p style={{ margin: "6px 0 0", color: "#6b7280", fontSize: 13, fontWeight: 600 }}>
                      # {quote.quoteNumber}
                    </p>
                  )}
                  {quote.status && quote.status !== "draft" && (
                    <span style={{
                      display: "inline-block", marginTop: 8, padding: "3px 10px",
                      borderRadius: 999, fontSize: 11, fontWeight: 700,
                      background:
                        quote.status === "accepted" ? "#dcfce7" :
                        quote.status === "declined" ? "#fee2e2" :
                        "#e0f2fe",
                      color:
                        quote.status === "accepted" ? "#166534" :
                        quote.status === "declined" ? "#dc2626" :
                        "#0369a1"
                    }}>
                      {statusLabel[quote.status] || quote.status}
                    </span>
                  )}
                </div>
              </div>

              {/* ── Bill To + Dates ── */}
              <div style={{
                padding: "1.25rem 2.5rem",
                display: "flex", justifyContent: "space-between",
                flexWrap: "wrap", gap: "1rem",
                borderBottom: "1px solid #e5e7eb"
              }}>
                <div>
                  <p style={{ fontSize: 11, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.1em", margin: 0 }}>
                    Bill To
                  </p>
                  <p style={{ fontWeight: 700, fontSize: 15, margin: "4px 0 0", color: "#111827" }}>
                    {quote.client?.name || "—"}
                  </p>
                  {quote.client?.email && (
                    <p style={{ margin: "2px 0 0", color: "#6b7280", fontSize: 12 }}>{quote.client.email}</p>
                  )}
                  {quote.title && (
                    <p style={{ margin: "8px 0 0", color: "#374151", fontSize: 12, fontStyle: "italic" }}>
                      Re: {quote.title}
                    </p>
                  )}
                </div>
                <div style={{ textAlign: "right" }}>
                  <p style={{ margin: 0, color: "#6b7280", fontSize: 12 }}>
                    <span style={{ fontWeight: 600, color: "#374151" }}>Quote Date : </span>
                    {fmtDate(quote.issueDate)}
                  </p>
                  {quote.expiryDate && (
                    <p style={{ margin: "4px 0 0", color: "#6b7280", fontSize: 12 }}>
                      <span style={{ fontWeight: 600, color: "#374151" }}>Valid Until : </span>
                      {fmtDate(quote.expiryDate)}
                    </p>
                  )}
                </div>
              </div>

              {/* ── Line items ── */}
              <div style={{ padding: "0 2.5rem" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                  <thead>
                    <tr style={{ background: "#1f2937" }}>
                      <th style={{ padding: "10px 12px", textAlign: "left", color: "#f9fafb", fontWeight: 600, fontSize: 12, width: 32 }}>#</th>
                      <th style={{ padding: "10px 12px", textAlign: "left", color: "#f9fafb", fontWeight: 600, fontSize: 12 }}>Item &amp; Description</th>
                      <th style={{ padding: "10px 12px", textAlign: "center", color: "#f9fafb", fontWeight: 600, fontSize: 12, width: 56 }}>Qty</th>
                      <th style={{ padding: "10px 12px", textAlign: "right", color: "#f9fafb", fontWeight: 600, fontSize: 12, width: 90 }}>Rate</th>
                      {hasDiscount && (
                        <th style={{ padding: "10px 12px", textAlign: "right", color: "#f9fafb", fontWeight: 600, fontSize: 12, width: 70 }}>Disc%</th>
                      )}
                      {hasTax && (
                        <th style={{ padding: "10px 12px", textAlign: "right", color: "#f9fafb", fontWeight: 600, fontSize: 12, width: 65 }}>Tax%</th>
                      )}
                      <th style={{ padding: "10px 12px", textAlign: "right", color: "#f9fafb", fontWeight: 600, fontSize: 12, width: 90 }}>Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {quote.lineItems?.map((li, i) => (
                      <tr key={i} style={{ borderBottom: "1px solid #f3f4f6" }}>
                        <td style={{ padding: "12px 12px", verticalAlign: "top", color: "#9ca3af", fontWeight: 600 }}>{i + 1}</td>
                        <td style={{ padding: "12px 12px", verticalAlign: "top" }}>
                          <p style={{ fontWeight: 600, color: "#111827", margin: 0 }}>{li.name}</p>
                          {li.description && (
                            <p style={{ color: "#6b7280", fontSize: 12, margin: "3px 0 0", lineHeight: 1.5 }}>
                              {li.description}
                            </p>
                          )}
                        </td>
                        <td style={{ padding: "12px 12px", textAlign: "center", verticalAlign: "top", color: "#374151" }}>
                          {Number(li.quantity).toFixed(2)}
                        </td>
                        <td style={{ padding: "12px 12px", textAlign: "right", verticalAlign: "top", color: "#374151" }}>
                          {fmt(li.unitPriceMinor, quote.currency)}
                        </td>
                        {hasDiscount && (
                          <td style={{ padding: "12px 12px", textAlign: "right", verticalAlign: "top", color: "#374151" }}>
                            {li.discount > 0 ? `${li.discount}%` : "—"}
                          </td>
                        )}
                        {hasTax && (
                          <td style={{ padding: "12px 12px", textAlign: "right", verticalAlign: "top", color: "#374151" }}>
                            {li.taxRate > 0 ? `${li.taxRate}%` : "—"}
                          </td>
                        )}
                        <td style={{ padding: "12px 12px", textAlign: "right", verticalAlign: "top", fontWeight: 600, color: "#111827" }}>
                          {fmt(li.computed?.totalMinor, quote.currency)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* Totals */}
                <div style={{ display: "flex", justifyContent: "flex-end", padding: "0.5rem 0 1.5rem" }}>
                  <table style={{ fontSize: 13, minWidth: 260 }}>
                    <tbody>
                      {(hasDiscount || hasTax) && (
                        <tr>
                          <td style={{ padding: "5px 16px 5px 0", color: "#6b7280", textAlign: "right" }}>Sub Total</td>
                          <td style={{ padding: "5px 0 5px 24px", textAlign: "right", color: "#374151", whiteSpace: "nowrap" }}>
                            {fmt(quote.totals?.subtotalMinor, quote.currency)}
                          </td>
                        </tr>
                      )}
                      {!hasDiscount && !hasTax && (
                        <tr>
                          <td style={{ padding: "5px 16px 5px 0", color: "#6b7280", textAlign: "right" }}>Sub Total</td>
                          <td style={{ padding: "5px 0 5px 24px", textAlign: "right", color: "#374151", whiteSpace: "nowrap" }}>
                            {fmt(quote.totals?.totalMinor, quote.currency)}
                          </td>
                        </tr>
                      )}
                      {hasDiscount && (
                        <tr>
                          <td style={{ padding: "5px 16px 5px 0", color: "#6b7280", textAlign: "right" }}>Discount</td>
                          <td style={{ padding: "5px 0 5px 24px", textAlign: "right", color: "#dc2626", whiteSpace: "nowrap" }}>
                            −{fmt(quote.totals?.discountTotalMinor, quote.currency)}
                          </td>
                        </tr>
                      )}
                      {hasTax && (
                        <tr>
                          <td style={{ padding: "5px 16px 5px 0", color: "#6b7280", textAlign: "right" }}>Tax</td>
                          <td style={{ padding: "5px 0 5px 24px", textAlign: "right", color: "#374151", whiteSpace: "nowrap" }}>
                            {fmt(quote.totals?.taxTotalMinor, quote.currency)}
                          </td>
                        </tr>
                      )}
                      <tr style={{ borderTop: "2px solid #111827" }}>
                        <td style={{ padding: "8px 16px 8px 0", fontWeight: 800, color: "#111827", textAlign: "right", fontSize: 14 }}>
                          Total
                        </td>
                        <td style={{ padding: "8px 0 8px 24px", textAlign: "right", fontWeight: 800, color: "#111827", fontSize: 14, whiteSpace: "nowrap" }}>
                          {fmtCurrency(quote.totals?.totalMinor, quote.currency)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* ── Notes (custom, from quote) ── */}
              {quote.notes && (
                <div style={{ padding: "1.25rem 2.5rem 0", borderTop: "1px solid #e5e7eb" }}>
                  <p style={{ fontSize: 12, fontWeight: 700, color: "#374151", margin: "0 0 6px" }}>Notes</p>
                  <p style={{ fontSize: 12, color: "#374151", lineHeight: 1.7, margin: 0, whiteSpace: "pre-wrap" }}>
                    {quote.notes}
                  </p>
                </div>
              )}

              {/* ── Standard payment note + banking details ── */}
              <div style={{ padding: "1.25rem 2.5rem 0", borderTop: quote.notes ? "none" : "1px solid #e5e7eb", marginTop: quote.notes ? "1.25rem" : 0 }}>
                <p style={{ fontSize: 12, color: "#374151", lineHeight: 1.7, margin: "0 0 10px", whiteSpace: "pre-wrap" }}>
                  {PAYMENT_NOTE}
                </p>
                <table style={{ fontSize: 12, borderCollapse: "collapse" }}>
                  <tbody>
                    {BANKING.map(([label, value]) => (
                      <tr key={label}>
                        <td style={{ padding: "1px 16px 1px 0", color: "#6b7280", fontWeight: 600, whiteSpace: "nowrap" }}>{label}:</td>
                        <td style={{ padding: "1px 0", color: "#111827" }}>{value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* ── Terms & Conditions ── */}
              <div style={{ padding: "1.25rem 2.5rem 1.5rem", borderTop: "1px solid #e5e7eb", marginTop: "1.25rem" }}>
                <p style={{ fontSize: 12, fontWeight: 700, color: "#374151", margin: "0 0 6px" }}>Terms &amp; Conditions</p>
                <p style={{ fontSize: 12, color: "#6b7280", lineHeight: 1.7, margin: 0 }}>
                  {TC_TEXT}{" "}
                  <a href={TC_LINK} style={{ color: "#1D99F2" }} target="_blank" rel="noreferrer">
                    {TC_LINK}
                  </a>
                </p>
              </div>

              {/* ── Footer ── */}
              <div style={{
                padding: "0.75rem 2.5rem",
                borderTop: "1px solid #e5e7eb",
                background: "#f9fafb",
                textAlign: "center"
              }}>
                <span style={{ fontSize: 11, color: "#9ca3af" }}>
                  Prepared by Binary Baker · binarybaker.co.za
                </span>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
