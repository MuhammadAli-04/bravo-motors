"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { telLink } from "@/lib/format";
import { IconPhone, IconSearch } from "@/components/ui/icons";
import { openEnquiry } from "./events";

/** Sticky phone bar: Call / Search on the landing page, Call / Enquire elsewhere. Car pages carry their own. */
export function MobileBar({ phone }: { phone: string }) {
  const path = usePathname();
  if (path.startsWith("/cars/") || path.startsWith("/admin")) return null;
  const home = path === "/";
  return (
    <div className="pb-safe fixed inset-x-0 bottom-0 z-30 grid grid-cols-[1fr_1.25fr] gap-2 border-t border-line bg-bg/95 px-3 pt-2 backdrop-blur-md md:hidden">
      <a href={telLink(phone)} className="btn btn-secondary px-2 text-[0.875rem]"><IconPhone size={18} /> Call</a>
      {home ? (
        <Link href="/cars" className="btn btn-primary px-2 text-[0.875rem]"><IconSearch size={18} /> Search cars</Link>
      ) : (
        <button type="button" onClick={() => openEnquiry(null)} className="btn btn-primary px-2 text-[0.875rem]">Enquire</button>
      )}
    </div>
  );
}
