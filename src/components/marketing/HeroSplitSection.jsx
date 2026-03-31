/**
 * BINARY BAKER — PAGE HERO
 * Full-bleed hero with dark background, two-column layout, and unique right panels.
 *
 * panel.type:
 *   "workflow"        → vertical timeline with glowing nodes + animated scan line
 *   "showcase"        → mini project dashboard with stacked project cards
 *   "studio-snapshot" → floating studio card with attribute rows + active badge
 *   "process"         → numbered steps with connecting vertical line
 *   "studio"          → key/value data table
 *   "work"            → project count + category chips
 *   "contact"         → studio availability card with channels
 */
import { Link } from "react-router-dom";
import { buttonPrimary } from "../../styles/uiTokens.js";

// ─── Shared panel shell ────────────────────────────────────────────────────────
// All panels share the same glass card container.

function PanelShell({ children, float = false, className = "" }) {
  return (
    <div
      className={`relative rounded-2xl border border-white/[0.08] bg-[#0c0e1a]/90 shadow-2xl shadow-black/40 backdrop-blur-md ${float ? "animate-float" : ""} ${className}`}
    >
      {/* Subtle inner highlight on top edge */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px rounded-t-2xl bg-gradient-to-r from-transparent via-white/[0.10] to-transparent" />
      {children}
    </div>
  );
}

// ─── Breadcrumb strip ─────────────────────────────────────────────────────────

function Breadcrumbs({ crumbs = [] }) {
  if (!crumbs.length) return null;
  return (
    <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-2">
      {crumbs.map((crumb, i) => (
        <span key={crumb.path} className="flex items-center gap-2">
          {i > 0 && <span className="text-cream/15" aria-hidden="true">/</span>}
          {i < crumbs.length - 1 ? (
            <Link to={crumb.path} className="text-xs text-cream/30 transition hover:text-cream/65">
              {crumb.name}
            </Link>
          ) : (
            <span className="text-xs font-medium text-cream/50">{crumb.name}</span>
          )}
        </span>
      ))}
    </nav>
  );
}

// ─── Panel: Studio snapshot (About) ───────────────────────────────────────────

const snapshotIcons = {
  location: (
    <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 2a4.5 4.5 0 014.5 4.5C12.5 10 8 14 8 14S3.5 10 3.5 6.5A4.5 4.5 0 018 2z"/><circle cx="8" cy="6.5" r="1.5"/>
    </svg>
  ),
  focus: (
    <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="8" cy="8" r="6.5"/><circle cx="8" cy="8" r="3"/><circle cx="8" cy="8" r="1"/>
    </svg>
  ),
  systems: (
    <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <rect x="1.5" y="2" width="13" height="9" rx="1.5"/><path d="M5 14h6M8 11v3"/><path d="M4.5 6l2 2 4-4"/>
    </svg>
  ),
  comms: (
    <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 5H2a1 1 0 00-1 1v6a1 1 0 001 1h2v2l3-2h7a1 1 0 001-1V6a1 1 0 00-1-1z"/>
    </svg>
  ),
  pricing: (
    <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2.5" y="1.5" width="11" height="13" rx="1.5"/><path d="M5 5h6M5 8h4M5 11h3"/>
    </svg>
  ),
};

const snapshotRows = [
  { icon: "location", label: "Gauteng, South Africa",           accent: "text-blue/70",     bg: "bg-blue/[0.08]",        border: "border-blue/20"        },
  { icon: "focus",    label: "Custom software for SMEs",        accent: "text-violet/70",   bg: "bg-violet/[0.08]",      border: "border-violet/20"      },
  { icon: "systems",  label: "Live systems delivered",          accent: "text-emerald-400", bg: "bg-emerald-500/[0.08]", border: "border-emerald-500/20" },
  { icon: "comms",    label: "Direct line to the developer",    accent: "text-blue/70",     bg: "bg-blue/[0.08]",        border: "border-blue/20"        },
  { icon: "pricing",  label: "Fixed-price, always quoted first",accent: "text-violet/70",   bg: "bg-violet/[0.08]",      border: "border-violet/20"      },
];

function PanelStudioSnapshot() {
  return (
    <PanelShell float>
      {/* Ambient glow behind panel */}
      <div className="pointer-events-none absolute -top-16 left-1/2 h-32 w-56 -translate-x-1/2 rounded-full bg-blue/[0.12] blur-3xl" aria-hidden="true" />

      <div className="relative p-6">
        {/* Studio header */}
        <div className="mb-5 flex items-center gap-3.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-blue/30 bg-blue/[0.14] font-mono text-[0.65rem] font-bold text-blue/90">
            BB
          </div>
          <div>
            <p className="text-sm font-bold text-cream/90">Binary Baker</p>
            <p className="font-mono text-[0.54rem] uppercase tracking-[0.2em] text-cream/28">Est. 2024 · Gauteng</p>
          </div>
          <span className="ml-auto flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/[0.08] px-2.5 py-1">
            <span className="relative flex h-1.5 w-1.5 rounded-full bg-emerald-400">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-55" />
            </span>
            <span className="font-mono text-[0.5rem] uppercase tracking-[0.18em] text-emerald-400">Active</span>
          </span>
        </div>

        <div className="mb-5 h-px bg-gradient-to-r from-white/[0.09] via-white/[0.04] to-transparent" />

        <ul className="space-y-2.5">
          {snapshotRows.map((row, i) => (
            <li key={i} className="flex items-center gap-3">
              <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border ${row.border} ${row.bg} ${row.accent}`}>
                {snapshotIcons[row.icon]}
              </span>
              <span className="text-sm text-cream/62">{row.label}</span>
            </li>
          ))}
        </ul>

        <div className="mt-5 h-px bg-gradient-to-r from-white/[0.09] via-white/[0.04] to-transparent" />

        <p className="mt-4 font-mono text-[0.52rem] uppercase tracking-widest text-cream/20">
          Taking new projects · Fixed quote before we start
        </p>
      </div>
    </PanelShell>
  );
}

// ─── Panel: Process steps (FreeQuote, BusinessSystems) ────────────────────────

const processStepAccents = [
  { ring: "border-blue/35",        bg: "bg-blue/[0.10]",        text: "text-blue/80"     },
  { ring: "border-violet/35",      bg: "bg-violet/[0.10]",      text: "text-violet/80"   },
  { ring: "border-emerald-500/35", bg: "bg-emerald-500/[0.10]", text: "text-emerald-400" },
  { ring: "border-amber-500/35",   bg: "bg-amber-500/[0.10]",   text: "text-amber-400"   },
];

function PanelProcess({ steps = [], label }) {
  return (
    <PanelShell>
      <div className="p-6">
        {label && (
          <p className="mb-5 font-mono text-[0.58rem] uppercase tracking-[0.3em] text-cream/28">{label}</p>
        )}
        <div className="relative">
          <div className="absolute left-[13px] top-5 h-[calc(100%-28px)] w-px bg-gradient-to-b from-cream/[0.10] to-cream/[0.03]" aria-hidden="true" />
          <ol className="space-y-5">
            {steps.map((step, i) => {
              const acc = processStepAccents[i % processStepAccents.length];
              return (
                <li key={i} className="flex items-start gap-4">
                  <span className={`relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border ${acc.ring} ${acc.bg} font-mono text-[0.58rem] font-semibold ${acc.text}`}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div className="pt-0.5">
                    <p className="text-sm font-semibold text-cream/80">{step.title}</p>
                    {step.detail && (
                      <p className="mt-0.5 text-xs leading-relaxed text-cream/38">{step.detail}</p>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </PanelShell>
  );
}

// ─── Panel: Studio facts (service sub-pages) ──────────────────────────────────

function PanelStudio({ facts = [], label, footnote }) {
  return (
    <PanelShell>
      <div className="p-6">
        {label && (
          <>
            <p className="mb-1 font-mono text-[0.58rem] uppercase tracking-[0.3em] text-blue/60">{label}</p>
            <div className="mb-4 h-px bg-gradient-to-r from-blue/20 to-transparent" />
          </>
        )}
        <dl className="divide-y divide-cream/[0.05]">
          {facts.map(({ key, value }, i) => (
            <div key={key} className="flex items-baseline justify-between gap-4 py-2.5 first:pt-0 last:pb-0">
              <dt className="text-xs text-cream/32">{key}</dt>
              <dd className={`text-right text-sm font-semibold ${i === 0 ? "text-cream/85" : "text-cream/75"}`}>{value}</dd>
            </div>
          ))}
        </dl>
        {footnote && (
          <p className="mt-5 border-t border-cream/[0.05] pt-4 text-xs leading-relaxed text-cream/32">{footnote}</p>
        )}
      </div>
    </PanelShell>
  );
}

// ─── Panel: Project showcase (Portfolio) ──────────────────────────────────────

function PanelShowcase({ projects = [], label, footer }) {
  return (
    <PanelShell>
      {/* Ambient top glow */}
      <div className="pointer-events-none absolute -top-10 left-1/4 h-20 w-40 rounded-full bg-blue/[0.10] blur-2xl" aria-hidden="true" />

      <div className="relative p-5">
        {label && (
          <p className="mb-4 font-mono text-[0.58rem] uppercase tracking-[0.3em] text-cream/28">{label}</p>
        )}

        <div className="space-y-2">
          {projects.map((proj, i) => (
            <div
              key={i}
              className="group flex items-center gap-3.5 rounded-xl border border-cream/[0.06] bg-white/[0.02] p-3.5 transition duration-200 hover:border-blue/28 hover:bg-blue/[0.05]"
            >
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border font-mono text-[0.68rem] font-bold transition duration-200 group-hover:scale-105 ${proj.avatarBorder} ${proj.avatarBg} ${proj.avatarColor}`}
              >
                {proj.avatar}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-sm font-semibold text-cream/88 transition group-hover:text-cream">
                    {proj.name}
                  </p>
                  <span className="flex shrink-0 items-center gap-1.5">
                    <span className={`relative flex h-1.5 w-1.5 rounded-full ${proj.status === "Live" ? "bg-emerald-400" : "bg-blue/70"}`}>
                      {proj.status === "Live" && (
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-55" />
                      )}
                    </span>
                    <span className={`font-mono text-[0.5rem] uppercase tracking-[0.18em] ${proj.status === "Live" ? "text-emerald-400" : "text-blue/70"}`}>
                      {proj.status}
                    </span>
                  </span>
                </div>

                <p className="mt-0.5 truncate text-xs text-cream/38">{proj.description}</p>

                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {proj.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md border border-cream/[0.07] bg-cream/[0.03] px-1.5 py-0.5 font-mono text-[0.5rem] uppercase tracking-wider text-cream/28"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {footer && (
          <div className="mt-4 flex items-center justify-between border-t border-cream/[0.05] pt-4">
            <p className="font-mono text-[0.52rem] uppercase tracking-widest text-cream/20">{footer}</p>
            <div className="flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500/45" />
              <span className="h-1.5 w-1.5 rounded-full bg-blue/38" />
              <span className="h-1.5 w-1.5 rounded-full bg-violet/38" />
            </div>
          </div>
        )}
      </div>
    </PanelShell>
  );
}

// ─── Panel: Portfolio / work (legacy) ─────────────────────────────────────────

function PanelWork({ count, categories = [], label, note }) {
  return (
    <PanelShell>
      <div className="p-6">
        {label && (
          <p className="mb-4 font-mono text-[0.58rem] uppercase tracking-[0.3em] text-cream/28">{label}</p>
        )}
        {count && (
          <div className="mb-5 border-b border-cream/[0.06] pb-5">
            <p className="font-mono text-5xl font-bold leading-none text-cream/[0.08]">{count}</p>
            <p className="mt-1 text-xs text-cream/38">projects shipped</p>
          </div>
        )}
        {categories.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {categories.map((cat) => (
              <span
                key={cat}
                className="inline-flex items-center rounded-lg border border-blue/18 bg-blue/[0.06] px-2.5 py-1 text-[0.65rem] font-semibold text-blue/65"
              >
                {cat}
              </span>
            ))}
          </div>
        )}
        {note && <p className="mt-5 text-xs text-cream/28">{note}</p>}
      </div>
    </PanelShell>
  );
}

// ─── Panel: Generic info (legal pages, etc.) ──────────────────────────────────

function PanelInfo({ eyebrow, title, body, points = [] }) {
  return (
    <PanelShell>
      <div className="p-6">
        {eyebrow && (
          <p className="mb-3 font-mono text-[0.58rem] uppercase tracking-[0.3em] text-blue/60">{eyebrow}</p>
        )}
        {title && (
          <p className="mb-4 text-sm font-bold leading-snug text-cream/85">{title}</p>
        )}
        {body && (
          <p className="mb-4 text-xs leading-relaxed text-cream/45">{body}</p>
        )}
        {points.length > 0 && (
          <ul className="space-y-2.5">
            {points.map((point, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue/60" aria-hidden="true" />
                <span className="text-xs leading-relaxed text-cream/55">{point}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </PanelShell>
  );
}

// ─── Panel: Contact ───────────────────────────────────────────────────────────

function PanelContact({ responseTime, channels = [] }) {
  return (
    <PanelShell>
      {/* Ambient glow */}
      <div className="pointer-events-none absolute -top-10 right-8 h-24 w-36 rounded-full bg-violet/[0.10] blur-2xl" aria-hidden="true" />

      <div className="relative p-6">
        {/* Header — studio identity + availability */}
        <div className="mb-5 flex items-center justify-between gap-3 border-b border-cream/[0.06] pb-5">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-blue/28 bg-blue/[0.12] font-mono text-[0.6rem] font-bold text-blue/85">
              BB
            </div>
            <div>
              <p className="text-[0.8rem] font-semibold text-cream/88">Binary Baker</p>
              <p className="font-mono text-[0.52rem] uppercase tracking-widest text-cream/28">Gauteng, SA</p>
            </div>
          </div>
          <span className="flex items-center gap-1.5 rounded-full border border-emerald-500/22 bg-emerald-500/[0.07] px-2.5 py-1">
            <span className="relative flex h-1.5 w-1.5 rounded-full bg-emerald-400">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-55" />
            </span>
            <span className="font-mono text-[0.5rem] uppercase tracking-[0.18em] text-emerald-400">Available</span>
          </span>
        </div>

        {/* Response time */}
        {responseTime && (
          <div className="mb-5">
            <p className="mb-1 font-mono text-[0.54rem] uppercase tracking-[0.25em] text-cream/28">First response</p>
            <p className="font-mono text-2xl font-bold tracking-tight text-cream/85">{responseTime}</p>
          </div>
        )}

        {/* Channel rows */}
        <div className="space-y-2">
          {channels.map((ch) => (
            <a
              key={ch.href}
              href={ch.href}
              className="group flex items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-2.5 transition duration-200 hover:border-blue/28 hover:bg-blue/[0.05]"
            >
              <span className="text-sm text-cream/42 transition group-hover:text-cream/65">{ch.label}</span>
              <span className="font-mono text-xs text-blue/75 transition group-hover:text-blue">{ch.value} →</span>
            </a>
          ))}
        </div>

        {/* Footer */}
        <p className="mt-5 border-t border-cream/[0.05] pt-4 font-mono text-[0.52rem] uppercase tracking-widest text-cream/18">
          No spam · No sales calls · Just a real reply
        </p>
      </div>
    </PanelShell>
  );
}

// ─── Panel: Workflow timeline (Services) ──────────────────────────────────────

const workflowAccents = [
  { ring: "border-blue/50",         glow: "bg-blue/20",         label: "text-blue/80",    scanVia: "rgba(29,153,242,0.7)"  },
  { ring: "border-violet/50",       glow: "bg-violet/20",       label: "text-violet/80",  scanVia: "rgba(83,54,239,0.7)"   },
  { ring: "border-emerald-500/50",  glow: "bg-emerald-500/20",  label: "text-emerald-400",scanVia: "rgba(16,185,129,0.7)"  },
  { ring: "border-amber-500/50",    glow: "bg-amber-500/20",    label: "text-amber-400",  scanVia: "rgba(245,158,11,0.7)"  },
];

const workflowDefaultIcons = [
  <svg key="disc" viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><circle cx="7" cy="7" r="4.5"/><path d="M10.5 10.5l3 3"/></svg>,
  <svg key="quot" viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="1" width="12" height="14" rx="1.5"/><path d="M5 5h6M5 8h4M5 11h3"/></svg>,
  <svg key="bld"  viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 4l-3 4 3 4M11 4l3 4-3 4M9 2l-2 12"/></svg>,
  <svg key="live" viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M8 2l1.5 3h3l-2.5 2 1 3.5L8 9l-3 1.5 1-3.5L3.5 5h3L8 2z"/><path d="M8 9v5"/></svg>,
];

function PanelWorkflow({ steps = [], label }) {
  const cycleDuration = steps.length - 1;
  return (
    <PanelShell>
      <div className="p-6">
        {label && (
          <p className="mb-6 font-mono text-[0.58rem] uppercase tracking-[0.3em] text-cream/28">{label}</p>
        )}
        <ol className="relative space-y-0">
          {steps.map((step, i) => {
            const acc = workflowAccents[i % workflowAccents.length];
            const icon = step.icon || workflowDefaultIcons[i] || null;
            const isLast = i === steps.length - 1;
            return (
              <li key={i} className="relative flex gap-4">
                {!isLast && (
                  <div className="absolute left-[14px] top-[30px] h-[calc(100%-14px)] w-px overflow-hidden bg-gradient-to-b from-white/[0.12] to-white/[0.04]" aria-hidden="true">
                    <div
                      className="animate-scan-down absolute inset-x-0 top-0 h-8"
                      style={{
                        background: `linear-gradient(to bottom, transparent, ${acc.scanVia}, transparent)`,
                        animationDuration: `${cycleDuration}s`,
                        animationDelay: `${i}s`,
                      }}
                    />
                  </div>
                )}
                <div className="relative z-10 flex flex-col items-center">
                  <div className={`relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full border ${acc.ring} bg-[#0c0e1a]`}>
                    <div className={`absolute inset-0 rounded-full ${acc.glow} blur-[6px]`} aria-hidden="true" />
                    <span className={`relative z-10 ${acc.label}`}>{icon}</span>
                  </div>
                </div>
                <div className="pb-7 pt-0.5">
                  <span className={`font-mono text-[0.52rem] font-bold uppercase tracking-[0.2em] ${acc.label}`}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <p className="mt-0.5 text-sm font-semibold leading-tight text-cream/85">{step.title}</p>
                  {step.detail && (
                    <p className="mt-1 text-xs leading-relaxed text-cream/38">{step.detail}</p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </PanelShell>
  );
}

// ─── Stat strip ───────────────────────────────────────────────────────────────

function StatStrip({ stats = [] }) {
  if (!stats.length) return null;
  return (
    <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-cream/[0.06] pt-6">
      {stats.map((s, i) => (
        <div key={i} className="flex items-baseline gap-1.5">
          <span className="font-mono text-sm font-bold text-cream/68">{s.value}</span>
          <span className="text-[0.72rem] text-cream/28">{s.label}</span>
        </div>
      ))}
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function HeroSplitSection({
  breadcrumbs,
  eyebrow,
  title,
  description,
  primaryAction,
  secondaryAction,
  panel,
  stats,
}) {
  let rightPanel = null;
  if (panel) {
    switch (panel.type) {
      case "process":
        rightPanel = <PanelProcess steps={panel.steps} label={panel.label} />;
        break;
      case "studio":
        rightPanel = <PanelStudio facts={panel.facts} label={panel.label} footnote={panel.footnote} />;
        break;
      case "work":
        rightPanel = <PanelWork count={panel.count} categories={panel.categories} label={panel.label} note={panel.note} />;
        break;
      case "contact":
        rightPanel = <PanelContact responseTime={panel.responseTime} channels={panel.channels} />;
        break;
      case "workflow":
        rightPanel = <PanelWorkflow steps={panel.steps} label={panel.label} />;
        break;
      case "showcase":
        rightPanel = <PanelShowcase projects={panel.projects} label={panel.label} footer={panel.footer} />;
        break;
      case "studio-snapshot":
        rightPanel = <PanelStudioSnapshot />;
        break;
      default:
        rightPanel = <PanelInfo eyebrow={panel.eyebrow} title={panel.title} body={panel.body} points={panel.points || []} />;
    }
  }

  return (
    <section className="full-bleed relative -mt-10 overflow-hidden bg-[#07090d] sm:-mt-14">

      {/* ── Top accent border ── */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-blue/30 to-transparent" aria-hidden="true" />

      {/* ── Background ── */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        {/* Primary glow — large, off-left, not centred */}
        <div className="absolute -left-[10%] top-[5%] h-[540px] w-[480px] rounded-full bg-blue/[0.07] blur-[150px]" />
        {/* Secondary — upper right, compact */}
        <div className="absolute right-[4%] top-[8%] h-[200px] w-[300px] rounded-full bg-violet/[0.07] blur-[90px]" />
        {/* Tertiary — low centre, very faint */}
        <div className="absolute bottom-[0%] left-[38%] h-[180px] w-[380px] rounded-full bg-blue/[0.04] blur-[110px]" />

        {/* Dot grid — tighter than before, more like Linear */}
        <svg className="absolute inset-0 h-full w-full opacity-[0.022]" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="hero-dots" x="0" y="0" width="22" height="22" patternUnits="userSpaceOnUse">
              <circle cx="0.75" cy="0.75" r="0.75" fill="white" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#hero-dots)" />
        </svg>

        {/* Bottom fade into page */}
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#07090d] to-transparent" />
      </div>

      {/* ── Inner container ── */}
      <div className="relative mx-auto max-w-[1280px] px-6 sm:px-10 lg:px-16">
        <div className="flex h-[calc(100vh-65px)] flex-col justify-center gap-12 overflow-hidden py-10 lg:flex-row lg:items-center lg:gap-20">

          {/* ── Left: text ── */}
          <div className="flex-1 lg:max-w-[560px]">
            <Breadcrumbs crumbs={breadcrumbs} />

            {eyebrow && (
              <p className="fade-up mb-4 flex items-center gap-2 font-mono text-[0.62rem] uppercase tracking-[0.32em] text-blue/85">
                <span className="h-1 w-1 rounded-full bg-blue/55" aria-hidden="true" />
                {eyebrow}
              </p>
            )}

            {/* Accent rule — asymmetric width for human feel */}
            <div className="fade-up fade-up-delay-1 mb-5 flex items-center gap-2" aria-hidden="true">
              <div className="h-px w-8 bg-blue/45" />
              <div className="h-px w-3 bg-blue/20" />
            </div>

            <h1 className="fade-up fade-up-delay-1 font-sans text-4xl font-bold leading-[1.06] tracking-[-0.025em] text-cream sm:text-5xl lg:text-[2.85rem]">
              {title}
            </h1>

            {description && (
              <p className="fade-up fade-up-delay-2 mt-5 max-w-[500px] text-[1rem] leading-[1.75] text-cream/45">
                {description}
              </p>
            )}

            {(primaryAction || secondaryAction) && (
              <div className="fade-up fade-up-delay-3 mt-8 flex flex-wrap items-center gap-4">
                {primaryAction && (
                  <Link className={buttonPrimary} to={primaryAction.to}>
                    {primaryAction.label}
                  </Link>
                )}
                {secondaryAction && (
                  <Link
                    className="inline-flex items-center gap-2 text-sm font-medium text-cream/48 transition-colors duration-200 hover:text-cream/80"
                    to={secondaryAction.to}
                  >
                    {secondaryAction.label}
                    <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M3 8h10M9 4l4 4-4 4" />
                    </svg>
                  </Link>
                )}
              </div>
            )}

            {stats && <StatStrip stats={stats} />}
          </div>

          {/* ── Right: panel ── */}
          {rightPanel && (
            <div className="fade-up fade-up-delay-2 w-full lg:max-w-[410px] lg:flex-shrink-0">
              {rightPanel}
            </div>
          )}

        </div>
      </div>

    </section>
  );
}
