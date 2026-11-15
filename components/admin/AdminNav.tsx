"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconClipboard, IconGrid, IconMail, IconPlus, IconSpark } from "@/components/ui/icons";

const ITEMS = [
  { href: "/admin", label: "Stock", icon: IconGrid },
  { href: "/admin/cars/new", label: "Add car", icon: IconPlus },
  { href: "/admin/leads", label: "Leads", icon: IconMail },
  { href: "/admin/insights", label: "Insights", icon: IconSpark },
  { href: "/admin/activity", label: "Activity", icon: IconClipboard },
];

export function AdminNav({ newLeads, part = "top" }: { newLeads: number; part?: "top" | "bottom" }) {
  const path = usePathname();
  const active = (h: string) => (h === "/admin" ? path === "/admin" : path.startsWith(h));
  if (part === "top") return (
      <nav aria-label="Admin" className="hidden items-center gap-1 md:flex">
        {ITEMS.map((i) => (
          <Link key={i.href} href={i.href} aria-current={active(i.href) ? "page" : undefined}
            className={`relative rounded-lg px-3 py-2 text-[0.9375rem] font-medium ${active(i.href) ? "bg-surface text-ink" : "text-ink-2 hover:text-ink"}`}>
            {i.label}
            {i.label === "Leads" && newLeads > 0 && <span className="num ms-1.5 rounded-full bg-danger px-1.5 text-[0.6875rem] font-bold text-white">{newLeads}</span>}
          </Link>
        ))}
      </nav>
  );
  return (
      <nav aria-label="Admin sections" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-bg/97 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden">
        {ITEMS.map((i) => {
          const I = i.icon;
          const add = i.label === "Add car";
          return (
            <Link key={i.href} href={i.href} aria-current={active(i.href) ? "page" : undefined}
              className={`relative flex h-16 flex-col items-center justify-center gap-1 text-[0.6875rem] font-semibold ${active(i.href) ? "text-ink" : "text-ink-2"}`}>
              <span className={add ? "grid size-10 place-items-center rounded-full bg-brand text-white shadow-[0_2px_8px_rgb(26_71_214/0.35)]" : ""}><I size={add ? 20 : 22} /></span>
              {!add && i.label}
              {i.label === "Leads" && newLeads > 0 && <span className="num absolute end-[22%] top-2 rounded-full bg-danger px-1.5 text-[0.625rem] text-white">{newLeads}</span>}
            </Link>
          );
        })}
      </nav>
  );
}
