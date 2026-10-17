import { useEffect, useId } from "react";

export default function Dialog({ open, title, onClose, children }) {
  const titleId = useId();

  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="workspace-dialog-backdrop fixed inset-0 z-50 flex items-end md:items-center md:justify-center bg-ink/70 backdrop-blur-sm md:px-4 md:py-8"
      role="presentation"
      onClick={onClose}
    >
      <div
        className="workspace-dialog w-full md:max-w-2xl max-h-[92dvh] md:max-h-[85dvh] overflow-y-auto rounded-t-2xl md:rounded-2xl border border-cream/[0.12] bg-[#080e1a] p-6 shadow-[0_32px_80px_rgba(0,0,0,0.55)]"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile drag handle */}
        <div className="mb-4 flex justify-center md:hidden">
          <div className="h-1 w-10 rounded-full bg-cream/20" />
        </div>
        <div className="flex items-center justify-between gap-4">
          <h3 id={titleId} className="text-base font-semibold text-cream">
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center rounded-lg border border-cream/[0.12] bg-cream/[0.05] px-3 py-1 text-xs font-semibold text-cream/45 transition hover:text-cream"
          >
            Close
          </button>
        </div>
        <div className="mt-5">{children}</div>
      </div>
    </div>
  );
}
