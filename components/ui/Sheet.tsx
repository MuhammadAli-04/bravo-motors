"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { IconClose } from "./icons";

/**
 * One overlay component: a bottom sheet on phones, a right-hand panel (side) or centred dialog
 * (center) from the tablet breakpoint up. Built on <dialog> for focus trapping and Escape.
 */
export function Sheet({ open, onClose, title, subtitle, children, footer, side = "right", wide = false, labelledBy }: {
  open: boolean; onClose: () => void; title: ReactNode; subtitle?: ReactNode; children: ReactNode; footer?: ReactNode;
  side?: "right" | "center"; wide?: boolean; labelledBy?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  const id = labelledBy ?? "sheet-title";
  const pos = side === "center"
    ? `md:m-auto md:h-auto md:max-h-[88dvh] md:rounded-[20px] ${wide ? "md:max-w-3xl" : "md:max-w-xl"}`
    : `md:my-0 md:me-0 md:ms-auto md:h-dvh md:max-h-none md:rounded-none md:rounded-s-[20px] ${wide ? "md:max-w-2xl" : "md:max-w-[28rem]"}`;
  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className={`sheet m-0 mt-auto h-auto max-h-[92dvh] w-full max-w-none overflow-hidden rounded-t-[20px] bg-bg p-0 text-ink shadow-[var(--shadow-overlay)] backdrop:bg-ink/40 ${pos}`}
    >
      <div className="flex max-h-[inherit] flex-col md:h-full">
        <div aria-hidden className="mx-auto mt-2.5 h-1 w-10 shrink-0 rounded-full bg-line-strong md:hidden" />
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-line px-5 pb-4 pt-3 md:pt-5">
          <div className="min-w-0">
            <h2 id={id} className="heading-sm text-[1.375rem]">{title}</h2>
            {subtitle && <div className="mt-1 text-[0.9375rem] text-ink-2">{subtitle}</div>}
          </div>
          <button type="button" onClick={onClose} className="btn btn-icon -me-2 -mt-1 bg-surface" aria-label="Close"><IconClose size={20} /></button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5">{children}</div>
        {footer && <div className="pb-safe shrink-0 border-t border-line bg-bg px-5 pt-3 md:pb-4">{footer}</div>}
      </div>
    </dialog>
  );
}
