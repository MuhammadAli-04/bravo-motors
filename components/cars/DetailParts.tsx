"use client";
import Image from "next/image";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { calcFinance } from "@/lib/finance";
import { formatDate, formatMoney, telLink, whatsappLink } from "@/lib/format";
import { siteConfig } from "@/site.config";
import type { CarImage, PricePoint } from "@/lib/types";
import { Slider, TermPicker, useTween } from "@/components/home/Interactive";
import { openEnquiry, type EnquiryCar } from "@/components/site/events";
import { useHydrated, useSaved, useCompare } from "@/lib/client/store";
import { IconCalendar, IconCheck, IconChevron, IconHeart, IconKey, IconLink, IconPhone, IconShare, IconWhatsApp, IconCompare, IconInfo } from "@/components/ui/icons";
import { Field, LeadForm } from "@/components/site/LeadForm";
import { RegInput } from "@/components/home/SearchCard";

/* ── Action buttons in the sticky price panel ── */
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

  const secondary = (
    <div className="mt-3 flex items-center gap-1 border-t border-line pt-3 text-[0.875rem]">
      <button type="button" onClick={() => saved.toggle(car.id)} aria-pressed={isSaved} className={`btn btn-ghost btn-sm ${isSaved ? "!text-danger" : ""}`}>
        <IconHeart size={18} filled={isSaved} /> {isSaved ? "Saved" : "Save"}
      </button>
      {!sold && (
        <button type="button" onClick={() => compare.toggle(car.id)} aria-pressed={inCompare} disabled={!inCompare && compare.full} className={`btn btn-ghost btn-sm ${inCompare ? "!text-brand" : ""}`}>
          <IconCompare size={18} /> {inCompare ? "In compare" : "Compare"}
        </button>
      )}
      <Share url={url} title={title} />
    </div>
  );

  if (sold) {
    return (
      <div>
        <p className="rounded-xl bg-surface p-3.5 text-[0.9375rem] text-ink-2">This car has been sold. We keep its page up so you can see what we sell and what it went for.</p>
        <button type="button" className="btn btn-primary btn-lg mt-3 w-full" onClick={() => openEnquiry(car, "similar")}>Find me one like this</button>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <button type="button" disabled className="btn btn-secondary" title="Not available for a sold car"><IconKey size={18} /> Reserve</button>
          <button type="button" disabled className="btn btn-secondary" title="Not available for a sold car"><IconCalendar size={18} /> Test drive</button>
        </div>
        {secondary}
      </div>
    );
  }
  return (
    <div>
      <button type="button" className="btn btn-primary btn-lg w-full" onClick={() => openEnquiry(car)}>Enquire about this car</button>
      <div className="mt-2 grid grid-cols-2 gap-2">
        <a className="btn btn-secondary" href={whatsappLink(whatsapp, `Hello, I'm interested in the ${title}: ${url}`)} target="_blank" rel="noopener"><IconWhatsApp size={18} className="text-[#128c4a]" /> WhatsApp</a>
        <a className="btn btn-secondary" href={telLink(phone)}><IconPhone size={18} /> Call</a>
        <button type="button" className="btn btn-secondary" onClick={() => document.getElementById("test-drive")?.scrollIntoView({ behavior: "smooth", block: "start" })}><IconCalendar size={18} /> Test drive</button>
        <button type="button" className="btn btn-secondary" disabled={reserved} aria-disabled={reserved} onClick={() => openEnquiry(car, "reserve")} title={reserved ? "Already reserved by another buyer" : undefined}>
          <IconKey size={18} /> {reserved ? "Reserved" : `Reserve for ${formatMoney(siteConfig.reserve.depositAmount)}`}
        </button>
      </div>
      {secondary}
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
      <button type="button" onClick={share} aria-expanded={open} className="btn btn-ghost btn-sm"><IconShare size={18} /> Share</button>
      {open && (
        <div className="absolute bottom-11 end-0 z-20 w-56 rounded-xl border border-line bg-bg p-1.5 shadow-[var(--shadow-overlay)]">
          <a href={`https://wa.me/?text=${encodeURIComponent(`${title}: ${url}`)}`} target="_blank" rel="noopener" className="flex h-10 items-center gap-2.5 rounded-lg px-2.5 hover:bg-surface"><IconWhatsApp size={18} /> Send on WhatsApp</a>
          <button type="button" onClick={async () => { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 1800); }} className="flex h-10 w-full items-center gap-2.5 rounded-lg px-2.5 hover:bg-surface">
            {copied ? <IconCheck size={18} className="text-success" /> : <IconLink size={18} />} {copied ? "Link copied" : "Copy link"}
          </button>
        </div>
      )}
    </div>
  );
}

/* ── Price history: a step line plus the dated list it draws ── */
export function PriceHistory({ points, current }: { points: PricePoint[]; current: number }) {
  const pts = [...points].sort((a, b) => a.at.localeCompare(b.at));
  if (pts.length < 2) return null;
  const W = 280, H = 48, pad = 5;
  const prices = pts.map((p) => p.price);
  const lo = Math.min(...prices), hi = Math.max(...prices);
  const t0 = new Date(pts[0].at).getTime(), t1 = Math.max(Date.now(), new Date(pts.at(-1)!.at).getTime());
  const x = (iso: string) => pad + ((new Date(iso).getTime() - t0) / (t1 - t0 || 1)) * (W - pad * 2);
  const y = (p: number) => pad + (hi === lo ? 0.5 : (hi - p) / (hi - lo)) * (H - pad * 2);
  let d = `M${x(pts[0].at)},${y(pts[0].price)}`;
  for (let k = 1; k < pts.length; k++) d += ` H${x(pts[k].at)} V${y(pts[k].price)}`;
  d += ` H${W - pad}`;
  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-12 w-full overflow-visible" role="img" aria-label={`Price history: from ${formatMoney(pts[0].price)} to ${formatMoney(current)}`}>
        <path d={d} fill="none" stroke="var(--color-success)" strokeWidth="2" strokeLinejoin="round" />
        {pts.map((p, k) => <circle key={k} cx={x(p.at)} cy={y(p.price)} r="3" fill={k === pts.length - 1 ? "var(--color-success)" : "var(--color-bg)"} stroke="var(--color-success)" strokeWidth="1.5" />)}
      </svg>
      <figcaption className="num mt-2 space-y-0.5 text-[0.8125rem] text-ink-2">
        {pts.map((p, k) => <div key={k} className="flex justify-between gap-3"><span>{formatDate(p.at)}{k === 0 ? " · first advertised" : ""}</span><span className="font-semibold text-ink">{formatMoney(p.price)}</span></div>)}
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
    <div className="grid gap-6 md:grid-cols-2 md:gap-8">
      <div className="space-y-5">
        {editablePrice && <Slider label="Car price" value={p} min={2000} max={60000} step={250} onChange={(v) => { setP(v); if (deposit > v) setDeposit(v); }} format={formatMoney} />}
        <Slider label="Deposit" value={Math.min(deposit, p)} min={0} max={Math.round(p * 0.5)} step={100} onChange={setDeposit} format={formatMoney} />
        <Slider label="APR" value={apr} min={siteConfig.finance.minApr} max={siteConfig.finance.maxApr} step={0.1} onChange={setApr} format={(n) => `${n.toFixed(1)}%`} />
        <TermPicker term={term} setTerm={setTerm} id="calc-term" />
      </div>
      <div className="rounded-2xl bg-surface p-5">
        <p className="text-ink-2">Estimated monthly payment</p>
        <p className="heading num mt-1 text-[clamp(2.5rem,5vw,3.25rem)] tracking-[-0.03em]" aria-live="polite">{formatMoney(monthly)}<span className="ms-1 text-[1rem] font-semibold tracking-normal text-muted">/mo</span></p>
        <dl className="num mt-4 grid grid-cols-2 gap-x-4 text-[0.9375rem]">
          {[["Cash price", formatMoney(p)], ["Deposit", formatMoney(Math.min(deposit, p))], ["Amount of credit", formatMoney(r.borrowed)], ["Term", `${term} months`], ["Interest", formatMoney(r.interest)], ["Total payable", formatMoney(r.totalPayable)]].map(([k, v]) => (
            <div key={k} className="border-t border-line-strong/60 py-2"><dt className="label">{k}</dt><dd className="mt-0.5 font-semibold">{v}</dd></div>
          ))}
        </dl>
        <p className="mt-3 text-[0.75rem] leading-relaxed text-muted"><strong className="font-semibold text-ink-2">Figures are estimates.</strong> {representative} {siteConfig.finance.disclaimer}</p>
      </div>
    </div>
  );
}

/* ── Test drive slot picker ── */
export function TestDrive({ car, hours }: { car: EnquiryCar; hours: ({ open: string; close: string } | null)[] }) {
  const [days, setDays] = useState<{ iso: string; wd: string; dm: string; label: string; slots: string[] }[]>([]);
  const [day, setDay] = useState(0);
  const [slot, setSlot] = useState<string | null>(null);
  useEffect(() => {
    const out: typeof days = [];
    const d = new Date();
    for (let k = 1; out.length < 7 && k < 14; k++) {
      const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + k);
      const h = hours[x.getDay()];
      if (!h) continue;
      const slots: string[] = [];
      for (let m = Number(h.open.slice(0, 2)) * 60 + 30; m <= Number(h.close.slice(0, 2)) * 60 - 60; m += 90) slots.push(`${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`);
      out.push({
        iso: x.toISOString().slice(0, 10),
        wd: new Intl.DateTimeFormat("en-GB", { weekday: "short" }).format(x),
        dm: new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" }).format(x),
        label: new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short" }).format(x),
        slots,
      });
    }
    setDays(out);
  }, [hours]);
  if (!days.length) return <div className="skeleton h-40" />;
  return (
    <div>
      <div role="radiogroup" aria-label="Day" className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 md:mx-0 md:px-0">
        {days.map((d, k) => (
          <button key={d.iso} type="button" role="radio" aria-checked={k === day} onClick={() => { setDay(k); setSlot(null); }}
            className={`num flex h-16 min-w-[4.75rem] shrink-0 flex-col items-center justify-center rounded-xl text-[0.875rem] transition-colors ${k === day ? "bg-ink text-white" : "bg-bg ring-1 ring-line-strong hover:ring-ink"}`}>
            <span className={k === day ? "text-white/70" : "text-muted"}>{d.wd}</span>
            <span className="font-semibold">{d.dm}</span>
          </button>
        ))}
      </div>
      <div role="radiogroup" aria-label="Time" className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
        {days[day].slots.map((s) => (
          <button key={s} type="button" role="radio" aria-checked={slot === s} onClick={() => setSlot(s)}
            className={`num h-11 rounded-xl text-[0.9375rem] font-semibold transition-colors ${slot === s ? "bg-brand text-white" : "bg-bg ring-1 ring-line-strong hover:ring-ink"}`}>{s}</button>
        ))}
      </div>
      <button type="button" className="btn btn-primary mt-4" disabled={!slot} onClick={() => openEnquiry(car, "test_drive", { slot: `${days[day].label} ${slot}` })}>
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
        <label className="flex flex-col gap-1.5 sm:col-span-2"><span className="text-[0.875rem] font-medium">Your registration</span><RegInput /></label>
        <Field label="Mileage" name="meta.mileage" required inputMode="numeric" />
        <Field label="Mobile" name="phone" type="tel" required autoComplete="tel" />
        <div className="sm:col-span-2"><Field label="Name" name="name" required autoComplete="name" /></div>
      </div>
    </LeadForm>
  );
}

/* ── In-page tabs, sticky under the header, following the scroll ── */
export function DetailTabs({ tabs }: { tabs: { id: string; label: string }[] }) {
  const [active, setActive] = useState(tabs[0]?.id);
  useEffect(() => {
    const els = tabs.map((t) => document.getElementById(t.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver((entries) => {
      const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (vis[0]) setActive(vis[0].target.id);
    }, { rootMargin: "-130px 0px -55% 0px" });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [tabs]);
  return (
    <nav aria-label="On this page" className="sticky top-16 z-20 -mx-5 border-b border-line bg-bg/95 px-5 backdrop-blur-sm md:top-[4.25rem] md:mx-0 md:px-0">
      <ul className="no-scrollbar flex gap-1 overflow-x-auto">
        {tabs.map((t) => (
          <li key={t.id} className="shrink-0">
            <a href={`#${t.id}`} aria-current={active === t.id ? "true" : undefined}
              className={`relative flex h-12 items-center px-3 text-[0.9375rem] font-medium transition-colors ${active === t.id ? "text-ink" : "text-ink-2 hover:text-ink"}`}>
              {t.label}
              <span aria-hidden className={`absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-brand transition-transform duration-300 ${active === t.id ? "scale-x-100" : "scale-x-0"}`} />
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/* ── Accordion group (spec) ── */
export function Accordion({ title, children, open: initial = false }: { title: string; children: ReactNode; open?: boolean }) {
  const [open, setOpen] = useState(initial);
  const id = `acc-${title.replace(/\W/g, "")}`;
  return (
    <div className="border-b border-line">
      <h3>
        <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)} className="flex min-h-14 w-full items-center justify-between text-start text-[1rem] font-semibold">
          {title}<IconChevron size={20} className={`text-muted transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
        </button>
      </h3>
      <div id={id} hidden={!open} className="pb-4">{children}</div>
    </div>
  );
}

/* ── Features with "Show all" ── */
export function Features({ groups }: { groups: { title: string; items: string[] }[] }) {
  const [all, setAll] = useState(false);
  const total = groups.reduce((a, g) => a + g.items.length, 0);
  const LIMIT = 9;
  let used = 0;
  return (
    <div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {groups.map((g) => {
          const room = all ? g.items.length : Math.max(0, LIMIT - used);
          const items = g.items.slice(0, room);
          used += items.length;
          if (!items.length) return null;
          return (
            <div key={g.title}>
              <h3 className="text-[0.9375rem] font-semibold">{g.title}</h3>
              <ul className="mt-2 space-y-1.5">
                {items.map((f) => <li key={f} className="flex gap-2 text-[0.9375rem] text-ink-2"><IconCheck size={18} className="mt-0.5 text-success" />{f}</li>)}
              </ul>
            </div>
          );
        })}
      </div>
      {total > LIMIT && <button type="button" onClick={() => setAll((a) => !a)} className="btn btn-secondary btn-sm mt-5">{all ? "Show fewer" : `Show all ${total} features`}</button>}
    </div>
  );
}

/* ── Condition report: photo with numbered pins and a note for each ── */
export interface ConditionNote { image: number; x: number; y: number; note: string; area: string }
export function ConditionReport({ images, notes, demo }: { images: CarImage[]; notes: ConditionNote[]; demo: boolean }) {
  const [sel, setSel] = useState(0);
  if (!notes.length) {
    return <p className="rounded-xl bg-success-soft p-4 text-[0.9375rem] text-success">No marks worth noting. We'll walk you round the car when you visit.</p>;
  }
  const cur = notes[sel];
  const img = images[cur.image] ?? images[0];
  return (
    <div className="grid gap-5 md:grid-cols-[1.4fr_1fr]">
      <div className="relative aspect-[3/2] overflow-hidden rounded-2xl bg-surface">
        {img && <Image src={img.url} alt={`${img.alt}, showing ${cur.area.toLowerCase()}`} fill sizes="(min-width:768px) 480px, 100vw" className="object-cover" style={{ objectPosition: (img as CarImage & { focus?: string }).focus ?? "50% 55%" }} />}
        {notes.map((n, k) => n.image === cur.image && (
          <button key={k} type="button" onClick={() => setSel(k)} aria-label={`Mark ${k + 1}: ${n.area}`}
            className={`absolute grid size-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-[0.8125rem] font-bold shadow-[0_2px_8px_rgb(0_0_0/0.35)] ring-2 ring-white transition-transform ${k === sel ? "scale-110 bg-brand text-white" : "bg-white text-ink"}`}
            style={{ left: `${n.x}%`, top: `${n.y}%` }}>
            {k + 1}
            {k === sel && <span aria-hidden className="absolute inset-0 animate-ping rounded-full bg-brand/40 motion-reduce:hidden" />}
          </button>
        ))}
      </div>
      <div>
        <ol className="space-y-2">
          {notes.map((n, k) => (
            <li key={k}>
              <button type="button" onClick={() => setSel(k)} aria-pressed={k === sel}
                className={`flex w-full gap-3 rounded-xl p-3 text-start transition-colors ${k === sel ? "bg-brand-soft" : "hover:bg-surface"}`}>
                <span className={`grid size-7 shrink-0 place-items-center rounded-full text-[0.8125rem] font-bold ${k === sel ? "bg-brand text-white" : "bg-surface-2 text-ink"}`}>{k + 1}</span>
                <span><span className="block text-[0.9375rem] font-semibold">{n.area}</span><span className="mt-0.5 block text-[0.875rem] text-ink-2">{n.note}</span></span>
              </button>
            </li>
          ))}
        </ol>
        {demo && <p className="mt-3 flex gap-2 text-[0.8125rem] text-muted"><IconInfo size={16} className="mt-0.5" /> Demo notes, written to show how a condition report reads.</p>}
      </div>
    </div>
  );
}
