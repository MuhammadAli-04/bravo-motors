import { plateNo } from "@/lib/format";
import type { Badge as B } from "@/lib/status";

/** Wordmark: BRAVO set expanded and heavy, MOTORS letterspaced beneath a hairline. */
export function Wordmark({ className = "", compact = false }: { className?: string; compact?: boolean }) {
  return (
    <span className={`inline-flex flex-col leading-none select-none ${className}`} aria-label="Bravo Motors">
      <span aria-hidden className="display text-[1.35rem] tracking-[-0.03em]" style={{ fontStretch: "125%" }}>
        BRAVO
      </span>
      {!compact && (
        <span aria-hidden className="mt-[3px] border-t border-current/30 pt-[3px] text-[0.55rem] font-semibold tracking-[0.42em]">
          MOTORS
        </span>
      )}
    </span>
  );
}

/** The catalogue number every car carries, set like a small white front plate (hairline edge so it holds on paper). */
export function PlateNo({ n, className = "" }: { n: number; className?: string }) {
  return (
    <span className={`num inline-flex items-center gap-1.5 rounded-[2px] bg-plate px-1.5 py-[3px] text-[0.6875rem] font-bold leading-none tracking-[0.06em] text-paper ring-1 ring-inset ring-line ${className}`}>
      <span className="font-semibold opacity-60">PLATE</span>
      {plateNo(n)}
    </span>
  );
}

const BADGE_STYLES: Record<B["kind"], string> = {
  sold: "bg-paper text-ground",
  reserved: "border border-accent-deep text-accent-deep bg-ground/80",
  coming_soon: "border border-paper-2/60 text-paper bg-ground/80",
  discounted: "bg-accent text-accent-ink",
  price_drop: "bg-accent text-accent-ink",
  new: "bg-paper text-ground",
  featured: "border border-paper/40 text-paper bg-ground/70",
};

/** One badge component everywhere. Small, high contrast, max two per card (rule lives in lib/status). */
export function Badge({ badge, className = "" }: { badge: B; className?: string }) {
  return (
    <span className={`inline-flex h-6 items-center rounded-[2px] px-2 text-[0.6875rem] font-bold uppercase leading-none tracking-[0.08em] backdrop-blur-[2px] ${BADGE_STYLES[badge.kind]} ${className}`}>
      {badge.label}
    </span>
  );
}

/** Diagonal SOLD ribbon across the photograph. */
export function SoldRibbon({ large = false }: { large?: boolean }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div
        className={`absolute left-1/2 top-1/2 w-[160%] -translate-x-1/2 -translate-y-1/2 -rotate-[14deg] border-y border-ground/30 bg-paper text-center text-ground shadow-[0_8px_24px_rgb(40_30_15/0.28)] ${large ? "py-3" : "py-1.5"}`}
      >
        <span className={`display ${large ? "text-4xl md:text-6xl" : "text-xl"} tracking-[0.18em]`}>SOLD</span>
      </div>
    </div>
  );
}
