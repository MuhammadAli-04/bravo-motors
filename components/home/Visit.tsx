"use client";
import { useEffect, useState } from "react";
import { hoursRows, openState } from "@/lib/hours";
import { telLink, whatsappLink } from "@/lib/format";
import type { Settings } from "@/lib/types";
import { IconMap, IconPhone, IconWhatsApp } from "@/components/ui/icons";

export function Visit({ dealer }: { dealer: Settings["dealer"] }) {
  const [state, setState] = useState<ReturnType<typeof openState> | null>(null);
  const [today, setToday] = useState(-1);
  useEffect(() => {
    const tick = () => { setState(openState(dealer.hours)); setToday(new Date().getDay()); };
    tick();
    const t = setInterval(tick, 60_000);
    return () => clearInterval(t);
  }, [dealer.hours]);
  const { lat, lng } = dealer.geo;
  const bbox = `${lng - 0.012},${lat - 0.006},${lng + 0.012},${lat + 0.006}`;
  const directions = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr]">
      <div>
        <p className="flex items-center gap-2.5 text-[1rem]" aria-live="polite">
          <span className={`size-2.5 rounded-full ${state?.open ? "bg-accent shadow-[0_0_0_4px_rgb(244_196_48/0.18)]" : "bg-muted"}`} />
          <span className="font-semibold">{state ? state.label : "Opening hours"}</span>
          <span className="text-paper-2">{state?.detail}</span>
        </p>
        <address className="mt-6 text-[1.125rem] not-italic leading-relaxed">
          {dealer.addressLines.map((l) => <span key={l} className="block">{l}</span>)}
        </address>
        <table className="num mt-6 w-full max-w-sm text-[0.9375rem]">
          <caption className="sr-only">Opening hours</caption>
          <tbody>
            {hoursRows(dealer.hours).map((r) => (
              <tr key={r.day} className={`border-b border-line ${r.d === today ? "text-paper" : "text-paper-2"}`}>
                <th scope="row" className="py-2 text-start font-normal">{r.day}{r.d === today && <span className="ms-2 text-[0.75rem] text-accent">Today</span>}</th>
                <td className="py-2 text-end">{r.hours}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="mt-8 grid grid-cols-1 gap-2 sm:grid-cols-3">
          <a className="btn-plate" href={directions} target="_blank" rel="noopener"><IconMap size={18} /> Directions</a>
          <a className="btn-line" href={telLink(dealer.phone)}><IconPhone size={18} /> Call</a>
          <a className="btn-line" href={whatsappLink(dealer.whatsapp, "Hello Bravo Motors, I'd like to visit.")} target="_blank" rel="noopener"><IconWhatsApp size={18} /> WhatsApp</a>
        </div>
      </div>
      <div className="relative min-h-[22rem] overflow-hidden border border-line bg-ground-2">
        <iframe
          title="Map showing Bravo Motors"
          src={`https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat},${lng}`}
          loading="lazy"
          className="absolute inset-0 h-full w-full [filter:invert(0.9)_hue-rotate(180deg)_saturate(0.35)_brightness(0.9)_contrast(0.95)]"
        />
        {dealer.isDemo && <p className="absolute bottom-0 start-0 bg-ground/90 px-3 py-1.5 text-[0.75rem] text-paper-2">Demo location</p>}
      </div>
    </div>
  );
}
