"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.quoteGetByShareToken = exports.quoteCreateShareToken = void 0;
const app_1 = require("firebase-admin/app");
const firestore_1 = require("firebase-admin/firestore");
const https_1 = require("firebase-functions/v2/https");
const crypto_1 = require("crypto");
const authz_1 = require("../billing/authz");
const ensureFirestore = () => {
    if (!(0, app_1.getApps)().length)
        (0, app_1.initializeApp)();
    return (0, firestore_1.getFirestore)();
};
const toMillis = (value) => {
    if (!value)
        return null;
    const v = value;
    if (typeof v.toMillis === "function")
        return v.toMillis();
    if (typeof v.seconds === "number")
        return v.seconds * 1000 + Math.round((v.nanoseconds || 0) / 1e6);
    if (typeof v._seconds === "number")
        return v._seconds * 1000 + Math.round((v.nanoseconds || 0) / 1e6);
    return null;
};
const sanitizeQuote = (id, data) => {
    const cs = data.clientSnapshot || {};
    const lineItems = Array.isArray(data.lineItems) ? data.lineItems : [];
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
            computed: li.computed
        })),
        totals: data.totals || null,
        notes: String(data.notes || "")
    };
};
// ── quoteCreateShareToken ────────────────────────────────────────────────────
// Authenticated: generates or returns an existing share token for a quote.
exports.quoteCreateShareToken = (0, https_1.onCall)(async (request) => {
    const uid = (0, authz_1.assertAuth)(request.auth);
    const { orgId, estimateId } = request.data || {};
    if (!orgId || !estimateId) {
        throw new https_1.HttpsError("invalid-argument", "orgId and estimateId are required.");
    }
    await (0, authz_1.assertMember)(orgId, uid);
    const db = ensureFirestore();
    const estimateRef = db.doc(`orgs/${orgId}/estimates/${estimateId}`);
    const snap = await estimateRef.get();
    if (!snap.exists) {
        throw new https_1.HttpsError("not-found", "Quote not found.");
    }
    const data = snap.data() || {};
    // Return existing token if already enabled
    if (data.shareToken && data.shareEnabled) {
        return { token: String(data.shareToken) };
    }
    const token = (0, crypto_1.randomBytes)(20).toString("hex");
    // Store a lookup record in the top-level publicTokens collection (admin-only access)
    await db.collection("publicTokens").doc(token).set({
        type: "quote",
        orgId,
        estimateId,
        createdAt: firestore_1.FieldValue.serverTimestamp()
    });
    await estimateRef.update({
        shareToken: token,
        shareEnabled: true,
        updatedAt: firestore_1.FieldValue.serverTimestamp()
    });
    return { token };
});
// ── quoteGetByShareToken ─────────────────────────────────────────────────────
// Public (no auth required): fetches a shared quote by its token.
exports.quoteGetByShareToken = (0, https_1.onCall)(async (request) => {
    const { token } = request.data || {};
    if (!token || typeof token !== "string") {
        throw new https_1.HttpsError("invalid-argument", "token is required.");
    }
    const db = ensureFirestore();
    const tokenSnap = await db.collection("publicTokens").doc(token).get();
    if (!tokenSnap.exists) {
        throw new https_1.HttpsError("not-found", "Quote not found.");
    }
    const tokenData = tokenSnap.data() || {};
    if (tokenData.type !== "quote" || !tokenData.orgId || !tokenData.estimateId) {
        throw new https_1.HttpsError("not-found", "Quote not found.");
    }
    const estimateSnap = await db
        .doc(`orgs/${tokenData.orgId}/estimates/${tokenData.estimateId}`)
        .get();
    if (!estimateSnap.exists) {
        throw new https_1.HttpsError("not-found", "Quote not found.");
    }
    const data = estimateSnap.data() || {};
    if (!data.shareEnabled) {
        throw new https_1.HttpsError("not-found", "Quote not found.");
    }
    return { quote: sanitizeQuote(estimateSnap.id, data) };
});
