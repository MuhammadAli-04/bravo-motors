"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { calcFinance } from "@/lib/finance";
import { formatMoney } from "@/lib/format";
import { EMPTY_FILTERS, filtersToQuery, matches, type Filters } from "@/lib/filters";

import { siteConfig } from "@/site.config";
import { useAllCars } from "@/components/site/SiteData";
import { IconArrow, IconArrowLeft, IconCheck } from "@/components/ui/icons";

/* ── Animated number: eases toward its target ── */
export function useTween(target: number, ms = 500) {
  const [v, setV] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setV(target);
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

export function Slider({ label, value, min, max, step, onChange, format }: { label: string; value: number; min: number; max: number; step: number; onChange: (n: number) => void; format: (n: number) => string }) {
  const id = `sl-${label.replace(/\W/g, "")}`;
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <label htmlFor={id} className="text-[0.9375rem] font-medium text-paper-2">{label}</label>
        <span className="num font-semibold">{format(value)}</span>
      </div>
      <input id={id} type="range" className="range mt-1" min={min} max={max} step={step} value={value} aria-valuetext={format(value)}
        style={{ ["--fill" as string]: `${((value - min) / (max - min)) * 100}%` }} onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  );
}

/* ── Finance teaser ── */
export function FinanceTeaser({ typical }: { typical: number }) {
  const [price, setPrice] = useState(typical);
  const [deposit, setDeposit] = useState(Math.round((typical * 0.1) / 100) * 100);
  const [term, setTerm] = useState<number>(siteConfig.finance.defaultTermMonths);
  const r = calcFinance({ price, deposit: Math.min(deposit, price), termMonths: term, apr: siteConfig.finance.defaultApr });
  const monthly = useTween(r.monthly);
  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:gap-16">
      <div className="space-y-6">
        <Slider label="Car price" value={price} min={3000} max={50000} step={250} onChange={(v) => { setPrice(v); if (deposit > v) setDeposit(v); }} format={formatMoney} />
        <Slider label="Deposit" value={Math.min(deposit, price)} min={0} max={Math.round(price * 0.5)} step={100} onChange={setDeposit} format={formatMoney} />
        <div>
          <p className="text-[0.9375rem] font-medium text-paper-2" id="term-label">Term</p>
          <div role="radiogroup" aria-labelledby="term-label" className="mt-2 grid grid-cols-5 border border-line">
            {siteConfig.finance.terms.map((t) => (
              <button key={t} role="radio" aria-checked={term === t} onClick={() => setTerm(t)}
                className={`num h-11 border-line text-[0.9375rem] font-semibold transition-colors [&:not(:first-child)]:border-s ${term === t ? "bg-paper text-ground" : "text-paper-2 hover:bg-ground-2"}`}>
                {t}<span className="sr-only"> months</span><span aria-hidden className="ms-0.5 text-[0.75rem] font-normal opacity-70">mo</span>
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="flex flex-col justify-between border-t border-line pt-6 lg:border-s lg:border-t-0 lg:ps-12 lg:pt-0">
        <div>
          <p className="text-paper-2">Estimated monthly payment</p>
          <p className="display num mt-2 text-[clamp(3.25rem,8vw,5.5rem)] text-accent-deep" aria-live="polite">{formatMoney(monthly)}</p>
          <p className="num mt-3 text-[0.9375rem] text-paper-2">
            {term} payments · {formatMoney(r.borrowed)} borrowed · {siteConfig.finance.defaultApr}% APR representative · total {formatMoney(r.totalPayable)}
          </p>
        </div>
        <div className="mt-8">
          <Link href={`/finance?price=${price}&deposit=${deposit}&term=${term}`} className="btn-line">Open the full calculator <IconArrow size={18} /></Link>
          <p className="mt-4 max-w-md text-[0.75rem] text-muted">{siteConfig.finance.disclaimer}</p>
        </div>
      </div>
    </div>
  );
}

/* ── Find my car: four questions, then a filtered results page ── */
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
  if (a.use === "work") f.body = ["pickup", "suv", "estate"];
  if (a.use === "family" && a.size !== "small") f.body = f.body.filter((b) => b !== "coupe");
  if (a.use === "motorway" && !a.fuel) f.fuel = ["diesel", "hybrid", "plug_in_hybrid", "electric"];
  return f;
}

export function Matcher() {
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

  return (
    <div className="grid gap-8 lg:grid-cols-[18rem_1fr] lg:gap-16">
      <ol className="num flex gap-2 lg:flex-col lg:gap-0 lg:border-t lg:border-line" aria-label="Progress">
        {STEPS.map((x, i) => (
          <li key={x.key} className={`flex-1 border-t-2 pt-2 text-[0.8125rem] lg:flex lg:items-center lg:justify-between lg:border-b lg:border-t-0 lg:border-line lg:py-3 ${i < step ? "border-accent-deep text-paper" : i === step ? "border-paper text-paper" : "border-line text-muted"}`} aria-current={i === step ? "step" : undefined}>
            <span className="hidden lg:inline">{x.q}</span>
            <span className="lg:hidden">{i + 1}</span>
            {i < step && <IconCheck size={16} className="hidden text-accent-deep lg:block" />}
          </li>
        ))}
      </ol>
      <div className="min-h-[18rem]">
        {!done ? (
          <fieldset key={step}>
            <legend className="display text-[clamp(1.75rem,3.6vw,2.75rem)]">{s.q}</legend>
            <div className="mt-6 grid gap-2 sm:grid-cols-2">
              {s.options.map(([label, v]) => (
                <button key={label} type="button" onClick={() => choose(v)}
                  className="flex min-h-14 items-center justify-between border border-line px-4 text-start text-[1rem] font-medium transition-colors hover:border-paper-2 hover:bg-ground-2">
                  {label} <IconArrow size={18} className="text-muted" />
                </button>
              ))}
            </div>
            <div className="mt-5 flex items-center gap-4 text-[0.875rem] text-muted">
              {step > 0 && <button type="button" onClick={() => setStep((n) => n - 1)} className="inline-flex items-center gap-1.5 hover:text-paper"><IconArrowLeft size={16} /> Back</button>}
              <span className="num">{count} car{count === 1 ? "" : "s"} still match</span>
            </div>
          </fieldset>
        ) : (
          <div>
            <p className="display text-[clamp(1.75rem,3.6vw,2.75rem)]"><span className="num text-accent-deep">{count}</span> car{count === 1 ? "" : "s"} fit what you told us.</p>
            <p className="mt-3 max-w-lg text-paper-2">{count ? "Open the list to compare them side by side, or start again with different answers." : "Nothing in stock fits all four right now. Loosen one answer, or ask us to tell you when a match arrives."}</p>
            <div className="mt-6 flex flex-wrap gap-2">
              <button type="button" className="btn-plate" onClick={() => router.push(`/cars${filtersToQuery(f)}`)}>{count ? "See my matches" : "See the closest cars"} <IconArrow size={18} /></button>
              <button type="button" className="btn-line" onClick={() => { setA({}); setStep(0); }}>Start again</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

