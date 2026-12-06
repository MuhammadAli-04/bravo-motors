import Link from "next/link";
import { Wordmark } from "@/components/ui/brand";
import type { Settings } from "@/lib/types";
import { telLink, whatsappLink } from "@/lib/format";
import { hoursRows } from "@/lib/hours";
import { siteConfig } from "@/site.config";
import { LeadForm } from "./LeadForm";
import { IconPhone, IconWhatsApp } from "@/components/ui/icons";

const COLS = [
  { title: "Stock", links: [["All used cars", "/cars"], ["Just arrived", "/cars?c=just-landed"], ["Reduced", "/cars?c=price-drops"], ["Electric & hybrid", "/cars?c=electric-hybrid"], ["Recently sold", "/sold"]] },
  { title: "Buying", links: [["Finance calculator", "/finance"], ["Saved cars", "/saved"], ["Compare cars", "/compare"], ["Value my car", "/sell"]] },
  { title: "Us", links: [["Visit us", "/visit"], ["Contact us", "/contact"], ["Part exchange", "/sell"]] },
  { title: "Legal", links: [["Terms and conditions", "/terms"], ["Privacy", "/privacy"], ["Cookies", "/privacy#cookies"], ["Photo credits", "/credits"]] },
];

export function Footer({ settings }: { settings: Settings }) {
  const d = settings.dealer;
  const L = siteConfig.legal;
  return (
    <footer className="mt-auto bg-surface pb-28 md:pb-10">
      <div className="wrap grid gap-12 pt-14 lg:grid-cols-[1.1fr_2fr] lg:gap-16 lg:pt-16">
        <div className="max-w-sm">
          <Wordmark />
          <p className="mt-4 text-[0.9375rem] leading-relaxed text-ink-2">{siteConfig.description}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <a href={telLink(d.phone)} className="btn btn-secondary btn-sm num"><IconPhone size={16} /> {d.phone.replace("+44 ", "0")}</a>
            <a href={whatsappLink(d.whatsapp, "Hello Bravo Motors, I have a question.")} target="_blank" rel="noopener" className="btn btn-secondary btn-sm"><IconWhatsApp size={16} /> WhatsApp</a>
          </div>
          <div className="mt-8">
            <h2 className="heading-sm text-[1rem]">New cars by email</h2>
            <p className="mt-1 text-[0.875rem] text-ink-2">One email when new cars arrive. Nothing else.</p>
            <LeadForm kind="newsletter" submitLabel="Sign up" compact inline done="You're on the list." className="mt-3">
              <label htmlFor="nl-email" className="sr-only">Email address</label>
              <input id="nl-email" name="email" type="email" required autoComplete="email" placeholder="you@example.com" className="field min-w-0 flex-1" />
            </LeadForm>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 xl:grid-cols-[1fr_1fr_1fr_1fr_1.5fr]">
          {COLS.map((c) => (
            <nav key={c.title} aria-label={c.title}>
              <h2 className="text-[0.875rem] font-semibold text-ink">{c.title}</h2>
              <ul className="mt-3 space-y-2.5 text-[0.9375rem]">
                {c.links.filter(([, h]) => siteConfig.finance.enabled || h !== "/finance").map(([l, h]) => <li key={l}><Link href={h} className="text-ink-2 hover:text-ink hover:underline">{l}</Link></li>)}
              </ul>
            </nav>
          ))}
          <div className="col-span-2 sm:col-span-1">
            <h2 className="text-[0.875rem] font-semibold text-ink">Opening hours</h2>
            <ul className="num mt-3 space-y-1 text-[0.875rem] text-ink-2">
              {hoursRows(d.hours).map((r) => <li key={r.day} className="flex justify-between gap-4"><span>{r.day.slice(0, 3)}</span><span>{r.hours.replace(" to ", "–")}</span></li>)}
            </ul>
            <address className="mt-4 text-[0.875rem] not-italic text-ink-2">
              {d.addressLines.map((l) => <span key={l} className="block">{l}</span>)}
            </address>
          </div>
        </div>
      </div>
      <div className="wrap mt-12 flex flex-col gap-1.5 border-t border-line pt-6 text-[0.75rem] leading-relaxed text-muted">
        {d.isDemo && <p className="font-medium text-ink-2">Demo photos. Real photos of each car will replace these. Address, phone numbers and stock are placeholders.</p>}
        <p>
          © {new Date().getFullYear()} {siteConfig.name} is a trading name of {L.companyName}, registered in England and Wales, company number {L.companyNumber}.
          Registered office: {L.registeredOffice}. VAT {L.vatNumber}.
          {siteConfig.finance.enabled && <> Authorised and regulated by the Financial Conduct Authority, FRN {L.fcaNumber}.</>}
        </p>
        <p>Photos used under the Unsplash licence; photographers are listed on the <Link href="/credits" className="underline">photo credits</Link> page.</p>
      </div>
    </footer>
  );
}
