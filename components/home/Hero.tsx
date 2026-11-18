"use client";
import { useEffect, useRef, useState } from "react";

const FRAMES = 32;
const frameUrl = (set: "d" | "m", i: number) => `/hero/${set}/${String(i).padStart(2, "0")}.webp`;

/**
 * "The headlights": a pinned, scroll-scrubbed image sequence on canvas.
 * Frame 0 is the LCP poster. Frames lazy-load after first paint.
 * Reduced motion: the final frame, static, with the headline fully shown.
 */
export function Hero({ lines, sub, children }: { lines: string[]; sub: string; children: React.ReactNode }) {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const road = useRef<HTMLDivElement>(null);
  const lineRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const subRef = useRef<HTMLParagraphElement>(null);
  const [mode, setMode] = useState<"pending" | "motion" | "static">("pending");

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return setMode("static");
    setMode("motion");
    const set: "d" | "m" = window.matchMedia("(max-aspect-ratio: 4/5)").matches ? "m" : "d";
    const imgs: HTMLImageElement[] = [];
    const ctx = canvas.current!.getContext("2d")!;
    let current = -1;
    let progress = 0;

    const draw = (i: number) => {
      // nearest loaded frame at or below i
      let k = i;
      while (k > 0 && !(imgs[k]?.complete && imgs[k].naturalWidth)) k--;
      const img = imgs[k];
      if (!img?.complete || !img.naturalWidth || k === current) return;
      current = k;
      const c = canvas.current!;
      const w = c.clientWidth, h = c.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
      if (c.width !== Math.round(w * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
      const s = Math.max(c.width / img.naturalWidth, c.height / img.naturalHeight);
      const dw = img.naturalWidth * s, dh = img.naturalHeight * s;
      ctx.drawImage(img, (c.width - dw) / 2, (c.height - dh) / 2, dw, dh);
    };

    const apply = (p: number) => {
      progress = p;
      draw(Math.round(p * (FRAMES - 1)));
      // headline: line by line as the lights come up
      lineRefs.current.forEach((el, i) => {
        if (!el) return;
        const t = i === 0 ? 1 : Math.min(1, Math.max(0, (p - 0.1 - (i - 1) * 0.16) / 0.2));
        const e = 1 - Math.pow(1 - t, 3);
        el.style.transform = `translateY(${(1 - e) * 0.12}em)`;
        el.style.opacity = String(0.14 + e * 0.86);
      });
      
      if (road.current) road.current.style.transform = `scaleX(${Math.min(1, p / 0.9)})`;
    };

    // load: frame 0 first (already the poster), then evens, then odds, so scrubbing is usable early
    const order = [0, ...Array.from({ length: FRAMES }, (_, i) => i).filter((i) => i % 2 === 0 && i), ...Array.from({ length: FRAMES }, (_, i) => i).filter((i) => i % 2)];
    order.forEach((i) => {
      const img = new Image();
      img.decoding = "async";
      img.src = frameUrl(set, i);
      img.onload = () => { if (Math.round(progress * (FRAMES - 1)) >= i) { current = -1; draw(Math.round(progress * (FRAMES - 1))); } };
      imgs[i] = img;
    });

    let kill = () => {};
    (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
      gsap.registerPlugin(ScrollTrigger);
      const st = ScrollTrigger.create({
        trigger: section.current!,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.4,
        onUpdate: (self) => apply(self.progress),
        onRefresh: (self) => { current = -1; apply(self.progress); },
      });
      apply(st.progress);
      const onResize = () => { current = -1; draw(Math.round(progress * (FRAMES - 1))); };
      window.addEventListener("resize", onResize);
      kill = () => { st.kill(); window.removeEventListener("resize", onResize); };
    })();
    return () => kill();
  }, []);

  const staticMode = mode === "static";
  return (
    <section ref={section} aria-label="Bravo Motors" className={staticMode ? "relative" : "relative h-[260svh]"}>
      <div className={`${staticMode ? "relative" : "sticky top-0"} h-[100svh] min-h-[36rem] overflow-hidden`}>
        <picture>
          <source media="(max-aspect-ratio: 4/5)" srcSet={frameUrl("m", staticMode ? FRAMES - 1 : 0)} />
          <img
            src={frameUrl("d", staticMode ? FRAMES - 1 : 0)}
            alt=""
            fetchPriority="high"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover"
          />
        </picture>
        <canvas ref={canvas} aria-hidden className={`absolute inset-0 h-full w-full ${mode === "motion" ? "" : "hidden"}`} />
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-ground via-ground/60 to-transparent" />

        <div className="relative mx-auto flex h-full max-w-[90rem] flex-col justify-end px-4 pb-6 pt-24 sm:px-6 md:pb-10 lg:px-10">
          <h1 className="display text-[clamp(2.3rem,7.8vw,5.75rem)] text-paper">
            {lines.map((l, i) => (
              <span key={i} className="block overflow-hidden pb-[0.06em]">
                <span
                  ref={(el) => { lineRefs.current[i] = el; }}
                  className="block will-change-transform"
                  style={mode === "motion" && i > 0 ? { transform: "translateY(0.12em)", opacity: 0.14 } : undefined}
                >
                  {l}
                </span>
              </span>
            ))}
          </h1>
          <p ref={subRef} className="mt-5 max-w-[34rem] text-[1.0625rem] text-paper-2 md:text-lg" >
            {sub}
          </p>
          <div className="relative mt-6 h-px w-full overflow-hidden md:mt-8">
            <div ref={road} className="absolute inset-0 origin-left bg-[linear-gradient(90deg,var(--color-accent-deep)_0_18%,var(--color-paper-2)_18%_100%)] opacity-70 rtl:origin-right"
              style={mode === "motion" ? { transform: "scaleX(0)" } : undefined} />
          </div>
          <div className="mt-6 md:mt-8">{children}</div>
        </div>
      </div>
    </section>
  );
}
