"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { telLink, whatsappLink } from "@/lib/format";
import { IconPhone, IconSearch, IconWhatsApp } from "@/components/ui/icons";
import { openEnquiry } from "./events";

/** Sticky phone bar: Call / WhatsApp / Search on the landing page, Call / WhatsApp / Enquire elsewhere. Car pages carry their own. */
export function MobileBar({ phone, whatsapp }: { phone: string; whatsapp: string }) {
  const path = usePathname();
  if (path.startsWith("/cars/") || path.startsWith("/admin")) return null;
  const home = path === "/";
  return (
    <div className="pb-safe fixed inset-x-0 bottom-0 z-30 grid grid-cols-[1fr_1fr_1.25fr] gap-2 border-t border-line bg-bg/95 px-3 pt-2 backdrop-blur-md md:hidden">
      <a href={telLink(phone)} className="btn btn-secondary px-2 text-[0.875rem]"><IconPhone size={18} /> Call</a>
      <a href={whatsappLink(whatsapp, "Hello Bravo Motors, I have a question about your stock.")} className="btn btn-secondary px-2 text-[0.875rem]" target="_blank" rel="noopener">
        <IconWhatsApp size={18} className="text-[#128c4a]" /> WhatsApp
      </a>
      {home ? (
        <Link href="/cars" className="btn btn-primary px-2 text-[0.875rem]"><IconSearch size={18} /> Search cars</Link>
      ) : (
        <button type="button" onClick={() => openEnquiry(null)} className="btn btn-primary px-2 text-[0.875rem]">Enquire</button>
      )}
    </div>
  );
}
