"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { carTitle } from "@/lib/format";
import { useCompare, useHydrated, COMPARE_MAX } from "@/lib/client/store";
import { IconChevron, IconClose } from "@/components/ui/icons";
import { CompareTable } from "@/components/cars/CompareTable";
import { useAllCars } from "./SiteData";
import { siteConfig } from "@/site.config";

export function CompareDrawer() {
  const hydrated = useHydrated();
  const compare = useCompare();
  const all = useAllCars();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const cars = compare.ids.map((id) => all.find((c) => c.id === id)).filter(Boolean) as typeof all;

  useEffect(() => { if (!cars.length) setOpen(false); }, [cars.length]);
  if (!hydrated || !cars.length || path === "/compare" || path.startsWith("/admin")) return null;

  return (
    <aside aria-label="Compare cars" className="fixed inset-x-0 bottom-[4.25rem] z-30 border-t border-line bg-ground-2/97 backdrop-blur-md md:bottom-0">
      <div className="mx-auto max-w-[90rem] px-4 sm:px-6 lg:px-10">
        <div className="flex items-center gap-3 py-2.5">
          <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="compare-panel" className="flex items-center gap-2 font-semibold">
            Compare <span className="num text-muted">{cars.length}/{COMPARE_MAX}</span>
            <IconChevron size={18} className={`transition-transform ${open ? "" : "rotate-180"}`} />
          </button>
          <ul className="flex min-w-0 flex-1 gap-2 overflow-x-auto no-scrollbar">
            {cars.map((c) => (
              <li key={c.id} className="flex shrink-0 items-center gap-2 rounded-[2px] border border-line bg-ground py-1 pe-1 ps-1">
                <span className="relative h-8 w-12 overflow-hidden">{c.images[0] && <Image src={c.images[0].url} alt="" fill sizes="48px" className="object-cover" />}</span>
                <span className="hidden max-w-40 truncate text-[0.8125rem] sm:block">{carTitle(c)}</span>
                <button type="button" onClick={() => compare.toggle(c.id)} className="grid size-8 place-items-center text-muted hover:text-paper" aria-label={`Remove ${carTitle(c)}`}>
                  <IconClose size={14} />
                </button>
              </li>
            ))}
          </ul>
          <button type="button" onClick={compare.clear} className="hidden text-[0.875rem] text-muted underline-offset-4 hover:underline sm:block">Clear</button>
          {cars.length >= 2 ? (
            <button type="button" onClick={() => setOpen(true)} className="btn-plate min-h-10 px-4 text-[0.875rem]">Compare now</button>
          ) : (
            <span className="text-[0.8125rem] text-muted">Pick one more</span>
          )}
        </div>
        {open && (
          <div id="compare-panel" className="max-h-[65vh] overflow-y-auto border-t border-line py-4" data-lenis-prevent>
            <CompareTable cars={cars} onRemove={compare.toggle} />
            <p className="mt-3 text-[0.75rem] text-muted">{siteConfig.finance.enabled && "*Illustrative monthly figure. "}<Link href="/compare" className="underline">Open full comparison</Link></p>
          </div>
        )}
      </div>
    </aside>
  );
}
