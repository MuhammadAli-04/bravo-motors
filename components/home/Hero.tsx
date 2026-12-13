import { existsSync } from "node:fs";
import path from "node:path";
import Image from "next/image";
import type { ReactNode } from "react";

type Props = { headline: ReactNode; sub: ReactNode; actions: ReactNode; live?: string };

/**
 * The hero car: a stand-in, not a car in stock, so it carries no price or "in stock" label.
 * "Modern black SUV" by Muhammad Waseem (Roadrocker007) on Pixabay, a generic render with no
 * maker's badge, used under the Pixabay Content License (free for commercial use, no credit
 * required): https://pixabay.com/photos/generic-render-three-dimensional-10084786/
 * Saved locally at public/hero/suv.png (1920 x 1313) it is served from there; until then the
 * public 1280px copy on Pixabay's CDN is used (allowed in next.config.ts).
 */
const LOCAL = "/hero/suv.png";
const CAR = existsSync(path.join(process.cwd(), "public", LOCAL))
  ? { src: LOCAL, width: 1920, height: 1313 }
  : { src: "https://cdn.pixabay.com/photo/2026/01/23/16/43/generic-10084786_1280.png", width: 1280, height: 875 };

/**
 * The showroom hero: a soft grey panel that runs up behind the floating header, the name set
 * huge across it, and a car parked in front of the letters, rolling in once on load.
 * Below it, what the page is and where to go.
 *
 * The car's PNG has clear space around the body (and its own ground shadow under it). The
 * negative margins below are fractions of the car's own width, so the roof always tucks over
 * the lower part of the wordmark and the text sits just under the tyres at every width.
 */
export function Hero({ headline, sub, actions, live }: Props) {
  return (
    <section aria-labelledby="hero-h" className="panel-bleed relative -mt-16 overflow-hidden rounded-t-none bg-surface pb-10 pt-[5.5rem] md:-mt-[4.75rem] md:pb-10 md:pt-[6.75rem]">
      {/* Soft showroom light: brightest behind the car, falling off to the panel grey. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_55%_at_50%_45%,#ffffff_0%,rgb(255_255_255/0.6)_45%,transparent_100%)]" />

      <div className="relative mx-auto max-w-[75rem] px-4 md:px-8 [--car-w:min(100vw_-_1rem,40rem)] [--word:min(13.2vw,12rem)] md:[--car-w:min(78vw,52rem)] lg:[--car-w:min(66vw,58rem)]">
        <p aria-hidden data-enter style={{ "--i": 0 } as React.CSSProperties}
          className="select-none text-center font-[family-name:var(--font-heading)] whitespace-nowrap text-[length:var(--word)] font-black leading-[0.84] tracking-[-0.04em] text-ink">
          Bravo Motors
        </p>

        <div data-enter="car" style={{ "--i": 3 } as React.CSSProperties}
          className="pointer-events-none relative z-10 w-[var(--car-w)] max-w-none select-none [margin-inline:calc((100%_-_var(--car-w))/2)] [margin-top:calc(var(--car-w)*-0.17_-_var(--word)*0.35)] [margin-bottom:calc(var(--car-w)*-0.1)]">
          <Image src={CAR.src} width={CAR.width} height={CAR.height} alt="" priority
            sizes="(min-width: 1024px) min(66vw, 928px), (min-width: 768px) 78vw, 100vw" quality={85}
            className="h-auto w-full" />
        </div>

        <div className="relative z-10 mx-auto mt-2 grid max-w-[72rem] gap-6 text-center md:mt-3 lg:grid-cols-[1fr_auto] lg:items-end lg:gap-12 lg:text-start">
          <div>
            <h1 id="hero-h" data-enter style={{ "--i": 1 } as React.CSSProperties} className="heading text-[clamp(2rem,3.6vw,3.25rem)] leading-[1.04]">{headline}</h1>
            <p data-enter style={{ "--i": 2 } as React.CSSProperties} className="lede mx-auto mt-3 max-w-[48ch] lg:mx-0">{sub}</p>
            {live && <p data-enter style={{ "--i": 4 } as React.CSSProperties} className="num mt-4 inline-flex items-center gap-2 text-[0.875rem] font-medium text-ink-2">
              <span aria-hidden className="size-2 rounded-full bg-success shadow-[0_0_0_4px_rgb(17_128_74/0.16)]" />{live}
            </p>}
          </div>
          <div data-enter style={{ "--i": 4 } as React.CSSProperties} className="flex flex-wrap justify-center gap-2.5 lg:max-w-[24rem] lg:justify-end lg:pb-1">{actions}</div>
        </div>
      </div>
    </section>
  );
}
