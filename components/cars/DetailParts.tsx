"use client";
import { useEffect, useMemo, useState } from "react";
import { calcFinance } from "@/lib/finance";
import { formatDate, formatMoney, telLink, whatsappLink } from "@/lib/format";
import { siteConfig } from "@/site.config";
import type { PricePoint } from "@/lib/types";
import { Slider, useTween } from "@/components/home/Interactive";
import { openEnquiry, type EnquiryCar } from "@/components/site/events";
import { useHydrated, useSaved, useCompare } from "@/lib/client/store";
import { IconCalendar, IconCheck, IconHeart, IconKey, IconLink, IconPhone, IconShare, IconWhatsApp, IconCompare } from "@/components/ui/icons";
import { Field, LeadForm } from "@/components/site/LeadForm";
import { RegInput } from "@/components/home/SearchDock";

/* ── Action buttons in the sticky panel ── */
export function PanelActions({ car, url, phone, whatsapp, sold, reserved }: { car: EnquiryCar; url: string; phone: string; whatsapp: string; sold: boolean; reserved: boolean }) {
  const title = `${car.year} ${car.make} ${car.model} ${car.variant}`;
  const hydrated = useHydrated();
  const saved = useSaved();
  const compare = useCompare();
  const isSaved = hydrated && saved.has(car.id);
  const inCompare = hydrated && compare.has(car.id);
  useEffect(() => {
    const k = `bravo:viewed:${car.id}`;
    if (sessionStorage.getItem(k)) return;
    sessionStorage.setItem(k, "1");
    void fetch("/api/track", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: car.id, kind: "view" }) }).catch(() => {});
  }, [car.id]);

  if (sold) {
    return (
      <div className="grid gap-2">
        <p className="text-[0.9375rem] text-paper-2">This car has been sold. We keep its page up so you can see what it was and what it went for.</p>
        <button type="button" className="btn-plate w-full" onClick={() => openEnquiry(car, "similar")}>Tell me about similar cars</button>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" disabled className="btn-line" title="Not available for a sold car">Reserve</button>
          <button type="button" disabled className="btn-line" title="Not available for a sold car">Test drive</button>
        </div>
      </div>
    );
  }
  return (
    <div className="grid gap-2">
      <button type="button" className="btn-plate w-full" onClick={() => openEnquiry(car)}>Enquire about this car</button>
      <div className="grid grid-cols-2 gap-2">
        <a className="btn-line" href={whatsappLink(whatsapp, `Hello, I'm interested in the ${title} (Plate ${String(car.stock_no).padStart(3, "0")}): ${url}`)} target="_blank" rel="noopener"><IconWhatsApp size={18} /> WhatsApp</a>
        <a className="btn-line" href={telLink(phone)}><IconPhone size={18} /> Call</a>
        <button type="button" className="btn-line" onClick={() => openEnquiry(car, "test_drive")}><IconCalendar size={18} /> Test drive</button>
        <button type="button" className="btn-line" disabled={reserved} aria-disabled={reserved} onClick={() => openEnquiry(car, "reserve")} title={reserved ? "Already reserved by another buyer" : undefined}>
          <IconKey size={18} /> {reserved ? "Reserved" : "Reserve"}
        </button>
      </div>
      <div className="mt-1 flex gap-1 text-[0.875rem]">
        <button type="button" onClick={() => saved.toggle(car.id)} aria-pressed={isSaved} className={`flex h-10 items-center gap-2 rounded-[2px] px-2 hover:bg-ground-2 ${isSaved ? "text-accent-deep" : "text-paper-2"}`}>
          <IconHeart size={18} filled={isSaved} /> {isSaved ? "Saved" : "Save"}
        </button>
        <button type="button" onClick={() => compare.toggle(car.id)} aria-pressed={inCompare} disabled={!inCompare && compare.full} className={`flex h-10 items-center gap-2 rounded-[2px] px-2 hover:bg-ground-2 disabled:opacity-40 ${inCompare ? "text-accent-deep" : "text-paper-2"}`}>
          <IconCompare size={18} /> {inCompare ? "In compare" : "Compare"}
        </button>
        <Share url={url} title={title} />
      </div>
    </div>
  );
}

export function Share({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false);
  const [open, setOpen] = useState(false);
  const share = async () => {
    if (navigator.share) { try { await navigator.share({ title, url }); return; } catch { return; } }
    setOpen((o) => !o);
  };
  return (
    <div className="relative ms-auto">
      <button type="button" onClick={share} aria-expanded={open} className="flex h-10 items-center gap-2 rounded-[2px] px-2 text-paper-2 hover:bg-ground-2"><IconShare size={18} /> Share</button>
      {open && (
        <div className="absolute end-0 top-11 z-20 w-56 border border-line bg-ground-2 p-1.5 shadow-[0_12px_32px_rgb(40_30_15/0.14)]">
          <a href={whatsappLink("", `${title}: ${url}`).replace("wa.me/?", "wa.me/?")} target="_blank" rel="noopener" className="flex h-10 items-center gap-2.5 rounded-[2px] px-2.5 hover:bg-ground-3"><IconWhatsApp size={18} /> Send on WhatsApp</a>
          <button type="button" onClick={async () => { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 1800); }} className="flex h-10 w-full items-center gap-2.5 rounded-[2px] px-2.5 hover:bg-ground-3">
            {copied ? <IconCheck size={18} className="text-accent-deep" /> : <IconLink size={18} />} {copied ? "Link copied" : "Copy link"}
          </button>
        </div>
      )}
    </div>
  );
}

/* ── Price history sparkline ── */
export function PriceHistory({ points, current }: { points: PricePoint[]; current: number }) {
  const pts = [...points].sort((a, b) => a.at.localeCompare(b.at));
  if (pts.length < 2) return null;
  const W = 280, H = 64, pad = 6;
  const prices = pts.map((p) => p.price);
  const lo = Math.min(...prices), hi = Math.max(...prices);
  const t0 = new Date(pts[0].at).getTime(), t1 = Math.max(Date.now(), new Date(pts.at(-1)!.at).getTime());
  const x = (iso: string) => pad + ((new Date(iso).getTime() - t0) / (t1 - t0 || 1)) * (W - pad * 2);
  const y = (p: number) => pad + (hi === lo ? 0.5 : (hi - p) / (hi - lo)) * (H - pad * 2);
  // step line: price holds until the next change
  let d = `M${x(pts[0].at)},${y(pts[0].price)}`;
  for (let k = 1; k < pts.length; k++) d += ` H${x(pts[k].at)} V${y(pts[k].price)}`;
  d += ` H${W - pad}`;
  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-16 w-full max-w-[17.5rem] overflow-visible" role="img" aria-label={`Price history: from ${formatMoney(pts[0].price)} to ${formatMoney(current)}`}>
        <path d={d} fill="none" stroke="var(--color-accent-deep)" strokeWidth="1.75" />
        {pts.map((p, k) => <circle key={k} cx={x(p.at)} cy={y(p.price)} r="2.5" fill={k === pts.length - 1 ? "var(--color-accent-deep)" : "var(--color-paper-2)"} />)}
      </svg>
      <figcaption className="num mt-2 space-y-0.5 text-[0.8125rem] text-muted">
        {pts.map((p, k) => <div key={k}>{formatDate(p.at)}: {formatMoney(p.price)}{k === 0 ? " (first advertised)" : ""}</div>)}
      </figcaption>
    </figure>
  );
}

/* ── Full finance calculator ── */
export function FinanceCalculator({ price, initial, representative }: { price: number; initial?: { deposit?: number; term?: number; price?: number }; representative: string }) {
  const [p, setP] = useState(initial?.price ?? price);
  const [deposit, setDeposit] = useState(initial?.deposit ?? Math.round((price * siteConfig.finance.defaultDepositPct) / 100 / 100) * 100);
  const [term, setTerm] = useState<number>(initial?.term ?? siteConfig.finance.defaultTermMonths);
  const [apr, setApr] = useState<number>(siteConfig.finance.defaultApr);
  const editablePrice = initial?.price != null;
  const r = useMemo(() => calcFinance({ price: p, deposit: Math.min(deposit, p), termMonths: term, apr }), [p, deposit, term, apr]);
  const monthly = useTween(r.monthly);
  return (
    <div className="grid gap-8 md:grid-cols-2 md:gap-12">
      <div className="space-y-6">
        {editablePrice && <Slider label="Car price" value={p} min={2000} max={60000} step={250} onChange={(v) => { setP(v); if (deposit > v) setDeposit(v); }} format={formatMoney} />}
        <Slider label="Deposit" value={Math.min(deposit, p)} min={0} max={Math.round(p * 0.5)} step={100} onChange={setDeposit} format={formatMoney} />
        <Slider label="APR" value={apr} min={siteConfig.finance.minApr} max={siteConfig.finance.maxApr} step={0.1} onChange={setApr} format={(n) => `${n.toFixed(1)}%`} />
        <div>
          <p id="term-l" className="text-[0.9375rem] font-medium text-paper-2">Term</p>
          <div role="radiogroup" aria-labelledby="term-l" className="mt-2 grid grid-cols-5 border border-line">
            {siteConfig.finance.terms.map((t) => (
              <button key={t} type="button" role="radio" aria-checked={term === t} onClick={() => setTerm(t)}
                className={`num h-11 text-[0.9375rem] font-semibold [&:not(:first-child)]:border-s [&:not(:first-child)]:border-line ${term === t ? "bg-paper text-ground" : "text-paper-2 hover:bg-ground-2"}`}>
                {t}<span className="sr-only"> months</span>
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="border-t border-line pt-6 md:border-s md:border-t-0 md:ps-10 md:pt-0">
        <p className="text-paper-2">Estimated monthly</p>
        <p className="display num mt-1 text-[clamp(2.75rem,6vw,4rem)] text-accent-deep" aria-live="polite">{formatMoney(monthly)}</p>
        <dl className="num mt-5 grid grid-cols-2 border-t border-line text-[0.9375rem]">
          {[["Cash price", formatMoney(p)], ["Deposit", formatMoney(Math.min(deposit, p))], ["Amount of credit", formatMoney(r.borrowed)], ["Term", `${term} months`], ["Interest", formatMoney(r.interest)], ["Total payable", formatMoney(r.totalPayable)]].map(([k, v], i) => (
            <div key={k} className={`border-b border-line py-2.5 ${i % 2 ? "ps-4" : "pe-4"}`}><dt className="spec-label">{k}</dt><dd className="mt-0.5">{v}</dd></div>
          ))}
        </dl>
        <p className="mt-4 text-[0.75rem] text-muted"><strong className="font-semibold text-paper-2">Estimates only.</strong> {representative} {siteConfig.finance.disclaimer}</p>
      </div>
    </div>
  );
}

/* ── Test drive slot picker ── */
export function TestDrive({ car, hours }: { car: EnquiryCar; hours: ({ open: string; close: string } | null)[] }) {
  const [days, setDays] = useState<{ iso: string; label: string; slots: string[] }[]>([]);
  const [day, setDay] = useState(0);
  const [slot, setSlot] = useState<string | null>(null);
  useEffect(() => {
    const out: typeof days = [];
    const d = new Date();
    for (let k = 1; out.length < 6 && k < 14; k++) {
      const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + k);
      const h = hours[x.getDay()];
      if (!h) continue;
      const slots: string[] = [];
      for (let m = Number(h.open.slice(0, 2)) * 60 + 30; m <= Number(h.close.slice(0, 2)) * 60 - 60; m += 90) slots.push(`${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`);
      out.push({ iso: x.toISOString().slice(0, 10), label: new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short" }).format(x), slots });
    }
    setDays(out);
  }, [hours]);
  if (!days.length) return <div className="skeleton h-40" />;
  return (
    <div>
      <div role="radiogroup" aria-label="Day" className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        {days.map((d, k) => (
          <button key={d.iso} type="button" role="radio" aria-checked={k === day} onClick={() => { setDay(k); setSlot(null); }}
            className={`num h-14 min-w-[5.25rem] shrink-0 rounded-[2px] border px-2 text-[0.875rem] font-medium ${k === day ? "border-paper bg-paper text-ground" : "border-line text-paper-2 hover:border-paper-2"}`}>
            {d.label}
          </button>
        ))}
      </div>
      <div role="radiogroup" aria-label="Time" className="mt-2 grid grid-cols-3 gap-1.5 sm:grid-cols-6">
        {days[day].slots.map((s) => (
          <button key={s} type="button" role="radio" aria-checked={slot === s} onClick={() => setSlot(s)}
            className={`num h-11 rounded-[2px] border text-[0.9375rem] font-semibold ${slot === s ? "border-accent-deep bg-accent text-accent-ink" : "border-line text-paper-2 hover:border-paper-2"}`}>{s}</button>
        ))}
      </div>
      <button type="button" className="btn-plate mt-4" disabled={!slot} onClick={() => openEnquiry(car, "test_drive", { slot: `${days[day].label} ${slot}` })}>
        {slot ? `Request ${days[day].label}, ${slot}` : "Pick a time"}
      </button>
      <p className="mt-2 text-[0.8125rem] text-muted">We confirm every slot by phone or WhatsApp. Bring your driving licence.</p>
    </div>
  );
}

/* ── Part exchange mini form ── */
export function PartEx({ carId }: { carId: string }) {
  return (
    <LeadForm kind="part_exchange" carId={carId} submitLabel="Value my car" done="Thanks. We'll come back with a part-exchange figure, usually the same day.">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5 sm:col-span-2"><span className="text-[0.875rem] font-medium text-paper-2">Your registration</span><RegInput /></label>
        <Field label="Mileage" name="meta.mileage" required inputMode="numeric" />
        <Field label="Mobile" name="phone" type="tel" required autoComplete="tel" />
        <div className="sm:col-span-2"><Field label="Name" name="name" required autoComplete="name" /></div>
      </div>
    </LeadForm>
  );
}
