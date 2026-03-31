"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.clientActivateAccount = exports.clientVerifyInviteToken = exports.clientSendInvite = void 0;
const app_1 = require("firebase-admin/app");
const auth_1 = require("firebase-admin/auth");
const firestore_1 = require("firebase-admin/firestore");
const params_1 = require("firebase-functions/params");
const https_1 = require("firebase-functions/v2/https");
const crypto_1 = require("crypto");
const resend_1 = require("resend");
const authz_1 = require("../billing/authz");
const INVITE_TTL_DAYS = 30;
const ALLOWED_INVITE_ROLES = ["owner", "admin"];
const resendApiKey = (0, params_1.defineSecret)("RESEND_API_KEY");
const resendFrom = (0, params_1.defineString)("RESEND_FROM", {
    default: "Binary Baker <bradley@binarybaker.co.za>"
});
const clientPortalUrl = (0, params_1.defineString)("CLIENT_PORTAL_URL", {
    default: "https://binarybaker.co.za"
});
const ensureApp = () => {
    if (!(0, app_1.getApps)().length)
        (0, app_1.initializeApp)();
};
const ensureFirestore = () => { ensureApp(); return (0, firestore_1.getFirestore)(); };
const ensureAuth = () => { ensureApp(); return (0, auth_1.getAuth)(); };
// ── Email template ─────────────────────────────────────────────────────────────
const buildInviteEmail = ({ clientName, setupUrl, expiresAt }) => {
    const expiryStr = expiresAt.toLocaleDateString("en-ZA", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1"/>
</head>
<body style="margin:0;padding:0;background:#f0f2f5;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f0f2f5;padding:40px 0;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:10px;overflow:hidden;box-shadow:0 4px 16px rgba(0,0,0,0.1);">

          <!-- Header -->
          <tr>
            <td style="background:#0a0f1e;padding:30px 36px;">
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td>
                    <p style="margin:0;font-size:22px;font-weight:700;color:#ffffff;letter-spacing:-0.4px;">Binary Baker</p>
                    <p style="margin:5px 0 0;font-size:10px;color:rgba(255,255,255,0.35);letter-spacing:0.18em;text-transform:uppercase;">Client Portal Access</p>
                  </td>
                  <td align="right">
                    <div style="display:inline-block;background:rgba(255,255,255,0.08);border-radius:6px;padding:6px 12px;">
                      <p style="margin:0;font-size:11px;color:rgba(255,255,255,0.5);letter-spacing:0.1em;text-transform:uppercase;">Invitation</p>
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Hero -->
          <tr>
            <td style="background:#0d1426;padding:36px 36px 28px;">
              <p style="margin:0 0 8px;font-size:26px;font-weight:700;color:#ffffff;letter-spacing:-0.5px;">
                Welcome, ${clientName}
              </p>
              <p style="margin:0;font-size:15px;color:rgba(255,255,255,0.55);line-height:1.65;">
                Your Binary Baker client portal is ready. Set up your password to access your projects, invoices, and documents — all in one secure place.
              </p>
            </td>
          </tr>

          <!-- CTA -->
          <tr>
            <td style="background:#0d1426;padding:4px 36px 36px;">
              <table cellpadding="0" cellspacing="0">
                <tr>
                  <td style="background:#1d4ed8;border-radius:8px;">
                    <a href="${setupUrl}"
                       style="display:inline-block;padding:15px 32px;font-size:15px;font-weight:600;color:#ffffff;text-decoration:none;letter-spacing:-0.1px;">
                      Set up your password &rarr;
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Divider -->
          <tr><td style="background:#0d1426;padding:0 36px;"><div style="border-top:1px solid rgba(255,255,255,0.07);"></div></td></tr>

          <!-- What you get -->
          <tr>
            <td style="background:#0d1426;padding:28px 36px;">
              <p style="margin:0 0 18px;font-size:11px;font-weight:600;color:rgba(255,255,255,0.35);letter-spacing:0.15em;text-transform:uppercase;">What's in your portal</p>
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="padding:0 8px 14px 0;width:50%;vertical-align:top;">
                    <p style="margin:0 0 3px;font-size:13px;font-weight:600;color:rgba(255,255,255,0.8);">&#x2713; Project updates</p>
                    <p style="margin:0;font-size:12px;color:rgba(255,255,255,0.4);">Track progress and milestones</p>
                  </td>
                  <td style="padding:0 0 14px 8px;vertical-align:top;">
                    <p style="margin:0 0 3px;font-size:13px;font-weight:600;color:rgba(255,255,255,0.8);">&#x2713; Invoices &amp; billing</p>
                    <p style="margin:0;font-size:12px;color:rgba(255,255,255,0.4);">View and pay invoices securely</p>
                  </td>
                </tr>
                <tr>
                  <td style="padding:0 8px 0 0;vertical-align:top;">
                    <p style="margin:0 0 3px;font-size:13px;font-weight:600;color:rgba(255,255,255,0.8);">&#x2713; Documents</p>
                    <p style="margin:0;font-size:12px;color:rgba(255,255,255,0.4);">Access contracts and deliverables</p>
                  </td>
                  <td style="padding:0 0 0 8px;vertical-align:top;">
                    <p style="margin:0 0 3px;font-size:13px;font-weight:600;color:rgba(255,255,255,0.8);">&#x2713; Quotes &amp; proposals</p>
                    <p style="margin:0;font-size:12px;color:rgba(255,255,255,0.4);">Review and approve proposals</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Expiry & fallback -->
          <tr>
            <td style="background:#ffffff;padding:28px 36px 24px;">
              <div style="background:#fafafa;border:1px solid #e8eaed;border-radius:6px;padding:14px 16px;margin-bottom:20px;">
                <p style="margin:0;font-size:13px;color:#666;">
                  <strong style="color:#333;">Link expires:</strong> ${expiryStr}.
                  After that, contact us and we'll send a fresh invite.
                </p>
              </div>
              <p style="margin:0;font-size:12px;color:#aaa;line-height:1.6;">
                If the button doesn't work, copy and paste this link into your browser:<br/>
                <span style="color:#888;word-break:break-all;">${setupUrl}</span>
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background:#f8f9fb;padding:20px 36px;border-top:1px solid #e8eaed;">
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td>
                    <p style="margin:0;font-size:12px;color:#bbb;">
                      Binary Baker &mdash;
                      <a href="https://binarybaker.co.za" style="color:#bbb;text-decoration:none;">binarybaker.co.za</a>
                    </p>
                    <p style="margin:4px 0 0;font-size:11px;color:#ccc;">
                      If you didn't expect this email, you can safely ignore it.
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
};
// ── clientSendInvite ───────────────────────────────────────────────────────────
exports.clientSendInvite = (0, https_1.onCall)({ secrets: ["RESEND_API_KEY"] }, async (request) => {
    const uid = (0, authz_1.assertAuth)(request.auth);
    const { orgId, clientId } = request.data || {};
    if (!orgId || !clientId) {
        (0, authz_1.throwHttpsError)("invalid-argument", "orgId and clientId are required.");
    }
    await (0, authz_1.assertRole)(orgId, uid, ALLOWED_INVITE_ROLES);
    const db = ensureFirestore();
    const clientSnap = await db.doc(`orgs/${orgId}/clients/${clientId}`).get();
    if (!clientSnap.exists) {
        (0, authz_1.throwHttpsError)("not-found", "Client not found.");
    }
    const clientData = clientSnap.data();
    const email = Array.isArray(clientData.emails) && clientData.emails.length > 0
        ? clientData.emails[0]
        : clientData.email || "";
    if (!email) {
        (0, authz_1.throwHttpsError)("invalid-argument", "Client has no email address.");
    }
    const clientName = clientData.name || clientData.companyName || "there";
    // Generate token and expiry
    const token = (0, crypto_1.randomBytes)(32).toString("hex");
    const now = new Date();
    const expiresAt = new Date(now.getTime() + INVITE_TTL_DAYS * 24 * 60 * 60 * 1000);
    await db.collection("clientInvites").doc(token).set({
        orgId,
        clientId,
        email: String(email).toLowerCase(),
        createdAt: firestore_1.FieldValue.serverTimestamp(),
        expiresAt: firestore_1.Timestamp.fromDate(expiresAt),
        usedAt: null
    });
    const baseUrl = clientPortalUrl.value().replace(/\/$/, "");
    const setupUrl = `${baseUrl}/setup-password?token=${token}`;
    const resendKey = resendApiKey.value();
    if (!resendKey) {
        (0, authz_1.throwHttpsError)("failed-precondition", "RESEND_API_KEY is not configured.");
    }
    const resend = new resend_1.Resend(resendKey);
    await resend.emails.send({
        from: resendFrom.value(),
        to: [String(email)],
        subject: "Your Binary Baker client portal is ready",
        html: buildInviteEmail({ clientName, setupUrl, expiresAt })
    });
    return { success: true };
});
// ── clientVerifyInviteToken ────────────────────────────────────────────────────
exports.clientVerifyInviteToken = (0, https_1.onCall)(async (request) => {
    const { token } = request.data || {};
    if (!token || typeof token !== "string") {
        return { valid: false, reason: "missing_token" };
    }
    const db = ensureFirestore();
    const inviteSnap = await db.collection("clientInvites").doc(token).get();
    if (!inviteSnap.exists) {
        return { valid: false, reason: "not_found" };
    }
    const invite = inviteSnap.data();
    if (invite.usedAt !== null && invite.usedAt !== undefined) {
        return { valid: false, reason: "already_used" };
    }
    const expiresAt = invite.expiresAt.toDate();
    if (new Date() > expiresAt) {
        return { valid: false, reason: "expired" };
    }
    const clientSnap = await db.doc(`orgs/${invite.orgId}/clients/${invite.clientId}`).get();
    const clientData = clientSnap.exists ? clientSnap.data() : {};
    const clientName = clientData.name || clientData.companyName || "";
    return { valid: true, email: invite.email, clientName };
});
// ── clientActivateAccount ──────────────────────────────────────────────────────
exports.clientActivateAccount = (0, https_1.onCall)(async (request) => {
    const { token, password } = request.data || {};
    if (!token || typeof token !== "string") {
        (0, authz_1.throwHttpsError)("invalid-argument", "Token is required.");
    }
    if (!password || typeof password !== "string" || password.length < 8) {
        (0, authz_1.throwHttpsError)("invalid-argument", "Password must be at least 8 characters.");
    }
    const db = ensureFirestore();
    const inviteRef = db.collection("clientInvites").doc(token);
    const inviteSnap = await inviteRef.get();
    if (!inviteSnap.exists) {
        (0, authz_1.throwHttpsError)("not-found", "Invite not found or already expired.");
    }
    const invite = inviteSnap.data();
    if (invite.usedAt !== null && invite.usedAt !== undefined) {
        (0, authz_1.throwHttpsError)("failed-precondition", "This invite has already been used.");
    }
    const expiresAt = invite.expiresAt.toDate();
    if (new Date() > expiresAt) {
        (0, authz_1.throwHttpsError)("failed-precondition", "This invite has expired. Please request a new one.");
    }
    const authAdmin = ensureAuth();
    const email = invite.email;
    let userUid;
    try {
        const newUser = await authAdmin.createUser({ email, password });
        userUid = newUser.uid;
    }
    catch (err) {
        const code = err.code;
        if (code === "auth/email-already-exists") {
            const existing = await authAdmin.getUserByEmail(email);
            userUid = existing.uid;
            await authAdmin.updateUser(userUid, { password });
        }
        else {
            throw err;
        }
    }
    // Link the client doc
    await db.doc(`orgs/${invite.orgId}/clients/${invite.clientId}`).update({
        linkedUid: userUid,
        updatedAt: firestore_1.FieldValue.serverTimestamp()
    });
    // Mark invite as used
    await inviteRef.update({ usedAt: firestore_1.FieldValue.serverTimestamp() });
    // Issue a custom token so the client is signed in immediately
    const customToken = await authAdmin.createCustomToken(userUid);
    return { customToken };
});
