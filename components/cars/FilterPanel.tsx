"use client";
import { useState, type ReactNode } from "react";
import { formatMoney, formatNumber } from "@/lib/format";
import { matches, type CarLite, type Facets, type Filters } from "@/lib/filters";
import { BODIES, DRIVETRAINS, FUELS, LABELS, TRANSMISSIONS } from "@/lib/types";
import { siteConfig } from "@/site.config";
import { monthlyEstimate } from "@/lib/finance";

/** Highest whole-£500 price whose estimate fits the monthly budget. */
const priceForMonthly = (m: number) => { let p = 2000; while (monthlyEstimate(p + 500) <= m && p < 100000) p += 500; return p; };
import { IconChevron } from "@/components/ui/icons";

type Set = (f: Filters) => void;

const SWATCH: Record<string, string> = {
  black: "#1e1f22", white: "#f4f4f2", grey: "#6b6e72", silver: "#b4b8bd", blue: "#2c4f86", red: "#a3242a", green: "#2f6a48", orange: "#d06a22", yellow: "#e2b21b", brown: "#6b4a2f",
};

function Group({ title, children, open: initial = true, count }: { title: string; children: ReactNode; open?: boolean; count?: number }) {
  const [open, setOpen] = useState(initial);
  const id = `grp-${title.replace(/\W/g, "")}`;
  return (
    <div className="border-b border-line last:border-b-0">
      <h3>
        <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)} className="flex min-h-12 w-full items-center justify-between py-3 text-start text-[0.9375rem] font-semibold">
          <span>{title}{count ? <span className="num ms-2 inline-grid min-w-5 place-items-center rounded-full bg-brand px-1.5 text-[0.6875rem] leading-5 text-white">{count}</span> : null}</span>
          <IconChevron size={18} className={`text-muted transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
        </button>
      </h3>
      <div id={id} hidden={!open} className="pb-4">{children}</div>
    </div>
  );
}

function Check({ label, count, checked, onChange, swatch }: { label: string; count: number; checked: boolean; onChange: () => void; swatch?: string }) {
  const disabled = count === 0 && !checked;
  return (
    <label className={`flex min-h-10 cursor-pointer items-center gap-3 rounded-lg px-1.5 text-[0.9375rem] hover:bg-surface ${disabled ? "cursor-default opacity-45" : ""}`}>
      <input type="checkbox" className="check" checked={checked} onChange={onChange} disabled={disabled} />
      {swatch && <span aria-hidden className="size-4 rounded-full ring-1 ring-black/15" style={{ background: swatch }} />}
      <span className="flex-1">{label}</span>
      <span className="num text-[0.8125rem] text-muted">{count}</span>
    </label>
  );
}

function Pills<T extends string | number>({ options, value, onToggle, label, counts }: { options: { v: T; l: string }[]; value: T[]; onToggle: (v: T) => void; label: string; counts: number[] }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-1.5">
      {options.map((o, i) => {
        const on = value.includes(o.v);
        const disabled = counts[i] === 0 && !on;
        return (
          <button key={String(o.v)} type="button" aria-pressed={on} disabled={disabled} onClick={() => onToggle(o.v)} className="pill num px-3.5">
            {o.l} <span className={on ? "text-white/60" : "text-muted"}>{counts[i]}</span>
          </button>
        );
      })}
    </div>
  );
}

function Range({ label, value, onChange, steps, fmt, unitAny = "Any" }: { label: string; value: [number | null, number | null]; onChange: (v: [number | null, number | null]) => void; steps: number[]; fmt: (n: number) => string; unitAny?: string }) {
  const sel = "field h-11 min-h-11 py-0 text-[0.9375rem]";
  return (
    <div className="grid grid-cols-2 gap-2">
      <label className="flex flex-col gap-1">
        <span className="text-[0.8125rem] text-muted">From</span>
        <select className={sel} value={value[0] ?? ""} onChange={(e) => onChange([e.target.value ? Number(e.target.value) : null, value[1]])}>
          <option value="">{unitAny}</option>
          {steps.filter((s) => value[1] == null || s <= value[1]).map((s) => <option key={s} value={s}>{fmt(s)}</option>)}
        </select>
      </label>
      <label className="flex flex-col gap-1">
        <span className="text-[0.8125rem] text-muted">To</span>
        <select className={sel} value={value[1] ?? ""} onChange={(e) => onChange([value[0], e.target.value ? Number(e.target.value) : null])}>
          <option value="">{unitAny}</option>
          {steps.filter((s) => value[0] == null || s >= value[0]).map((s) => <option key={s} value={s}>{fmt(s)}</option>)}
        </select>
      </label>
    </div>
  );
}

const span = (a: number, b: number, step: number) => Array.from({ length: Math.floor((b - a) / step) + 1 }, (_, i) => a + i * step);

export function FilterPanel({ f, set, cars, facets }: { f: Filters; set: Set; cars: CarLite[]; facets: Facets }) {
  // Count for an option = cars that would match if this option were the facet's only value.
  const countWith = (patch: Partial<Filters>) => cars.filter((c) => matches(c, { ...f, ...patch })).length;
  const toggle = <K extends "make" | "model" | "body" | "fuel" | "gearbox" | "colour" | "drive" | "tag">(k: K, v: Filters[K][number]) => {
    const cur = f[k] as string[];
    const next = cur.includes(v as string) ? cur.filter((x) => x !== v) : [...cur, v as string];
    set({ ...f, [k]: next, ...(k === "make" ? { model: f.model.filter((m) => facets.makes.filter((mk) => next.includes(mk.value)).some((mk) => mk.models.some((x) => x.value === m))) } : {}) } as Filters);
  };
  const selectedMakes = facets.makes.filter((m) => f.make.includes(m.value));
  const [py0, py1] = facets.yearBounds;
  const monthlyMode = [150, 200, 250, 300, 400, 500].some((m) => priceForMonthly(m) === f.price[1]);
  const priceSteps = [...span(2000, 10000, 1000), ...span(12000, 30000, 2000), ...span(35000, 60000, 5000)];

  return (
    <div className="text-ink">
      <div className="pb-4">
        <label htmlFor="kw" className="sr-only">Keyword</label>
        <input id="kw" type="search" defaultValue={f.q} placeholder="Keyword, e.g. heated seats" className="field field-fill"
          onKeyDown={(e) => e.key === "Enter" && set({ ...f, q: e.currentTarget.value })}
          onBlur={(e) => e.currentTarget.value !== f.q && set({ ...f, q: e.currentTarget.value })} />
      </div>

      <label className="flex min-h-12 cursor-pointer items-center justify-between border-y border-line py-2 text-[0.9375rem] font-semibold">
        VAT qualifying only
        <input type="checkbox" role="switch" className="peer sr-only" checked={f.vat} onChange={() => set({ ...f, vat: !f.vat })} />
        <span aria-hidden className="relative h-6 w-11 shrink-0 rounded-full bg-surface-2 transition-colors after:absolute after:start-0.5 after:top-0.5 after:size-5 after:rounded-full after:bg-white after:shadow-[0_1px_2px_rgb(14_17_22/0.3)] after:transition-transform peer-checked:bg-brand peer-checked:after:translate-x-5 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand rtl:peer-checked:after:-translate-x-5" />
      </label>

      <Group title="Make and model" count={f.make.length + f.model.length}>
        <div className="max-h-72 overflow-y-auto pe-1">
          {facets.makes.map((m) => (
            <Check key={m.value} label={m.label} count={countWith({ make: [m.value], model: [] })} checked={f.make.includes(m.value)} onChange={() => toggle("make", m.value)} />
          ))}
        </div>
        {selectedMakes.length > 0 && (
          <div className="mt-3 border-t border-line pt-3">
            <p className="label mb-1.5">Model</p>
            {selectedMakes.flatMap((mk) => mk.models.map((md) => (
              <Check key={md.value} label={selectedMakes.length > 1 ? `${mk.label} ${md.label}` : md.label} count={countWith({ model: [md.value] })} checked={f.model.includes(md.value)} onChange={() => toggle("model", md.value)} />
            )))}
          </div>
        )}
      </Group>

      <Group title="Price" count={f.price.some((x) => x != null) ? 1 : 0}>
        <Range label="Price" value={f.price} onChange={(v) => set({ ...f, price: v })} steps={priceSteps} fmt={formatMoney} />
      </Group>

      {siteConfig.finance.enabled && <Group title="Monthly budget" count={f.price[1] != null && monthlyMode ? 1 : 0} open={false}>
        <p className="mb-2 text-[0.8125rem] text-muted">Sets a price cap from a {siteConfig.finance.defaultDepositPct}% deposit over {siteConfig.finance.defaultTermMonths} months at {siteConfig.finance.defaultApr}% APR.</p>
        <div role="group" aria-label="Monthly budget" className="flex flex-wrap gap-1.5">
          {[150, 200, 250, 300, 400, 500].map((m) => {
            const cap = priceForMonthly(m);
            const on = f.price[1] === cap;
            return <button key={m} type="button" aria-pressed={on} className="pill num px-3.5" onClick={() => set({ ...f, price: [null, on ? null : cap] })}>£{m}/mo</button>;
          })}
        </div>
      </Group>}

      <Group title="Body type" count={f.body.length}>
        <Pills label="Body type" options={BODIES.map((b) => ({ v: b, l: LABELS.body[b] }))} value={f.body} onToggle={(v) => toggle("body", v)} counts={BODIES.map((b) => countWith({ body: [b] }))} />
      </Group>

      <Group title="Fuel" count={f.fuel.length}>
        <Pills label="Fuel" options={FUELS.map((b) => ({ v: b, l: LABELS.fuel[b] }))} value={f.fuel} onToggle={(v) => toggle("fuel", v)} counts={FUELS.map((b) => countWith({ fuel: [b] }))} />
      </Group>

      <Group title="Gearbox" count={f.gearbox.length}>
        <Pills label="Gearbox" options={TRANSMISSIONS.map((b) => ({ v: b, l: LABELS.transmission[b] }))} value={f.gearbox} onToggle={(v) => toggle("gearbox", v)} counts={TRANSMISSIONS.map((b) => countWith({ gearbox: [b] }))} />
      </Group>

      <Group title="Year" count={f.year.some((x) => x != null) ? 1 : 0} open={false}>
        <Range label="Year" value={f.year} onChange={(v) => set({ ...f, year: v })} steps={span(py0, py1, 1)} fmt={String} />
      </Group>

      <Group title="Mileage" count={f.miles.some((x) => x != null) ? 1 : 0} open={false}>
        <Range label="Mileage" value={f.miles} onChange={(v) => set({ ...f, miles: v })} steps={[0, 10000, 20000, 30000, 40000, 50000, 60000, 80000, 100000]} fmt={(n) => `${formatNumber(n)} ${siteConfig.distanceUnit === "miles" ? "mi" : "km"}`} />
      </Group>

      <Group title="Engine size" count={f.engine.some((x) => x != null) ? 1 : 0} open={false}>
        <Range label="Engine" value={f.engine} onChange={(v) => set({ ...f, engine: v })} steps={[1.0, 1.2, 1.4, 1.6, 1.8, 2.0, 2.5, 3.0, 3.5]} fmt={(n) => `${n.toFixed(1)} litres`} />
      </Group>

      <Group title="Colour" count={f.colour.length} open={false}>
        {facets.colours.map((c) => (
          <Check key={c.value} label={c.label} swatch={SWATCH[c.value]} count={countWith({ colour: [c.value] })} checked={f.colour.includes(c.value)} onChange={() => toggle("colour", c.value)} />
        ))}
      </Group>

      <Group title="Seats" count={f.seats.length} open={false}>
        <Pills label="Seats" options={[4, 5, 7].map((s) => ({ v: s, l: s === 7 ? "7+" : String(s) }))} value={f.seats}
          onToggle={(v) => set({ ...f, seats: f.seats.includes(v) ? f.seats.filter((x) => x !== v) : [...f.seats, v] })}
          counts={[4, 5, 7].map((s) => countWith({ seats: [s] }))} />
      </Group>

      <Group title="Drivetrain" count={f.drive.length} open={false}>
        <Pills label="Drivetrain" options={DRIVETRAINS.map((b) => ({ v: b, l: b === "4x4" ? "4x4" : b.toUpperCase() }))} value={f.drive} onToggle={(v) => toggle("drive", v)} counts={DRIVETRAINS.map((b) => countWith({ drive: [b] }))} />
      </Group>

      <Group title="Features and tags" count={f.tag.length} open={false}>
        {facets.tags.map((t) => (
          <Check key={t.value} label={t.label} count={countWith({ tag: [...f.tag.filter((x) => x !== t.value), t.value] })} checked={f.tag.includes(t.value)} onChange={() => toggle("tag", t.value)} />
        ))}
      </Group>
    </div>
  );
}
