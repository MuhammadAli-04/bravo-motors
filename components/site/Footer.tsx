import Link from "next/link";
import { Wordmark } from "@/components/ui/brand";
import type { Settings } from "@/lib/types";
import { telLink } from "@/lib/format";
import { hoursRows } from "@/lib/hours";
import { siteConfig } from "@/site.config";
import { LeadForm } from "./LeadForm";

const COLS = [
  { title: "Stock", links: [["All cars", "/cars"], ["Just landed", "/cars?c=just-landed"], ["Price drops", "/cars?c=price-drops"], ["Electric & hybrid", "/cars?c=electric-hybrid"], ["Recently sold", "/sold"]] },
  { title: "Buying", links: [["Finance calculator", "/finance"], ["Sell or part exchange", "/sell"], ["Saved cars", "/saved"], ["Compare", "/compare"]] },
  { title: "Legal", links: [["Privacy", "/privacy"], ["Terms", "/terms"], ["Cookies", "/privacy#cookies"], ["Photo credits", "/credits"]] },
];

export function Footer({ settings }: { settings: Settings }) {
  const d = settings.dealer;
  return (
    <footer className="border-t border-line bg-ground pb-28 md:pb-10">
      <div className="mx-auto grid max-w-[90rem] gap-12 px-4 pt-16 sm:px-6 lg:grid-cols-[1.2fr_2fr] lg:px-10">
        <div className="max-w-sm">
          <Wordmark />
          <p className="mt-5 text-[0.9375rem] text-paper-2">{siteConfig.description}</p>
          <div className="mt-8">
            <h2 className="font-semibold">New stock by email</h2>
            <p className="mt-1 text-[0.875rem] text-muted">One email when cars arrive. Nothing else.</p>
            <LeadForm kind="newsletter" submitLabel="Sign up" compact done="You're on the list." className="mt-3 [&>button]:mt-2">
              <label htmlFor="nl-email" className="sr-only">Email address</label>
              <input id="nl-email" name="email" type="email" required autoComplete="email" placeholder="you@example.com" className="field" />
            </LeadForm>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-10 sm:grid-cols-4">
          {COLS.map((c) => (
            <nav key={c.title} aria-label={c.title}>
              <h2 className="spec-label">{c.title}</h2>
              <ul className="mt-3 space-y-2.5 text-[0.9375rem]">
                {c.links.filter(([, h]) => siteConfig.finance.enabled || h !== "/finance").map(([l, h]) => <li key={h}><Link href={h} className="text-paper-2 hover:text-paper hover:underline">{l}</Link></li>)}
              </ul>
            </nav>
          ))}
          <div>
            <h2 className="spec-label">Find us</h2>
            <address className="mt-3 text-[0.9375rem] not-italic text-paper-2">
              {d.addressLines.map((l) => <span key={l} className="block">{l}</span>)}
              <a href={telLink(d.phone)} className="num mt-2 block text-paper hover:underline">{d.phone}</a>
            </address>
            <ul className="num mt-3 space-y-0.5 text-[0.8125rem] text-muted">
              {hoursRows(d.hours).map((r) => <li key={r.day}>{r.day.slice(0, 3)} {r.hours}</li>)}
            </ul>
          </div>
        </div>
      </div>
      <div className="mx-auto mt-14 flex max-w-[90rem] flex-col gap-2 border-t border-line px-4 pt-6 text-[0.75rem] text-muted sm:px-6 lg:px-10">
        {d.isDemo && <p className="text-paper-2">Demo site. Address, phone numbers, hours and stock are placeholders.</p>}
        <p>© {new Date().getFullYear()} {siteConfig.name}. Company number and FCA permission details go here. [Legal text placeholder]</p>
        <p>Car photographs on this demo are studio stand-ins drawn for the site. Real photographs are credited on the <Link href="/credits" className="underline">photo credits</Link> page.</p>
      </div>
    </footer>
  );
}
