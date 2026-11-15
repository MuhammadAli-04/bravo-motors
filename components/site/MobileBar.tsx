"use client";
import { usePathname } from "next/navigation";
import { telLink, whatsappLink } from "@/lib/format";
import { IconPhone, IconWhatsApp } from "@/components/ui/icons";
import { openEnquiry } from "./events";

/** Sticky Call / WhatsApp / Enquire bar on phones. Hidden on car pages, which carry their own. */
export function MobileBar({ phone, whatsapp }: { phone: string; whatsapp: string }) {
  const path = usePathname();
  if (path.startsWith("/cars/")) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-[1fr_1fr_1.3fr] gap-1.5 border-t border-line bg-ground/95 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur-md md:hidden">
      <a href={telLink(phone)} className="btn-line min-h-12 gap-2 px-2 text-[0.875rem]"><IconPhone size={18} /> Call</a>
      <a href={whatsappLink(whatsapp, "Hello Bravo Motors, I have a question about your stock.")} className="btn-line min-h-12 gap-2 px-2 text-[0.875rem]" target="_blank" rel="noopener">
        <IconWhatsApp size={18} /> WhatsApp
      </a>
      <button type="button" onClick={() => openEnquiry(null)} className="btn-plate min-h-12 px-2 text-[0.875rem]">Enquire</button>
    </div>
  );
}
