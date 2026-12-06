"use client";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useOptimistic, useState, useTransition } from "react";
import { bulk, setPublished, setStatus, toggleDiscount, toggleFeatured, undoLast } from "@/app/admin/actions";
import { carTitle, formatMoney, formatNumber, plateNo, daysSince } from "@/lib/format";
import { displayPrice } from "@/lib/status";
import type { Car } from "@/lib/types";
import { IconSearch, IconPlus, IconClose } from "@/components/ui/icons";

type Row = Pick<Car, "id" | "slug" | "stock_no" | "make" | "model" | "variant" | "year" | "mileage" | "price" | "was_price" | "status" | "featured" | "published" | "added_at" | "view_count" | "save_count" | "price_reduced_at" | "price_history" | "discount_starts_at" | "discount_ends_at" | "sold_at" | "pinned_new"> & { image: string | null };
type Patch = { id: string; patch: Partial<Row> };

const FILTERS = [["all", "All"], ["available", "Available"], ["reserved", "Reserved"], ["sold", "Sold"], ["coming_soon", "Coming soon"], ["hidden", "Hidden"]] as const;

export function StockTable({ rows }: { rows: Row[] }) {
  const [opt, apply] = useOptimistic(rows, (s: Row[], p: Patch) => s.map((r) => (r.id === p.id ? { ...r, ...p.patch } : r)));
  const [pending, start] = useTransition();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number][0]>("all");
  const [sel, setSel] = useState<string[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  const list = useMemo(() => opt.filter((r) => {
    // Status filters list only cars on the site; hidden cars have their own filter.
    if (filter === "hidden" ? r.published : filter !== "all" && (r.status !== filter || !r.published)) return false;
    const w = q.toLowerCase().trim();
    return !w || `${r.year} ${r.make} ${r.model} ${r.variant} ${plateNo(r.stock_no)}`.toLowerCase().includes(w);
  }), [opt, q, filter]);

  const act = (r: Row, patch: Partial<Row>, run: () => Promise<unknown>, label: string) =>
    start(async () => { apply({ id: r.id, patch }); await run(); setToast(r.published ? `${label}. Live on the site now.` : `${label}. The car is hidden, so the site doesn't show it.`); });

  const toggleShown = (r: Row) => start(async () => {
    const show = !r.published;
    apply({ id: r.id, patch: { published: show } });
    const res = await setPublished(r.id, show);
    setToast(res.error ?? (show ? `${r.model} is now on the site` : `${r.model} hidden from the site`));
  });

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">Search stock</span>
          <IconSearch size={18} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-ink-2" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search make, model or ref" className="field ps-10" />
        </label>
        <Link href="/admin/cars/new" className="btn btn-primary max-md:hidden"><IconPlus size={18} /> Add a car</Link>
      </div>
      <div role="tablist" aria-label="Filter stock" className="-mx-4 mt-3 flex gap-1.5 overflow-x-auto px-4 no-scrollbar">
        {FILTERS.map(([k, l]) => {
          const n = k === "all" ? opt.length : k === "hidden" ? opt.filter((r) => !r.published).length : opt.filter((r) => r.published && r.status === k).length;
          return (
            <button key={k} role="tab" aria-selected={filter === k} onClick={() => setFilter(k)}
              className="pill num min-h-9 shrink-0 px-3.5" aria-pressed={filter === k}>
              {l} <span className="opacity-60">{n}</span>
            </button>
          );
        })}
      </div>

      {sel.length > 0 && (
        <div className="sticky top-16 z-20 mt-3 flex flex-wrap items-center gap-2 rounded-2xl bg-ink px-3 py-2 text-white shadow-[var(--shadow-overlay)]">
          <span className="num me-auto text-[0.875rem] font-semibold">{sel.length} selected</span>
          {([["sold", "Mark sold"], ["discount", "5% off"], ["feature", "Feature"], ["delete", "Delete"]] as const).map(([a, l]) => (
            <button key={a} disabled={pending} onClick={() => {
              if (a === "delete" && !confirm(`Delete ${sel.length} car(s)? This can't be undone.`)) return;
              start(async () => { await bulk(sel, a); setSel([]); setToast(`${l}: ${sel.length} car${sel.length > 1 ? "s" : ""}. Live on the site now.`); });
            }} className={`h-9 rounded-lg px-3 text-[0.8125rem] font-semibold ${a === "delete" ? "bg-danger text-white" : "bg-bg text-ink"}`}>{l}</button>
          ))}
          <button onClick={() => setSel([])} className="grid size-9 place-items-center" aria-label="Clear selection"><IconClose size={16} /></button>
        </div>
      )}

      <ul className="mt-4 space-y-2.5">
        {list.map((r) => {
          const dp = displayPrice(r);
          const sold = r.status === "sold";
          const setTo = (st: Row["status"]) => act(r, { status: st }, () => setStatus(r.id, st), st === "sold" ? `${r.model} marked sold` : st === "reserved" ? `${r.model} reserved` : `${r.model} back on sale`);
          const statusOpts: [Row["status"], string][] = [["available", "Available"], ["reserved", "Reserved"], ["sold", "Sold"]];
          return (
            <li key={r.id} className={`rounded-2xl border border-line bg-bg p-3 md:p-3.5 ${!r.published ? "opacity-70" : ""}`}>
              <div className="grid grid-cols-[auto_5rem_1fr] items-center gap-3 md:grid-cols-[auto_6rem_1fr_auto] md:gap-4">
                <input type="checkbox" className="check" checked={sel.includes(r.id)} onChange={() => setSel((s) => (s.includes(r.id) ? s.filter((x) => x !== r.id) : [...s, r.id]))} aria-label={`Select ${carTitle(r)}`} />
                <Link href={`/admin/cars/${r.id}`} className={`relative aspect-[4/3] overflow-hidden rounded-lg bg-surface ${sold ? "grayscale" : ""}`}>
                  {r.image && <Image src={r.image} alt="" fill sizes="96px" className="object-cover" />}
                </Link>
                <div className="min-w-0">
                  <div className="flex min-w-0 items-center gap-2">
                    <Link href={`/admin/cars/${r.id}`} className="truncate font-semibold hover:underline">{carTitle(r)}</Link>
                    {!r.published && <span className="shrink-0 rounded-full bg-ink px-2 py-0.5 text-[0.6875rem] font-semibold text-white">Hidden</span>}
                  </div>
                  <p className="num truncate text-[0.8125rem] text-ink-2">Ref {plateNo(r.stock_no)} · {formatNumber(r.mileage)} mi · {daysSince(r.added_at)}d in stock</p>
                  <p className="num mt-0.5 text-[0.9375rem] font-bold">{formatMoney(dp.price)}{dp.was && <s className="ms-2 text-[0.8125rem] font-normal text-ink-2">{formatMoney(dp.was)}</s>}</p>
                </div>
                <div className="col-span-3 flex flex-wrap items-center gap-2 md:col-span-1 md:flex-nowrap">
                  {r.status === "coming_soon" && <span className="w-full text-[0.8125rem] font-medium text-ink-2 md:w-auto">Coming soon</span>}
                  <div role="radiogroup" aria-label={`Status of ${carTitle(r)}`} className="segmented w-full p-[3px] md:w-[15rem]">
                    {statusOpts.map(([st, l]) => (
                      <button key={st} type="button" role="radio" aria-checked={r.status === st} onClick={() => r.status !== st && setTo(st)}
                        className={`min-h-9 px-2 text-[0.8125rem] ${r.status === st ? (st === "sold" ? "!bg-ink !text-white" : st === "reserved" ? "!bg-warning-soft !text-warning" : "!text-success") : ""}`}>{l}</button>
                    ))}
                  </div>
                  <button type="button" aria-pressed={r.featured} onClick={() => act(r, { featured: !r.featured }, () => toggleFeatured(r.id, !r.featured), `${r.model} ${r.featured ? "unfeatured" : "featured"}`)}
                    className={`pill min-h-9 px-3 text-[0.8125rem] ${r.featured ? "" : ""}`}>Featured</button>
                  <button type="button" aria-pressed={!!r.was_price} onClick={() => act(r, r.was_price ? { price: r.was_price, was_price: null } : { was_price: r.price, price: Math.round(r.price * 0.95) }, () => toggleDiscount(r.id), r.was_price ? `${r.model} discount removed` : `${r.model} reduced 5%`)}
                    className={`pill min-h-9 px-3 text-[0.8125rem] ${r.was_price ? "!bg-danger !text-white" : ""}`}>{r.was_price ? "Reduced" : "Reduce 5%"}</button>
                  <button type="button" disabled={pending} onClick={() => toggleShown(r)} aria-label={`${r.published ? "Hide" : "Show"} ${carTitle(r)} ${r.published ? "from" : "on"} the website`}
                    className={`pill min-h-9 px-3 text-[0.8125rem] ${r.published ? "" : "!border-brand !bg-brand !text-white"}`}>{r.published ? "Hide" : "Show on site"}</button>
                </div>
              </div>
            </li>
          );
        })}
        {list.length === 0 && <li className="py-10 text-center text-ink-2">No cars match.</li>}
      </ul>

      {toast && (
        <div role="status" className="fixed inset-x-3 bottom-20 z-40 mx-auto flex max-w-md items-center gap-3 rounded-2xl bg-ink px-4 py-3 text-white shadow-[var(--shadow-overlay)] md:bottom-6">
          <span className="me-auto text-[0.9375rem]">{toast}</span>
          <button className="rounded-lg bg-white/15 px-3 py-1.5 font-semibold hover:bg-white/25" onClick={() => start(async () => { const u = await undoLast(); setToast(u ? "Undone" : "Nothing to undo"); })}>Undo</button>
          <button onClick={() => setToast(null)} aria-label="Dismiss" className="grid size-8 place-items-center"><IconClose size={16} /></button>
        </div>
      )}
      <p className="mt-6 text-[0.8125rem] text-ink-2">Every car shows on the site unless it&apos;s hidden. Use Hide to take a car off the site without deleting it. Sold cars stay in the listing for 30 days, then move to Recently sold.</p>
    </div>
  );
}
