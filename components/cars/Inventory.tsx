"use client";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, useTransition } from "react";
import { AnimatePresence, LayoutGroup, MotionConfig, motion } from "motion/react";
import { siteConfig } from "@/site.config";
import {
  activeChips, applyFilters, COLLECTIONS, countActive, EMPTY_FILTERS, filtersToQuery, getCollection, parseFilters, SORTS,
  type CarLite, type Facets, type Filters, type SortKey,
} from "@/lib/filters";
import { useLastSearch } from "@/lib/client/store";
import { CarCard } from "./CarCard";
import { FilterPanel } from "./FilterPanel";
import { Field, LeadForm } from "@/components/site/LeadForm";
import { Sheet } from "@/components/ui/Sheet";
import { Matcher, RollingCount } from "@/components/home/Interactive";
import { IconClose, IconFilter, IconGrid, IconList, IconArrow, IconSpark, IconSearch } from "@/components/ui/icons";

const PAGE = siteConfig.stock.pageSize;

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
  const [sheet, setSheet] = useState<"filters" | "help" | null>(null);
  const [last, saveLast] = useLastSearch();
  const [banner, setBanner] = useState<typeof last>(null);
  const chips = activeChips(f, facets);
  const active = countActive(f);
  const col = getCollection(f.c);
  const view = f.view === "grid" ? "grid" : "list";

  const set = (next: Filters) => start(() => router.replace(`${pathname}${filtersToQuery(next)}`, { scroll: false }));
  const clearAll = () => set({ ...EMPTY_FILTERS, sort: f.sort, view: f.view });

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

  // Suggestions for an empty result: what each chip would give back if removed.
  const relax = results.length === 0 ? chips.map((c) => ({ c, n: applyFilters(cars, c.remove(f)).length })).filter((x) => x.n > 0).sort((a, b) => b.n - a.n).slice(0, 4) : [];
  const now = useMemo(() => Date.now(), []);
  const forSale = results.filter((c) => c.status !== "sold").length;

  return (
    <MotionConfig reducedMotion="user">
      <div className="wrap pb-24 pt-6 md:pt-10">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
          <div>
            <h1 className="heading text-[clamp(2rem,4.5vw,3rem)]">{col ? col.label : "Used cars"}</h1>
            <p className="num mt-1.5 text-[1rem] text-ink-2" aria-live="polite">
              <RollingCount value={forSale} /> for sale{results.length > forSale ? `, ${results.length - forSale} recently sold` : ""}{col ? ` · ${col.blurb}` : ""}
            </p>
          </div>
          <button type="button" onClick={() => setSheet("help")} className="btn btn-secondary btn-sm"><IconSpark size={17} /> Help me choose</button>
        </div>

        <nav aria-label="Quick collections" className="-mx-5 mt-5 overflow-x-auto px-5 no-scrollbar md:mx-0 md:px-0">
          <ul className="flex gap-2 pb-1">
            {COLLECTIONS.map((c) => {
              const on = f.c === c.id;
              return (
                <li key={c.id} className="shrink-0">
                  <button type="button" aria-pressed={on} onClick={() => set({ ...f, c: on ? null : c.id })} className="pill">{c.id === "just-landed" ? "Just arrived" : c.id === "price-drops" ? "Reduced" : c.label}</button>
                </li>
              );
            })}
          </ul>
        </nav>

        {banner && (
          <div role="region" aria-label="Your last search" className="mt-5 flex flex-wrap items-center gap-3 rounded-[20px] bg-brand-soft px-4 py-3">
            <IconSearch size={18} className="text-brand" />
            <p className="min-w-0 flex-1 text-[0.9375rem]"><span className="font-semibold">Continue your last search:</span> <span className="text-ink-2">{banner.label}</span></p>
            <Link href={`/cars${banner.query}`} className="btn btn-primary btn-sm">Continue <IconArrow size={16} /></Link>
            <button type="button" onClick={() => { setBanner(null); saveLast(null); }} className="btn btn-icon size-10 min-h-10" aria-label="Dismiss"><IconClose size={18} /></button>
          </div>
        )}

        <div className="mt-6 grid gap-8 lg:grid-cols-[17.5rem_1fr] lg:gap-8">
          <aside aria-label="Filters" className="hidden lg:block">
            <div className="on-surface no-scrollbar sticky top-[6rem] max-h-[calc(100svh-7rem)] overflow-y-auto rounded-[24px] bg-surface px-5 pb-3">
              <div className="flex items-center justify-between pb-1 pt-5">
                <h2 className="heading-sm text-[1.25rem]">Filters</h2>
                {active > 0 && <button type="button" onClick={clearAll} className="text-[0.875rem] font-semibold text-brand hover:underline">Clear all</button>}
              </div>
              <FilterPanel f={f} set={set} cars={cars} facets={facets} />
            </div>
          </aside>

          <div className="min-w-0">
            <div className="sticky top-16 z-20 -mx-5 flex flex-wrap items-center gap-2 border-b border-line bg-bg/95 px-5 py-2.5 backdrop-blur-sm md:top-[4.75rem] md:mx-0 md:px-0">
              <button type="button" onClick={() => setSheet("filters")} className="btn btn-secondary btn-sm lg:hidden">
                <IconFilter size={17} /> Filters {active > 0 && <span className="num grid min-w-5 place-items-center rounded-full bg-brand px-1.5 text-[0.75rem] leading-5 text-white">{active}</span>}
              </button>
              <p className="num hidden text-[0.9375rem] font-semibold lg:block" aria-hidden><RollingCount value={forSale} /> for sale{results.length > forSale ? <span className="font-normal text-muted"> · {results.length - forSale} sold</span> : null}</p>
              <label className="ms-auto flex items-center gap-2 text-[0.875rem] text-ink-2">
                <span className="hidden sm:inline">Sort</span>
                <select value={f.sort} onChange={(e) => set({ ...f, sort: e.target.value as SortKey })} className="field h-10 min-h-10 w-auto py-0 text-[0.875rem]" aria-label="Sort by">
                  {Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </label>
              <div role="group" aria-label="View" className="segmented hidden p-[3px] sm:grid">
                {([["grid", IconGrid, "Grid"], ["list", IconList, "List"]] as const).map(([v, I, l]) => (
                  <button key={v} type="button" aria-pressed={view === v} aria-label={`${l} view`} title={`${l} view`} onClick={() => set({ ...f, view: v })} className="grid min-h-9 w-10 place-items-center">
                    <I size={18} />
                  </button>
                ))}
              </div>
            </div>

            {chips.length > 0 && (
              <ul aria-label="Active filters" className="mt-3 flex flex-wrap items-center gap-1.5">
                {chips.map((c) => (
                  <li key={c.key}>
                    <button type="button" onClick={() => set(c.remove(f))} className="chip" aria-label={`Remove filter: ${c.label}`}>
                      {c.label} <IconClose size={15} />
                    </button>
                  </li>
                ))}
                <li><button type="button" onClick={clearAll} className="h-8 px-2 text-[0.8125rem] font-semibold text-ink-2 underline-offset-4 hover:text-ink hover:underline">Clear all</button></li>
              </ul>
            )}

            {results.length === 0 ? (
              <div className="mt-8 grid gap-5 md:grid-cols-2">
                <div className="on-surface rounded-[24px] bg-surface p-6 md:p-8">
                  <h2 className="heading-sm text-[1.5rem]">Nothing matches all of that.</h2>
                  {relax.length > 0 ? (
                    <>
                      <p className="mt-2 text-ink-2">Remove one filter to see more:</p>
                      <ul className="mt-4 space-y-2">
                        {relax.map(({ c, n }) => (
                          <li key={c.key}>
                            <button type="button" onClick={() => set(c.remove(f))} className="flex min-h-12 w-full items-center justify-between rounded-full bg-bg px-5 text-start ring-1 ring-line transition-shadow hover:ring-ink">
                              <span>Remove “{c.label}”</span><span className="num font-semibold text-brand">{n} more car{n === 1 ? "" : "s"}</span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    </>
                  ) : <p className="mt-2 text-ink-2">Clear the filters to see every car.</p>}
                </div>
                <div className="rounded-[24px] border border-line p-6 md:p-8">
                  <h2 className="heading-sm text-[1.25rem]">Tell me when a match arrives</h2>
                  <p className="mt-1.5 text-[0.9375rem] text-ink-2">One message when a car like this comes in. No newsletter.</p>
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
                <LayoutGroup>
                  <ul className={view === "grid" ? "mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3" : "mt-5 grid gap-4"}>
                    <AnimatePresence initial={false} mode="popLayout">
                      {results.slice(0, shown).map((c, i) => (
                        <motion.li key={c.id} layout="position" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.98 }}
                          transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}>
                          <CarCard car={c} variant={view} priority={i < 3} now={now} />
                        </motion.li>
                      ))}
                    </AnimatePresence>
                  </ul>
                </LayoutGroup>
                <div className="mt-12 flex flex-col items-center gap-3">
                  <p className="num text-[0.875rem] text-muted">Showing {Math.min(shown, results.length)} of {results.length}</p>
                  {shown < results.length && (
                    <button type="button" className="btn btn-secondary" onClick={() => setShown((s) => s + PAGE)}>Show {Math.min(PAGE, results.length - shown)} more cars</button>
                  )}
                </div>
                {siteConfig.finance.enabled && <p className="mt-10 text-[0.75rem] leading-relaxed text-muted">*Monthly figures are illustrations at {siteConfig.finance.defaultApr}% APR over {siteConfig.finance.defaultTermMonths} months with a {siteConfig.finance.defaultDepositPct}% deposit. {siteConfig.finance.disclaimer}</p>}
              </>
            )}
          </div>
        </div>

        <Sheet open={sheet === "filters"} onClose={() => setSheet(null)} title="Filters" labelledBy="filters-title"
          subtitle={active > 0 ? <button type="button" onClick={clearAll} className="text-[0.875rem] font-semibold text-brand">Clear all</button> : undefined}
          footer={<button type="button" className="btn btn-primary btn-lg w-full" onClick={() => setSheet(null)}><span>Show <RollingCount value={forSale} /> car{forSale === 1 ? "" : "s"}{results.length > forSale ? ` + ${results.length - forSale} sold` : ""}</span></button>}>
          <FilterPanel f={f} set={set} cars={cars} facets={facets} />
        </Sheet>

        <Sheet open={sheet === "help"} onClose={() => setSheet(null)} title="Help me choose" subtitle="Four quick questions. We'll filter the stock for you." side="center" labelledBy="help-title">
          {sheet === "help" && <Matcher onDone={() => setSheet(null)} />}
        </Sheet>
      </div>
    </MotionConfig>
  );
}
