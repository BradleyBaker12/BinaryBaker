/**
 * BINARY BAKER — FORM COMPONENTS
 * Label, Input, Textarea, Select, FormField, Checkbox.
 * All styled from form tokens — never duplicate class strings in page files.
 */
import { forwardRef, useId } from "react";
import { form } from "./tokens";

// ─────────────────────────────────────────────────────────────────────────────
// LABEL
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @param {{ htmlFor?: string, children: React.ReactNode, className?: string }} props
 */
export function Label({ htmlFor, children, className = "" }) {
  return (
    <label htmlFor={htmlFor} className={`${form.label} ${className}`}>
      {children}
    </label>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// INPUT
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @param {{ size?: 'md'|'lg', error?: string, [key: string]: any }} props
 */
export const Input = forwardRef(function Input({ size = "md", error, className = "", ...rest }, ref) {
  const base = size === "lg" ? form.inputLg : form.input;
  const errorCls = error ? "border-rose-500/50 focus:border-rose-500/50 focus:ring-rose-500/20" : "";
  return (
    <div className="w-full">
      <input ref={ref} className={`${base} ${errorCls} ${className}`} {...rest} />
      {error && <p className={`mt-1.5 ${form.error}`}>{error}</p>}
    </div>
  );
});

// ─────────────────────────────────────────────────────────────────────────────
// TEXTAREA
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @param {{ rows?: number, error?: string, [key: string]: any }} props
 */
export const Textarea = forwardRef(function Textarea({ rows = 4, error, className = "", ...rest }, ref) {
  const errorCls = error ? "border-rose-500/50 focus:border-rose-500/50 focus:ring-rose-500/20" : "";
  return (
    <div className="w-full">
      <textarea ref={ref} rows={rows} className={`${form.textarea} ${errorCls} ${className}`} {...rest} />
      {error && <p className={`mt-1.5 ${form.error}`}>{error}</p>}
    </div>
  );
});

// ─────────────────────────────────────────────────────────────────────────────
// SELECT
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @param {{ error?: string, children: React.ReactNode, [key: string]: any }} props
 */
export const Select = forwardRef(function Select({ error, children, className = "", ...rest }, ref) {
  const errorCls = error ? "border-rose-500/50" : "";
  return (
    <div className="relative w-full">
      <select ref={ref} className={`${form.select} ${errorCls} ${className}`} {...rest}>
        {children}
      </select>
      {/* Chevron icon */}
      <svg
        className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-cream/40"
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden="true"
      >
        <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {error && <p className={`mt-1.5 ${form.error}`}>{error}</p>}
    </div>
  );
});

// ─────────────────────────────────────────────────────────────────────────────
// FORM FIELD
// Label + Input/Textarea/Select + hint/error — all in one. Most common pattern.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @param {{
 *   label: string,
 *   hint?: string,
 *   error?: string,
 *   required?: boolean,
 *   children: React.ReactNode,
 *   className?: string
 * }} props
 */
export function FormField({ label, hint, error, required = false, children, className = "" }) {
  const id = useId();
  const child = children;
  const cloned = child
    ? { ...child, props: { ...child.props, id: child.props?.id || id, "aria-describedby": error ? `${id}-err` : hint ? `${id}-hint` : undefined } }
    : null;
  return (
    <div className={`grid gap-1.5 ${className}`}>
      <label htmlFor={id} className={form.label}>
        {label}
        {required && <span className="ml-0.5 text-rose-400" aria-hidden="true">*</span>}
      </label>
      {cloned ?? children}
      {hint && !error && <p id={`${id}-hint`} className={form.hint}>{hint}</p>}
      {error && <p id={`${id}-err`} className={form.error} role="alert">{error}</p>}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// FORM ROW
// Horizontal grid of multiple FormFields.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @param {{ cols?: 2|3, children: React.ReactNode, className?: string }} props
 */
export function FormRow({ cols = 2, children, className = "" }) {
  const colMap = { 2: "sm:grid-cols-2", 3: "sm:grid-cols-3" };
  return (
    <div className={`grid gap-4 ${colMap[cols] || colMap[2]} ${className}`}>
      {children}
    </div>
  );
}
