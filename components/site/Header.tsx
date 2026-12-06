"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Wordmark } from "@/components/ui/brand";
import { IconCommand, IconHeart, IconMenu, IconClose, IconSearch, IconPhone } from "@/components/ui/icons";
import { siteConfig } from "@/site.config";
import { useHydrated, useSaved } from "@/lib/client/store";
import { telLink } from "@/lib/format";
import { openPalette } from "./events";

const NAV = [
  { href: "/cars", label: "Used cars" },
  { href: "/sell", label: "Sell your car" },
  { href: "/finance", label: "Finance" },
  { href: "/sold", label: "Recently sold" },
  { href: "/visit", label: "Visit us" },
  { href: "/contact", label: "Contact" },
].filter((n) => siteConfig.finance.enabled || n.href !== "/finance");

export function Header({ stockCount, phone }: { stockCount: number; phone: string }) {
  const [condensed, setCondensed] = useState(false);
  const [menu, setMenu] = useState(false);
  const path = usePathname();
  const hydrated = useHydrated();
  const saved = useSaved();
  const [isMac, setIsMac] = useState(false);

  useEffect(() => {
    setIsMac(/Mac|iPhone|iPad/.test(navigator.platform));
    const on = () => setCondensed(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => setMenu(false), [path]);
  useEffect(() => { document.body.style.overflow = menu ? "hidden" : ""; }, [menu]);

  return (
    <header className={`sticky top-0 z-40 bg-bg transition-shadow duration-300 ${condensed || menu ? "shadow-[var(--shadow-header)]" : "shadow-[0_1px_0_var(--color-line)]"}`}>
      <div className="wrap flex h-16 items-center gap-4 md:h-[4.25rem] lg:gap-8">
        <Link href="/" className="shrink-0 rounded-lg" aria-label="Bravo Motors, home">
          <Wordmark />
        </Link>
        <nav aria-label="Main" className="hidden flex-1 items-center gap-0.5 lg:flex">
          {NAV.map((n) => {
            const active = n.href === "/cars" ? path.startsWith("/cars") : path === n.href;
            return (
              <Link key={n.href} href={n.href} aria-current={active ? "page" : undefined}
                className={`relative rounded-lg px-3 py-2 text-[0.9375rem] font-medium transition-colors hover:bg-surface ${active ? "bg-surface text-ink" : "text-ink-2 hover:text-ink"}`}>
                {n.label}
                {n.href === "/cars" && <span className="num ms-1.5 rounded-full bg-surface px-1.5 py-0.5 text-[0.75rem] font-semibold text-ink-2">{stockCount}</span>}
              </Link>
            );
          })}
        </nav>
        <div className="ms-auto flex items-center gap-1 lg:ms-0">
          <button type="button" onClick={openPalette}
            className="hidden h-10 items-center gap-2.5 rounded-full bg-surface ps-3.5 pe-2 text-[0.875rem] text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink md:flex">
            <IconSearch size={17} /> Search cars
            <kbd className="ms-3 hidden items-center gap-0.5 lg:inline-flex rounded-md bg-bg px-1.5 py-0.5 text-[0.6875rem] font-semibold text-muted shadow-[0_0_0_1px_var(--color-line)]">
              {isMac ? <IconCommand size={11} /> : "Ctrl"} K
            </kbd>
          </button>
          <button type="button" onClick={openPalette} className="btn btn-icon md:hidden" aria-label="Search cars"><IconSearch /></button>
          <Link href="/saved" className="btn btn-icon relative" aria-label={`Saved cars${hydrated && saved.ids.length ? `, ${saved.ids.length}` : ""}`}>
            <IconHeart />
            {hydrated && saved.ids.length > 0 && (
              <span className="num absolute end-1 top-1 grid min-w-[1.125rem] place-items-center rounded-full bg-danger px-1 text-[0.625rem] font-bold leading-[1.125rem] text-white">{saved.ids.length}</span>
            )}
          </Link>
          <a href={telLink(phone)} className="num hidden items-center gap-2 rounded-full ps-2 pe-1 text-[0.9375rem] font-semibold text-ink hover:text-brand xl:flex">
            <span className="grid size-9 place-items-center rounded-full bg-brand-soft text-brand"><IconPhone size={17} /></span>{phone.replace("+44 ", "0")}
          </a>
          <button type="button" className="btn btn-icon lg:hidden" aria-expanded={menu} aria-controls="mobile-nav" aria-label={menu ? "Close menu" : "Open menu"} onClick={() => setMenu((m) => !m)}>
            {menu ? <IconClose /> : <IconMenu />}
          </button>
        </div>
      </div>
      {menu && (
        <nav id="mobile-nav" aria-label="Main" className="h-[calc(100dvh-4rem)] overflow-y-auto border-t border-line bg-bg px-5 pb-10 pt-2 lg:hidden">
          <ul>
            {NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="heading-sm flex min-h-14 items-center justify-between border-b border-line text-[1.375rem]">
                  {n.label}
                  {n.href === "/cars" && <span className="num text-[0.9375rem] font-medium text-muted">{stockCount} cars</span>}
                </Link>
              </li>
            ))}
            <li><Link href="/saved" className="heading-sm flex min-h-14 items-center border-b border-line text-[1.375rem]">Saved cars</Link></li>
          </ul>
          <a href={telLink(phone)} className="btn btn-primary btn-lg mt-6 w-full"><IconPhone size={18} /> Call {phone.replace("+44 ", "0")}</a>
        </nav>
      )}
    </header>
  );
}
