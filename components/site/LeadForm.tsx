"use client";
import { useState, type FormEvent, type ReactNode } from "react";
import { IconCheck } from "@/components/ui/icons";

/**
 * Every public form posts here: validated on the server, honeypot + rate limit,
 * stored as a lead in the admin inbox.
 */
export function LeadForm({
  kind, carId, meta, children, submitLabel, done, className = "", compact = false,
}: {
  kind: string;
  carId?: string | null;
  meta?: Record<string, unknown>;
  children: ReactNode;
  submitLabel: string;
  done: ReactNode;
  className?: string;
  compact?: boolean;
}) {
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const body: Record<string, unknown> = { kind, carId: carId ?? null, meta: { ...(meta ?? {}) } };
    for (const [k, v] of fd.entries()) {
      if (k.startsWith("meta.")) (body.meta as Record<string, unknown>)[k.slice(5)] = v;
      else body[k] = v;
    }
    setState("sending");
    setError(null);
    setFieldErrors({});
    try {
      const res = await fetch("/api/leads", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFieldErrors(json.fields ?? {});
        setError(json.error ?? "That did not send. Check your connection and try again.");
        setState("error");
        return;
      }
      setState("done");
    } catch {
      setError("That did not send. Check your connection and try again, or call us.");
      setState("error");
    }
  }

  if (state === "done") {
    return (
      <div role="status" className={`flex gap-3 ${className}`}>
        <span className="grid size-8 shrink-0 place-items-center rounded-[2px] bg-accent text-accent-ink"><IconCheck size={18} /></span>
        <div className="text-[0.9375rem] text-paper-2">{done}</div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className={className} data-field-errors={JSON.stringify(fieldErrors)}>
      {/* Honeypot: hidden from people, filled by bots. */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>Company website<input type="text" name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      {children}
      {Object.keys(fieldErrors).length > 0 && (
        <ul className="mt-3 space-y-1 text-[0.875rem] text-[#f08a78]">
          {Object.entries(fieldErrors).map(([k, v]) => <li key={k}>{v}</li>)}
        </ul>
      )}
      {error && !Object.keys(fieldErrors).length && <p role="alert" className="mt-3 text-[0.875rem] text-[#f08a78]">{error}</p>}
      <button type="submit" disabled={state === "sending"} className={`btn-plate mt-4 ${compact ? "" : "w-full sm:w-auto"}`}>
        {state === "sending" ? "Sending…" : submitLabel}
      </button>
    </form>
  );
}

export function Field({ label, name, type = "text", required, autoComplete, placeholder, inputMode, hint, defaultValue, as }: {
  label: string; name: string; type?: string; required?: boolean; autoComplete?: string; placeholder?: string;
  inputMode?: "numeric" | "tel" | "email" | "text"; hint?: string; defaultValue?: string; as?: "textarea";
}) {
  const id = `f-${name}`;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[0.875rem] font-medium text-paper-2">
        {label}{!required && <span className="font-normal text-muted"> (optional)</span>}
      </label>
      {as === "textarea" ? (
        <textarea id={id} name={name} required={required} placeholder={placeholder} defaultValue={defaultValue} rows={3} className="field min-h-24 resize-y" />
      ) : (
        <input id={id} name={name} type={type} required={required} autoComplete={autoComplete} placeholder={placeholder} inputMode={inputMode} defaultValue={defaultValue} className="field" />
      )}
      {hint && <p className="text-[0.8125rem] text-muted">{hint}</p>}
    </div>
  );
}
