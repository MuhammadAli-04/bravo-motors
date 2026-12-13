"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Section titles marked [data-reveal] rise out of a soft blur the first time they scroll into view.
 * Everything is visible without this script; it only hides what is still below the fold, and only
 * when the visitor has not asked for reduced motion.
 */
export function Reveal() {
  const path = usePathname();
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const root = document.documentElement;
    const els = [...document.querySelectorAll<HTMLElement>("[data-reveal]:not(.is-in)")];
    // Anything already on screen counts as seen, so nothing above the fold ever blinks.
    for (const el of els) if (el.getBoundingClientRect().top < window.innerHeight * 0.92) el.classList.add("is-in");
    root.classList.add("reveal-on");
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
    }, { rootMargin: "0px 0px -8% 0px" });
    for (const el of els) if (!el.classList.contains("is-in")) io.observe(el);
    return () => io.disconnect();
  }, [path]);
  return null;
}
