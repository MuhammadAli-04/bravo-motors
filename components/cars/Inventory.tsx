"use client";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { siteConfig } from "@/site.config";
import {
  activeChips, applyFilters, COLLECTIONS, countActive, EMPTY_FILTERS, filtersToQuery, getCollection, parseFilters, SORTS,
  type CarLite, type Facets, type Filters, type SortKey, type ViewMode,
} from "@/lib/filters";
import { useLastSearch } from "@/lib/client/store";
import { CarCard } from "./CarCard";
import { FilterPanel } from "./FilterPanel";
import { Field, LeadForm } from "@/components/site/LeadForm";
import { IconClose, IconFilter, IconGrid, IconList, IconSheet, IconArrow } from "@/components/ui/icons";

const PAGE = siteConfig.stock.pageSize;
const VIEW_ICONS = { grid: IconGrid, list: IconList, sheet: IconSheet } as const;
const VIEW_LABELS = { grid: "Grid", list: "List", sheet: "Contact sheet" } as const;

export function Inventory({ cars, facets }: { cars: CarLite[]; facets: Facets }) {
  const sp = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const f = useMemo(() => parseFilters(sp), [sp]);
  const [, start] = useTransition();
  const results = useMemo(() => applyFilters(cars, f), [cars, f]);
  const query = filtersToQuery({ ...f, view: "grid" });
  const storeKey = `bravo:inv:${query}`;
  const [shown, setShown] = useState<number>(PAGE);
  const [drawer, setDrawer] = useState(false);
  const [last, saveLast] = useLastSearch();
  const [banner, setBanner] = useState<typeof last>(null);
  const drawerRef = useRef<HTMLDialogElement>(null);
  const chips = activeChips(f, facets);
  const active = countActive(f);
  const col = getCollection(f.c);

  const set = (next: Filters) => start(() => router.replace(`${pathname}${filtersToQuery(next)}`, { scroll: false }));

  // Restore "load more" depth and scroll position when coming back from a car page.
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(storeKey) ?? "null") as { shown: number; y: number } | null;
      if (saved) {
        setShown(saved.shown);
        requestAnimationFrame(() => requestAnimationFrame(() => window.scrollTo(0, saved.y)));
      } else setShown(PAGE);
    } catch { setShown(PAGE); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storeKey]);
  useEffect(() => {
    const save = () => { try { sessionStorage.setItem(storeKey, JSON.stringify({ shown, y: window.scrollY })); } catch {} };
    window.addEventListener("pagehide", save);
    const onClick = (e: MouseEvent) => { if ((e.target as HTMLElement).closest("a[href^='/cars/']")) save(); };
    document.addEventListener("click", onClick, true);
    return () => { window.removeEventListener("pagehide", save); document.removeEventListener("click", onClick, true); };
  }, [storeKey, shown]);

  // Returning visitor: offer the last search when arriving on a bare /cars.
  useEffect(() => {
    if (active === 0 && last && Date.now() - last.at < 30 * 86_400_000) setBanner(last);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (active > 0) {
      saveLast({ query, label: chips.map((c) => c.label).join(", "), at: Date.now(), count: results.length });
      setBanner(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  const openDrawer = () => { setDrawer(true); drawerRef.current?.showModal(); };
  const closeDrawer = () => { setDrawer(false); drawerRef.current?.close(); };

  // Suggestions for an empty result: what each chip would give back if removed.
  const relax = results.length === 0 ? chips.map((c) => ({ c, n: applyFilters(cars, c.remove(f)).length })).filter((x) => x.n > 0).sort((a, b) => b.n - a.n).slice(0, 4) : [];
  const view: ViewMode = f.view;
  const now = useMemo(() => Date.now(), []);

  return (
    <div className="mx-auto max-w-[90rem] px-4 pb-24 pt-24 sm:px-6 md:pt-28 lg:px-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
        <div>
          <h1 className="display text-[clamp(2.4rem,6vw,4.5rem)]">{col ? col.label : "All stock"}</h1>
          <p className="num mt-2 text-paper-2" aria-live="polite">
            {results.length} car{results.length === 1 ? "" : "s"}{col ? ` · ${col.blurb}` : active ? " match your filters" : " for sale and recently sold"}
          </p>
        </div>
      </div>

      <nav aria-label="Quick collections" className="-mx-4 mt-4 overflow-x-auto px-4 no-scrollbar sm:mx-0 sm:px-0">
        <ul className="flex gap-1.5">
          {COLLECTIONS.map((c) => {
            const on = f.c === c.id;
            return (
              <li key={c.id} className="shrink-0">
                <button type="button" aria-pressed={on} onClick={() => set({ ...f, c: on ? null : c.id })}
                  className={`h-10 rounded-[2px] border px-3.5 text-[0.875rem] font-medium transition-colors ${on ? "border-accent-deep bg-accent text-accent-ink" : "border-line text-paper-2 hover:border-paper-2 hover:text-paper"}`}>
                  {c.label}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {banner && (
        <div role="region" aria-label="Your last search" className="mt-5 flex flex-wrap items-center gap-3 border border-line bg-ground-2 px-4 py-3">
          <p className="flex-1 text-[0.9375rem]"><span className="font-semibold">Continue your last search:</span> <span className="text-paper-2">{banner.label}</span></p>
          <Link href={`/cars${banner.query}`} className="btn-plate min-h-10 px-4 text-[0.875rem]">Continue <IconArrow size={16} /></Link>
          <button type="button" onClick={() => { setBanner(null); saveLast(null); }} className="grid size-10 place-items-center text-muted hover:text-paper" aria-label="Dismiss"><IconClose size={18} /></button>
        </div>
      )}

      <div className="mt-6 grid gap-8 lg:grid-cols-[17.5rem_1fr] lg:gap-10">
        <aside aria-label="Filters" className="hidden lg:block">
          <div className="sticky top-20 max-h-[calc(100svh-6rem)] overflow-y-auto pe-2" data-lenis-prevent>
            <div className="flex items-center justify-between pb-3">
              <h2 className="font-semibold">Filters</h2>
              {active > 0 && <button type="button" onClick={() => set({ ...EMPTY_FILTERS, sort: f.sort, view: f.view })} className="text-[0.875rem] text-muted underline-offset-4 hover:text-paper hover:underline">Clear all</button>}
            </div>
            <FilterPanel f={f} set={set} cars={cars} facets={facets} />
          </div>
        </aside>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 border-b border-line pb-3">
            <button type="button" onClick={openDrawer} className="btn-line min-h-10 px-3 text-[0.875rem] lg:hidden">
              <IconFilter size={18} /> Filters {active > 0 && <span className="num rounded-[2px] bg-accent px-1.5 text-[0.75rem] text-accent-ink">{active}</span>}
            </button>
            <label className="ms-auto flex items-center gap-2 text-[0.875rem] text-paper-2">
              <span className="hidden sm:inline">Sort</span>
              <select value={f.sort} onChange={(e) => set({ ...f, sort: e.target.value as SortKey })} className="field h-10 min-h-10 w-auto py-0 text-[0.875rem]" aria-label="Sort by">
                {Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </label>
            <div role="group" aria-label="View" className="flex border border-line">
              {(["grid", "list", "sheet"] as const).map((v) => {
                const I = VIEW_ICONS[v];
                return (
                  <button key={v} type="button" aria-pressed={view === v} aria-label={VIEW_LABELS[v]} title={VIEW_LABELS[v]} onClick={() => set({ ...f, view: v })}
                    className={`grid size-10 place-items-center transition-colors [&:not(:first-child)]:border-s [&:not(:first-child)]:border-line ${view === v ? "bg-paper text-ground" : "text-paper-2 hover:text-paper"}`}>
                    <I size={18} />
                  </button>
                );
              })}
            </div>
          </div>

          {chips.length > 0 && (
            <ul aria-label="Active filters" className="mt-3 flex flex-wrap gap-1.5">
              {chips.map((c) => (
                <li key={c.key}>
                  <button type="button" onClick={() => set(c.remove(f))} className="flex h-9 items-center gap-1.5 rounded-[2px] bg-ground-3 pe-2 ps-3 text-[0.8125rem] font-medium hover:bg-line" aria-label={`Remove filter: ${c.label}`}>
                    {c.label} <IconClose size={14} className="text-muted" />
                  </button>
                </li>
              ))}
              <li><button type="button" onClick={() => set({ ...EMPTY_FILTERS, sort: f.sort, view: f.view })} className="h-9 px-2 text-[0.8125rem] text-muted underline-offset-4 hover:text-paper hover:underline">Clear all</button></li>
            </ul>
          )}

          {results.length === 0 ? (
            <div className="mt-10 grid gap-10 md:grid-cols-2">
              <div>
                <h2 className="display text-3xl">Nothing matches all of that.</h2>
                {relax.length > 0 ? (
                  <>
                    <p className="mt-3 text-paper-2">Loosen one filter:</p>
                    <ul className="mt-3 space-y-1.5">
                      {relax.map(({ c, n }) => (
                        <li key={c.key}>
                          <button type="button" onClick={() => set(c.remove(f))} className="flex w-full items-center justify-between border border-line px-4 py-3 text-start hover:border-paper-2">
                            <span>Remove “{c.label}”</span><span className="num text-accent-deep">{n} car{n === 1 ? "" : "s"}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </>
                ) : <p className="mt-3 text-paper-2">Try clearing the filters to see the whole forecourt.</p>}
              </div>
              <div className="border border-line p-5">
                <h2 className="font-semibold">Tell me when a match arrives</h2>
                <p className="mt-1 text-[0.875rem] text-paper-2">We'll message you once, when a car like this comes in. No newsletter.</p>
                <LeadForm kind="notify" meta={{ search: query, label: chips.map((c) => c.label).join(", ") }} submitLabel="Notify me" done="Done. We'll message you when a match comes in." className="mt-4">
                  <div className="grid gap-3">
                    <Field label="Mobile for WhatsApp" name="phone" type="tel" autoComplete="tel" />
                    <Field label="Or email" name="email" type="email" autoComplete="email" />
                  </div>
                </LeadForm>
              </div>
            </div>
          ) : (
            <>
              {view === "grid" && (
                <ul className="mt-6 grid gap-x-5 gap-y-10 sm:grid-cols-2 xl:grid-cols-3">
                  {results.slice(0, shown).map((c, i) => <li key={c.id}><CarCard car={c} priority={i < 3} now={now} /></li>)}
                </ul>
              )}
              {view === "list" && <ul className="mt-2">{results.slice(0, shown).map((c, i) => <li key={c.id}><CarCard car={c} variant="list" priority={i < 2} now={now} /></li>)}</ul>}
              {view === "sheet" && <ul className="mt-2">{results.slice(0, shown).map((c) => <li key={c.id}><CarCard car={c} variant="sheet" now={now} /></li>)}</ul>}
              <div className="mt-12 flex flex-col items-center gap-3">
                <p className="num text-[0.875rem] text-muted">Showing {Math.min(shown, results.length)} of {results.length}</p>
                {shown < results.length && (
                  <button type="button" className="btn-line" onClick={() => setShown((s) => s + PAGE)}>Show {Math.min(PAGE, results.length - shown)} more</button>
                )}
              </div>
              {siteConfig.finance.enabled && <p className="mt-10 text-[0.75rem] text-muted">*Monthly figures are illustrations at {siteConfig.finance.defaultApr}% APR over {siteConfig.finance.defaultTermMonths} months with a {siteConfig.finance.defaultDepositPct}% deposit. {siteConfig.finance.disclaimer}</p>}
            </>
          )}
        </div>
      </div>

      <dialog ref={drawerRef} aria-label="Filters" onClose={() => setDrawer(false)}
        className="m-0 ms-auto h-dvh max-h-none w-full max-w-md bg-ground p-0 text-paper backdrop:bg-ground/70 lg:hidden">
        {drawer && (
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <h2 className="display-narrow text-xl">Filters</h2>
              <button type="button" onClick={closeDrawer} className="grid size-11 place-items-center" aria-label="Close filters"><IconClose /></button>
            </div>
            <div className="flex-1 overflow-y-auto px-4" data-lenis-prevent><FilterPanel f={f} set={set} cars={cars} facets={facets} /></div>
            <div className="grid grid-cols-[auto_1fr] gap-2 border-t border-line p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
              <button type="button" className="btn-line" onClick={() => set({ ...EMPTY_FILTERS, sort: f.sort, view: f.view })}>Clear</button>
              <button type="button" className="btn-plate" onClick={closeDrawer}><span className="num">Show {results.length} car{results.length === 1 ? "" : "s"}</span></button>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
