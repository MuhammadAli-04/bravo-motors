import { siteConfig } from "@/site.config";
import { BODIES, DRIVETRAINS, FUELS, LABELS, TRANSMISSIONS, type Body, type Car, type Drivetrain, type Fuel, type Transmission } from "@/lib/types";
import { displayPrice, effectivePrice, isForSale, isJustLanded, isLowMileage, isNearlyNew, systemTags, SYSTEM_TAG_LABELS } from "@/lib/status";
import { formatMoney, formatNumber, slugify } from "@/lib/format";

/** What the listing, cards, search dock and command palette need. No long text. */
export type CarLite = Omit<Car, "description" | "features" | "service_history" | "vin" | "reg" | "video_url">;

export const toLite = (c: Car): CarLite => {
  const { description: _d, features: _f, service_history: _s, vin: _v, reg: _r, video_url: _u, ...rest } = c;
  return { ...rest, images: c.images.slice(0, 2) };
};

export const SORTS = {
  newest: "Newest in",
  "price-asc": "Price: low to high",
  "price-desc": "Price: high to low",
  mileage: "Lowest mileage",
  year: "Newest year",
  reduced: "Recently reduced",
} as const;
export type SortKey = keyof typeof SORTS;

export const VIEWS = ["grid", "list", "sheet"] as const;
export type ViewMode = (typeof VIEWS)[number];

export interface Filters {
  q: string;
  make: string[];
  model: string[];
  body: Body[];
  fuel: Fuel[];
  gearbox: Transmission[];
  colour: string[];
  drive: Drivetrain[];
  seats: number[];
  tag: string[];
  year: [number | null, number | null];
  miles: [number | null, number | null];
  price: [number | null, number | null];
  engine: [number | null, number | null];
  vat: boolean;
  c: string | null;
  sort: SortKey;
  view: ViewMode;
}

export const EMPTY_FILTERS: Filters = {
  q: "", make: [], model: [], body: [], fuel: [], gearbox: [], colour: [], drive: [], seats: [], tag: [],
  year: [null, null], miles: [null, null], price: [null, null], engine: [null, null],
  vat: false, c: null, sort: "newest", view: "grid",
};

/* ── Quick collections (preset filters) ─────────────────────────────── */

export interface Collection {
  id: string;
  label: string;
  blurb: string;
  test: (c: CarLite, now: number) => boolean;
  sort?: SortKey;
}

export const COLLECTIONS: Collection[] = [
  { id: "just-landed", label: "Just landed", blurb: `Added in the last ${siteConfig.stock.justLandedDays} days`, test: (c, now) => isJustLanded(c, now) },
  { id: "price-drops", label: "Price drops", blurb: "Reduced since they went on sale", test: (c, now) => isForSale(c) && displayPrice(c, now).kind !== null, sort: "reduced" },
  { id: "under", label: `Under ${formatMoney(siteConfig.stock.underPrice)}`, blurb: "The affordable end of the forecourt", test: (c, now) => isForSale(c) && effectivePrice(c, now) < siteConfig.stock.underPrice, sort: "price-asc" },
  { id: "automatic", label: "Automatic", blurb: "No clutch pedal", test: (c) => c.transmission === "automatic" },
  { id: "electric-hybrid", label: "Electric & hybrid", blurb: "Battery, plug-in and self-charging", test: (c) => c.fuel === "electric" || c.fuel === "hybrid" || c.fuel === "plug_in_hybrid" },
  { id: "7-seaters", label: "7-seaters", blurb: "Three rows", test: (c) => c.seats >= 7 },
  { id: "4x4", label: "4x4", blurb: "All four wheels driven", test: (c) => c.drivetrain === "4x4" || c.drivetrain === "awd" },
  { id: "nearly-new", label: "Nearly new", blurb: `Up to ${siteConfig.stock.nearlyNewMaxAgeYears} years old, under ${formatNumber(siteConfig.stock.nearlyNewMaxMileage)} ${siteConfig.distanceUnit}`, test: (c, now) => isNearlyNew(c, now) },
  { id: "low-mileage", label: "Low mileage", blurb: `Under ${formatNumber(siteConfig.stock.lowMileagePerYear)} ${siteConfig.distanceUnit} a year`, test: (c, now) => isLowMileage(c, now), sort: "mileage" },
];

export const getCollection = (id: string | null) => COLLECTIONS.find((c) => c.id === id) ?? null;

/* ── URL <-> state ──────────────────────────────────────────────────── */

const list = (v: string | null) => (v ? v.split(",").map((s) => s.trim()).filter(Boolean) : []);
const oneOf = <T extends string>(vals: string[], allowed: readonly T[]) => vals.filter((v): v is T => (allowed as readonly string[]).includes(v));
const range = (v: string | null): [number | null, number | null] => {
  if (!v) return [null, null];
  const [a, b] = v.split("-");
  const n = (s?: string) => (s && s !== "" && !Number.isNaN(Number(s)) ? Number(s) : null);
  return [n(a), n(b)];
};
const rangeStr = ([a, b]: [number | null, number | null]) => (a == null && b == null ? null : `${a ?? ""}-${b ?? ""}`);

type ParamSource = { get(name: string): string | null };

export function parseFilters(sp: ParamSource): Filters {
  const sort = sp.get("sort") as SortKey | null;
  const view = sp.get("view") as ViewMode | null;
  return {
    q: (sp.get("q") ?? "").slice(0, 80),
    make: list(sp.get("make")),
    model: list(sp.get("model")),
    body: oneOf(list(sp.get("body")), BODIES),
    fuel: oneOf(list(sp.get("fuel")), FUELS),
    gearbox: oneOf(list(sp.get("gearbox")), TRANSMISSIONS),
    colour: list(sp.get("colour")),
    drive: oneOf(list(sp.get("drive")), DRIVETRAINS),
    seats: list(sp.get("seats")).map(Number).filter((n) => n > 0),
    tag: list(sp.get("tag")),
    year: range(sp.get("year")),
    miles: range(sp.get("miles")),
    price: range(sp.get("price")),
    engine: range(sp.get("engine")),
    vat: sp.get("vat") === "1",
    c: getCollection(sp.get("c"))?.id ?? null,
    sort: sort && sort in SORTS ? sort : "newest",
    view: view && (VIEWS as readonly string[]).includes(view) ? view : "grid",
  };
}

export function filtersToParams(f: Filters): URLSearchParams {
  const p = new URLSearchParams();
  const set = (k: string, v: string | null) => v && p.set(k, v);
  set("c", f.c);
  set("q", f.q.trim() || null);
  for (const k of ["make", "model", "body", "fuel", "gearbox", "colour", "drive", "tag"] as const) set(k, f[k].join(",") || null);
  set("seats", f.seats.join(",") || null);
  for (const k of ["year", "miles", "price", "engine"] as const) set(k, rangeStr(f[k]));
  if (f.vat) p.set("vat", "1");
  if (f.sort !== "newest") p.set("sort", f.sort);
  if (f.view !== "grid") p.set("view", f.view);
  return p;
}

export const filtersToQuery = (f: Filters) => {
  const s = filtersToParams(f).toString();
  return s ? `?${s}` : "";
};

/* ── Matching ───────────────────────────────────────────────────────── */

const inRange = (v: number, [a, b]: [number | null, number | null]) => (a == null || v >= a) && (b == null || v <= b);
const has = (arr: string[], v: string) => arr.length === 0 || arr.includes(slugify(v));

export function matches(c: CarLite, f: Filters, now = Date.now()): boolean {
  if (f.c) {
    const col = getCollection(f.c);
    if (col && !col.test(c, now)) return false;
  }
  if (!has(f.make, c.make)) return false;
  if (!has(f.model, c.model)) return false;
  if (f.body.length && !f.body.includes(c.body)) return false;
  if (f.fuel.length && !f.fuel.includes(c.fuel)) return false;
  if (f.gearbox.length && !f.gearbox.includes(c.transmission)) return false;
  if (!has(f.colour, c.colour)) return false;
  if (f.drive.length && !f.drive.includes(c.drivetrain)) return false;
  if (f.seats.length && !f.seats.some((s) => (s >= 7 ? c.seats >= 7 : c.seats === s))) return false;
  if (!inRange(c.year, f.year)) return false;
  if (!inRange(c.mileage, f.miles)) return false;
  if (!inRange(effectivePrice(c, now), f.price)) return false;
  if ((f.engine[0] != null || f.engine[1] != null) && (c.engine_cc == null || !inRange(c.engine_cc / 1000, f.engine))) return false;
  if (f.vat && !c.vat_qualifying) return false;
  if (f.tag.length) {
    const all = new Set([...c.tags, ...systemTags(c, now)]);
    if (!f.tag.every((t) => all.has(t))) return false;
  }
  if (f.q.trim()) {
    const hay = `${c.year} ${c.make} ${c.model} ${c.variant} ${c.engine_label} ${c.colour} ${LABELS.body[c.body]} ${LABELS.fuel[c.fuel]} ${LABELS.transmission[c.transmission]} ${c.tags.join(" ")}`.toLowerCase();
    if (!f.q.toLowerCase().split(/\s+/).filter(Boolean).every((w) => hay.includes(w))) return false;
  }
  return true;
}

const ts = (iso: string | null) => (iso ? new Date(iso).getTime() : 0);

export function sortCars<T extends CarLite>(cars: T[], sort: SortKey, now = Date.now()): T[] {
  const by: Record<SortKey, (a: T, b: T) => number> = {
    newest: (a, b) => ts(b.added_at) - ts(a.added_at),
    "price-asc": (a, b) => effectivePrice(a, now) - effectivePrice(b, now),
    "price-desc": (a, b) => effectivePrice(b, now) - effectivePrice(a, now),
    mileage: (a, b) => a.mileage - b.mileage,
    year: (a, b) => b.year - a.year || a.mileage - b.mileage,
    reduced: (a, b) => reducedAt(b, now) - reducedAt(a, now) || ts(b.added_at) - ts(a.added_at),
  };
  // Sold cars always sink below cars that can still be bought.
  return [...cars].sort((a, b) => Number(a.status === "sold") - Number(b.status === "sold") || by[sort](a, b));
}

function reducedAt(c: CarLite, now: number) {
  const dp = displayPrice(c, now);
  if (dp.kind === "discount") return ts(c.discount_starts_at) || ts(c.price_reduced_at) || ts(c.updated_at);
  if (dp.kind === "drop") return ts(c.price_reduced_at);
  return 0;
}

export function applyFilters<T extends CarLite>(cars: T[], f: Filters, now = Date.now()): T[] {
  const col = getCollection(f.c);
  const sort = f.sort === "newest" && col?.sort ? col.sort : f.sort;
  return sortCars(cars.filter((c) => matches(c, f, now)), sort, now);
}

/* ── Facets and chips ───────────────────────────────────────────────── */

export interface Facets {
  makes: { value: string; label: string; count: number; models: { value: string; label: string; count: number }[] }[];
  colours: { value: string; label: string; count: number }[];
  tags: { value: string; label: string; count: number }[];
  yearBounds: [number, number];
  priceBounds: [number, number];
  milesBounds: [number, number];
}

export function buildFacets(cars: CarLite[], tagLabels: Record<string, string> = {}, now = Date.now()): Facets {
  const makes = new Map<string, { label: string; count: number; models: Map<string, { label: string; count: number }> }>();
  const colours = new Map<string, { label: string; count: number }>();
  const tags = new Map<string, number>();
  let y0 = Infinity, y1 = -Infinity, p0 = Infinity, p1 = -Infinity, m1 = -Infinity;
  for (const c of cars) {
    const mk = slugify(c.make);
    const m = makes.get(mk) ?? { label: c.make, count: 0, models: new Map() };
    m.count++;
    const md = slugify(c.model);
    const mm = m.models.get(md) ?? { label: c.model, count: 0 };
    mm.count++;
    m.models.set(md, mm);
    makes.set(mk, m);
    const col = slugify(c.colour);
    colours.set(col, { label: c.colour, count: (colours.get(col)?.count ?? 0) + 1 });
    for (const t of [...c.tags, ...systemTags(c, now)]) tags.set(t, (tags.get(t) ?? 0) + 1);
    const price = effectivePrice(c, now);
    y0 = Math.min(y0, c.year); y1 = Math.max(y1, c.year);
    p0 = Math.min(p0, price); p1 = Math.max(p1, price);
    m1 = Math.max(m1, c.mileage);
  }
  const byLabel = <T extends { label: string }>(a: T, b: T) => a.label.localeCompare(b.label);
  return {
    makes: [...makes].map(([value, m]) => ({ value, label: m.label, count: m.count, models: [...m.models].map(([v, x]) => ({ value: v, ...x })).sort(byLabel) })).sort(byLabel),
    colours: [...colours].map(([value, x]) => ({ value, ...x })).sort(byLabel),
    tags: [...tags].map(([value, count]) => ({ value, count, label: SYSTEM_TAG_LABELS[value] ?? tagLabels[value] ?? value.replace(/-/g, " ") })).sort(byLabel),
    yearBounds: cars.length ? [y0, y1] : [2010, new Date(now).getFullYear()],
    priceBounds: cars.length ? [Math.floor(p0 / 1000) * 1000, Math.ceil(p1 / 1000) * 1000] : [0, 50000],
    milesBounds: [0, cars.length ? Math.ceil(m1 / 10000) * 10000 : 100000],
  };
}

export interface Chip {
  key: string;
  label: string;
  remove: (f: Filters) => Filters;
}

export function activeChips(f: Filters, facets: Facets): Chip[] {
  const chips: Chip[] = [];
  const col = getCollection(f.c);
  if (col) chips.push({ key: "c", label: col.label, remove: (x) => ({ ...x, c: null }) });
  if (f.q.trim()) chips.push({ key: "q", label: `“${f.q.trim()}”`, remove: (x) => ({ ...x, q: "" }) });
  const makeLabel = (v: string) => facets.makes.find((m) => m.value === v)?.label ?? v;
  const modelLabel = (v: string) => facets.makes.flatMap((m) => m.models).find((m) => m.value === v)?.label ?? v;
  const drop = <K extends "make" | "model" | "body" | "fuel" | "gearbox" | "colour" | "drive" | "tag">(k: K, v: string) => (x: Filters): Filters =>
    ({ ...x, [k]: (x[k] as string[]).filter((i) => i !== v) }) as Filters;
  f.make.forEach((v) => chips.push({ key: `make:${v}`, label: makeLabel(v), remove: (x) => ({ ...drop("make", v)(x), model: [] }) }));
  f.model.forEach((v) => chips.push({ key: `model:${v}`, label: modelLabel(v), remove: drop("model", v) }));
  f.body.forEach((v) => chips.push({ key: `body:${v}`, label: LABELS.body[v], remove: drop("body", v) }));
  f.fuel.forEach((v) => chips.push({ key: `fuel:${v}`, label: LABELS.fuel[v], remove: drop("fuel", v) }));
  f.gearbox.forEach((v) => chips.push({ key: `gearbox:${v}`, label: LABELS.transmission[v], remove: drop("gearbox", v) }));
  f.colour.forEach((v) => chips.push({ key: `colour:${v}`, label: facets.colours.find((c) => c.value === v)?.label ?? v, remove: drop("colour", v) }));
  f.drive.forEach((v) => chips.push({ key: `drive:${v}`, label: LABELS.drivetrain[v], remove: drop("drive", v) }));
  f.seats.forEach((v) => chips.push({ key: `seats:${v}`, label: v >= 7 ? "7+ seats" : `${v} seats`, remove: (x) => ({ ...x, seats: x.seats.filter((i) => i !== v) }) }));
  f.tag.forEach((v) => chips.push({ key: `tag:${v}`, label: facets.tags.find((t) => t.value === v)?.label ?? v, remove: drop("tag", v) }));
  const r = (k: "year" | "miles" | "price" | "engine", fmt: (n: number) => string, noun: string) => {
    const [a, b] = f[k];
    if (a == null && b == null) return;
    const label = a != null && b != null ? `${fmt(a)} to ${fmt(b)}${noun}` : a != null ? `${fmt(a)}${noun} or more` : `Up to ${fmt(b!)}${noun}`;
    chips.push({ key: k, label, remove: (x) => ({ ...x, [k]: [null, null] }) });
  };
  r("price", formatMoney, "");
  r("year", String, "");
  r("miles", formatNumber, ` ${siteConfig.distanceUnit}`);
  r("engine", (n) => n.toFixed(1), " litres");
  if (f.vat) chips.push({ key: "vat", label: "VAT qualifying", remove: (x) => ({ ...x, vat: false }) });
  return chips;
}

export const countActive = (f: Filters) =>
  filtersToParams({ ...f, sort: "newest", view: "grid" }).toString().split("&").filter(Boolean).length;
