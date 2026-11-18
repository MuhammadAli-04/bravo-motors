"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Wordmark } from "@/components/ui/brand";
import { IconCommand, IconHeart, IconMenu, IconClose, IconSearch } from "@/components/ui/icons";
import { useHydrated, useSaved } from "@/lib/client/store";
import { openPalette } from "./events";
import { siteConfig } from "@/site.config";

const NAV = [
  { href: "/cars", label: "Stock" },
  { href: "/cars?c=price-drops", label: "Price drops" },
  { href: "/sell", label: "Sell your car" },
  { href: "/finance", label: "Finance" },
  { href: "/sold", label: "Sold" },
  { href: "/#visit", label: "Visit" },
].filter((n) => siteConfig.finance.enabled || n.href !== "/finance");

export function Header({ stockCount }: { stockCount: number }) {
  const [condensed, setCondensed] = useState(false);
  const [menu, setMenu] = useState(false);
  const path = usePathname();
  const hydrated = useHydrated();
  const saved = useSaved();
  const [isMac, setIsMac] = useState(false);

  useEffect(() => {
    setIsMac(/Mac|iPhone|iPad/.test(navigator.platform));
    const on = () => setCondensed(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => setMenu(false), [path]);

  const overHero = path === "/" && !condensed;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-[background-color,border-color,height] duration-300 ease-[var(--ease-out-expo)] ${
        condensed || menu ? "border-b border-line bg-ground/92 backdrop-blur-md" : "border-b border-transparent"
      }`}
    >
      <div className={`mx-auto flex max-w-[90rem] items-center gap-6 px-4 transition-[height] duration-300 sm:px-6 lg:px-10 ${condensed ? "h-14" : "h-[4.5rem]"}`}>
        <Link href="/" className="shrink-0" aria-label="Bravo Motors, home">
          <Wordmark compact={condensed} />
        </Link>
        <nav aria-label="Main" className="hidden flex-1 items-center gap-1 lg:flex">
          {NAV.map((n) => {
            const active = n.href === "/cars" ? path === "/cars" : path === n.href;
            return (
              <Link key={n.href} href={n.href} aria-current={active ? "page" : undefined}
                className={`rounded-[2px] px-3 py-2 text-[0.9375rem] font-medium transition-colors hover:text-paper ${active ? "text-paper" : "text-paper-2"} ${overHero ? "text-shadow-room" : ""}`}>
                {n.label}
                {n.href === "/cars" && <span className="num ms-1.5 text-[0.8125rem] text-muted">{stockCount}</span>}
              </Link>
            );
          })}
        </nav>
        <div className="ms-auto flex items-center gap-1 lg:ms-0">
          <button type="button" onClick={openPalette}
            className="hidden h-10 items-center gap-2.5 rounded-[2px] border border-line px-3 text-[0.875rem] text-paper-2 transition-colors hover:border-paper-2 hover:text-paper md:flex">
            <IconSearch size={17} /> Search stock
            <kbd className="ms-2 inline-flex items-center gap-0.5 rounded-[2px] bg-ground-3 px-1.5 py-0.5 text-[0.6875rem] font-semibold text-muted">
              {isMac ? <IconCommand size={11} /> : "Ctrl"} K
            </kbd>
          </button>
          <button type="button" onClick={openPalette} className="grid size-11 place-items-center md:hidden" aria-label="Search stock">
            <IconSearch />
          </button>
          <Link href="/saved" className="relative grid size-11 place-items-center rounded-[2px] hover:bg-ground-2" aria-label={`Saved cars${hydrated && saved.ids.length ? `, ${saved.ids.length}` : ""}`}>
            <IconHeart />
            {hydrated && saved.ids.length > 0 && (
              <span className="num absolute end-1.5 top-1.5 grid min-w-4 place-items-center rounded-[2px] bg-accent px-1 text-[0.625rem] font-bold leading-4 text-accent-ink">{saved.ids.length}</span>
            )}
          </Link>
          <button type="button" className="grid size-11 place-items-center lg:hidden" aria-expanded={menu} aria-controls="mobile-nav" aria-label={menu ? "Close menu" : "Open menu"} onClick={() => setMenu((m) => !m)}>
            {menu ? <IconClose /> : <IconMenu />}
          </button>
        </div>
      </div>
      {menu && (
        <nav id="mobile-nav" aria-label="Main" className="border-t border-line bg-ground px-4 pb-6 pt-2 lg:hidden">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="display-narrow flex items-baseline justify-between border-b border-line-soft py-4 text-2xl">
              {n.label}
              {n.href === "/cars" && <span className="num text-base font-normal text-muted">{stockCount} cars</span>}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
