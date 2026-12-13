import Image from "next/image";
import Link from "next/link";
import type { ComponentType } from "react";
import { carTitle, formatDistance, formatMoney, relativeDays } from "@/lib/format";
import { displayPrice } from "@/lib/status";
import type { CarLite } from "@/lib/filters";
import { SoldBand } from "@/components/ui/brand";
import { IconArrow } from "@/components/ui/icons";

/* ── Section header: big title and one line under it; the section's action as a pill on the right. ── */
export function SectionHead({ title, note, href, linkLabel, id, center = false }: { title: string; note?: string; href?: string; linkLabel?: string; id?: string; center?: boolean }) {
  return (
    <div data-reveal className={`flex flex-wrap gap-x-8 gap-y-5 ${center ? "flex-col items-center text-center" : "items-end justify-between"}`}>
      <div className={center ? "max-w-2xl" : "max-w-2xl"}>
        <h2 id={id} className="title">{title}</h2>
        {note && <p className={`lede mt-3 ${center ? "mx-auto max-w-[52ch]" : "max-w-[56ch]"}`}>{note}</p>}
      </div>
      {href && (
        <Link href={href} className="btn btn-primary shrink-0">
          {linkLabel} <IconArrow size={17} />
        </Link>
      )}
    </div>
  );
}

/* ── Browse by body type: a big photo, and a white caption card under it with the live count ── */
export function BodyTiles({ tiles }: { tiles: { label: string; href: string; count: number; image: { url: string; alt: string; focus?: string } | null }[] }) {
  const cols = tiles.length >= 3 ? "md:grid-cols-3" : "md:grid-cols-2";
  return (
    <ul className={`grid grid-cols-2 gap-x-3 gap-y-5 md:gap-x-6 md:gap-y-8 ${cols}`}>
      {tiles.map((t) => (
        <li key={t.label}>
          <Link href={t.href} aria-label={`${t.label}, ${t.count} in stock`} className="group block">
            <div className="zoom-photo relative aspect-[4/3] overflow-hidden rounded-[18px] bg-surface md:aspect-[16/11] md:rounded-[24px]">
              {t.image && <Image src={t.image.url} alt="" fill sizes="(min-width:1024px) 380px, (min-width:768px) 30vw, 46vw" className="object-cover" style={{ objectPosition: t.image.focus ?? "50% 55%" }} />}
            </div>
            <div className="mt-2 flex items-center justify-between gap-3 rounded-[18px] border border-line bg-bg px-4 py-3 transition-shadow duration-300 group-hover:shadow-[var(--shadow-lift)] md:mt-3 md:rounded-[20px] md:px-5 md:py-4">
              <div className="min-w-0">
                <p className="heading-sm truncate text-[1.0625rem] md:text-[1.375rem]">{t.label}</p>
                <p className="num text-[0.8125rem] text-ink-2 md:text-[0.9375rem]">{t.count} in stock</p>
              </div>
              <span className="arrow-dot hidden sm:grid"><IconArrow size={18} /></span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/* ── Price drops: was / now / saving, dated ── */
export function PriceDrops({ cars }: { cars: CarLite[] }) {
  return (
    <ul className="grid gap-4 md:grid-cols-3 md:gap-6">
      {cars.map((c) => {
        const dp = displayPrice(c);
        return (
          <li key={c.id}>
            <article className="card card-hover group relative flex h-full gap-4 p-3 md:flex-col md:gap-0">
              <div className="zoom-photo relative aspect-[4/3] w-32 shrink-0 overflow-hidden rounded-[14px] bg-surface md:w-full md:rounded-[16px]">
                {c.images[0] && <Image src={c.images[0].url} alt={c.images[0].alt} fill sizes="(min-width:768px) 400px, 128px" className="object-cover" style={{ objectPosition: c.images[0].focus ?? "50% 55%" }} />}
                <span className="absolute start-2 top-2 rounded-full bg-danger px-3 py-1.5 font-[family-name:var(--font-heading)] text-[0.75rem] font-bold leading-none text-white md:start-3 md:top-3">Reduced</span>
              </div>
              <div className="flex min-w-0 flex-1 flex-col md:px-2 md:pb-2 md:pt-4">
                <h3 className="heading-sm text-[1.125rem] md:text-[1.3125rem]">
                  <Link href={`/cars/${c.slug}`} className="after:absolute after:inset-0">{c.make} {c.model}</Link>
                </h3>
                <p className="num truncate text-[0.875rem] text-ink-2">{c.year} · {formatDistance(c.mileage)}</p>
                <div className="num mt-auto pt-3">
                  <p className="flex items-baseline gap-2 text-[0.875rem]"><s className="text-muted decoration-danger/70">{dp.was ? formatMoney(dp.was) : ""}</s><span className="font-semibold text-success">Save {formatMoney(dp.saving)}</span></p>
                  <p className="heading mt-1 text-[1.5rem]">{formatMoney(dp.price)}</p>
                  {(c.price_reduced_at ?? c.discount_starts_at) && <p className="mt-1 text-[0.8125rem] text-muted">Reduced {relativeDays((c.price_reduced_at ?? c.discount_starts_at)!)}</p>}
                </div>
              </div>
            </article>
          </li>
        );
      })}
    </ul>
  );
}

/* ── Recently sold: a compact row with a SOLD band and the sale date ── */
export function SoldRow({ cars }: { cars: CarLite[] }) {
  return (
    <ul className="no-scrollbar -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 md:mx-0 md:grid md:grid-cols-4 md:gap-5 md:overflow-visible md:px-0">
      {cars.slice(0, 4).map((c) => (
        <li key={c.id} className="w-[46vw] shrink-0 snap-start md:w-auto">
          <Link href={`/cars/${c.slug}`} className="group block">
            <div className="is-sold relative aspect-[4/3] overflow-hidden rounded-[16px] bg-surface md:rounded-[20px]">
              {c.images[0] && <Image src={c.images[0].url} alt={c.images[0].alt} fill sizes="(min-width:1024px) 280px, (min-width:768px) 25vw, 46vw" className="object-cover" style={{ objectPosition: c.images[0].focus ?? "50% 55%" }} />}
              <SoldBand />
            </div>
            <p className="heading-sm mt-3 truncate text-[1rem] md:text-[1.0625rem]">{carTitle(c)}</p>
            <p className="num text-[0.8125rem] text-ink-2">Sold {c.sold_at ? relativeDays(c.sold_at) : ""} · {formatDistance(c.mileage)}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/* ── Reasons to buy here: one tinted disc per idea, read from the owner's own settings ── */
const TINTS = [
  "bg-tint-green text-tint-green-ink",
  "bg-tint-orange text-tint-orange-ink",
  "bg-tint-blue text-tint-blue-ink",
  "bg-tint-rose text-tint-rose-ink",
];
export function TrustGrid({ items }: { items: { key: string; label: string; detail: string; Icon: ComponentType<{ size?: number }> }[] }) {
  return (
    <ul className={`grid gap-4 sm:grid-cols-2 md:gap-5 ${items.length >= 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
      {items.map(({ key, label, detail, Icon }, k) => (
        <li key={key} className="rounded-[24px] border border-line bg-bg p-6 md:p-7">
          <span className={`disc ${TINTS[k % TINTS.length]}`}><Icon size={22} /></span>
          <h3 className="heading-sm mt-6 text-[1.25rem] md:text-[1.375rem]">{label}</h3>
          <p className="mt-2 text-[0.9375rem] leading-relaxed text-ink-2">{detail}</p>
        </li>
      ))}
    </ul>
  );
}
