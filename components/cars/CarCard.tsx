"use client";
import Image from "next/image";
import Link from "next/link";
import { ViewTransition, useRef, useState, type UIEvent } from "react";
import { carTitle, formatNumber } from "@/lib/format";
import { badgesFor } from "@/lib/status";
import { LABELS } from "@/lib/types";
import type { CarLite } from "@/lib/filters";
import { useCompare, useHydrated, useSaved } from "@/lib/client/store";
import { Badge, SoldBand } from "@/components/ui/brand";
import { IconCamera, IconChevronLeft, IconChevronRight, IconHeart } from "@/components/ui/icons";
import { Price } from "./Price";
import { siteConfig } from "@/site.config";

/** grid: the stock page. tile: a grid card without compare or tags (home). scroller: fixed width, for a sideways row. */
export type CardVariant = "grid" | "list" | "scroller" | "tile" | "rail";

const TAG_LABELS: Record<string, string> = {
  "one-owner": "One owner", "full-service-history": "Full service history", "low-mileage": "Low mileage",
  "warranty-included": "Warranty included", "ulez": "ULEZ compliant", "hot-deal": "Hot deal",
};

/** The car's photos, swipeable inside the card. Each slide is a link to the car. */
function PhotoSwiper({ car, sizes, priority, aspect = "aspect-[4/3]", rounded = "rounded-[16px]" }: { car: CarLite; sizes: string; priority?: boolean; aspect?: string; rounded?: string }) {
  const imgs = car.images.length ? car.images : [];
  const [i, setI] = useState(0);
  const track = useRef<HTMLDivElement>(null);
  const href = `/cars/${car.slug}`;
  const onScroll = (e: UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    setI(Math.round(Math.abs(el.scrollLeft) / el.clientWidth));
  };
  const go = (d: number) => {
    const el = track.current;
    if (!el) return;
    const next = Math.max(0, Math.min(imgs.length - 1, i + d));
    el.scrollTo({ left: next * el.clientWidth * (document.dir === "rtl" ? -1 : 1), behavior: "smooth" });
  };
  const sold = car.status === "sold";
  return (
    <div data-photo className={`group/photo relative ${aspect} overflow-hidden bg-surface ${rounded} ${sold ? "is-sold" : ""}`}>
      <ViewTransition name={`car-${car.id}`} share="morph" default="none">
        <div ref={track} onScroll={onScroll} className="no-scrollbar absolute inset-0 flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain">
          {imgs.map((im, k) => (
            <Link key={im.id} href={href} tabIndex={-1} aria-hidden={k !== i} className="relative h-full w-full shrink-0 snap-start" draggable={false}>
              <Image src={im.url} alt={k === 0 ? im.alt : ""} fill sizes={sizes} priority={priority && k === 0} quality={75}
                className="object-cover transition-transform duration-[900ms] ease-[var(--ease-out-expo)] group-hover/card:scale-[1.04]" style={{ objectPosition: (im as { focus?: string }).focus ?? "50% 55%" }} draggable={false} />
            </Link>
          ))}
        </div>
      </ViewTransition>
      {sold && <SoldBand />}
      {imgs.length > 1 && (
        <>
          <button type="button" onClick={() => go(-1)} disabled={i === 0} tabIndex={-1} aria-label="Previous photo"
            className="absolute start-2 top-1/2 z-20 hidden size-8 -translate-y-1/2 place-items-center rounded-full bg-white/95 text-ink opacity-0 shadow-[var(--shadow-lift)] transition-opacity group-hover/photo:opacity-100 disabled:!opacity-0 [@media(pointer:fine)]:grid">
            <IconChevronLeft size={18} />
          </button>
          <button type="button" onClick={() => go(1)} disabled={i === imgs.length - 1} tabIndex={-1} aria-label="Next photo"
            className="absolute end-2 top-1/2 z-20 hidden size-8 -translate-y-1/2 place-items-center rounded-full bg-white/95 text-ink opacity-0 shadow-[var(--shadow-lift)] transition-opacity group-hover/photo:opacity-100 disabled:!opacity-0 [@media(pointer:fine)]:grid">
            <IconChevronRight size={18} />
          </button>
          <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-2.5 z-10 flex justify-center gap-1.5">
            {imgs.map((_, k) => <span key={k} className={`h-1.5 rounded-full bg-white shadow-[0_0_2px_rgb(0_0_0/0.4)] transition-all duration-300 ${k === i ? "w-4 opacity-100" : "w-1.5 opacity-70"}`} />)}
          </div>
        </>
      )}
      {car.status === "coming_soon" && imgs.length < 4 && (
        <p className="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black/60 to-transparent px-3 pb-2.5 pt-8 text-[0.8125rem] font-medium text-white">More photos coming</p>
      )}
    </div>
  );
}

function SaveButton({ car, className = "" }: { car: CarLite; className?: string }) {
  const hydrated = useHydrated();
  const saved = useSaved();
  const on = hydrated && saved.has(car.id);
  if (!siteConfig.flags.savedAndCompare) return null;
  return (
    <button type="button" onClick={() => saved.toggle(car.id)} aria-pressed={on} aria-label={on ? `Remove ${carTitle(car)} from saved` : `Save ${carTitle(car)}`}
      className={`grid size-9 place-items-center rounded-full bg-white/95 shadow-[0_1px_3px_rgb(11_11_12/0.18)] transition-transform hover:scale-105 active:scale-95 ${on ? "text-danger" : "text-ink"} ${className}`}>
      <IconHeart filled={on} size={18} />
    </button>
  );
}

function CompareToggle({ car }: { car: CarLite }) {
  const hydrated = useHydrated();
  const compare = useCompare();
  const on = hydrated && compare.has(car.id);
  if (!siteConfig.flags.savedAndCompare || car.status === "sold") return null;
  return (
    <label className={`relative z-10 -ms-1 inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-lg px-1 text-[0.8125rem] font-medium text-ink-2 hover:text-ink ${!on && compare.full ? "opacity-50" : ""}`}>
      <input type="checkbox" className="check size-[1.125rem]" checked={on} disabled={!on && compare.full} onChange={() => compare.toggle(car.id)} aria-label={`Compare ${carTitle(car)}`} />
      Compare
    </label>
  );
}

function Facts({ car, year = true }: { car: CarLite; year?: boolean }) {
  const facts = [...(year ? [String(car.year)] : []), `${formatNumber(car.mileage)} ${siteConfig.distanceUnit === "miles" ? "miles" : "km"}`, LABELS.fuel[car.fuel], LABELS.transmission[car.transmission]];
  return (
    <ul className="num flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.8125rem] font-semibold text-ink-2">
      {facts.map((f, k) => <li key={f} className="flex items-center gap-2">{k > 0 && <span aria-hidden className="size-1 rounded-full bg-ink-2/60" />}{f}</li>)}
    </ul>
  );
}

const extraTags = (car: CarLite) => car.tags.map((t) => TAG_LABELS[t]).filter(Boolean).slice(0, 2);

export function CarCard({ car, variant = "grid", priority = false, now }: { car: CarLite; variant?: CardVariant; priority?: boolean; now?: number }) {
  const badges = badgesFor(car, { now });
  const href = `/cars/${car.slug}`;
  const tags = extraTags(car);
  const photos = car.images.length;

  const linkCls = "after:absolute after:inset-0 after:z-0 focus-visible:outline-none focus-visible:after:rounded-[24px] focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-brand";

  if (variant === "list") {
    return (
      <article className="card card-hover group/card relative grid gap-3 p-3 sm:grid-cols-[minmax(0,19rem)_1fr] sm:gap-5">
        <div className="relative z-10">
          <PhotoSwiper car={car} sizes="(min-width: 640px) 304px, 100vw" priority={priority} aspect="aspect-[4/3] sm:aspect-auto sm:h-full sm:min-h-[14rem]" />
          <div className="absolute start-3 top-3 z-10 flex gap-1.5">{badges.map((b) => <Badge key={b.kind} badge={b} />)}</div>
          <SaveButton car={car} className="absolute end-3 top-3 z-20" />
        </div>
        <div className="flex min-w-0 flex-col gap-3 px-1 pb-1 sm:py-2 sm:pe-3">
          <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
            <div className="min-w-0">
              <h3 className="heading-sm text-[1.375rem]">
                <Link href={href} className={linkCls}>{car.make} {car.model}</Link>
              </h3>
              <p className="mt-1 text-[0.9375rem] text-ink-2">{car.variant}</p>
            </div>
            <Price car={car} size="lg" now={now} align="end" />
          </div>
          <Facts car={car} />
          {tags.length > 0 && <ul className="flex flex-wrap gap-1.5">{tags.map((t) => <li key={t} className="tag">{t}</li>)}</ul>}
          <div className="mt-auto flex items-center justify-between gap-3 pt-2">
            <CompareToggle car={car} />
            <span className="num inline-flex items-center gap-1.5 text-[0.8125rem] text-muted"><IconCamera size={16} /> {photos} photos</span>
          </div>
        </div>
      </article>
    );
  }

  const plain = variant === "scroller" || variant === "tile" || variant === "rail";
  return (
    <article className={`card card-hover group/card relative flex flex-col p-3 ${variant === "scroller" ? "w-[80vw] max-w-[22rem] shrink-0 sm:w-[21rem]" : variant === "rail" ? "h-full w-[80vw] max-w-[22rem] shrink-0 sm:w-[21rem] lg:w-auto lg:max-w-none" : "h-full"}`}>
      <div className="relative z-10">
        <PhotoSwiper car={car} priority={priority}
          sizes={variant === "scroller" ? "(min-width: 640px) 336px, 80vw" : variant === "rail" ? "(min-width: 1280px) 300px, (min-width: 1024px) 25vw, (min-width: 640px) 336px, 80vw" : variant === "tile" ? "(min-width: 1280px) 380px, (min-width: 640px) 45vw, 100vw" : "(min-width: 1280px) 400px, (min-width: 640px) 45vw, 100vw"} />
        <div className="absolute start-3 top-3 z-10 flex gap-1.5">{badges.map((b) => <Badge key={b.kind} badge={b} />)}</div>
        <SaveButton car={car} className="absolute end-3 top-3 z-20" />
      </div>
      <div className="flex flex-1 flex-col px-2 pb-1 pt-4">
        <div className="flex items-center justify-between gap-3">
          <span className="tag">{LABELS.body[car.body]}</span>
          <span className="num font-[family-name:var(--font-heading)] text-[0.875rem] font-bold">{car.year}</span>
        </div>
        <h3 className="heading-sm mt-3 text-[1.3125rem]">
          <Link href={href} className={linkCls}>{car.make} {car.model}</Link>
        </h3>
        <p className="mt-0.5 truncate text-[0.875rem] text-ink-2">{car.variant}</p>
        <div className="mt-2.5"><Facts car={car} year={false} /></div>
        <div className="mt-4 flex flex-1 items-end justify-between gap-3">
          <Price car={car} size="md" now={now} />
          {!plain && <CompareToggle car={car} />}
        </div>
        {!plain && tags.length > 0 && <ul className="mt-3 flex flex-wrap gap-1.5">{tags.map((t) => <li key={t} className="tag">{t}</li>)}</ul>}
        <span aria-hidden className="btn btn-secondary mt-4 w-full group-hover/card:bg-ink group-hover/card:text-white">{car.status === "sold" ? "See what it sold for" : "View details"}</span>
      </div>
    </article>
  );
}
