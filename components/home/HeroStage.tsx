"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import type { CarLite } from "@/lib/filters";
import { carTitle, formatMoney } from "@/lib/format";
import { displayPrice } from "@/lib/status";
import { CarCard } from "@/components/cars/CarCard";
import { IconArrow, IconChevronLeft, IconChevronRight } from "@/components/ui/icons";

const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect;
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const inOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const out = (t: number) => 1 - Math.pow(1 - t, 3);

/** How many cars fit in the stage: one row of four on desktop. The rest follow below it. */
const IN_STAGE = 4;

type Props = { hero?: CarLite; cars: CarLite[]; total: number; headline: ReactNode; sub: ReactNode; search: ReactNode; below: ReactNode };

/**
 * The signature moment: one car, one continuous object.
 * The hero photo is a real car in stock. As the visitor scrolls, the stage pins and the photo
 * shrinks and parks itself in the first box of "Used cars", while the rest of the row slides in
 * beside it. On desktop the row is a grid of four, and further cars continue below the stage;
 * on phones and tablets it scrolls sideways. Without motion (reduced motion, short screens, no JS)
 * the same DOM lays out as a plain hero followed by a plain Used cars section.
 * With no car in stock there is nothing to move, so the hero is a still panel.
 */
export function HeroStage(props: Props) {
  return props.hero && props.cars.length ? <HeroMotion {...props} hero={props.hero} /> : <HeroPlain {...props} />;
}

function HeroMotion({ hero, cars, headline, sub, search, below, total }: Props & { hero: CarLite }) {
  const stage = useRef<HTMLDivElement>(null);
  const area = useRef<HTMLDivElement>(null);
  const photo = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const controls = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const railHead = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const [live, setLive] = useState(false);
  const [ready, setReady] = useState(false);
  const scrim = useRef<HTMLDivElement>(null);
  const img = hero.images[0];
  const dp = displayPrice(hero);
  const more = cars.slice(IN_STAGE);
  const seeAll = `See all ${total} ${total === 1 ? "car" : "cars"}`;

  useEffect(() => {
    const ok = () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches && window.innerHeight >= (window.innerWidth < 768 ? 660 : 600);
    setLive(ok());
  }, []);

  useIso(() => {
    if (!live) return;
    let kill = () => {};
    let cancelled = false;
    (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
      if (cancelled || !stage.current) return;
      gsap.registerPlugin(ScrollTrigger);
      const st = stage.current, ph = photo.current!, ar = area.current!;
      const cards = () => [...track.current!.querySelectorAll<HTMLElement>(":scope > li")];
      const firstPhoto = () => track.current!.querySelector<HTMLElement>(":scope > li:first-child [data-photo]")?.parentElement ?? null;
      const firstBody = () => track.current!.querySelector<HTMLElement>(":scope > li:first-child article > div:last-child");

      // Geometry, in stage coordinates. E = the 4:3 photo box covering the photo area; T = the card's photo slot.
      let E = { x: 0, y: 0, w: 0, h: 0 }, T = { x: 0, y: 0, w: 0, h: 0 }, A = { x: 0, y: 0, w: 0, h: 0 };
      const measure = () => {
        cards().forEach((c) => { c.style.transform = ""; c.style.opacity = ""; });
        railHead.current!.style.transform = "";
        track.current!.scrollLeft = 0;
        const s = st.getBoundingClientRect();
        const a = ar.getBoundingClientRect();
        A = { x: a.left - s.left, y: a.top - s.top, w: a.width, h: a.height };
        // On wide screens the box is a little larger than the area, so the car can sit to the right of the copy.
        const w = Math.max(A.w * (A.w / A.h > 1.6 ? 1.22 : 1), (A.h * 4) / 3), h = (w * 3) / 4;
        // Keep the car (the photo's focus point) in the upper middle of the photo area, above the search card.
        const [fx, fy] = (img?.focus ?? "50% 55%").split(" ").map((v) => parseFloat(v) / 100);
        const ey = Math.min(A.y, Math.max(A.y + A.h - h, A.y + A.h * 0.4 - h * fy));
        const ex = Math.min(A.x, Math.max(A.x + A.w - w, A.x + A.w * 0.7 - w * fx));
        E = { x: ex, y: ey, w, h };
        const t = track.current!.querySelector<HTMLElement>(":scope > li:first-child [data-photo]")!.getBoundingClientRect();
        T = { x: t.left - s.left, y: t.top - s.top, w: t.width, h: t.height };
        Object.assign(ph.style, { left: `${E.x}px`, top: `${E.y}px`, width: `${E.w}px`, height: `${E.h}px` });
      };

      const render = (p: number) => {
        const k = inOut(seg(p, 0.08, 0.86));
        // Vertical travel leads the shrink, so the photo settles below the heading instead of crossing it.
        const ky = 1 - Math.pow(1 - seg(p, 0.08, 0.86), 2.4);
        const sc = 1 + (T.w / E.w - 1) * k;
        const tx = (T.x - E.x) * k, ty = (T.y - E.y) * ky;
        // Clip: starts at the photo area's bounds, ends at the full 4:3 box with the card's top corners.
        const c0 = { t: Math.max(0, A.y - E.y), r: Math.max(0, E.x + E.w - (A.x + A.w)), b: Math.max(0, E.y + E.h - (A.y + A.h)), l: Math.max(0, A.x - E.x) };
        const ci = (v: number) => v * (1 - k);
        const rad = (13 / Math.max(sc, 0.01)) * k;
        ph.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${sc})`;
        ph.style.clipPath = `inset(${ci(c0.t)}px ${ci(c0.r)}px ${ci(c0.b)}px ${ci(c0.l)}px round ${rad}px ${rad}px 0 0)`;
        const handoff = p >= 0.97;
        ph.style.opacity = handoff ? "0" : "1";
        const fp = firstPhoto(), fb = firstBody();
        if (fp) fp.style.opacity = handoff ? "1" : "0";
        if (fb) { const b = out(seg(p, 0.62, 0.9)); fb.style.opacity = String(b); fb.style.transform = `translateY(${(1 - b) * 12}px)`; }

        const h = seg(p, 0, 0.24);
        scrim.current!.style.opacity = String(1 - seg(p, 0, 0.3));
        copy.current!.style.opacity = String(1 - h);
        copy.current!.style.transform = `translateY(${-36 * out(h)}px)`;
        const c = seg(p, 0, 0.2);
        controls.current!.style.opacity = String(1 - c);
        controls.current!.style.transform = `translateY(${28 * out(c)}px)`;
        controls.current!.style.pointerEvents = c > 0.4 ? "none" : "";
        copy.current!.style.pointerEvents = h > 0.4 ? "none" : "";

        const r = out(seg(p, 0.28, 0.6));
        railHead.current!.style.opacity = String(r);
        railHead.current!.style.transform = `translateY(${(1 - r) * 18}px)`;
        cards().slice(1).forEach((el, i) => {
          const e = out(seg(p, 0.3 + i * 0.05, 0.7 + i * 0.03));
          el.style.opacity = String(e);
          el.style.transform = `translateX(${(1 - e) * 90}px)`;
        });
        rail.current!.style.pointerEvents = p > 0.9 ? "" : "none";
      };

      measure();
      const trig = ScrollTrigger.create({
        trigger: st,
        start: () => `top top+=${document.querySelector("header")?.getBoundingClientRect().height ?? 0}`,
        end: () => `+=${Math.round(window.innerHeight * 1.05)}`,
        pin: true,
        scrub: 0.5,
        invalidateOnRefresh: true,
        onRefreshInit: () => { render(0); },
        onRefresh: (self) => { measure(); render(self.progress); },
        onUpdate: (self) => render(self.progress),
      });
      render(trig.progress);
      setReady(true);
      kill = () => {
        trig.kill();
        [ph, scrim.current, copy.current, controls.current, railHead.current, rail.current, firstPhoto(), firstBody(), ...cards()].forEach((el) => el && el.removeAttribute("style"));
      };
    })();
    return () => { cancelled = true; kill(); };
  }, [live]);

  const scrollRail = (d: number) => track.current?.scrollBy({ left: d * Math.min(720, track.current.clientWidth * 0.8), behavior: "smooth" });

  return (
    <>
      <div ref={stage} className={live ? "relative h-[calc(100svh-4rem)] overflow-hidden md:h-[calc(100svh-4.25rem)]" : "flex flex-col"}>
        {/* Used cars layer: the end state of the moment, and a normal section without motion. */}
        <div ref={rail} className={live ? `absolute inset-x-0 top-0 flex h-full flex-col justify-center pb-16 md:pb-6 ${ready ? "" : "invisible"}` : "order-2 pt-14 md:pt-20"}>
          <section aria-labelledby="used-h">
            <div ref={railHead} className="wrap flex items-end justify-between gap-4">
              <div>
                <h2 id="used-h" className="heading text-[clamp(1.75rem,3.6vw,2.5rem)]">Used cars</h2>
                <p className="mt-1 text-[1rem] text-ink-2">The newest cars on the forecourt, starting with the one you just saw.</p>
              </div>
              <div className="hidden gap-2 md:flex lg:hidden">
                <button type="button" onClick={() => scrollRail(-1)} className="btn btn-icon ring-1 ring-line-strong" aria-label="Scroll back"><IconChevronLeft /></button>
                <button type="button" onClick={() => scrollRail(1)} className="btn btn-icon ring-1 ring-line-strong" aria-label="Scroll on"><IconChevronRight /></button>
              </div>
              <Link href="/cars" className="link hidden shrink-0 items-center gap-1.5 text-[0.9375rem] font-medium lg:inline-flex">{seeAll} <IconArrow size={17} /></Link>
            </div>
            {/* Phones and tablets: one row that scrolls sideways, every car in it. Desktop: a grid of four. */}
            <ul ref={track} className="no-scrollbar mx-auto mt-6 flex max-w-[80rem] snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 pb-6 pt-1 md:scroll-px-8 md:px-8 lg:grid lg:snap-none lg:grid-cols-4 lg:gap-5 lg:overflow-visible xl:scroll-px-12 xl:px-12">
              {cars.map((c, i) => (
                <li key={c.id} className={`snap-start ${i >= IN_STAGE ? "lg:hidden" : ""}`}>
                  <CarCard car={c} variant="rail" priority={i < 2} />
                </li>
              ))}
              <li className="snap-start lg:hidden">
                <Link href="/cars" className="card card-hover flex h-full w-[60vw] max-w-[15rem] flex-col justify-end bg-surface p-5 sm:w-[15rem]">
                  <span className="heading-sm text-[1.375rem]">{seeAll}</span>
                  <span className="link mt-2 inline-flex items-center gap-1.5 text-[0.9375rem]">Browse stock <IconArrow size={17} /></span>
                </Link>
              </li>
            </ul>
          </section>
        </div>

        {/* Hero layer */}
        <div className={live ? "pointer-events-none absolute inset-0 flex flex-col" : "order-1 flex flex-col"}>
          <div ref={area} className={`relative ${live ? "min-h-0 flex-1" : "h-[min(68svh,44rem)] min-h-[22rem]"}`}>
            {(!live || !ready) && img && (
              <Image src={img.url} alt={img.alt} fill priority sizes="100vw" quality={82} className="object-cover" style={{ objectPosition: img.focus ?? "50% 55%" }} />
            )}
            <div ref={scrim} aria-hidden className="absolute inset-0 z-[2] bg-[linear-gradient(to_bottom,rgb(8_10_14/0.62),rgb(8_10_14/0.25)_40%,transparent_62%)] md:bg-[linear-gradient(to_top,rgb(8_10_14/0.5),rgb(8_10_14/0.12)_40%,transparent_62%)]" />
            <div ref={copy} className="wrap pointer-events-auto absolute inset-x-0 top-0 z-[3] pt-6 text-white md:top-auto md:bottom-0 md:pb-24 md:pt-0">
              <h1 className="heading max-w-[16ch] text-[clamp(2.25rem,6vw,4.5rem)] leading-[1.02] tracking-[-0.035em] [text-shadow:0_2px_24px_rgb(0_0_0/0.25)]">{headline}</h1>
              <p className="mt-2 text-[0.9375rem] font-medium text-white/95 md:hidden">Real photos and full prices. Birmingham.</p>
              <p className="mt-3 hidden max-w-[46ch] text-[1.1875rem] text-white/90 md:block">{sub}</p>
              <Link href={`/cars/${hero.slug}`} className="mt-4 inline-flex items-center gap-2 rounded-full bg-white py-1.5 md:mt-5 pe-3 ps-1.5 text-[0.875rem] font-medium text-ink shadow-[var(--shadow-lift)] transition-colors hover:bg-surface">
                <span className="rounded-full bg-success-soft px-2 py-0.5 text-[0.75rem] font-semibold text-success">In stock</span>
                <span className="num">{carTitle(hero)} · {formatMoney(dp.price)}</span>
                <IconArrow size={16} />
              </Link>
            </div>
          </div>
          <div ref={controls} className="wrap pointer-events-auto relative z-[4] w-full -mt-14 pb-5 md:-mt-16">
            {search}
            <div className="mt-3">{below}</div>
          </div>
        </div>

        {/* The travelling photo (motion only). Positioned and sized by the effect above. */}
        {live && img && (
          <div ref={photo} aria-hidden className={`pointer-events-none absolute z-[1] origin-top-left overflow-hidden will-change-transform ${ready ? "" : "invisible"}`}>
            <Image src={img.url} alt="" fill priority sizes="(min-width:1280px) 100vw, 160vw" quality={82} className="object-cover" style={{ objectPosition: img.focus ?? "50% 55%" }} />
          </div>
        )}
      </div>

      {/* Desktop only: cars after the first four continue the grid below the stage. */}
      {more.length > 0 && (
        <ul aria-label="More used cars" className="wrap mt-5 hidden gap-5 lg:grid lg:grid-cols-4">
          {more.map((c) => <li key={c.id}><CarCard car={c} variant="tile" /></li>)}
        </ul>
      )}
    </>
  );
}

/** No car in stock: the same hero without a photo or motion. */
function HeroPlain({ headline, sub, search, below }: Props) {
  return (
    <div className="flex h-[calc(100svh-4rem)] min-h-[38rem] flex-col md:h-[calc(100svh-4.25rem)]">
      <div className="relative min-h-[22rem] flex-1 bg-ink">
        <div className="wrap absolute inset-x-0 top-0 z-[3] pt-6 text-white md:top-auto md:bottom-0 md:pb-24 md:pt-0">
          <h1 className="heading max-w-[16ch] text-[clamp(2.25rem,6vw,4.5rem)] leading-[1.02] tracking-[-0.035em]">{headline}</h1>
          <p className="mt-2 text-[0.9375rem] font-medium text-white/95 md:hidden">Real photos and full prices. Birmingham.</p>
          <p className="mt-3 hidden max-w-[46ch] text-[1.1875rem] text-white/90 md:block">{sub}</p>
        </div>
      </div>
      <div className="wrap relative z-[4] w-full -mt-14 pb-5 md:-mt-16">
        {search}
        <div className="mt-3">{below}</div>
      </div>
    </div>
  );
}
