import MarketingLayout from "../components/MarketingLayout.jsx";
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { signInWithCustomToken } from "firebase/auth";
import { httpsCallable } from "firebase/functions";
import { auth, functions } from "../firebase.js";
import { buttonPrimary, inputBase, labelBase } from "../styles/uiTokens.js";

const verifyToken = httpsCallable(functions, "clientVerifyInviteToken");
const activateAccount = httpsCallable(functions, "clientActivateAccount");

const INVALID_MESSAGES = {
  no_token:     "No invite token was found in this link.",
  not_found:    "This invite link is invalid or doesn't exist.",
  already_used: "This invite has already been used to set up an account.",
  expired:      "This invite link has expired (links are valid for 30 days).",
  error:        "Something went wrong verifying this link."
};

// ── Small icon helpers ────────────────────────────────────────────────────────
const CheckIcon = () => (
  <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 10l4 4 8-8" />
  </svg>
);

const LockIcon = () => (
  <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <rect x="4" y="9" width="12" height="9" rx="2" />
    <path d="M7 9V6a3 3 0 016 0v3" />
    <circle cx="10" cy="14" r="1" fill="currentColor" stroke="none" />
  </svg>
);

// ── Main page ─────────────────────────────────────────────────────────────────
export default function SetupPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token") || "";

  // "loading" | "invalid" | "form" | "submitting" | "done"
  const [stage, setStage] = useState("loading");
  const [invalidReason, setInvalidReason] = useState("error");
  const [tokenData, setTokenData] = useState(null); // { email, clientName }

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [formError, setFormError] = useState("");

  // Verify the token on mount
  useEffect(() => {
    if (!token) {
      setInvalidReason("no_token");
      setStage("invalid");
      return;
    }
    verifyToken({ token })
      .then((result) => {
        const data = result.data;
        if (data.valid) {
          setTokenData({ email: data.email, clientName: data.clientName });
          setStage("form");
        } else {
          setInvalidReason(data.reason || "error");
          setStage("invalid");
        }
      })
      .catch(() => {
        setInvalidReason("error");
        setStage("invalid");
      });
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    if (password.length < 8) {
      setFormError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setFormError("Passwords don't match.");
      return;
    }

    setStage("submitting");
    try {
      const result = await activateAccount({ token, password });
      await signInWithCustomToken(auth, result.data.customToken);
      setStage("done");
      setTimeout(() => navigate("/client", { replace: true }), 1800);
    } catch (err) {
      const msg = err?.message || "Something went wrong. Please try again.";
      setFormError(msg);
      setStage("form");
    }
  };

  return (
    <MarketingLayout><div className="account-setup">
      {/* Top bar */}
      <div className="border-b border-cream/[0.06] px-6 py-4">
        <a href="/" className="font-serif text-lg font-bold tracking-tight text-cream">Binary Baker <span aria-hidden="true">↗</span></a>
      </div>

      {/* Content */}
      <div className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">

          {/* ── Loading ── */}
          {stage === "loading" && (
            <div className="text-center">
              <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-2 border-cream/[0.08] border-t-blue" />
              <p className="text-sm text-cream/40">Verifying your invite link…</p>
            </div>
          )}

          {/* ── Invalid ── */}
          {stage === "invalid" && (
            <div className="rounded-2xl border border-rose-500/20 bg-rose-500/[0.07] p-8 text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-rose-500/30 bg-rose-500/[0.1] text-rose-400">
                <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                  <path d="M10 6v4M10 14h.01" />
                  <circle cx="10" cy="10" r="8" />
                </svg>
              </div>
              <h1 className="mb-2 font-serif text-xl text-cream">Link not valid</h1>
              <p className="mb-6 text-sm leading-relaxed text-cream/55">
                {INVALID_MESSAGES[invalidReason] || INVALID_MESSAGES.error}
              </p>
              <a
                href="mailto:bradley@binarybaker.co.za"
                className="text-sm font-semibold text-blue transition hover:text-blue/80"
              >
                Contact Binary Baker for a new invite →
              </a>
            </div>
          )}

          {/* ── Form ── */}
          {(stage === "form" || stage === "submitting") && tokenData && (
            <div className="rounded-2xl border border-cream/[0.1] bg-[#080e1a] p-8 shadow-[0_32px_80px_rgba(0,0,0,0.5)]">
              {/* Icon */}
              <div className="mb-6 flex h-11 w-11 items-center justify-center rounded-xl bg-blue/[0.15] text-blue">
                <LockIcon />
              </div>

              <h1 className="mb-1 font-serif text-2xl text-cream">Set your password</h1>
              <p className="mb-6 text-sm text-cream/45">
                Welcome{tokenData.clientName ? `, ${tokenData.clientName}` : ""}. Create a password for{" "}
                <span className="font-mono text-cream/70">{tokenData.email}</span>.
              </p>

              <form className="space-y-4" onSubmit={handleSubmit}>
                <label className={labelBase}>
                  Password
                  <div className="relative">
                    <input
                      className={inputBase}
                      type={showPw ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="At least 8 characters"
                      required
                      autoFocus
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      tabIndex={-1}
                      onClick={() => setShowPw((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-cream/30 transition hover:text-cream/60"
                    >
                      {showPw ? "Hide" : "Show"}
                    </button>
                  </div>
                </label>

                <label className={labelBase}>
                  Confirm password
                  <input
                    className={inputBase}
                    type={showPw ? "text" : "password"}
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    placeholder="Repeat your password"
                    required
                    autoComplete="new-password"
                  />
                </label>

                {/* Password strength indicator */}
                {password.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="flex gap-1">
                      {[8, 10, 14].map((len, i) => (
                        <div
                          key={i}
                          className={`h-1 flex-1 rounded-full transition-colors ${
                            password.length >= len
                              ? ["bg-rose-500", "bg-amber-400", "bg-emerald-500"][i]
                              : "bg-cream/[0.08]"
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-[0.68rem] text-cream/35">
                      {password.length < 8
                        ? "Too short"
                        : password.length < 10
                        ? "Weak"
                        : password.length < 14
                        ? "Good"
                        : "Strong"}
                    </p>
                  </div>
                )}

                {formError && (
                  <p className="rounded-lg border border-rose-500/30 bg-rose-500/[0.08] px-4 py-2.5 text-sm text-rose-400">
                    {formError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={stage === "submitting"}
                  className={`${buttonPrimary} w-full justify-center ${stage === "submitting" ? "opacity-60 cursor-not-allowed" : ""}`}
                >
                  {stage === "submitting" ? "Setting up your account…" : "Create account & sign in"}
                </button>
              </form>
            </div>
          )}

          {/* ── Done ── */}
          {stage === "done" && (
            <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.07] p-8 text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-emerald-500/30 bg-emerald-500/[0.1] text-emerald-400">
                <CheckIcon />
              </div>
              <h1 className="mb-2 font-serif text-xl text-cream">You're in</h1>
              <p className="text-sm text-cream/55">Account created. Redirecting to your portal…</p>
            </div>
          )}

          {/* Footer note */}
          {stage !== "loading" && stage !== "done" && (
            <p className="mt-6 text-center text-xs text-cream/25">
              Powered by{" "}
              <a href="https://binarybaker.co.za" className="text-cream/40 transition hover:text-cream/60">
                Binary Baker
              </a>
            </p>
          )}
        </div>
      </div>
    </div></MarketingLayout>
  );
}
