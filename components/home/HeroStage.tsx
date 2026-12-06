import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import type { CarLite } from "@/lib/filters";
import { carTitle, formatMoney } from "@/lib/format";
import { displayPrice } from "@/lib/status";
import { IconArrow } from "@/components/ui/icons";

/**
 * Home hero: one real car from stock across the first screen, the headline on the photo,
 * and the search card overlapping its foot. The "Used cars" grid follows as its own section
 * (app/(site)/page.tsx); nothing here is pinned to the scroll.
 */
export function HeroStage({ hero, headline, sub, search, below }: {
  hero?: CarLite; headline: ReactNode; sub: ReactNode; search: ReactNode; below: ReactNode;
}) {
  // No car in stock: a plain dark ground under the headline instead of a photo.
  const img = hero?.images[0];

  return (
    <div className="flex h-[calc(100svh-4rem)] min-h-[38rem] flex-col md:h-[calc(100svh-4.25rem)]">
      <div className={`relative min-h-[22rem] flex-1 ${img ? "" : "bg-ink"}`}>
        {img && (
          <Image src={img.url} alt={img.alt} fill priority sizes="100vw" quality={82} className="object-cover" style={{ objectPosition: img.focus ?? "50% 55%" }} />
        )}
        <div aria-hidden className="absolute inset-0 z-[2] bg-[linear-gradient(to_bottom,rgb(8_10_14/0.62),rgb(8_10_14/0.25)_40%,transparent_62%)] md:bg-[linear-gradient(to_top,rgb(8_10_14/0.5),rgb(8_10_14/0.12)_40%,transparent_62%)]" />
        <div className="wrap absolute inset-x-0 top-0 z-[3] pt-6 text-white md:top-auto md:bottom-0 md:pb-24 md:pt-0">
          <h1 className="heading max-w-[16ch] text-[clamp(2.25rem,6vw,4.5rem)] leading-[1.02] tracking-[-0.035em] [text-shadow:0_2px_24px_rgb(0_0_0/0.25)]">{headline}</h1>
          <p className="mt-2 text-[0.9375rem] font-medium text-white/95 md:hidden">Real photos and full prices. Birmingham.</p>
          <p className="mt-3 hidden max-w-[46ch] text-[1.1875rem] text-white/90 md:block">{sub}</p>
          {hero && <Link href={`/cars/${hero.slug}`} className="mt-4 inline-flex items-center gap-2 rounded-full bg-white py-1.5 md:mt-5 pe-3 ps-1.5 text-[0.875rem] font-medium text-ink shadow-[var(--shadow-lift)] transition-colors hover:bg-surface">
            <span className="rounded-full bg-success-soft px-2 py-0.5 text-[0.75rem] font-semibold text-success">In stock</span>
            <span className="num">{carTitle(hero)} · {formatMoney(displayPrice(hero).price)}</span>
            <IconArrow size={16} />
          </Link>}
        </div>
      </div>
      <div className="wrap relative z-[4] w-full -mt-14 pb-5 md:-mt-16">
        {search}
        <div className="mt-3">{below}</div>
      </div>
    </div>
  );
}
