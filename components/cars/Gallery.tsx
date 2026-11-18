"use client";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import type { CarImage } from "@/lib/types";
import { IconArrow, IconArrowLeft, IconClose, IconExpand, IconRotate, IconPlay } from "@/components/ui/icons";
import { SoldRibbon } from "@/components/ui/brand";

/** Gallery: keyboard arrows, swipe, thumbnails, fullscreen lightbox, optional 360° spin and walkaround video. */
export function Gallery({ images, title, sold, spin, video, slug }: { images: CarImage[]; title: string; sold: boolean; spin: number; video: string | null; slug: string }) {
  const [i, setI] = useState(0);
  const [mode, setMode] = useState<"photos" | "spin">("photos");
  const box = useRef<HTMLDialogElement>(null);
  const n = images.length;
  const go = useCallback((d: number) => setI((x) => (x + d + n) % n), [n]);
  const start = useRef<number | null>(null);

  const onDown = (e: PointerEvent) => { start.current = e.clientX; };
  const onUp = (e: PointerEvent) => {
    if (start.current == null) return;
    const dx = e.clientX - start.current;
    start.current = null;
    if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
  };

  useEffect(() => {
    const d = box.current;
    const key = (e: KeyboardEvent) => {
      if (!d?.open) return;
      if (e.key === "ArrowRight") go(document.dir === "rtl" ? -1 : 1);
      if (e.key === "ArrowLeft") go(document.dir === "rtl" ? 1 : -1);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [go]);

  const img = images[i];
  return (
    <div>
      <div
        className={`group relative aspect-[3/2] select-none overflow-hidden bg-ground-2 ${sold ? "is-sold" : ""}`}
        onKeyDown={(e) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); }}
        tabIndex={0}
        role="region"
        aria-roledescription="carousel"
        aria-label={`Photos of the ${title}. Use the arrow keys to move between photos.`}
      >
        {mode === "spin" && spin > 0 ? (
          <Spin slug={slug} frames={spin} title={title} />
        ) : (
          <div className="absolute inset-0 touch-pan-y" onPointerDown={onDown} onPointerUp={onUp}>
            {images.map((im, k) => (
              <Image key={im.id} src={im.url} alt={im.alt} fill priority={k === 0} sizes="(min-width:1024px) 62vw, 100vw" quality={85}
                className={`object-cover transition-opacity duration-500 ${k === i ? "opacity-100" : "opacity-0"}`} />
            ))}
          </div>
        )}
        {sold && <SoldRibbon large />}
        {mode === "photos" && n > 1 && (
          <>
            <button type="button" onClick={() => go(-1)} aria-label="Previous photo" className="absolute start-3 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-[2px] bg-ground/75 text-paper opacity-0 backdrop-blur-sm transition-opacity hover:bg-ground focus-visible:opacity-100 group-hover:opacity-100 max-md:opacity-100"><IconArrowLeft /></button>
            <button type="button" onClick={() => go(1)} aria-label="Next photo" className="absolute end-3 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-[2px] bg-ground/75 text-paper opacity-0 backdrop-blur-sm transition-opacity hover:bg-ground focus-visible:opacity-100 group-hover:opacity-100 max-md:opacity-100"><IconArrow /></button>
          </>
        )}
        <div className="absolute bottom-3 end-3 flex gap-1.5">
          {spin > 0 && (
            <button type="button" onClick={() => setMode((m) => (m === "spin" ? "photos" : "spin"))} aria-pressed={mode === "spin"} className="flex h-10 items-center gap-2 rounded-[2px] bg-ground/80 px-3 text-[0.8125rem] font-semibold backdrop-blur-sm hover:bg-ground">
              <IconRotate size={17} /> {mode === "spin" ? "Photos" : "360° view"}
            </button>
          )}
          <button type="button" onClick={() => box.current?.showModal()} className="flex h-10 items-center gap-2 rounded-[2px] bg-ground/80 px-3 text-[0.8125rem] font-semibold backdrop-blur-sm hover:bg-ground">
            <IconExpand size={17} /> <span className="num">{i + 1}/{n}</span>
          </button>
        </div>
      </div>

      {n > 1 && (
        <ul className="mt-2 grid grid-cols-5 gap-2 sm:grid-cols-6" aria-label="Choose a photo">
          {images.map((im, k) => (
            <li key={im.id}>
              <button type="button" onClick={() => { setMode("photos"); setI(k); }} aria-label={`Photo ${k + 1}`} aria-current={k === i}
                className={`relative block aspect-[3/2] w-full overflow-hidden border-2 transition-opacity ${k === i ? "border-accent-deep" : "border-transparent opacity-55 hover:opacity-100"} ${sold ? "is-sold" : ""}`}>
                <Image src={im.url} alt="" fill sizes="140px" className="object-cover" />
              </button>
            </li>
          ))}
          {video && (
            <li>
              <a href={video} target="_blank" rel="noopener" className="relative flex aspect-[3/2] w-full items-center justify-center gap-1.5 border border-line text-[0.75rem] font-semibold hover:border-paper-2">
                <IconPlay size={16} /> Walkaround
              </a>
            </li>
          )}
        </ul>
      )}

      <dialog ref={box} aria-label={`${title}, photo ${i + 1} of ${n}`} className="m-0 h-dvh max-h-none w-screen max-w-none bg-ground p-0 text-paper backdrop:bg-ground">
        <div className="relative flex h-full flex-col" onPointerDown={onDown} onPointerUp={onUp}>
          <div className="flex items-center justify-between px-4 py-3">
            <p className="num text-[0.875rem] text-paper-2">{title} · {i + 1} of {n}</p>
            <button type="button" onClick={() => box.current?.close()} className="grid size-11 place-items-center" aria-label="Close full screen"><IconClose /></button>
          </div>
          <div className={`relative flex-1 ${sold ? "is-sold" : ""}`}>
            {img && <Image src={img.url} alt={img.alt} fill sizes="100vw" quality={85} className="object-contain" />}
          </div>
          <div className="flex items-center justify-center gap-3 py-4">
            <button type="button" onClick={() => go(-1)} className="btn-line" aria-label="Previous photo"><IconArrowLeft /></button>
            <button type="button" onClick={() => go(1)} className="btn-line" aria-label="Next photo"><IconArrow /></button>
          </div>
          {img?.credit && <p className="pb-3 text-center text-[0.75rem] text-muted">Photo: {img.credit.author}, {img.credit.license}</p>}
        </div>
      </dialog>
    </div>
  );
}

/** Drag to rotate through an image sequence at /stock/<slug>/spin/NN.webp. */
function Spin({ slug, frames, title }: { slug: string; frames: number; title: string }) {
  const [f, setF] = useState(0);
  const last = useRef<number | null>(null);
  const url = (k: number) => `/stock/${slug}/spin/${String(k).padStart(2, "0")}.webp`;
  useEffect(() => { for (let k = 0; k < frames; k++) { const im = new window.Image(); im.src = url(k); } /* preload */ }, [frames]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div
      className="absolute inset-0 cursor-grab touch-none active:cursor-grabbing"
      role="slider" aria-label={`Rotate the ${title}`} aria-valuemin={0} aria-valuemax={frames - 1} aria-valuenow={f} tabIndex={0}
      onKeyDown={(e) => { if (e.key === "ArrowRight") setF((x) => (x + 1) % frames); if (e.key === "ArrowLeft") setF((x) => (x - 1 + frames) % frames); }}
      onPointerDown={(e) => { last.current = e.clientX; (e.target as HTMLElement).setPointerCapture(e.pointerId); }}
      onPointerMove={(e) => {
        if (last.current == null) return;
        const dx = e.clientX - last.current;
        if (Math.abs(dx) > 8) { setF((x) => (x + (dx > 0 ? -1 : 1) + frames) % frames); last.current = e.clientX; }
      }}
      onPointerUp={() => (last.current = null)}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={url(f)} alt={`${title}, rotating view`} className="h-full w-full object-cover" draggable={false} />
      <p className="absolute bottom-3 start-3 rounded-[2px] bg-ground/80 px-2.5 py-1.5 text-[0.75rem]">Drag to rotate</p>
    </div>
  );
}
