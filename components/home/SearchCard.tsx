"use client";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { EMPTY_FILTERS, filtersToQuery, matches, type Filters } from "@/lib/filters";
import { formatMoney, formatNumber, slugify } from "@/lib/format";
import { effectivePrice } from "@/lib/status";
import { BODIES, LABELS, type Body } from "@/lib/types";
import { useAllCars } from "@/components/site/SiteData";
import { LeadForm } from "@/components/site/LeadForm";
import { RollingCount } from "./Interactive";
import { IconSearch } from "@/components/ui/icons";

const PRICE_STEPS = [5000, 7500, 10000, 12500, 15000, 17500, 20000, 25000, 30000, 40000, 50000];

/** The white search card that overlaps the hero photo: Buy / Sell tabs, live match count on the button. */
export function SearchCard() {
  const all = useAllCars();
  const forSale = useMemo(() => all.filter((c) => c.status !== "sold"), [all]);
  const router = useRouter();
  const [tab, setTab] = useState<"buy" | "sell">("buy");
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [body, setBody] = useState<Body | "">("");
  const [max, setMax] = useState<number | null>(null);

  const makes = useMemo(() => [...new Set(forSale.map((c) => c.make))].sort(), [forSale]);
  const models = useMemo(() => [...new Set(forSale.filter((c) => c.make === make).map((c) => c.model))].sort(), [forSale, make]);
  const bodies = useMemo(() => BODIES.filter((b) => forSale.some((c) => c.body === b)), [forSale]);
  const top = useMemo(() => Math.max(0, ...forSale.map((c) => effectivePrice(c))), [forSale]);

  const f: Filters = { ...EMPTY_FILTERS, make: make ? [slugify(make)] : [], model: model ? [slugify(model)] : [], body: body ? [body] : [], price: [null, max] };
  const count = forSale.filter((c) => matches(c, f)).length;

  const sel = "field h-12 min-h-12 py-0 text-[0.9375rem]";
  const lab = "text-[0.8125rem] font-medium text-ink-2";
  return (
    <div className="rounded-[20px] bg-bg p-2 shadow-[var(--shadow-overlay)] ring-1 ring-line md:p-2.5">
      <div role="tablist" aria-label="Buy or sell" className="segmented w-full max-w-[18rem] p-[3px]">
        {(["buy", "sell"] as const).map((t) => (
          <button key={t} role="tab" id={`tab-${t}`} aria-selected={tab === t} aria-controls={`panel-${t}`} onClick={() => setTab(t)} className="min-h-9">
            {t === "buy" ? "Buy a car" : "Sell your car"}
          </button>
        ))}
      </div>

      {tab === "buy" ? (
        <form id="panel-buy" role="tabpanel" aria-labelledby="tab-buy" onSubmit={(e) => { e.preventDefault(); router.push(`/cars${filtersToQuery(f)}`); }}
          className="grid grid-cols-2 gap-x-2.5 gap-y-2 px-1.5 pb-1.5 pt-3 md:grid-cols-4 md:gap-3 md:px-2 md:pb-2 lg:grid-cols-[1fr_1fr_1fr_1fr_auto] lg:items-end">
          <label className="flex min-w-0 flex-col gap-1">
            <span className={lab}>Make</span>
            <select className={sel} value={make} onChange={(e) => { setMake(e.target.value); setModel(""); }}>
              <option value="">Any make</option>
              {makes.map((m) => <option key={m}>{m}</option>)}
            </select>
          </label>
          <label className="flex min-w-0 flex-col gap-1">
            <span className={lab}>Model</span>
            <select className={sel} value={model} onChange={(e) => setModel(e.target.value)} disabled={!make}>
              <option value="">{make ? "Any model" : "Any model"}</option>
              {models.map((m) => <option key={m}>{m}</option>)}
            </select>
          </label>
          <label className="flex min-w-0 flex-col gap-1">
            <span className={lab}>Max price</span>
            <select className={`${sel} num`} value={max ?? ""} onChange={(e) => setMax(e.target.value ? Number(e.target.value) : null)}>
              <option value="">No max</option>
              {PRICE_STEPS.filter((p, i) => i === 0 || PRICE_STEPS[i - 1] < top).map((p) => <option key={p} value={p}>{formatMoney(p)}</option>)}
            </select>
          </label>
          <label className="flex min-w-0 flex-col gap-1">
            <span className={lab}>Body type</span>
            <select className={sel} value={body} onChange={(e) => setBody(e.target.value as Body)}>
              <option value="">Any body</option>
              {bodies.map((b) => <option key={b} value={b}>{LABELS.body[b]}</option>)}
            </select>
          </label>
          <button type="submit" className="btn btn-primary btn-lg col-span-2 mt-1.5 h-12 min-h-12 md:col-span-4 lg:col-span-1 lg:mt-0 lg:min-w-[11.5rem]" disabled={count === 0}>
            <IconSearch size={19} />
            <span aria-live="polite">{count === 0 ? "No matches" : <>Show <RollingCount value={count} /> car{count === 1 ? "" : "s"}</>}</span>
          </button>
        </form>
      ) : (
        <div id="panel-sell" role="tabpanel" aria-labelledby="tab-sell" className="px-1.5 pb-1.5 pt-3 md:px-2 md:pb-2">
          <LeadForm kind="sell" submitLabel="Get a valuation" done="Thanks. We'll call or WhatsApp you with a figure, usually the same day." className="[&>button]:hidden">
            <div className="grid grid-cols-2 gap-x-2.5 gap-y-2 md:grid-cols-3 md:gap-3 lg:grid-cols-[1.3fr_1fr_1fr_auto] lg:items-end">
              <label className="col-span-2 flex min-w-0 flex-col gap-1 md:col-span-1">
                <span className={lab}>Registration</span>
                <RegInput />
              </label>
              <label className="flex min-w-0 flex-col gap-1">
                <span className={lab}>Mileage</span>
                <input name="meta.mileage" inputMode="numeric" required className="field num h-12 min-h-12" placeholder={formatNumber(42000)} />
              </label>
              <label className="flex min-w-0 flex-col gap-1">
                <span className={lab}>Mobile</span>
                <input name="phone" type="tel" required autoComplete="tel" className="field h-12 min-h-12" />
              </label>
              <button type="submit" className="btn btn-primary btn-lg col-span-2 mt-1.5 h-12 min-h-12 md:col-span-3 lg:col-span-1 lg:mt-0 lg:min-w-[11.5rem]">Get a valuation</button>
            </div>
          </LeadForm>
        </div>
      )}
    </div>
  );
}

/** UK registration field, set like a front number plate. Used only on sell and part-exchange. */
export function RegInput({ name = "meta.registration", large = false }: { name?: string; large?: boolean }) {
  return (
    <span className={`flex items-stretch overflow-hidden rounded-[10px] bg-white ring-1 ring-line-strong focus-within:ring-2 focus-within:ring-brand ${large ? "h-14" : "h-12"}`}>
      <span aria-hidden className="flex w-9 flex-col items-center justify-center gap-0.5 bg-[#003399] text-[0.625rem] font-bold leading-none text-white">
        <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>{Array.from({ length: 12 }, (_, k) => { const a = (k / 12) * Math.PI * 2; return <circle key={k} cx={(7 + Math.cos(a) * 5).toFixed(2)} cy={(7 + Math.sin(a) * 5).toFixed(2)} r="0.9" fill="#ffcc00" />; })}</svg>
        UK
      </span>
      <input name={name} required autoCapitalize="characters" autoComplete="off" spellCheck={false} maxLength={8} placeholder="AB12 CDE" aria-label="Registration number"
        onInput={(e) => (e.currentTarget.value = e.currentTarget.value.toUpperCase())}
        className={`num w-full min-w-0 bg-transparent px-3 font-bold tracking-[0.06em] text-ink outline-none placeholder:font-semibold placeholder:text-ink/30 ${large ? "text-[1.5rem]" : "text-[1.25rem]"}`} />
    </span>
  );
}
