import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  sendPasswordResetEmail,
  signInWithEmailAndPassword
} from "firebase/auth";
import { auth } from "../firebase.js";
import useInternalPageTitle from "../hooks/useInternalPageTitle.js";
import { useAuthRole } from "../hooks/useAuthRole.js";
import MarketingLayout from "../components/MarketingLayout.jsx";
import {
  contactInputClass,
  contactLabelClass,
  sectionEyebrowLightClass,
  surfaceCardClass,
  surfaceHoverClass
} from "../styles/marketingTokens.js";
import { buttonPrimary } from "../styles/uiTokens.js";
import { resolvePostLoginRoute } from "../utils/roles.js";

const portalHighlights = [
  {
    icon: (
      <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="3" width="16" height="14" rx="2" />
        <path d="M6 8h8M6 12h5" />
      </svg>
    ),
    title: "Project & quote status",
    description: "Track scoping, milestones, and delivery phases in one place."
  },
  {
    icon: (
      <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10 2a5 5 0 015 5v1h1a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V10a2 2 0 012-2h1V7a5 5 0 015-5z" />
        <circle cx="10" cy="13" r="1.2" />
      </svg>
    ),
    title: "Secure access",
    description: "Invitation-only portal — your data stays private and role-controlled."
  },
  {
    icon: (
      <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 4h12v2H4zM4 9h8v2H4zM4 14h6v2H4z" />
      </svg>
    ),
    title: "Documents & deliverables",
    description: "Access files, approvals, and handoff notes without back-and-forth."
  },
  {
    icon: (
      <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="5" width="16" height="12" rx="2" />
        <path d="M6 5V4a2 2 0 014 0v1M10 11v2" />
        <circle cx="10" cy="10" r="1" />
      </svg>
    ),
    title: "Billing snapshots",
    description: "Review invoices, payment milestones, and billing timelines."
  }
];

const errorMessages = {
  "auth/invalid-credential": "Invalid email or password.",
  "auth/invalid-email": "Please enter a valid email address.",
  "auth/user-not-found": "No account found with that email.",
  "auth/wrong-password": "Incorrect password.",
  "auth/too-many-requests": "Too many attempts. Please try again later."
};

export default function Portal() {
  const [formValues, setFormValues] = useState({ email: "", password: "" });
  const [status, setStatus] = useState({ loading: false, error: "", message: "" });
  const [resetMode, setResetMode] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  useInternalPageTitle(location.pathname);

  // useAuthRole resolves from claims → org membership → users/{uid} doc
  const { role, loading: roleLoading, uid } = useAuthRole();

  // Redirect once auth is resolved — use uid (not role) as the gate so first-time
  // clients with no users/{uid} doc yet (role=null) still get sent to /client
  useEffect(() => {
    if (!roleLoading && uid) {
      const from = location.state?.from;
      const fromPath = from
        ? `${from.pathname || ""}${from.search || ""}${from.hash || ""}`
        : "";
      const destination = resolvePostLoginRoute(role, fromPath);
      navigate(destination, { replace: true });
    }
  }, [role, roleLoading, uid, navigate, location]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormValues((prev) => ({ ...prev, [name]: value }));
  };

  const handleSignIn = async (e) => {
    e.preventDefault();
    setStatus({ loading: true, error: "", message: "" });
    try {
      // Sign in — useAuthRole will update and the useEffect above will redirect
      await signInWithEmailAndPassword(auth, formValues.email, formValues.password);
    } catch (err) {
      const msg = errorMessages[err.code] || "Unable to sign in. Please try again.";
      setStatus({ loading: false, error: msg, message: "" });
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!formValues.email.trim()) {
      setStatus({ loading: false, error: "Enter your email address above first.", message: "" });
      return;
    }
    setStatus({ loading: true, error: "", message: "" });
    try {
      await sendPasswordResetEmail(auth, formValues.email.trim());
      setStatus({ loading: false, error: "", message: "Reset link sent — check your inbox." });
      setResetMode(false);
    } catch (err) {
      const msg = errorMessages[err.code] || "Failed to send reset email.";
      setStatus({ loading: false, error: msg, message: "" });
    }
  };

  return (
    <MarketingLayout>
      {/* Hero split */}
      <section className="grid items-center gap-12 py-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,480px)] lg:gap-16 lg:py-16">

        {/* Left — copy */}
        <div className="reveal">
          <p className={sectionEyebrowLightClass}>Client &amp; staff portal</p>
          <h1 className="mt-4 font-serif text-4xl leading-[1.12] text-cream sm:text-5xl lg:text-[3.25rem]">
            Your Binary Baker workspace.
          </h1>
          <p className="mt-5 max-w-lg text-[1rem] leading-relaxed text-cream/70">
            Projects, billing, documents and support — all in one secure place. Sign in to stay synced with your team.
          </p>

          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {portalHighlights.map((item) => (
              <li key={item.title} className={`${surfaceHoverClass} flex items-start gap-3 p-4`}>
                <span className="mt-0.5 flex-shrink-0 text-blue">{item.icon}</span>
                <div>
                  <p className="text-sm font-semibold text-cream">{item.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-cream/55">{item.description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Right — form card */}
        <div className="reveal">
          <div className={`${surfaceCardClass} relative overflow-hidden p-8`}>
            {/* Subtle gradient accent in the card */}
            <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-blue/10 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-10 -left-10 h-32 w-32 rounded-full bg-violet/10 blur-3xl" />

            <div className="relative">
              <p className="font-mono text-[0.62rem] uppercase tracking-[0.3em] text-cream/45">
                {resetMode ? "Reset password" : "Sign in"}
              </p>
              <p className="mt-1.5 text-xl font-semibold text-cream">
                {resetMode ? "Forgot your password?" : "Welcome back"}
              </p>
              <p className="mt-1 text-sm text-cream/55">
                {resetMode
                  ? "Enter your email and we'll send a reset link."
                  : "Access is by invitation only."}
              </p>
            </div>

            {!resetMode ? (
              <form className="relative mt-7 grid gap-5" onSubmit={handleSignIn}>
                <label className={contactLabelClass}>
                  Email address
                  <input
                    className={contactInputClass}
                    type="email"
                    name="email"
                    placeholder="you@company.co.za"
                    autoComplete="email"
                    value={formValues.email}
                    onChange={handleChange}
                    required
                  />
                </label>
                <label className={contactLabelClass}>
                  Password
                  <input
                    className={contactInputClass}
                    type="password"
                    name="password"
                    placeholder="Your password"
                    autoComplete="current-password"
                    value={formValues.password}
                    onChange={handleChange}
                    required
                  />
                </label>

                <button
                  className={`${buttonPrimary} w-full justify-center py-3 text-[0.95rem] ${status.loading ? "cursor-not-allowed opacity-60" : ""}`}
                  type="submit"
                  disabled={status.loading}
                >
                  {status.loading ? "Signing in..." : "Sign in"}
                </button>

                {status.error && (
                  <p role="alert" className="rounded-[10px] border border-rose-500/25 bg-rose-500/10 px-3 py-2.5 text-sm text-rose-300">
                    {status.error}
                  </p>
                )}
                {status.message && (
                  <p role="status" className="rounded-[10px] border border-blue/30 bg-blue/10 px-3 py-2.5 text-sm text-blue">
                    {status.message}
                  </p>
                )}

                <div className="flex items-center justify-between text-xs text-cream/40">
                  <button
                    type="button"
                    className="transition-colors hover:text-cream/70"
                    onClick={() => {
                      setResetMode(true);
                      setStatus({ loading: false, error: "", message: "" });
                    }}
                  >
                    Forgot password?
                  </button>
                  <a
                    className="transition-colors hover:text-cream/70"
                    href="mailto:bradley@binarybaker.co.za"
                  >
                    Need access?
                  </a>
                </div>
              </form>
            ) : (
              <form className="relative mt-7 grid gap-5" onSubmit={handleResetPassword}>
                <label className={contactLabelClass}>
                  Email address
                  <input
                    className={contactInputClass}
                    type="email"
                    name="email"
                    placeholder="you@company.co.za"
                    autoComplete="email"
                    value={formValues.email}
                    onChange={handleChange}
                    required
                  />
                </label>

                <button
                  className={`${buttonPrimary} w-full justify-center py-3 text-[0.95rem] ${status.loading ? "cursor-not-allowed opacity-60" : ""}`}
                  type="submit"
                  disabled={status.loading}
                >
                  {status.loading ? "Sending..." : "Send reset link"}
                </button>

                {status.error && (
                  <p role="alert" className="rounded-[10px] border border-rose-500/25 bg-rose-500/10 px-3 py-2.5 text-sm text-rose-300">
                    {status.error}
                  </p>
                )}
                {status.message && (
                  <p role="status" className="rounded-[10px] border border-blue/30 bg-blue/10 px-3 py-2.5 text-sm text-blue">
                    {status.message}
                  </p>
                )}

                <button
                  type="button"
                  className="text-left text-xs text-cream/40 transition-colors hover:text-cream/70"
                  onClick={() => {
                    setResetMode(false);
                    setStatus({ loading: false, error: "", message: "" });
                  }}
                >
                  ← Back to sign in
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </MarketingLayout>
  );
}
