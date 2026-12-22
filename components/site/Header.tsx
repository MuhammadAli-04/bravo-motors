"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Wordmark } from "@/components/ui/brand";
import { IconCommand, IconHeart, IconMenu, IconClose, IconSearch, IconPhone, IconArrow } from "@/components/ui/icons";
import { siteConfig } from "@/site.config";
import { useHydrated, useSaved } from "@/lib/client/store";
import { formatPhone, telLink } from "@/lib/format";
import { openPalette } from "./events";

const NAV = [
  { href: "/cars", label: "Used cars" },
  { href: "/sell", label: "Sell your car" },
  { href: "/finance", label: "Finance" },
  { href: "/visit", label: "Visit us" },
].filter((n) => siteConfig.finance.enabled || n.href !== "/finance");

/**
 * A floating white bar, inset from the page edges. At the top of the page it sits solid on
 * whatever is behind it; once the page scrolls it turns to frosted glass with a soft shadow.
 */
export function Header({ phone }: { phone: string }) {
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const path = usePathname();
  const hydrated = useHydrated();
  const saved = useSaved();
  const [isMac, setIsMac] = useState(false);

  useEffect(() => {
    setIsMac(/Mac|iPhone|iPad/.test(navigator.platform));
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => setMenu(false), [path]);
  useEffect(() => { document.body.style.overflow = menu ? "hidden" : ""; }, [menu]);

  const phoneLabel = formatPhone(phone);

  return (
    <header className="pointer-events-none sticky top-0 z-40 px-2 pt-2 md:px-4 md:pt-3 xl:px-8 [&>*]:pointer-events-auto">
      <div
        className={`mx-auto flex h-14 max-w-[75rem] items-center gap-3 rounded-[20px] border ps-4 pe-2 transition-[background-color,box-shadow,border-color] duration-500 md:h-16 md:rounded-[24px] md:ps-6 md:pe-2.5 lg:gap-6 ${
          scrolled || menu
            ? "border-white/60 bg-white/80 shadow-[var(--shadow-header)] backdrop-blur-xl backdrop-saturate-150"
            : "border-line bg-bg"
        }`}
      >
        <Link href="/" className="shrink-0 rounded-lg" aria-label="Bravo Motors, home">
          <Wordmark />
        </Link>
        <nav aria-label="Main" className="hidden flex-1 items-center justify-center gap-1 lg:flex">
          {NAV.map((n) => {
            const active = n.href === "/cars" ? path.startsWith("/cars") : path === n.href;
            return (
              <Link key={n.href} href={n.href} aria-current={active ? "page" : undefined}
                className="group relative rounded-full px-3.5 py-2 font-[family-name:var(--font-heading)] text-[0.9375rem] font-semibold tracking-[-0.01em] text-ink">
                <span className="relative">
                  {n.label}
                  <span aria-hidden className={`absolute inset-x-0 -bottom-1 h-[2px] origin-left rounded-full bg-ink transition-transform duration-300 ease-[var(--ease-out-expo)] ${active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"}`} />
                </span>
              </Link>
            );
          })}
        </nav>
        <div className="ms-auto flex items-center gap-1 lg:ms-0">
          <button type="button" onClick={openPalette}
            className="hidden h-11 items-center gap-2 rounded-full bg-surface ps-3.5 pe-2 text-[0.875rem] text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink md:flex">
            <IconSearch size={17} /> Search
            <kbd className="ms-2 hidden font-[inherit] items-center gap-0.5 rounded-full bg-bg px-2 py-0.5 text-[0.6875rem] font-semibold text-muted xl:inline-flex">
              {isMac ? <IconCommand size={11} /> : "Ctrl"} K
            </kbd>
          </button>
          <button type="button" onClick={openPalette} className="btn btn-icon md:hidden" aria-label="Search cars"><IconSearch /></button>
          {siteConfig.flags.savedAndCompare && <Link href="/saved" className="btn btn-icon relative" aria-label={`Saved cars${hydrated && saved.ids.length ? `, ${saved.ids.length}` : ""}`}>
            <IconHeart />
            {hydrated && saved.ids.length > 0 && (
              <span className="num absolute end-1 top-1 grid min-w-[1.125rem] place-items-center rounded-full bg-danger px-1 text-[0.625rem] font-bold leading-[1.125rem] text-white">{saved.ids.length}</span>
            )}
          </Link>}
          <a href={telLink(phone)} className="num hidden h-11 items-center rounded-full bg-surface px-4 text-[0.9375rem] font-medium text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink xl:inline-flex">
            {phoneLabel}
          </a>
          <Link href="/contact" className="btn btn-primary btn-sm ms-1 hidden h-11 sm:inline-flex">Contact us</Link>
          <button type="button" className="btn btn-icon lg:hidden" aria-expanded={menu} aria-controls="mobile-nav" aria-label={menu ? "Close menu" : "Open menu"} onClick={() => setMenu((m) => !m)}>
            {menu ? <IconClose /> : <IconMenu />}
          </button>
        </div>
      </div>
      {menu && (
        <nav id="mobile-nav" aria-label="Main" className="fixed inset-x-2 bottom-2 top-[4.5rem] overflow-y-auto rounded-[24px] border border-line bg-bg px-5 pb-8 pt-3 shadow-[var(--shadow-overlay)] md:inset-x-4 md:top-[5.5rem] lg:hidden">
          <ul>
            {NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="heading-sm flex min-h-16 items-center justify-between border-b border-line text-[1.5rem]">
                  {n.label}
                  <IconArrow size={20} className="text-muted" />
                </Link>
              </li>
            ))}
            {siteConfig.flags.savedAndCompare && <li><Link href="/saved" className="heading-sm flex min-h-16 items-center justify-between border-b border-line text-[1.5rem]">Saved cars <IconArrow size={20} className="text-muted" /></Link></li>}
            <li><Link href="/contact" className="heading-sm flex min-h-16 items-center justify-between border-b border-line text-[1.5rem]">Contact <IconArrow size={20} className="text-muted" /></Link></li>
          </ul>
          <a href={telLink(phone)} className="btn btn-primary btn-lg mt-6 w-full"><IconPhone size={18} /> Call {phoneLabel}</a>
        </nav>
      )}
    </header>
  );
}
