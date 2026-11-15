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
    <div className="grid gap-6 lg:grid-cols-[1fr_1.25fr] lg:gap-8">
      <div className="rounded-2xl border border-line p-5 md:p-6">
        <p className="flex items-center gap-2.5 text-[1rem]" aria-live="polite">
          <span className={`size-2.5 rounded-full ${state?.open ? "bg-success shadow-[0_0_0_4px_rgb(17_128_74/0.18)]" : "bg-muted"}`} />
          <span className="font-semibold">{state ? state.label : "Opening hours"}</span>
          <span className="text-ink-2">{state?.detail}</span>
        </p>
        <address className="mt-4 text-[1.0625rem] not-italic leading-relaxed">
          {dealer.addressLines.map((l) => <span key={l} className="block">{l}</span>)}
        </address>
        <table className="num mt-5 w-full text-[0.9375rem]">
          <caption className="sr-only">Opening hours</caption>
          <tbody>
            {hoursRows(dealer.hours).map((r) => (
              <tr key={r.day} className={`border-b border-line last:border-b-0 ${r.d === today ? "font-semibold text-ink" : "text-ink-2"}`}>
                <th scope="row" className="py-2 text-start font-normal">{r.day}{r.d === today && <span className="ms-2 rounded-full bg-brand-soft px-2 py-0.5 text-[0.75rem] font-semibold text-brand">Today</span>}</th>
                <td className="py-2 text-end">{r.hours}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="mt-6 grid grid-cols-1 gap-2 sm:grid-cols-3">
          <a className="btn btn-primary" href={directions} target="_blank" rel="noopener"><IconMap size={18} /> Directions</a>
          <a className="btn btn-secondary" href={telLink(dealer.phone)}><IconPhone size={18} /> Call</a>
          <a className="btn btn-secondary" href={whatsappLink(dealer.whatsapp, "Hello Bravo Motors, I'd like to visit.")} target="_blank" rel="noopener"><IconWhatsApp size={18} className="text-[#128c4a]" /> WhatsApp</a>
        </div>
      </div>
      <div className="relative min-h-[20rem] overflow-hidden rounded-2xl bg-surface">
        <iframe
          title="Map showing Bravo Motors"
          src={`https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat},${lng}`}
          loading="lazy"
          className="absolute inset-0 h-full w-full [filter:saturate(0.55)_contrast(0.98)]"
        />
        {dealer.isDemo && <p className="absolute bottom-3 start-3 rounded-full bg-bg/95 px-3 py-1.5 text-[0.75rem] font-medium text-ink-2 shadow-[var(--shadow-lift)]">Demo location</p>}
      </div>
    </div>
  );
}
