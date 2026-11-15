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
        ) : (
          <div>
            <span className="grid size-12 place-items-center rounded-full bg-success-soft text-success"><IconCheck size={24} /></span>
            <p className="heading-sm mt-4 text-[1.5rem]"><span className="num">{count}</span> car{count === 1 ? "" : "s"} fit what you told us.</p>
            <p className="mt-2 text-ink-2">{count ? "See them side by side, or start again with different answers." : "Nothing in stock fits all four right now. Loosen one answer, or ask us to tell you when a match arrives."}</p>
            <div className="mt-6 flex flex-wrap gap-2">
              <button type="button" className="btn btn-primary" onClick={() => { router.push(`/cars${filtersToQuery(f)}`); onDone?.(); }}>{count ? `Show ${count} car${count === 1 ? "" : "s"}` : "See the closest cars"} <IconArrow size={18} /></button>
              <button type="button" className="btn btn-secondary" onClick={() => { setA({}); setStep(0); }}>Start again</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
