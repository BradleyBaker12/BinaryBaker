import { getApps, initializeApp } from "firebase-admin/app";
import { FieldValue, getFirestore } from "firebase-admin/firestore";
import { HttpsError, onCall } from "firebase-functions/v2/https";
import { randomBytes } from "crypto";
import { assertAuth, assertMember } from "../billing/authz";

const ensureFirestore = () => {
  if (!getApps().length) initializeApp();
  return getFirestore();
};

const toMillis = (value: unknown): number | null => {
  if (!value) return null;
  const v = value as {
    toMillis?: () => number;
    seconds?: number;
    _seconds?: number;
    nanoseconds?: number;
  };
  if (typeof v.toMillis === "function") return v.toMillis();
  if (typeof v.seconds === "number")
    return v.seconds * 1000 + Math.round((v.nanoseconds || 0) / 1e6);
  if (typeof v._seconds === "number")
    return v._seconds * 1000 + Math.round((v.nanoseconds || 0) / 1e6);
  return null;
};

type ComputedLine = {
  baseMinor: number;
  discountMinor: number;
  netMinor: number;
  taxMinor: number;
  totalMinor: number;
};

type PublicLineItem = {
  name: string;
  description: string;
  quantity: number;
  unitPriceMinor: number;
  discount: number;
  taxRate: number;
  computed?: ComputedLine;
};

type PublicTotals = {
  subtotalMinor: number;
  discountTotalMinor: number;
  taxTotalMinor: number;
  totalMinor: number;
};

type PublicQuote = {
  id: string;
  title: string;
  quoteNumber: string;
  status: string;
  currency: string;
  issueDate: number | null;
  expiryDate: number | null;
  client: { name: string; email?: string };
  lineItems: PublicLineItem[];
  totals: PublicTotals | null;
  notes: string;
};

const sanitizeQuote = (id: string, data: Record<string, unknown>): PublicQuote => {
  const cs = (data.clientSnapshot as { name?: string; email?: string }) || {};
  const lineItems = Array.isArray(data.lineItems) ? (data.lineItems as Record<string, unknown>[]) : [];

  return {
    id,
    title: String(data.title || ""),
    quoteNumber: String(data.quoteNumber || ""),
    status: String(data.status || "draft"),
    currency: String(data.currency || "ZAR"),
    issueDate: toMillis(data.issueDate),
    expiryDate: toMillis(data.expiryDate),
    client: { name: cs.name || "Client", ...(cs.email ? { email: cs.email } : {}) },
    lineItems: lineItems.map((li) => ({
      name: String(li.name || ""),
      description: String(li.description || ""),
      quantity: Number(li.quantity ?? 0),
      unitPriceMinor: Number(li.unitPriceMinor ?? 0),
      discount: Number(li.discount ?? 0),
      taxRate: Number(li.taxRate ?? 0),
      computed: li.computed as ComputedLine | undefined
    })),
    totals: (data.totals as PublicTotals) || null,
    notes: String(data.notes || "")
  };
};

// ── quoteCreateShareToken ────────────────────────────────────────────────────
// Authenticated: generates or returns an existing share token for a quote.
export const quoteCreateShareToken = onCall<{ orgId: string; estimateId: string }>(
  async (request) => {
    const uid = assertAuth(request.auth);
    const { orgId, estimateId } = request.data || {};

    if (!orgId || !estimateId) {
      throw new HttpsError("invalid-argument", "orgId and estimateId are required.");
    }

    await assertMember(orgId, uid);

    const db = ensureFirestore();
    const estimateRef = db.doc(`orgs/${orgId}/estimates/${estimateId}`);
    const snap = await estimateRef.get();

    if (!snap.exists) {
      throw new HttpsError("not-found", "Quote not found.");
    }

    const data = snap.data() || {};

    // Return existing token if already enabled
    if (data.shareToken && data.shareEnabled) {
      return { token: String(data.shareToken) };
    }

    const token = randomBytes(20).toString("hex");

    // Store a lookup record in the top-level publicTokens collection (admin-only access)
    await db.collection("publicTokens").doc(token).set({
      type: "quote",
      orgId,
      estimateId,
      createdAt: FieldValue.serverTimestamp()
    });

    await estimateRef.update({
      shareToken: token,
      shareEnabled: true,
      updatedAt: FieldValue.serverTimestamp()
    });

    return { token };
  }
);

// ── quoteGetByShareToken ─────────────────────────────────────────────────────
// Public (no auth required): fetches a shared quote by its token.
export const quoteGetByShareToken = onCall<{ token: string }>(async (request) => {
  const { token } = request.data || {};

  if (!token || typeof token !== "string") {
    throw new HttpsError("invalid-argument", "token is required.");
  }

  const db = ensureFirestore();
  const tokenSnap = await db.collection("publicTokens").doc(token).get();

  if (!tokenSnap.exists) {
    throw new HttpsError("not-found", "Quote not found.");
  }

  const tokenData = tokenSnap.data() || {};

  if (tokenData.type !== "quote" || !tokenData.orgId || !tokenData.estimateId) {
    throw new HttpsError("not-found", "Quote not found.");
  }

  const estimateSnap = await db
    .doc(`orgs/${tokenData.orgId}/estimates/${tokenData.estimateId}`)
    .get();

  if (!estimateSnap.exists) {
    throw new HttpsError("not-found", "Quote not found.");
  }

  const data = estimateSnap.data() || {};

  if (!data.shareEnabled) {
    throw new HttpsError("not-found", "Quote not found.");
  }

  return { quote: sanitizeQuote(estimateSnap.id, data) };
});
