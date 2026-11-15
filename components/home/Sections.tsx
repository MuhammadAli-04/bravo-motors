import Image from "next/image";
import Link from "next/link";
import { carTitle, formatDistance, formatMoney, relativeDays } from "@/lib/format";
import { displayPrice } from "@/lib/status";
import type { CarLite } from "@/lib/filters";
import { SoldBand } from "@/components/ui/brand";
import { IconArrow } from "@/components/ui/icons";

/* ── Section header: title left, "View all" right. No eyebrow. ── */
export function SectionHead({ title, note, href, linkLabel, id }: { title: string; note?: string; href?: string; linkLabel?: string; id?: string }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
      <div className="max-w-2xl">
        <h2 id={id} className="heading text-[clamp(1.75rem,3.6vw,2.5rem)]">{title}</h2>
        {note && <p className="mt-1.5 text-[1rem] text-ink-2">{note}</p>}
      </div>
      {href && (
        <Link href={href} className="link group inline-flex items-center gap-1.5 pb-1 text-[0.9375rem]">
          {linkLabel} <IconArrow size={17} className="transition-transform group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}

/* ── Shop by body type: real photos from stock, with live counts ── */
export function BodyTiles({ tiles }: { tiles: { label: string; href: string; count: number; image: { url: string; alt: string; focus?: string } | null }[] }) {
  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
      {tiles.map((t) => (
        <li key={t.label}>
          <Link href={t.href} aria-label={`${t.label}, ${t.count} in stock`} className={`group relative block overflow-hidden rounded-[14px] bg-surface ${t.count === 0 ? "pointer-events-none opacity-50" : ""}`}>
            <div className="relative aspect-[4/3]">
              {t.image && <Image src={t.image.url} alt="" fill sizes="(min-width:1024px) 200px, (min-width:768px) 30vw, 46vw" className="object-cover transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.05]" style={{ objectPosition: t.image.focus ?? "50% 55%" }} />}
              <div aria-hidden className="absolute inset-0 bg-[linear-gradient(to_top,rgb(8_10_14/0.6),transparent_55%)]" />
            </div>
            <div className="absolute inset-x-0 bottom-0 flex items-baseline justify-between gap-2 p-3 text-white">
              <span className="heading-sm text-[1.0625rem]">{t.label}</span>
              <span className="num rounded-full bg-white/20 px-2 py-0.5 text-[0.75rem] font-semibold backdrop-blur-sm">{t.count}</span>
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
    <ul className="grid gap-4 md:grid-cols-3">
      {cars.map((c) => {
        const dp = displayPrice(c);
        return (
          <li key={c.id}>
            <article className="card card-hover group relative flex h-full gap-4 p-3 md:flex-col md:p-0">
              <div className="relative aspect-[4/3] w-32 shrink-0 overflow-hidden rounded-[10px] bg-surface md:w-full md:rounded-b-none md:rounded-t-[13px]">
                {c.images[0] && <Image src={c.images[0].url} alt={c.images[0].alt} fill sizes="(min-width:768px) 400px, 128px" className="object-cover transition-transform duration-700 group-hover:scale-[1.03]" style={{ objectPosition: c.images[0].focus ?? "50% 55%" }} />}
                <span className="absolute start-2 top-2 rounded-full bg-danger px-2.5 py-1 text-[0.75rem] font-semibold leading-none text-white md:start-3 md:top-3">Reduced</span>
              </div>
              <div className="flex min-w-0 flex-1 flex-col md:p-4">
                <h3 className="heading-sm text-[1.0625rem]">
                  <Link href={`/cars/${c.slug}`} className="after:absolute after:inset-0">{c.make} {c.model}</Link>
                </h3>
                <p className="truncate text-[0.875rem] text-ink-2">{c.year} · {formatDistance(c.mileage)}</p>
                <div className="num mt-auto pt-3">
                  <p className="flex items-baseline gap-2 text-[0.875rem]"><s className="text-muted decoration-danger/70">{dp.was ? formatMoney(dp.was) : ""}</s><span className="font-semibold text-success">Save {formatMoney(dp.saving)}</span></p>
                  <p className="heading mt-0.5 text-[1.375rem]">{formatMoney(dp.price)}</p>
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
    <ul className="no-scrollbar -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 md:mx-0 md:grid md:grid-cols-4 md:overflow-visible md:px-0">
      {cars.map((c) => (
        <li key={c.id} className="w-[42vw] shrink-0 snap-start md:w-auto">
          <Link href={`/cars/${c.slug}`} className="group block">
            <div className="is-sold relative aspect-[4/3] overflow-hidden rounded-[12px] bg-surface">
              {c.images[0] && <Image src={c.images[0].url} alt={c.images[0].alt} fill sizes="(min-width:1024px) 200px, (min-width:768px) 25vw, 42vw" className="object-cover" style={{ objectPosition: c.images[0].focus ?? "50% 55%" }} />}
              <SoldBand />
            </div>
            <p className="mt-2 truncate text-[0.9375rem] font-semibold group-hover:underline">{carTitle(c)}</p>
            <p className="num text-[0.8125rem] text-muted">Sold {c.sold_at ? relativeDays(c.sold_at) : ""} · {formatDistance(c.mileage)}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
