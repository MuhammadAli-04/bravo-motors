"use client";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { formatMoney, plateNo } from "@/lib/format";
import { IconArrow, IconSearch } from "@/components/ui/icons";
import { siteConfig } from "@/site.config";

const STATUS_LABEL: Record<string, string> = { reserved: "Reserved", coming_soon: "Coming soon" };

export interface PaletteCar { id: string; slug: string; title: string; variant: string; price: number; stock_no: number; status: string; image: string | null; keywords: string }

const PAGES = [
  { label: "All stock", href: "/cars", keywords: "cars inventory browse" },
  { label: "Just landed", href: "/cars?c=just-landed", keywords: "new arrivals latest" },
  { label: "Price drops", href: "/cars?c=price-drops", keywords: "reduced deals discount" },
  { label: "Electric and hybrid", href: "/cars?c=electric-hybrid", keywords: "ev battery plug-in" },
  { label: "7-seaters", href: "/cars?c=7-seaters", keywords: "family seven" },
  { label: "Saved cars", href: "/saved", keywords: "favourites heart" },
  { label: "Compare cars", href: "/compare", keywords: "side by side" },
  { label: "Sell or part exchange", href: "/sell", keywords: "valuation trade in" },
  { label: "Finance calculator", href: "/finance", keywords: "monthly payment apr" },
  { label: "Opening hours and directions", href: "/visit", keywords: "address map visit contact phone leeds romford" },
].filter((x) => (siteConfig.finance.enabled || x.href !== "/finance") && (siteConfig.flags.savedAndCompare || !["/saved", "/compare"].includes(x.href)));

export function CommandPalette({ cars }: { cars: PaletteCar[] }) {
  const ref = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const router = useRouter();

  useEffect(() => {
    const open = () => {
      setQ("");
      setActive(0);
      ref.current?.showModal();
      requestAnimationFrame(() => input.current?.focus());
    };
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (ref.current?.open) ref.current.close();
        else open();
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("bravo:palette", open);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("bravo:palette", open);
    };
  }, []);

  const results = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    const hit = (s: string) => words.every((w) => s.toLowerCase().includes(w));
    const c = cars.filter((x) => !words.length || hit(`${x.title} ${x.variant} ${x.keywords} ${plateNo(x.stock_no)}`)).slice(0, words.length ? 8 : 5);
    const p = PAGES.filter((x) => !words.length || hit(`${x.label} ${x.keywords}`)).slice(0, words.length ? 6 : 4);
    return [
      ...c.map((x) => ({ type: "car" as const, key: x.id, href: `/cars/${x.slug}`, car: x })),
      ...p.map((x) => ({ type: "page" as const, key: x.href, href: x.href, label: x.label })),
    ];
  }, [q, cars]);

  const go = (href: string) => {
    ref.current?.close();
    router.push(href);
  };

  return (
    <dialog
      ref={ref}
      aria-label="Search stock and pages"
      className="m-0 mx-auto mt-[10vh] w-[min(40rem,calc(100vw-1.5rem))] max-w-none overflow-hidden rounded-[20px] bg-bg p-0 text-ink shadow-[var(--shadow-overlay)] backdrop:bg-ink/40"
      onClick={(e) => e.target === ref.current && ref.current?.close()}
    >
      <div className="flex items-center gap-3 border-b border-line px-4">
        <IconSearch className="text-muted" />
        <input
          ref={input}
          value={q}
          onChange={(e) => { setQ(e.target.value); setActive(0); }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(results.length - 1, a + 1)); }
            if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
            if (e.key === "Enter" && results[active]) go(results[active].href);
          }}
          placeholder="Make, model, ref or page"
          className="h-14 flex-1 bg-transparent text-[1.0625rem] outline-none placeholder:text-muted"
          role="combobox"
          aria-expanded="true"
          aria-controls="palette-list"
          aria-activedescendant={results[active] ? `pal-${results[active].key}` : undefined}
        />
        <kbd className="rounded-md bg-surface px-1.5 py-0.5 text-[0.6875rem] font-semibold text-muted">Esc</kbd>
      </div>
      <ul id="palette-list" role="listbox" className="max-h-[60vh] overflow-y-auto p-1.5">
        {results.length === 0 && <li className="px-3 py-8 text-center text-muted">Nothing matches “{q}”. Try a make, like “BMW”.</li>}
        {results.map((r, i) => (
          <li key={r.key} id={`pal-${r.key}`} role="option" aria-selected={i === active}>
            <button type="button" onClick={() => go(r.href)} onMouseMove={() => setActive(i)}
              className={`flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-start ${i === active ? "bg-surface" : ""}`}>
              {r.type === "car" ? (
                <>
                  <span className="relative h-10 w-14 shrink-0 overflow-hidden rounded-md bg-surface">
                    {r.car.image && <Image src={r.car.image} alt="" fill sizes="60px" className="object-cover" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{r.car.title}</span>
                    <span className="num block truncate text-[0.8125rem] text-muted">Ref {plateNo(r.car.stock_no)} · {r.car.variant}</span>
                  </span>
                  <span className="num shrink-0 text-end text-[0.9375rem] font-semibold text-ink">
                    {formatMoney(r.car.price)}
                    {r.car.status !== "available" && <span className="block text-[0.75rem] font-medium text-muted">{STATUS_LABEL[r.car.status] ?? ""}</span>}
                  </span>
                </>
              ) : (
                <>
                  <span className="grid h-10 w-14 shrink-0 place-items-center rounded-md bg-surface text-muted"><IconArrow size={18} /></span>
                  <span className="flex-1 font-medium">{r.label}</span>
                </>
              )}
            </button>
          </li>
        ))}
      </ul>
      <p className="border-t border-line px-4 py-2 text-[0.75rem] text-muted">Arrow keys to move, Enter to open</p>
    </dialog>
  );
}
