"use client";
import Image from "next/image";
import Link from "next/link";
import { useRef, type PointerEvent } from "react";
import { carTitle, formatDistance, specLine } from "@/lib/format";
import { badgesFor } from "@/lib/status";
import { LABELS } from "@/lib/types";
import type { CarLite } from "@/lib/filters";
import { useCompare, useHydrated, useSaved } from "@/lib/client/store";
import { Badge, PlateNo, SoldRibbon } from "@/components/ui/brand";
import { IconHeart } from "@/components/ui/icons";
import { Price } from "./Price";
import { openEnquiry } from "@/components/site/events";

export type CardVariant = "grid" | "list" | "sheet" | "scroller";

function Photo({ car, sizes, priority, tilt }: { car: CarLite; sizes: string; priority?: boolean; tilt?: boolean }) {
  const [a, b] = car.images;
  const ref = useRef<HTMLDivElement>(null);
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!tilt || e.pointerType !== "mouse" || !ref.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = ref.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    ref.current.style.transform = `perspective(900px) rotateY(${x * 6}deg) rotateX(${-y * 5}deg)`;
  };
  const reset = () => ref.current && (ref.current.style.transform = "");
  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={reset}
      className={`relative aspect-[3/2] overflow-hidden bg-ground-2 transition-transform duration-500 ease-[var(--ease-out-expo)] ${car.status === "sold" ? "is-sold" : ""}`}
    >
      {a && (
        <Image src={a.url} alt={a.alt} fill sizes={sizes} priority={priority} quality={75}
          className="object-cover transition-[opacity,transform] duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.03]" />
      )}
      {b && (
        <Image src={b.url} alt="" fill sizes={sizes} quality={75}
          className="object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
      )}
      {car.status === "sold" && <SoldRibbon />}
      {car.status === "coming_soon" && (
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ground/90 to-transparent px-3 pb-2 pt-8 text-xs text-paper-2">
          Being prepared. Full photographs to follow.
        </div>
      )}
    </div>
  );
}

function Actions({ car, compact }: { car: CarLite; compact?: boolean }) {
  const hydrated = useHydrated();
  const saved = useSaved();
  const compare = useCompare();
  const isSaved = hydrated && saved.has(car.id);
  const inCompare = hydrated && compare.has(car.id);
  const sold = car.status === "sold";
  return (
    <div className="relative z-10 flex items-center gap-1">
      <button
        type="button"
        onClick={() => saved.toggle(car.id)}
        aria-pressed={isSaved}
        aria-label={isSaved ? `Remove ${carTitle(car)} from saved` : `Save ${carTitle(car)}`}
        className={`grid size-10 place-items-center rounded-[2px] transition-colors hover:bg-ground-3 ${isSaved ? "text-accent-deep" : "text-paper-2"}`}
      >
        <IconHeart filled={isSaved} size={19} />
      </button>
      {!sold && (
        <label className={`flex h-10 cursor-pointer items-center gap-2 rounded-[2px] px-2 text-[0.8125rem] text-paper-2 hover:bg-ground-3 ${!inCompare && compare.full ? "opacity-50" : ""}`}>
          <input type="checkbox" className="check" checked={inCompare} disabled={!inCompare && compare.full}
            onChange={() => compare.toggle(car.id)} aria-label={`Compare ${carTitle(car)}`} />
          {!compact && "Compare"}
        </label>
      )}
      {!sold && (
        <button type="button" onClick={() => openEnquiry(car)}
          className="ms-auto h-10 rounded-[2px] px-2.5 text-[0.8125rem] font-semibold text-paper underline decoration-paper/30 underline-offset-4 hover:decoration-accent-deep">
          Enquire
        </button>
      )}
    </div>
  );
}

export function CarCard({ car, variant = "grid", priority = false, now }: { car: CarLite; variant?: CardVariant; priority?: boolean; now?: number }) {
  const badges = badgesFor(car, { now });
  const href = `/cars/${car.slug}`;
  const facts = [String(car.year), formatDistance(car.mileage), LABELS.fuel[car.fuel], LABELS.transmission[car.transmission]];

  if (variant === "sheet") {
    return (
      <article className={`group relative grid grid-cols-[5.5rem_1fr_auto] items-center gap-3 border-b rule py-2.5 sm:grid-cols-[7rem_1fr_auto_auto] sm:gap-5 ${car.status === "sold" ? "opacity-70" : ""}`} data-cursor="View">
        <div className={`relative aspect-[3/2] overflow-hidden bg-ground-2 ${car.status === "sold" ? "is-sold" : ""}`}>
          {car.images[0] && <Image src={car.images[0].url} alt={car.images[0].alt} fill sizes="112px" className="object-cover" />}
        </div>
        <div className="min-w-0">
          <h3 className="truncate font-semibold">
            <Link href={href} className="after:absolute after:inset-0">{carTitle(car)} <span className="font-normal text-muted">{car.variant}</span></Link>
          </h3>
          <p className="num mt-0.5 truncate text-[0.8125rem] text-muted">{facts.join("  ·  ")}</p>
        </div>
        <div className="hidden gap-1 sm:flex">{badges.map((b) => <Badge key={b.kind} badge={b} />)}</div>
        <div className="text-end"><Price car={car} size="sm" showMonthly={false} now={now} /></div>
      </article>
    );
  }

  if (variant === "list") {
    return (
      <article className="group relative grid gap-4 border-b rule py-5 sm:grid-cols-[minmax(0,20rem)_1fr] md:gap-7" data-cursor="View">
        <div className="relative">
          <Photo car={car} sizes="(min-width: 640px) 320px, 100vw" priority={priority} />
          <div className="absolute start-2 top-2 flex gap-1.5">{badges.map((b) => <Badge key={b.kind} badge={b} />)}</div>
        </div>
        <div className="flex min-w-0 flex-col">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <PlateNo n={car.stock_no} />
              <h3 className="display-narrow mt-2.5 text-xl md:text-2xl">
                <Link href={href} className="after:absolute after:inset-0">{carTitle(car)}</Link>
              </h3>
              <p className="mt-1 text-[0.9375rem] text-paper-2">{specLine(car)}</p>
            </div>
            <Price car={car} size="md" now={now} />
          </div>
          <dl className="num mt-4 grid grid-cols-2 border-t rule sm:grid-cols-4">
            {[["Year", car.year], ["Mileage", formatDistance(car.mileage)], ["Fuel", LABELS.fuel[car.fuel]], ["Gearbox", LABELS.transmission[car.transmission]]].map(([k, v]) => (
              <div key={k} className="border-b rule py-2 pe-3 sm:border-b-0"><dt className="spec-label">{k}</dt><dd className="mt-0.5 text-[0.9375rem]">{v}</dd></div>
            ))}
          </dl>
          <div className="mt-auto pt-3"><Actions car={car} /></div>
        </div>
      </article>
    );
  }

  return (
    <article className={`group relative flex flex-col ${variant === "scroller" ? "w-[78vw] max-w-[26rem] shrink-0 sm:w-[24rem]" : ""}`} data-cursor="View">
      <div className="relative">
        <Photo car={car} sizes={variant === "scroller" ? "(min-width: 640px) 416px, 78vw" : "(min-width: 1280px) 30vw, (min-width: 768px) 45vw, 100vw"} priority={priority} tilt={variant === "scroller"} />
        <div className="absolute start-2.5 top-2.5 flex gap-1.5">{badges.map((b) => <Badge key={b.kind} badge={b} />)}</div>
      </div>
      <div className="flex items-center justify-between gap-3 border-b rule py-2.5">
        <PlateNo n={car.stock_no} />
        <Price car={car} size="md" showMonthly={false} now={now} />
      </div>
      <h3 className="display-narrow mt-3 text-[1.1875rem] leading-tight">
        <Link href={href} className="after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-accent-deep">
          {carTitle(car)}
        </Link>
      </h3>
      <p className="mt-1 truncate text-[0.875rem] text-paper-2">{specLine(car)}</p>
      <p className="num mt-2.5 flex flex-wrap gap-x-3 gap-y-1 text-[0.8125rem] text-muted">
        {facts.map((f, i) => (
          <span key={i} className={i ? "border-s rule ps-3" : ""}>{f}</span>
        ))}
      </p>
      <div className="mt-3 border-t rule pt-1"><Actions car={car} compact={variant === "scroller"} /></div>
    </article>
  );
}
