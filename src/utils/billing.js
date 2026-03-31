export const parseAmountToMinor = (value) => {
  if (!value) return 0;
  const normalized = String(value).replace(/[^0-9.]/g, "");
  if (!normalized) return 0;
  const parsed = Number(normalized);
  if (Number.isNaN(parsed)) return 0;
  return Math.round(parsed * 100);
};

export const buildClientSnapshot = (client) => {
  if (!client) return { name: "Unknown client" };
  const primaryEmail =
    Array.isArray(client.emails) && client.emails.length > 0
      ? client.emails[0]
      : client.email || "";
  return {
    name: client.name || client.companyName || "Client",
    ...(primaryEmail ? { email: primaryEmail } : {}),
    ...(client.taxNumber ? { taxNumber: client.taxNumber } : {}),
    ...(client.billingAddress ? { billingAddress: client.billingAddress } : {})
  };
};

export const formatMinorAsCurrency = (minor = 0, currency = "ZAR") => {
  const amount = (minor || 0) / 100;
  try {
    return new Intl.NumberFormat("en-ZA", { style: "currency", currency }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
};

export const computeLineItem = (item) => {
  const qty = Number(item.quantity) || 0;
  const unitPriceMinor = parseAmountToMinor(item.unitPrice);
  const baseMinor = qty * unitPriceMinor;
  return {
    ...item,
    unitPriceMinor,
    computed: {
      baseMinor,
      discountMinor: 0,
      netMinor: baseMinor,
      taxMinor: 0,
      totalMinor: baseMinor
    }
  };
};

export const computeTotals = (lineItems) => {
  const subtotalMinor = lineItems.reduce((sum, li) => sum + (li.computed?.netMinor || 0), 0);
  const totalMinor = lineItems.reduce((sum, li) => sum + (li.computed?.totalMinor || 0), 0);
  return {
    subtotalMinor,
    discountTotalMinor: 0,
    taxTotalMinor: 0,
    totalMinor
  };
};
