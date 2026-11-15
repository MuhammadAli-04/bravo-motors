"use client";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { EMPTY_FILTERS, filtersToQuery, matches, type Filters } from "@/lib/filters";
import { formatMoney, formatNumber, slugify } from "@/lib/format";
import { effectivePrice } from "@/lib/status";
import { BODIES, FUELS, LABELS, type Body, type Fuel } from "@/lib/types";
import { useAllCars } from "@/components/site/SiteData";
import { LeadForm } from "@/components/site/LeadForm";
import { IconArrow } from "@/components/ui/icons";

export function SearchDock() {
  const all = useAllCars();
  const forSale = useMemo(() => all.filter((c) => c.status !== "sold"), [all]);
  const router = useRouter();
  const [tab, setTab] = useState<"buy" | "sell">("buy");
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [body, setBody] = useState<Body | "">("");
  const [fuel, setFuel] = useState<Fuel | "">("");
  const maxBound = useMemo(() => Math.ceil(Math.max(10000, ...forSale.map((c) => effectivePrice(c))) / 1000) * 1000, [forSale]);
  const [max, setMax] = useState<number | null>(null);

  const makes = useMemo(() => [...new Set(forSale.map((c) => c.make))].sort(), [forSale]);
  const models = useMemo(() => [...new Set(forSale.filter((c) => c.make === make).map((c) => c.model))].sort(), [forSale, make]);

  const f: Filters = {
    ...EMPTY_FILTERS,
    make: make ? [slugify(make)] : [],
    model: model ? [slugify(model)] : [],
    body: body ? [body] : [],
    fuel: fuel ? [fuel] : [],
    price: [null, max],
  };
  const count = forSale.filter((c) => matches(c, f)).length;
  const fill = (((max ?? maxBound) - 3000) / (maxBound - 3000)) * 100;

  const sel = "field h-12 min-h-12 py-0 text-[0.9375rem]";
  return (
    <div className="border border-line bg-ground/88 backdrop-blur-md">
      <div role="tablist" aria-label="Buy or sell" className="flex border-b border-line">
        {(["buy", "sell"] as const).map((t) => (
          <button key={t} role="tab" id={`tab-${t}`} aria-selected={tab === t} aria-controls={`panel-${t}`} onClick={() => setTab(t)}
            className={`relative h-11 px-5 text-[0.9375rem] font-semibold transition-colors ${tab === t ? "text-paper" : "text-muted hover:text-paper-2"}`}>
            {t === "buy" ? "Buy a car" : "Sell your car"}
            {tab === t && <span className="absolute inset-x-5 -bottom-px h-0.5 bg-accent" />}
          </button>
        ))}
      </div>

      {tab === "buy" ? (
        <form id="panel-buy" role="tabpanel" aria-labelledby="tab-buy"
          onSubmit={(e) => { e.preventDefault(); router.push(`/cars${filtersToQuery(f)}`); }}
          className="grid grid-cols-2 gap-2.5 p-3 md:grid-cols-3 md:items-end md:gap-3 md:p-4 lg:grid-cols-[1fr_1fr_1fr_1fr_1.3fr_auto]">
          <label className="flex flex-col gap-1">
            <span className="spec-label">Make</span>
            <select className={sel} value={make} onChange={(e) => { setMake(e.target.value); setModel(""); }}>
              <option value="">Any make</option>
              {makes.map((m) => <option key={m}>{m}</option>)}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="spec-label">Model</span>
            <select className={sel} value={model} onChange={(e) => setModel(e.target.value)} disabled={!make}>
              <option value="">{make ? "Any model" : "Pick a make first"}</option>
              {models.map((m) => <option key={m}>{m}</option>)}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="spec-label">Body</span>
            <select className={sel} value={body} onChange={(e) => setBody(e.target.value as Body)}>
              <option value="">Any body</option>
              {BODIES.map((b) => <option key={b} value={b}>{LABELS.body[b]}</option>)}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="spec-label">Fuel</span>
            <select className={sel} value={fuel} onChange={(e) => setFuel(e.target.value as Fuel)}>
              <option value="">Any fuel</option>
              {FUELS.map((b) => <option key={b} value={b}>{LABELS.fuel[b]}</option>)}
            </select>
          </label>
          <label className="col-span-2 flex flex-col gap-1 md:col-span-1">
            <span className="flex justify-between"><span className="spec-label">Max price</span><span className="num text-[0.8125rem] font-semibold text-paper">{max == null ? "Any" : formatMoney(max)}</span></span>
            <input type="range" className="range h-12" min={3000} max={maxBound} step={500} value={max ?? maxBound}
              style={{ ["--fill" as string]: `${fill}%` }}
              aria-valuetext={max == null ? "Any price" : formatMoney(max)}
              onChange={(e) => setMax(Number(e.target.value) >= maxBound ? null : Number(e.target.value))} />
          </label>
          <button type="submit" className="btn-plate col-span-2 h-12 md:col-span-1" disabled={count === 0}>
            <span className="num" aria-live="polite">{count === 0 ? "No matches" : `${count} car${count === 1 ? "" : "s"} match`}</span>
            <IconArrow size={18} />
          </button>
        </form>
      ) : (
        <div id="panel-sell" role="tabpanel" aria-labelledby="tab-sell" className="p-3 md:p-4">
          <LeadForm kind="sell" submitLabel="Get a valuation" done="Thanks. We'll call or WhatsApp you with a figure, usually the same day." className="md:[&>button]:hidden">
            <div className="grid grid-cols-2 gap-2.5 md:grid-cols-[1.1fr_1fr_1fr_1.2fr_auto] md:items-end md:gap-3">
              <label className="col-span-2 flex flex-col gap-1 md:col-span-1">
                <span className="spec-label">Registration</span>
                <RegInput />
              </label>
              <label className="flex flex-col gap-1">
                <span className="spec-label">Mileage</span>
                <input name="meta.mileage" inputMode="numeric" required className="field num h-12 min-h-12" placeholder={formatNumber(42000)} />
              </label>
              <label className="flex flex-col gap-1">
                <span className="spec-label">Name</span>
                <input name="name" required autoComplete="name" className="field h-12 min-h-12" />
              </label>
              <label className="col-span-2 flex flex-col gap-1 md:col-span-1">
                <span className="spec-label">Mobile</span>
                <input name="phone" type="tel" required autoComplete="tel" className="field h-12 min-h-12" />
              </label>
              <button type="submit" className="btn-plate col-span-2 hidden h-12 md:col-span-1 md:inline-flex">Get a valuation</button>
            </div>
          </LeadForm>
        </div>
      )}
    </div>
  );
}

/** Registration entered on a rear plate. */
export function RegInput({ name = "meta.registration", large = false }: { name?: string; large?: boolean }) {
  return (
    <span className={`flex items-stretch overflow-hidden rounded-[3px] bg-accent ring-1 ring-black/25 focus-within:ring-2 focus-within:ring-paper ${large ? "h-16" : "h-12"}`}>
      <span aria-hidden className="flex w-8 flex-col items-center justify-center bg-[#1f3f99] text-[0.625rem] font-bold leading-none text-white">UK</span>
      <input
        name={name}
        required
        autoCapitalize="characters"
        autoComplete="off"
        spellCheck={false}
        maxLength={8}
        placeholder="AB12 CDE"
        onInput={(e) => (e.currentTarget.value = e.currentTarget.value.toUpperCase())}
        className={`display w-full min-w-0 bg-transparent px-3 text-accent-ink outline-none placeholder:text-accent-ink/35 ${large ? "text-3xl" : "text-xl"}`}
        style={{ fontStretch: "100%", letterSpacing: "0.04em" }}
      />
    </span>
  );
}
