"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { carTitle } from "@/lib/format";
import { useCompare, useHydrated, COMPARE_MAX } from "@/lib/client/store";
import { IconClose, IconCompare } from "@/components/ui/icons";
import { useAllCars } from "./SiteData";

/** Compare tray: slides up from the bottom when 1 to 3 cars are ticked. */
export function CompareDrawer() {
  const hydrated = useHydrated();
  const compare = useCompare();
  const all = useAllCars();
  const path = usePathname();
  const cars = compare.ids.map((id) => all.find((c) => c.id === id)).filter(Boolean) as typeof all;
  const show = hydrated && cars.length > 0 && path !== "/compare" && !path.startsWith("/admin");

  return (
    <AnimatePresence>
      {show && (
        <motion.aside key="tray" aria-label="Compare cars" initial={{ y: "110%" }} animate={{ y: 0 }} exit={{ y: "110%" }} transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-x-3 bottom-[4.75rem] z-30 mx-auto max-w-3xl rounded-2xl bg-ink p-2.5 text-white shadow-[var(--shadow-overlay)] md:bottom-5">
          <div className="flex items-center gap-2.5">
            <span className="hidden items-center gap-2 ps-1.5 text-[0.875rem] font-semibold sm:flex"><IconCompare size={18} /> Compare</span>
            <ul className="flex min-w-0 flex-1 gap-1.5 overflow-x-auto no-scrollbar">
              {cars.map((c) => (
                <li key={c.id} className="flex shrink-0 items-center gap-2 rounded-xl bg-white/10 py-1 pe-1 ps-1">
                  <span className="relative h-8 w-11 overflow-hidden rounded-md bg-white/10">{c.images[0] && <Image src={c.images[0].url} alt="" fill sizes="44px" className="object-cover" />}</span>
                  <span className="hidden max-w-36 truncate text-[0.8125rem] md:block">{carTitle(c)}</span>
                  <button type="button" onClick={() => compare.toggle(c.id)} className="grid size-8 place-items-center rounded-lg text-white/70 hover:bg-white/10 hover:text-white" aria-label={`Remove ${carTitle(c)} from compare`}>
                    <IconClose size={15} />
                  </button>
                </li>
              ))}
              {Array.from({ length: COMPARE_MAX - cars.length }, (_, k) => (
                <li key={`e${k}`} aria-hidden className="hidden h-10 w-11 shrink-0 rounded-xl border border-dashed border-white/25 sm:block" />
              ))}
            </ul>
            <button type="button" onClick={compare.clear} className="hidden px-2 text-[0.8125rem] text-white/70 hover:text-white sm:block">Clear</button>
            {cars.length >= 2 ? (
              <Link href="/compare" className="btn btn-sm shrink-0 bg-white text-ink hover:bg-surface">Compare {cars.length}</Link>
            ) : (
              <span className="shrink-0 pe-2 text-[0.8125rem] text-white/70">Tick one more</span>
            )}
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
