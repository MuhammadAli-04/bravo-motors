"use client";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useOptimistic, useState, useTransition } from "react";
import { bulk, setStatus, toggleDiscount, toggleFeatured, undoLast } from "@/app/admin/actions";
import { carTitle, formatMoney, formatNumber, plateNo, daysSince } from "@/lib/format";
import { displayPrice } from "@/lib/status";
import { LABELS, type Car } from "@/lib/types";
import { IconSearch, IconPlus, IconClose } from "@/components/ui/icons";

type Row = Pick<Car, "id" | "slug" | "stock_no" | "make" | "model" | "variant" | "year" | "mileage" | "price" | "was_price" | "status" | "featured" | "published" | "added_at" | "view_count" | "save_count" | "price_reduced_at" | "price_history" | "discount_starts_at" | "discount_ends_at" | "sold_at" | "pinned_new"> & { image: string | null };
type Patch = { id: string; patch: Partial<Row> };

const FILTERS = [["all", "All"], ["available", "Available"], ["reserved", "Reserved"], ["sold", "Sold"], ["coming_soon", "Coming soon"], ["draft", "Drafts"]] as const;

export function StockTable({ rows }: { rows: Row[] }) {
  const [opt, apply] = useOptimistic(rows, (s: Row[], p: Patch) => s.map((r) => (r.id === p.id ? { ...r, ...p.patch } : r)));
  const [pending, start] = useTransition();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number][0]>("all");
  const [sel, setSel] = useState<string[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  const list = useMemo(() => opt.filter((r) => {
    if (filter === "draft" ? r.published : filter !== "all" && r.status !== filter) return false;
    const w = q.toLowerCase().trim();
    return !w || `${r.year} ${r.make} ${r.model} ${r.variant} ${plateNo(r.stock_no)}`.toLowerCase().includes(w);
  }), [opt, q, filter]);

  const act = (id: string, patch: Partial<Row>, run: () => Promise<unknown>, label: string) =>
    start(async () => { apply({ id, patch }); await run(); setToast(label); });

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">Search stock</span>
          <IconSearch size={18} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-ink-2" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search make, model or plate" className="field ps-10" />
        </label>
        <Link href="/admin/cars/new" className="btn-ink h-12 max-md:hidden"><IconPlus size={18} /> Add a car</Link>
      </div>
      <div role="tablist" aria-label="Filter stock" className="-mx-4 mt-3 flex gap-1.5 overflow-x-auto px-4 no-scrollbar">
        {FILTERS.map(([k, l]) => {
          const n = k === "all" ? opt.length : k === "draft" ? opt.filter((r) => !r.published).length : opt.filter((r) => r.status === k).length;
          return (
            <button key={k} role="tab" aria-selected={filter === k} onClick={() => setFilter(k)}
              className={`num h-9 shrink-0 rounded-[2px] border px-3 text-[0.875rem] font-medium ${filter === k ? "border-ink bg-ink text-day" : "border-day-line text-ink-2"}`}>
              {l} <span className="opacity-60">{n}</span>
            </button>
          );
        })}
      </div>

      {sel.length > 0 && (
        <div className="sticky top-14 z-20 mt-3 flex flex-wrap items-center gap-2 border border-ink bg-ink px-3 py-2 text-day">
          <span className="num me-auto text-[0.875rem] font-semibold">{sel.length} selected</span>
          {([["sold", "Mark sold"], ["discount", "5% off"], ["feature", "Feature"], ["delete", "Delete"]] as const).map(([a, l]) => (
            <button key={a} disabled={pending} onClick={() => {
              if (a === "delete" && !confirm(`Delete ${sel.length} car(s)? This can't be undone.`)) return;
              start(async () => { await bulk(sel, a); setSel([]); setToast(`${l}: ${sel.length} car${sel.length > 1 ? "s" : ""}`); });
            }} className={`h-9 rounded-[2px] px-3 text-[0.8125rem] font-semibold ${a === "delete" ? "bg-alert text-white" : "bg-day text-ink"}`}>{l}</button>
          ))}
          <button onClick={() => setSel([])} className="grid size-9 place-items-center" aria-label="Clear selection"><IconClose size={16} /></button>
        </div>
      )}

      <ul className="mt-4 divide-y divide-day-line border-y border-day-line">
        {list.map((r) => {
          const dp = displayPrice(r);
          const sold = r.status === "sold";
          const T = ({ on, label, onClick, tone = "ink" }: { on: boolean; label: string; onClick: () => void; tone?: "ink" | "amber" | "alert" }) => (
            /* rendered as a call, not a component, so focus survives re-render */
            <button type="button" aria-pressed={on} onClick={onClick}
              className={`h-11 rounded-[2px] border text-[0.8125rem] font-bold transition-colors ${on
                ? tone === "alert" ? "border-ink bg-ink text-day" : tone === "amber" ? "border-[#b8860b] bg-[#f4c430] text-ink" : "border-ink bg-ink text-day"
                : "border-day-line bg-white text-ink-2 hover:border-ink-2"}`}>
              {label}
            </button>
          );
          return (
            <li key={r.id} className={`grid grid-cols-[auto_4.5rem_1fr] gap-x-3 gap-y-3 py-3.5 md:grid-cols-[auto_6rem_1fr_auto] md:items-center ${!r.published ? "opacity-70" : ""}`}>
              <input type="checkbox" className="check mt-1 md:mt-0" checked={sel.includes(r.id)} onChange={() => setSel((s) => (s.includes(r.id) ? s.filter((x) => x !== r.id) : [...s, r.id]))} aria-label={`Select ${carTitle(r)}`} />
              <Link href={`/admin/cars/${r.id}`} className={`relative aspect-[3/2] overflow-hidden bg-day-2 ${sold ? "grayscale" : ""}`}>
                {r.image && <Image src={r.image} alt="" fill sizes="96px" className="object-cover" />}
              </Link>
              <div className="min-w-0">
                <Link href={`/admin/cars/${r.id}`} className="block truncate font-semibold hover:underline">{carTitle(r)}</Link>
                <p className="num truncate text-[0.8125rem] text-ink-2">Plate {plateNo(r.stock_no)} · {formatNumber(r.mileage)} mi · {daysSince(r.added_at)}d in stock{!r.published ? " · Draft" : ""}</p>
                <p className="num mt-0.5 text-[0.9375rem] font-bold">{formatMoney(dp.price)}{dp.was && <s className="ms-2 text-[0.8125rem] font-normal text-ink-2">{formatMoney(dp.was)}</s>}</p>
              </div>
              <div className="col-span-3 grid grid-cols-4 gap-1.5 md:col-span-1 md:w-[22rem]">
                {T({ on: (sold), label: "Sold", onClick: () => act(r.id, { status: sold ? "available" : "sold" }, () => setStatus(r.id, sold ? "available" : "sold"), sold ? `${r.model} back on sale` : `${r.model} marked sold`) })}
                {T({ on: (r.status === "reserved") , tone: "amber", label: "Reserved", onClick: () => act(r.id, { status: r.status === "reserved" ? "available" : "reserved" }, () => setStatus(r.id, r.status === "reserved" ? "available" : "reserved"), `${r.model}: ${r.status === "reserved" ? "available" : "reserved"}`) })}
                {T({ on: (r.featured), label: "Featured", onClick: () => act(r.id, { featured: !r.featured }, () => toggleFeatured(r.id, !r.featured), `${r.model} ${r.featured ? "unfeatured" : "featured"}`) })}
                {T({ on: (!!r.was_price) , tone: "amber", label: r.was_price ? "Reduced" : "−5%", onClick: () => act(r.id, r.was_price ? { price: r.was_price, was_price: null } : { was_price: r.price, price: Math.round(r.price * 0.95) }, () => toggleDiscount(r.id), r.was_price ? `${r.model} discount removed` : `${r.model} reduced 5%`) })}
              </div>
            </li>
          );
        })}
        {list.length === 0 && <li className="py-10 text-center text-ink-2">No cars match.</li>}
      </ul>

      {toast && (
        <div role="status" className="fixed inset-x-3 bottom-20 z-40 mx-auto flex max-w-md items-center gap-3 rounded-[3px] bg-ink px-4 py-3 text-day shadow-[0_8px_30px_rgb(0_0_0/0.25)] md:bottom-6">
          <span className="me-auto text-[0.9375rem]">{toast}. Live on the site now.</span>
          <button className="font-bold text-[#f4c430] underline underline-offset-4" onClick={() => start(async () => { const u = await undoLast(); setToast(u ? "Undone" : "Nothing to undo"); })}>Undo</button>
          <button onClick={() => setToast(null)} aria-label="Dismiss" className="grid size-8 place-items-center"><IconClose size={16} /></button>
        </div>
      )}
      <p className="mt-6 text-[0.8125rem] text-ink-2">{LABELS.availability.available} cars show on the site. Sold cars stay in the listing for 30 days, then move to Recently sold.</p>
    </div>
  );
}
