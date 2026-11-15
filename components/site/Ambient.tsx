"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/** Lenis smooth scroll, driven by GSAP's ticker so ScrollTrigger stays in sync. Off for reduced motion. */
export function SmoothScroll() {
  const path = usePathname();
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let destroy = () => {};
    let cancelled = false;
    (async () => {
      const [{ default: Lenis }, { gsap }, { ScrollTrigger }] = await Promise.all([import("lenis"), import("gsap"), import("gsap/ScrollTrigger")]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      const lenis = new Lenis({ lerp: 0.12, smoothWheel: true });
      (window as unknown as { __lenis?: unknown }).__lenis = lenis;
      lenis.on("scroll", ScrollTrigger.update);
      const tick = (t: number) => lenis.raf(t * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      destroy = () => {
        gsap.ticker.remove(tick);
        lenis.destroy();
      };
    })();
    return () => {
      cancelled = true;
      destroy();
    };
  }, []);
  useEffect(() => {
    if (!location.hash) window.scrollTo(0, 0);
  }, [path]);
  return null;
}

/** "View" cursor over car cards. Desktop with a fine pointer only. */
export function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine) and (hover: hover)").matches) return;
    const el = ref.current!;
    let x = 0, y = 0, raf = 0;
    const move = (e: PointerEvent) => {
      x = e.clientX; y = e.clientY;
      const target = (e.target as HTMLElement).closest<HTMLElement>("[data-cursor]");
      const overButton = (e.target as HTMLElement).closest("button, label, input, select");
      const label = target && !overButton ? target.dataset.cursor! : "";
      el.dataset.on = label ? "1" : "0";
      if (label) el.firstElementChild!.textContent = label;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => (el.style.transform = `translate(${x}px, ${y}px)`));
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);
  return (
    <div ref={ref} aria-hidden data-on="0" className="pointer-events-none fixed left-0 top-0 z-[60] hidden [@media(pointer:fine)]:block">
      <span className="absolute -translate-x-1/2 -translate-y-1/2 scale-50 rounded-[2px] bg-accent px-3 py-1.5 text-[0.75rem] font-bold uppercase tracking-[0.1em] text-accent-ink opacity-0 transition-[opacity,scale] duration-200 ease-[var(--ease-out-expo)] [[data-on='1']>&]:scale-100 [[data-on='1']>&]:opacity-100">
        View
      </span>
    </div>
  );
}
