import Link from "next/link";
import { Wordmark } from "@/components/ui/brand";
import type { Settings } from "@/lib/types";
import { telLink, whatsappLink } from "@/lib/format";
import { hoursRows } from "@/lib/hours";
import { siteConfig } from "@/site.config";
import { LeadForm } from "./LeadForm";
import { IconArrow, IconMail, IconPhone, IconWhatsApp } from "@/components/ui/icons";

const COLS = [
  { title: "Stock", links: [["All used cars", "/cars"], ["Just arrived", "/cars?c=just-landed"], ["Reduced", "/cars?c=price-drops"], ["Electric & hybrid", "/cars?c=electric-hybrid"], ["Recently sold", "/sold"]] },
  { title: "Buying", links: [["Finance calculator", "/finance"], ["Saved cars", "/saved"], ["Compare cars", "/compare"], ["Value my car", "/sell"]] },
  { title: "Company", links: [["Visit us", "/visit"], ["Contact us", "/contact"]] },
];
const LEGAL = [["Terms and conditions", "/terms"], ["Privacy", "/privacy"], ["Cookies", "/privacy#cookies"], ["Photo credits", "/credits"]];

/** A black rounded panel, inset from the page edges like the panels above it. */
export function Footer({ settings, creditedPhotos = false }: { settings: Settings; creditedPhotos?: boolean }) {
  const d = settings.dealer;
  const L = siteConfig.legal;
  return (
    <footer className="mt-auto px-2 pb-24 pt-2 md:px-4 md:pb-4 xl:px-8 xl:pb-8">
      <div className="rounded-[24px] bg-ink text-white md:rounded-[32px]">
        <div className="wrap grid gap-12 pt-14 lg:grid-cols-[1.1fr_2fr] lg:gap-16 lg:pt-20">
          <div className="max-w-sm">
            <Wordmark inverse />
            <p className="mt-4 text-[1rem] leading-relaxed text-white/70">{siteConfig.description}</p>
            <div className="mt-6 flex flex-wrap gap-2">
              <a href={telLink(d.phone)} className="btn btn-sm num bg-white/10 text-white hover:bg-white/20"><IconPhone size={16} /> {d.phone.replace("+44 ", "0")}</a>
              <a href={whatsappLink(d.whatsapp, "Hello Bravo Motors, I have a question.")} target="_blank" rel="noopener" className="btn btn-sm bg-white/10 text-white hover:bg-white/20"><IconWhatsApp size={16} /> WhatsApp</a>
              {d.email && <a href={`mailto:${d.email}`} className="btn btn-sm bg-white/10 text-white hover:bg-white/20"><IconMail size={16} /> {d.email}</a>}
            </div>
            <div className="mt-10">
              <h2 className="heading-sm text-[1.0625rem]">New cars by email</h2>
              <p className="mt-1 text-[0.875rem] text-white/65">One email when new cars arrive. Nothing else.</p>
              <LeadForm kind="newsletter" submitLabel="Sign up" compact inline done="You're on the list." className="mt-3 [&_.btn-primary]:bg-white [&_.btn-primary]:text-ink [&>div]:text-white/80 [&_.text-danger]:text-[#ff9b9b]">
                <label htmlFor="nl-email" className="sr-only">Email address</label>
                <input id="nl-email" name="email" type="email" required autoComplete="email" placeholder="you@example.com" className="field min-w-0 flex-1 bg-white/10 text-white placeholder:text-white/50 hover:border-white/30 focus:bg-white focus:text-ink" />
              </LeadForm>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4">
            {COLS.map((c) => (
              <nav key={c.title} aria-label={c.title}>
                <h2 className="text-[0.875rem] font-medium text-white/55">{c.title}</h2>
                <ul className="mt-4 space-y-3">
                  {c.links.filter(([, h]) => siteConfig.finance.enabled || h !== "/finance").map(([l, h]) => (
                    <li key={l}>
                      <Link href={h} className="group relative font-[family-name:var(--font-heading)] text-[1rem] font-semibold text-white">
                        {l}
                        <span aria-hidden className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-white transition-transform duration-300 ease-[var(--ease-out-expo)] group-hover:scale-x-100" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
            <div className="col-span-2 sm:col-span-1">
              <h2 className="text-[0.875rem] font-medium text-white/55">Opening hours</h2>
              <ul className="num mt-4 space-y-1.5 text-[0.875rem] text-white/80">
                {hoursRows(d.hours).map((r) => <li key={r.day} className="flex justify-between gap-4"><span>{r.day.slice(0, 3)}</span><span>{r.hours.replace(" to ", "–")}</span></li>)}
              </ul>
              <address className="mt-4 text-[0.875rem] not-italic text-white/65">
                {d.addressLines.map((l) => <span key={l} className="block">{l}</span>)}
              </address>
              <a href={`https://www.google.com/maps/dir/?api=1&destination=${d.geo.lat},${d.geo.lng}`} target="_blank" rel="noopener"
                className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-[0.875rem] font-semibold text-white underline-offset-4 hover:underline">
                Get directions <IconArrow size={15} />
              </a>
            </div>
          </div>
        </div>
        <div className="wrap mt-14 flex flex-col gap-4 border-t border-white/10 pb-10 pt-7 text-[0.75rem] leading-relaxed text-white/55 lg:flex-row lg:justify-between lg:gap-10">
          <div className="max-w-3xl space-y-1.5">
            <p>
              © {new Date().getFullYear()} {L.companyName}. Registered in England and Wales, company number {L.companyNumber}.
              Registered office: {L.registeredOffice}.{L.vatNumber && <> VAT {L.vatNumber}.</>}
              {siteConfig.finance.enabled && <> Authorised and regulated by the Financial Conduct Authority, FRN {L.fcaNumber}.</>}
            </p>
            {creditedPhotos && <p>Demo photos used under the Unsplash licence; photographers are listed on the <Link href="/credits" className="underline hover:text-white">photo credits</Link> page.</p>}
          </div>
          <ul className="flex shrink-0 flex-wrap gap-x-5 gap-y-2 text-[0.8125rem] font-medium text-white/75">
            {LEGAL.filter(([, h]) => creditedPhotos || h !== "/credits").map(([l, h]) => <li key={h}><Link href={h} className="hover:text-white hover:underline">{l}</Link></li>)}
          </ul>
        </div>
      </div>
    </footer>
  );
}
