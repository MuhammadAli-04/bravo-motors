import type { Badge as B } from "@/lib/status";

/** Wordmark: the name set in the display face, heavy and close, with a small blue full stop. One component, swap here. */
export function Wordmark({ className = "", inverse = false }: { className?: string; inverse?: boolean }) {
  return (
    <span className={`inline-flex items-baseline select-none ${className}`} aria-label="Bravo Motors">
      <span aria-hidden className={`font-[family-name:var(--font-heading)] text-[1.3125rem] font-extrabold leading-none tracking-[-0.045em] ${inverse ? "text-white" : "text-ink"}`}>
        Bravo Motors
      </span>
      <span aria-hidden className={`ms-0.5 size-[0.4rem] rounded-full ${inverse ? "bg-white/70" : "bg-brand"}`} />
    </span>
  );
}

const BADGE_STYLES: Record<B["kind"], string> = {
  sold: "bg-sold text-white",
  reserved: "bg-warning-soft text-warning",
  coming_soon: "bg-white text-ink",
  discounted: "bg-danger text-white",
  price_drop: "bg-danger text-white",
  new: "bg-brand text-white",
  featured: "bg-brand text-white",
};

/** One badge component everywhere. Max two per card, priority Sold > Reserved > Reduced > New (rule in lib/status). */
export function Badge({ badge, className = "" }: { badge: B; className?: string }) {
  return (
    <span className={`inline-flex h-7 items-center rounded-full px-3 font-[family-name:var(--font-heading)] text-[0.8125rem] font-bold leading-none shadow-[0_1px_2px_rgb(11_11_12/0.12)] ${BADGE_STYLES[badge.kind]} ${className}`}>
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
