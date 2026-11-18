"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { carTitle, formatDistance, formatMoney, plateNo, specLine, relativeDays } from "@/lib/format";
import { displayPrice } from "@/lib/status";
import { LABELS } from "@/lib/types";
import type { CarLite } from "@/lib/filters";
import { CarCard } from "@/components/cars/CarCard";
import { Price } from "@/components/cars/Price";
import { PlateNo, SoldRibbon, Badge } from "@/components/ui/brand";
import { IconArrow } from "@/components/ui/icons";
import { badgesFor } from "@/lib/status";
import { openEnquiry } from "@/components/site/events";

/* ── Section heading: display face on a hairline, link aligned right. No eyebrow. ── */
export function SectionHead({ title, note, href, linkLabel, id }: { title: string; note?: string; href?: string; linkLabel?: string; id?: string }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-b border-line pb-4">
      <div className="max-w-2xl">
        <h2 id={id} className="display text-[clamp(1.9rem,4.4vw,3.25rem)]">{title}</h2>
        {note && <p className="mt-3 text-[1rem] text-paper-2">{note}</p>}
      </div>
      {href && (
        <Link href={href} className="group inline-flex items-center gap-2 pb-1 text-[0.9375rem] font-semibold text-paper hover:text-accent-deep">
          {linkLabel} <IconArrow size={17} className="transition-transform group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}

const useInView = <T extends Element>(margin = "0px 0px -15% 0px") => {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setSeen(true), io.disconnect()), { rootMargin: margin });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [margin]);
  return [ref, seen] as const;
};

/* ── Odometer: digits roll into place when the strip scrolls into view ── */
function Odometer({ value, run }: { value: number; run: boolean }) {
  const digits = String(value).split("");
  return (
    <span className="num inline-flex overflow-hidden" aria-label={String(value)}>
      {digits.map((d, i) => (
        <span key={i} aria-hidden className="relative inline-block h-[1em] w-[0.72em] overflow-hidden leading-none">
          <span
            className="absolute inset-x-0 top-0 flex flex-col transition-transform duration-[1600ms] ease-[var(--ease-out-expo)] motion-reduce:transition-none"
            style={{ transform: `translateY(-${run ? Number(d) * 10 : 0}%)`, transitionDelay: `${(digits.length - i) * 90}ms` }}
          >
            {Array.from({ length: 10 }, (_, n) => <span key={n} className="block h-[1em] text-center">{n}</span>)}
          </span>
        </span>
      ))}
    </span>
  );
}

export function StockStrip({ stats }: { stats: { label: string; value: number; note: string }[] }) {
  const [ref, seen] = useInView<HTMLDListElement>();
  return (
    <dl ref={ref} className={`grid grid-cols-2 border-y border-line md:grid-cols-${stats.length}`} style={{ gridTemplateColumns: undefined }}>
      {stats.map((s, i) => (
        <div key={s.label} className={`border-line px-4 py-6 sm:px-6 md:py-8 ${i % 2 ? "border-s" : ""} ${i > 1 ? "border-t md:border-t-0" : ""} ${i > 0 ? "md:border-s" : ""}`}>
          <dt className="spec-label">{s.label}</dt>
          <dd className="display mt-3 text-[clamp(2.75rem,6vw,4.5rem)] text-paper"><Odometer value={s.value} run={seen} /></dd>
          <dd className="mt-2 text-[0.8125rem] text-muted">{s.note}</dd>
        </div>
      ))}
    </dl>
  );
}

/* ── Just landed: vertical scroll drives the row sideways (desktop). Native swipe on touch. ── */
export function JustLanded({ cars }: { cars: CarLite[] }) {
  const wrap = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const fine = window.matchMedia("(min-width: 1024px) and (pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduced) return;
    let kill = () => {};
    (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
      gsap.registerPlugin(ScrollTrigger);
      const distance = () => Math.max(0, track.current!.scrollWidth - wrap.current!.clientWidth);
      const tween = gsap.to(track.current, {
        x: () => -distance() * (document.dir === "rtl" ? -1 : 1),
        ease: "none",
        scrollTrigger: { trigger: wrap.current, start: "top top+=72", end: () => `+=${distance()}`, pin: true, scrub: 0.5, invalidateOnRefresh: true, anticipatePin: 1 },
      });
      kill = () => { tween.scrollTrigger?.kill(); tween.kill(); };
    })();
    return () => kill();
  }, []);
  return (
    <div ref={wrap} className="overflow-hidden lg:min-h-[calc(100svh-4.5rem)] lg:pt-10">
      <div className="mx-auto max-w-[90rem] px-4 sm:px-6 lg:px-10">
        <SectionHead title="Just landed" note={`The newest ${cars.length} cars on the forecourt, latest first.`} href="/cars?c=just-landed" linkLabel="See all new stock" />
      </div>
      <div ref={track} className="mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto px-4 pb-4 no-scrollbar sm:px-6 lg:snap-none lg:overflow-visible lg:px-10 lg:will-change-transform">
        {cars.map((c, i) => (
          <div key={c.id} className="snap-start">
            <p className="num mb-2 text-[0.75rem] text-muted">In {relativeDays(c.added_at)}</p>
            <CarCard car={c} variant="scroller" priority={i < 2} />
          </div>
        ))}
        <Link href="/cars?c=just-landed" className="group flex w-[60vw] max-w-[18rem] shrink-0 snap-start flex-col justify-end border-s border-line ps-6 pb-24">
          <span className="display text-3xl">All new stock</span>
          <span className="mt-3 inline-flex items-center gap-2 text-paper-2 group-hover:text-accent-deep">Browse <IconArrow size={18} /></span>
        </Link>
      </div>
    </div>
  );
}

/* ── Featured: one specimen at a time, photograph bleeding off the edge ── */
export function Featured({ cars }: { cars: CarLite[] }) {
  const [i, setI] = useState(0);
  const car = cars[i];
  if (!car) return null;
  const dp = displayPrice(car);
  const spec: [string, string][] = [
    ["Year", String(car.year)],
    ["Mileage", formatDistance(car.mileage)],
    ["Fuel", LABELS.fuel[car.fuel]],
    ["Gearbox", LABELS.transmission[car.transmission]],
    ["Engine", car.engine_label],
    ["Power", car.power_bhp ? `${car.power_bhp} bhp` : "—"],
    ["Owners", car.owners != null ? String(car.owners) : "—"],
    ["Colour", car.colour],
  ];
  return (
    <div className="grid lg:grid-cols-[minmax(0,1.55fr)_minmax(22rem,1fr)]">
      <Link href={`/cars/${car.slug}`} className="group relative block aspect-[3/2] overflow-hidden bg-ground-2 lg:aspect-auto lg:min-h-[36rem]" data-cursor="View" aria-label={`View ${carTitle(car)}`}>
        {cars.map((c, k) => (
          <Image key={c.id} src={c.images[0]?.url ?? ""} alt={k === i ? c.images[0]?.alt ?? "" : ""} fill sizes="(min-width:1024px) 60vw, 100vw"
            className={`object-cover transition-[opacity,transform] duration-700 ease-[var(--ease-out-expo)] ${k === i ? "scale-100 opacity-100" : "scale-[1.04] opacity-0"}`} />
        ))}
        <div className="absolute start-4 top-4 flex gap-1.5">{badgesFor(car).map((b) => <Badge key={b.kind} badge={b} />)}</div>
      </Link>
      <div className="flex flex-col px-4 pt-6 sm:px-6 lg:border-s lg:border-line lg:px-10 lg:pt-10">
        <div className="flex items-center justify-between border-b border-line pb-3">
          <PlateNo n={car.stock_no} />
          <span className="num text-[0.8125rem] text-muted">{i + 1} of {cars.length} on show</span>
        </div>
        <h3 className="display mt-6 text-[clamp(2rem,3.6vw,3rem)]">{car.make}<br />{car.model}</h3>
        <p className="mt-2 text-paper-2">{car.year} · {specLine(car)}</p>
        <dl className="num mt-6 grid grid-cols-2 border-t border-line">
          {spec.map(([k, v], n) => (
            <div key={k} className={`border-b border-line py-2.5 ${n % 2 ? "ps-4" : "pe-4"}`}>
              <dt className="spec-label">{k}</dt>
              <dd className="mt-0.5">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
          <Price car={car} size="lg" />
          <div className="flex gap-2">
            <Link href={`/cars/${car.slug}`} className="btn-plate">See this car</Link>
            {dp.price > 0 && <button type="button" className="btn-line" onClick={() => openEnquiry(car)}>Enquire</button>}
          </div>
        </div>
        <div role="tablist" aria-label="Featured cars" className="mt-auto flex gap-2 pb-2 pt-8">
          {cars.map((c, k) => (
            <button key={c.id} role="tab" aria-selected={k === i} aria-label={carTitle(c)} onClick={() => setI(k)}
              className={`relative h-14 flex-1 overflow-hidden border transition-colors ${k === i ? "border-accent-deep" : "border-line opacity-60 hover:opacity-100"}`}>
              <Image src={c.images[0]?.url ?? ""} alt="" fill sizes="120px" className="object-cover" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ── Price drops: a ledger, old price struck through ── */
export function PriceDrops({ cars }: { cars: CarLite[] }) {
  return (
    <ul className="divide-y divide-line border-b border-line">
      {cars.map((c) => {
        const dp = displayPrice(c);
        return (
          <li key={c.id} className="group relative grid grid-cols-[6rem_1fr] items-center gap-4 py-4 sm:grid-cols-[9rem_1fr_auto] md:gap-6" data-cursor="View">
            <div className="relative aspect-[3/2] overflow-hidden bg-ground-2">
              {c.images[0] && <Image src={c.images[0].url} alt={c.images[0].alt} fill sizes="144px" className="object-cover transition-transform duration-500 group-hover:scale-105" />}
            </div>
            <div className="min-w-0">
              <p className="num text-[0.75rem] text-muted">Plate {plateNo(c.stock_no)} · {dp.kind === "discount" ? "Reduced" : "Price dropped"}{c.price_reduced_at ? ` ${relativeDays(c.price_reduced_at)}` : ""}</p>
              <h3 className="display-narrow mt-1 text-lg md:text-xl">
                <Link href={`/cars/${c.slug}`} className="after:absolute after:inset-0">{carTitle(c)}</Link>
              </h3>
              <p className="truncate text-[0.875rem] text-paper-2">{specLine(c)}</p>
            </div>
            <div className="num col-span-2 flex items-baseline justify-between gap-5 sm:col-span-1 sm:block sm:text-end">
              <s className="text-[0.9375rem] text-muted">{dp.was ? formatMoney(dp.was) : ""}</s>
              <div className="display-narrow text-2xl text-accent-deep" style={{ fontStretch: "110%" }}>{formatMoney(dp.price)}</div>
              <div className="text-[0.8125rem] font-semibold text-accent-deep">You save {formatMoney(dp.saving)}</div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/* ── Recently sold: a calm wall, greyscale, stamped ── */
export function SoldWall({ cars }: { cars: CarLite[] }) {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-4">
      {cars.map((c) => (
        <li key={c.id}>
          <Link href={`/cars/${c.slug}`} className="group block" data-cursor="View">
            <div className="is-sold relative aspect-[3/2] overflow-hidden bg-ground-2">
              {c.images[0] && <Image src={c.images[0].url} alt={c.images[0].alt} fill sizes="(min-width:768px) 25vw, 50vw" className="object-cover" />}
              <SoldRibbon />
            </div>
            <p className="mt-2.5 font-semibold group-hover:underline">{carTitle(c)}</p>
            <p className="num text-[0.8125rem] text-muted">Sold {c.sold_at ? relativeDays(c.sold_at) : ""} · {formatDistance(c.mileage)}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
