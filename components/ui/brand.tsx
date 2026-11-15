import type { Badge as B } from "@/lib/status";

/** Wordmark: "Bravo" heavy in the heading face, "Motors" lighter beside it. One component, swap here. */
export function Wordmark({ className = "", inverse = false }: { className?: string; inverse?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2 select-none ${className}`} aria-label="Bravo Motors">
      <span aria-hidden className={`heading grid size-8 place-items-center rounded-[9px] pb-px text-[1.125rem] ${inverse ? "bg-white text-brand" : "bg-brand text-white"}`}>
        B
      </span>
      <span aria-hidden className="heading text-[1.25rem] leading-none tracking-[-0.03em]">
        Bravo<span className="font-semibold text-muted"> Motors</span>
      </span>
    </span>
  );
}

const BADGE_STYLES: Record<B["kind"], string> = {
  sold: "bg-sold text-white",
  reserved: "bg-warning-soft text-warning",
  coming_soon: "bg-white text-ink ring-1 ring-line-strong",
  discounted: "bg-danger text-white",
  price_drop: "bg-danger text-white",
  new: "bg-brand text-white",
  featured: "bg-white text-ink ring-1 ring-line-strong",
};

/** One badge component everywhere. Max two per card, priority Sold > Reserved > Reduced > New (rule in lib/status). */
export function Badge({ badge, className = "" }: { badge: B; className?: string }) {
  return (
    <span className={`inline-flex h-6 items-center rounded-full px-2.5 text-[0.75rem] font-semibold leading-none ${BADGE_STYLES[badge.kind]} ${className}`}>
      {badge.kind === "price_drop" ? "Reduced" : badge.label}
    </span>
  );
}

/** Full-width SOLD band across a photo. */
export function SoldBand({ large = false }: { large?: boolean }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2">
      <div className={`bg-sold/90 text-center text-white ${large ? "py-3" : "py-1.5"}`}>
        <span className={`heading tracking-[0.3em] ${large ? "text-2xl md:text-3xl" : "text-[0.9375rem]"}`}>SOLD</span>
      </div>
    </div>
  );
}
