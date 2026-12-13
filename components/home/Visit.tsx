"use client";
import { useEffect, useState } from "react";
import { hoursRows, openState } from "@/lib/hours";
import { telLink, whatsappLink } from "@/lib/format";
import type { Settings } from "@/lib/types";
import { IconMap, IconPhone, IconWhatsApp } from "@/components/ui/icons";

/** One white card: where we are, whether we're open, the week's hours, and the map beside it. */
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
    <div className="grid gap-3 rounded-[24px] border border-line bg-bg p-3 lg:grid-cols-[1fr_1.15fr] lg:gap-6">
      <div className="p-3 md:p-5">
        <span className="disc bg-tint-orange text-tint-orange-ink"><IconMap size={22} /></span>
        <address className="heading-sm mt-6 text-[1.375rem] not-italic leading-snug md:text-[1.5rem]">
          {dealer.addressLines.map((l) => <span key={l} className="block">{l}</span>)}
        </address>
        <div className="mt-4 flex flex-wrap gap-2">
          <a href={telLink(dealer.phone)} className="num inline-flex h-10 items-center gap-2 rounded-full bg-surface px-4 text-[0.9375rem] font-medium text-ink transition-colors hover:bg-surface-2"><IconPhone size={17} /> {dealer.phone.replace("+44 ", "0")}</a>
          <a href={whatsappLink(dealer.whatsapp, "Hello Bravo Motors, I'd like to visit.")} target="_blank" rel="noopener" className="inline-flex h-10 items-center gap-2 rounded-full bg-surface px-4 text-[0.9375rem] font-medium text-ink transition-colors hover:bg-surface-2"><IconWhatsApp size={17} className="text-[#128c4a]" /> WhatsApp</a>
        </div>

        <p className="mt-7 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[1rem]" aria-live="polite">
          <span className={`size-2.5 rounded-full ${state?.open ? "bg-success shadow-[0_0_0_4px_rgb(17_128_74/0.18)]" : "bg-muted"}`} />
          <span className="font-semibold">{state ? state.label : "Opening hours"}</span>
          <span className="basis-full ps-5 text-ink-2 sm:basis-auto sm:ps-0">{state?.detail}</span>
        </p>
        <table className="num mt-3 w-full text-[0.9375rem]">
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
        <a className="btn btn-primary mt-7" href={directions} target="_blank" rel="noopener">Get directions</a>
      </div>
      <div className="relative min-h-[20rem] overflow-hidden rounded-[18px] bg-surface lg:min-h-full">
        <iframe
          title="Map showing Bravo Motors"
          src={`https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat},${lng}`}
          loading="lazy"
          className="absolute inset-0 h-full w-full [filter:saturate(0.6)_contrast(0.98)]"
        />
      </div>
    </div>
  );
}
