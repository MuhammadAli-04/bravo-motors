"use client";
import { useEffect, useState } from "react";
import { hoursRows, openState } from "@/lib/hours";
import { formatPhone, telLink } from "@/lib/format";
import { directionsLink, locations, type Location } from "@/lib/locations";
import type { Settings } from "@/lib/types";
import { IconArrow, IconMap, IconPhone } from "@/components/ui/icons";

const mapSrc = ({ geo: { lat, lng } }: Location) =>
  `https://www.openstreetmap.org/export/embed.html?bbox=${lng - 0.012},${lat - 0.006},${lng + 0.012},${lat + 0.006}&layer=mapnik&marker=${lat},${lng}`;

/** One white card: each address, the phone line, whether we're open, the week's hours, and a map per address beside it. */
export function Visit({ dealer }: { dealer: Settings["dealer"] }) {
  const [state, setState] = useState<ReturnType<typeof openState> | null>(null);
  const [today, setToday] = useState(-1);
  useEffect(() => {
    const tick = () => { setState(openState(dealer.hours)); setToday(new Date().getDay()); };
    tick();
    const t = setInterval(tick, 60_000);
    return () => clearInterval(t);
  }, [dealer.hours]);
  const places = locations(dealer);

  return (
    <div className="grid gap-3 rounded-[24px] border border-line bg-bg p-3 lg:grid-cols-[1fr_1.15fr] lg:gap-6">
      <div className="p-3 md:p-5">
        <span className="disc bg-tint-orange text-tint-orange-ink"><IconMap size={22} /></span>
        <ul className="mt-6 grid gap-6 sm:grid-cols-2">
          {places.map((l) => (
            <li key={l.name}>
              <h3 className="label">{l.name}</h3>
              <address className="heading-sm mt-1.5 text-[1.1875rem] not-italic leading-snug">
                {l.addressLines.map((x) => <span key={x} className="block">{x}</span>)}
              </address>
              <a href={directionsLink(l)} target="_blank" rel="noopener" aria-label={`Get directions to ${l.name}`}
                className="link mt-2 inline-flex min-h-10 items-center gap-1.5 text-[0.9375rem] font-semibold">Get directions <IconArrow size={15} /></a>
            </li>
          ))}
        </ul>
        <a href={telLink(dealer.phone)} className="mt-5 flex min-h-14 items-center gap-3 rounded-[18px] bg-surface px-5 text-ink transition-colors hover:bg-surface-2">
          <IconPhone size={19} className="shrink-0" />
          <span className="text-[0.9375rem] text-ink-2">Call us</span>
          <span className="num ms-auto whitespace-nowrap text-[1.0625rem] font-semibold">{formatPhone(dealer.phone)}</span>
        </a>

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
      </div>
      <ul className="grid gap-3 lg:auto-rows-fr">
        {places.map((l) => (
          <li key={l.name} className="relative min-h-[16rem] overflow-hidden rounded-[18px] bg-surface">
            <iframe title={`Map showing Bravo Motors in ${l.name}`} src={mapSrc(l)} loading="lazy"
              className="absolute inset-0 h-full w-full [filter:saturate(0.6)_contrast(0.98)]" />
            <span className="pointer-events-none absolute start-3 top-3 rounded-full bg-bg px-3 py-1.5 text-[0.8125rem] font-semibold shadow-[var(--shadow-lift)]">{l.name}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
