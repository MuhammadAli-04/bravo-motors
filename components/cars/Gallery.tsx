"use client";
import Image from "next/image";
import { ViewTransition, useCallback, useEffect, useRef, useState, type PointerEvent, type UIEvent } from "react";
import type { CarImage } from "@/lib/types";
import { IconChevronLeft, IconChevronRight, IconClose, IconImages, IconPlay } from "@/components/ui/icons";
import { SoldBand } from "@/components/ui/brand";

const pos = (im: CarImage) => (im as CarImage & { focus?: string }).focus ?? "50% 55%";

/**
 * Detail gallery. Desktop: a mosaic (one large, four small) that opens a full-screen lightbox.
 * Phone: a full-width swipe carousel with a counter. The cover photo carries the car's
 * view-transition name, so the card photo morphs into it.
 */
export function Gallery({ carId, images, title, sold, video }: { carId: string; images: CarImage[]; title: string; sold: boolean; video: string | null }) {
  const [open, setOpen] = useState(false);
  const [i, setI] = useState(0);
  const [mi, setMi] = useState(0);
  const box = useRef<HTMLDialogElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const n = images.length;
  const go = useCallback((d: number) => setI((x) => (x + d + n) % n), [n]);
  const startX = useRef<number | null>(null);

  const show = (k: number) => { setI(k); setOpen(true); };
  useEffect(() => {
    const d = box.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(document.dir === "rtl" ? -1 : 1);
      if (e.key === "ArrowLeft") go(document.dir === "rtl" ? 1 : -1);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [open, go]);

  const onScroll = (e: UIEvent<HTMLDivElement>) => setMi(Math.round(Math.abs(e.currentTarget.scrollLeft) / e.currentTarget.clientWidth));
  const step = (d: number) => {
    const el = track.current;
    if (!el) return;
    const k = Math.max(0, Math.min(n - 1, mi + d));
    el.scrollTo({ left: k * el.clientWidth * (document.dir === "rtl" ? -1 : 1), behavior: "smooth" });
  };
  const onDown = (e: PointerEvent) => { startX.current = e.clientX; };
  const onUp = (e: PointerEvent) => {
    if (startX.current == null) return;
    const dx = e.clientX - startX.current;
    startX.current = null;
    if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
  };

  if (!n) return <div className="aspect-[3/2] rounded-2xl bg-surface" />;
  const [cover, ...rest] = images;
  const small = rest.slice(0, 4);
  const img = images[i];

  return (
    <div>
      {/* Desktop mosaic */}
      <div className={`relative hidden gap-2 md:grid ${small.length ? "md:grid-cols-[2fr_1fr] lg:grid-cols-[1.75fr_1fr]" : ""}`}>
        <button type="button" onClick={() => show(0)} className={`group relative overflow-hidden rounded-2xl bg-surface ${small.length ? "aspect-[3/2] md:rounded-e-md" : "aspect-[16/9]"} ${sold ? "is-sold" : ""}`} aria-label={`Open photo 1 of ${n} full screen`}>
          <ViewTransition name={`car-${carId}`} share="morph" default="none">
            <div className="absolute inset-0">
              <Image src={cover.url} alt={cover.alt} fill priority sizes="(min-width:1280px) 760px, (min-width:768px) 62vw, 100vw" quality={85}
                className="object-cover transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.015]" style={{ objectPosition: pos(cover) }} />
            </div>
          </ViewTransition>
          {sold && <SoldBand large />}
        </button>
        {small.length > 0 && (
          <div className={`grid gap-2 overflow-hidden rounded-e-2xl rounded-s-md ${small.length >= 3 ? "grid-cols-2 grid-rows-2" : small.length === 2 ? "grid-rows-2" : ""}`}>
            {small.map((im, k) => (
              <button key={im.id} type="button" onClick={() => show(k + 1)} aria-label={`Open photo ${k + 2} of ${n} full screen`}
                className={`group relative overflow-hidden rounded-md bg-surface ${small.length === 3 && k === 2 ? "col-span-2" : ""} ${sold ? "is-sold" : ""}`}>
                <Image src={im.url} alt={im.alt} fill sizes="(min-width:1280px) 220px, 18vw" quality={75} className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" style={{ objectPosition: pos(im) }} />
              </button>
            ))}
          </div>
        )}
        <button type="button" onClick={() => show(0)} className="btn btn-sm absolute bottom-3 end-3 bg-white text-ink shadow-[var(--shadow-lift)] hover:bg-surface">
          <IconImages size={17} /> View all <span className="num">{n}</span> photos
        </button>
      </div>

      {/* Phone carousel */}
      <div className={`relative -mx-5 md:hidden ${sold ? "is-sold" : ""}`}>
        <ViewTransition name={`car-${carId}-m`} share="morph" default="none">
          <div ref={track} onScroll={onScroll} className="no-scrollbar flex aspect-[4/3] snap-x snap-mandatory overflow-x-auto bg-surface" role="region" aria-roledescription="carousel" aria-label={`Photos of the ${title}`}>
            {images.map((im, k) => (
              <button key={im.id} type="button" onClick={() => show(k)} className="relative h-full w-full shrink-0 snap-center" aria-label={`Open photo ${k + 1} of ${n} full screen`}>
                <Image src={im.url} alt={im.alt} fill priority={k === 0} sizes="100vw" quality={80} className="object-cover" style={{ objectPosition: pos(im) }} />
              </button>
            ))}
          </div>
        </ViewTransition>
        {sold && <SoldBand large />}
        <span className="num absolute bottom-3 end-3 rounded-full bg-black/65 px-2.5 py-1 text-[0.8125rem] font-semibold text-white">{mi + 1} / {n}</span>
        {n > 1 && (
          <>
            <button type="button" onClick={() => step(-1)} disabled={mi === 0} aria-label="Previous photo" className="absolute start-3 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink shadow disabled:opacity-0"><IconChevronLeft size={18} /></button>
            <button type="button" onClick={() => step(1)} disabled={mi === n - 1} aria-label="Next photo" className="absolute end-3 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink shadow disabled:opacity-0"><IconChevronRight size={18} /></button>
          </>
        )}
      </div>

      {video && (
        <a href={video} target="_blank" rel="noopener" className="btn btn-secondary btn-sm mt-3"><IconPlay size={16} /> Walkaround video</a>
      )}

      {/* Lightbox */}
      <dialog ref={box} onClose={() => setOpen(false)} aria-label={`${title}, photo ${i + 1} of ${n}`} className="m-0 h-dvh max-h-none w-screen max-w-none bg-[#0b0d10] p-0 text-white backdrop:bg-black">
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between gap-4 px-4 py-3">
            <p className="num truncate text-[0.9375rem] text-white/80">{title} · {i + 1} of {n}</p>
            <button type="button" onClick={() => setOpen(false)} className="grid size-11 place-items-center rounded-full hover:bg-white/10" aria-label="Close full screen"><IconClose /></button>
          </div>
          <div className={`relative flex-1 touch-pan-y ${sold ? "is-sold" : ""}`} onPointerDown={onDown} onPointerUp={onUp}>
            {img && <Image key={img.id} src={img.url} alt={img.alt} fill sizes="100vw" quality={88} className="object-contain" />}
            {n > 1 && (
              <>
                <button type="button" onClick={() => go(-1)} className="absolute start-3 top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-white/12 backdrop-blur-sm hover:bg-white/20" aria-label="Previous photo"><IconChevronLeft size={24} /></button>
                <button type="button" onClick={() => go(1)} className="absolute end-3 top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-white/12 backdrop-blur-sm hover:bg-white/20" aria-label="Next photo"><IconChevronRight size={24} /></button>
              </>
            )}
          </div>
          <ul className="no-scrollbar flex justify-center gap-2 overflow-x-auto px-4 py-3" aria-label="Choose a photo">
            {images.map((im, k) => (
              <li key={im.id} className="shrink-0">
                <button type="button" onClick={() => setI(k)} aria-label={`Photo ${k + 1}`} aria-current={k === i}
                  className={`relative block h-12 w-[4.5rem] overflow-hidden rounded-md ring-2 transition ${k === i ? "ring-white" : "opacity-50 ring-transparent hover:opacity-100"}`}>
                  <Image src={im.url} alt="" fill sizes="72px" className="object-cover" />
                </button>
              </li>
            ))}
          </ul>
          {img?.credit && <p className="pb-3 text-center text-[0.75rem] text-white/55">Photo: {img.credit.author} · {img.credit.license}</p>}
        </div>
      </dialog>
    </div>
  );
}
