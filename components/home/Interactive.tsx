"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { calcFinance } from "@/lib/finance";
import { formatMoney, formatNumber } from "@/lib/format";
import { EMPTY_FILTERS, filtersToQuery, matches, type CarLite, type Filters } from "@/lib/filters";
import { siteConfig } from "@/site.config";
import { useAllCars } from "@/components/site/SiteData";
import { IconArrow, IconArrowLeft, IconCheck, IconSearch } from "@/components/ui/icons";
import Image from "next/image";

/* ── Animated number: eases toward its target ── */
export function useTween(target: number, ms = 450) {
  const [v, setV] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { from.current = target; setV(target); return; }
    const start = performance.now(), a = from.current;
    let raf = 0;
    const step = (t: number) => {
      const p = Math.min(1, (t - start) / ms);
      const e = 1 - Math.pow(1 - p, 4);
      const x = a + (target - a) * e;
      from.current = x;
      setV(x);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return v;
}

/** A count that rolls to its new number. */
export function RollingCount({ value }: { value: number }) {
  const v = useTween(value, 380);
  return <span className="num">{Math.round(v)}</span>;
}

export function Slider({ label, value, min, max, step, onChange, format }: { label: string; value: number; min: number; max: number; step: number; onChange: (n: number) => void; format: (n: number) => string }) {
  const id = `sl-${label.replace(/\W/g, "")}`;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-[0.9375rem] font-medium text-ink-2">{label}</label>
        <span className="num text-[1rem] font-semibold">{format(value)}</span>
      </div>
      <input id={id} type="range" className="range mt-1.5" min={min} max={max} step={step} value={value} aria-valuetext={format(value)}
        style={{ ["--fill" as string]: `${((value - min) / (max - min)) * 100}%` }} onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  );
}

export function TermPicker({ term, setTerm, id = "term" }: { term: number; setTerm: (t: number) => void; id?: string }) {
  return (
    <div>
      <p id={`${id}-label`} className="text-[0.9375rem] font-medium text-ink-2">Term</p>
      <div role="radiogroup" aria-labelledby={`${id}-label`} className="segmented mt-2">
        {siteConfig.finance.terms.filter((t) => t >= 24).map((t) => (
          <button key={t} type="button" role="radio" aria-checked={term === t} onClick={() => setTerm(t)} className="num">
            {t}<span className="ms-0.5 text-[0.75rem] font-medium opacity-70">mo</span><span className="sr-only"> months</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ── Monthly payment calculator (home page panel) ── */
export function FinanceTeaser({ typical }: { typical: number }) {
  const [price, setPrice] = useState(typical);
  const [deposit, setDeposit] = useState(Math.round((typical * 0.1) / 100) * 100);
  const [term, setTerm] = useState<number>(siteConfig.finance.defaultTermMonths);
  const r = calcFinance({ price, deposit: Math.min(deposit, price), termMonths: term, apr: siteConfig.finance.defaultApr });
  const monthly = useTween(r.monthly);
  return (
    <div className="flex h-full flex-col">
      <div className="space-y-5">
        <Slider label="Car price" value={price} min={3000} max={50000} step={250} onChange={(v) => { setPrice(v); if (deposit > v) setDeposit(v); }} format={formatMoney} />
        <Slider label="Deposit" value={Math.min(deposit, price)} min={0} max={Math.round(price * 0.5)} step={100} onChange={setDeposit} format={formatMoney} />
        <TermPicker term={term} setTerm={setTerm} id="home-term" />
      </div>
      <div className="mt-6 rounded-2xl bg-surface p-5">
        <p className="text-[0.9375rem] text-ink-2">Estimated monthly payment</p>
        <p className="heading num mt-1 text-[clamp(2.5rem,5vw,3.25rem)] tracking-[-0.03em]" aria-live="polite">{formatMoney(monthly)}<span className="ms-1 text-[1rem] font-semibold tracking-normal text-muted">/mo</span></p>
        <p className="num mt-2 text-[0.8125rem] text-ink-2">
          {term} payments · {formatMoney(r.borrowed)} borrowed · {siteConfig.finance.defaultApr}% APR representative · {formatMoney(r.totalPayable)} total
        </p>
      </div>
      <div className="mt-auto pt-5">
        <Link href={`/finance?price=${price}&deposit=${deposit}&term=${term}`} className="link inline-flex items-center gap-1.5 text-[0.9375rem]">Open the full calculator <IconArrow size={17} /></Link>
        <p className="mt-3 text-[0.75rem] leading-relaxed text-muted">{siteConfig.finance.disclaimer}</p>
      </div>
    </div>
  );
}

/* ── Help me choose: four questions, then a filtered results page ── */
type Answer = { budget?: number | null; use?: string; fuel?: string; size?: string };
const STEPS = [
  { key: "budget", q: "What's your budget?", options: [["Under £10,000", 10000], ["Up to £15,000", 15000], ["Up to £20,000", 20000], ["Up to £30,000", 30000], ["No limit", null]] as [string, number | null][] },
  { key: "use", q: "What will it mostly do?", options: [["Short town trips", "town"], ["Long motorway runs", "motorway"], ["Family and school runs", "family"], ["Work and towing", "work"]] },
  { key: "fuel", q: "Any fuel preference?", options: [["Petrol", "petrol"], ["Diesel", "diesel"], ["Hybrid or electric", "electrified"], ["No preference", "any"]] },
  { key: "size", q: "How big?", options: [["Small and easy to park", "small"], ["Medium, five seats", "medium"], ["Large or seven seats", "large"]] },
] as const;

function answersToFilters(a: Answer): Filters {
  const f: Filters = { ...EMPTY_FILTERS, price: [null, a.budget ?? null] };
  if (a.fuel === "petrol") f.fuel = ["petrol"];
  if (a.fuel === "diesel") f.fuel = ["diesel"];
  if (a.fuel === "electrified") f.fuel = ["hybrid", "plug_in_hybrid", "electric"];
  if (a.size === "small") f.body = ["hatchback", "convertible"];
  if (a.size === "medium") f.body = ["hatchback", "saloon", "estate", "suv", "coupe"];
  if (a.size === "large") f.body = ["suv", "mpv", "estate", "pickup"];
  if (a.use === "work") f.body = ["pickup", "suv", "estate", "mpv"];
  if (a.use === "family" && a.size !== "small") f.body = f.body.filter((b) => b !== "coupe");
  if (a.use === "motorway" && !a.fuel) f.fuel = ["diesel", "hybrid", "plug_in_hybrid", "electric"];
  return f;
}

const BUDGETS = STEPS[0].options.map(([, v]) => v);

/** Ways to loosen one answer, each with the cars it lets in. Budget steps up one band at a time until a car fits. */
function loosenings(a: Answer, pool: CarLite[]) {
  const ways: { id: string; label: string; a: Answer }[] = [];
  if (a.budget != null) {
    for (const b of BUDGETS.slice(BUDGETS.indexOf(a.budget) + 1)) {
      const next = { ...a, budget: b };
      if (b === null || pool.some((c) => matches(c, answersToFilters(next)))) {
        ways.push({ id: "budget", label: b === null ? "Any budget" : `Up to ${formatMoney(b)}`, a: next });
        break;
      }
    }
  }
  if (a.fuel && a.fuel !== "any") ways.push({ id: "fuel", label: "Any fuel", a: { ...a, fuel: "any" } });
  if (a.size) ways.push({ id: "size", label: "Any size", a: { ...a, size: undefined } });
  if (a.use === "work" || a.use === "family" || (a.use === "motorway" && !a.fuel)) ways.push({ id: "use", label: "Any use", a: { ...a, use: undefined } });
  return ways
    .map((w) => ({ ...w, cars: pool.filter((c) => matches(c, answersToFilters(w.a))) }))
    .filter((w) => w.cars.length)
    .sort((x, y) => y.cars.length - x.cars.length);
}

export function Matcher({ onDone }: { onDone?: () => void }) {
  const [step, setStep] = useState(0);
  const [a, setA] = useState<Answer>({});
  const all = useAllCars();
  const router = useRouter();
  const forSale = useMemo(() => all.filter((c) => c.status !== "sold"), [all]);
  const f = answersToFilters(a);
  const count = forSale.filter((c) => matches(c, f)).length;
  const done = step >= STEPS.length;
  const s = STEPS[Math.min(step, STEPS.length - 1)];
  const choose = (v: unknown) => { setA((x) => ({ ...x, [s.key]: v })); setStep((n) => n + 1); };
  const ways = useMemo(() => (done && count === 0 ? loosenings(a, forSale) : []), [done, count, a, forSale]);
  const [pick, setPick] = useState<string | null>(null);
  const way = ways.find((w) => w.id === pick) ?? ways[0];
  // Nothing loosens into a match: show what is in stock, nearest the budget first.
  const fallback = useMemo(() => (done && count === 0 && !ways.length
    ? [...forSale].sort((x, y) => Math.abs(x.price - (a.budget ?? x.price)) - Math.abs(y.price - (a.budget ?? y.price)))
    : []), [done, count, ways.length, forSale, a.budget]);
  const close = way?.cars ?? fallback;
  const go = (filters: Filters) => { router.push(`/cars${filtersToQuery(filters)}`); onDone?.(); };
  const restart = () => { setA({}); setStep(0); setPick(null); };

  return (
    <div>
      <ol className="flex gap-1.5" aria-label="Progress">
        {STEPS.map((x, i) => (
          <li key={x.key} className={`h-1.5 flex-1 rounded-full transition-colors ${i < step ? "bg-brand" : i === step ? "bg-ink" : "bg-surface-2"}`} aria-current={i === step ? "step" : undefined}>
            <span className="sr-only">{x.q}{i < step ? " (answered)" : ""}</span>
          </li>
        ))}
      </ol>
      <div className="mt-6 min-h-[19rem]">
        {!done ? (
          <fieldset key={step}>
            <legend className="heading-sm text-[1.5rem]">{s.q}</legend>
            <div className="mt-5 grid gap-2">
              {s.options.map(([label, v]) => (
                <button key={label} type="button" onClick={() => choose(v)}
                  className="flex min-h-14 items-center justify-between rounded-xl border border-line-strong px-4 text-start text-[1rem] font-medium transition-colors hover:border-ink hover:bg-surface">
                  {label} <IconArrow size={18} className="text-muted" />
                </button>
              ))}
            </div>
            <div className="mt-5 flex items-center justify-between gap-4 text-[0.875rem] text-ink-2">
              {step > 0 ? <button type="button" onClick={() => setStep((n) => n - 1)} className="btn btn-ghost btn-sm -ms-3"><IconArrowLeft size={16} /> Back</button> : <span />}
              <span className="num">{count} car{count === 1 ? "" : "s"} still match</span>
            </div>
          </fieldset>
        ) : count > 0 ? (
          <div>
            <span className="grid size-12 place-items-center rounded-full bg-success-soft text-success"><IconCheck size={24} /></span>
            <p className="heading-sm mt-4 text-[1.5rem]"><span className="num">{count}</span> car{count === 1 ? "" : "s"} fit what you told us.</p>
            <p className="mt-2 text-ink-2">See them side by side, or start again with different answers.</p>
            <div className="mt-6 flex flex-wrap gap-2">
              <button type="button" className="btn btn-primary" onClick={() => go(f)}>{count === 1 ? "Show the car" : "Show these cars"} <IconArrow size={18} /></button>
              <button type="button" className="btn btn-secondary" onClick={restart}>Start again</button>
            </div>
          </div>
        ) : !forSale.length ? (
          <div>
            <p className="heading-sm text-[1.5rem]">New stock is on its way.</p>
            <p className="mt-2 text-ink-2">Every car has just sold. Leave your email in the footer and we&apos;ll tell you when the next ones land.</p>
            <button type="button" className="btn btn-secondary mt-6" onClick={restart}>Start again</button>
          </div>
        ) : (
          <div>
            <span className="grid size-12 place-items-center rounded-full bg-surface text-ink"><IconSearch size={22} /></span>
            <p className="heading-sm mt-4 text-[1.5rem]">Nothing matches all four answers.</p>
            <p className="mt-2 text-ink-2">
              {ways.length > 1 ? "Loosen one answer and these come close."
                : way ? <>With {way.label.toLowerCase()}, {close.length === 1 ? "this one comes" : "these come"} close.</>
                : "Here's what's in stock now, nearest your budget first."}
            </p>

            {ways.length > 1 && (
              <div role="group" aria-label="Loosen one answer" className="mt-4 flex flex-wrap gap-2">
                {ways.map((w) => {
                  const on = w.id === way?.id;
                  return (
                    <button key={w.id} type="button" aria-pressed={on} onClick={() => setPick(w.id)}
                      className={`inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-[0.875rem] font-medium transition-colors ${on ? "bg-ink text-white" : "bg-surface text-ink hover:bg-surface-2"}`}>
                      {w.label}
                    </button>
                  );
                })}
              </div>
            )}

            <ul className="mt-4 grid grid-cols-1 gap-2" aria-live="polite">
              {close.slice(0, 3).map((c) => (
                <li key={c.id} className="min-w-0">
                  <Link href={`/cars/${c.slug}`} onClick={() => onDone?.()} className="group flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-surface">
                    <span className="relative h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-surface">
                      {c.images[0] && <Image src={c.images[0].url} alt="" fill sizes="80px" className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium text-ink">{c.year} {c.make} {c.model}</span>
                      <span className="num block truncate text-[0.8125rem] text-muted">{formatNumber(c.mileage)} {siteConfig.distanceUnit === "miles" ? "miles" : "km"} · {c.variant}</span>
                    </span>
                    <span className="num shrink-0 font-semibold text-ink">{formatMoney(c.price)}</span>
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mt-5 flex flex-wrap gap-2">
              <button type="button" className="btn btn-primary" onClick={() => go(way ? answersToFilters(way.a) : EMPTY_FILTERS)}>
                {close.length > 3 ? "See all close matches" : close.length === 1 ? "See this car" : "See these cars"} <IconArrow size={18} />
              </button>
              <button type="button" className="btn btn-secondary" onClick={restart}>Start again</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
