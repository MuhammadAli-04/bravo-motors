"use client";
import { telLink } from "@/lib/format";
import { IconPhone, IconWhatsApp } from "@/components/ui/icons";
import { openEnquiry, type EnquiryCar } from "@/components/site/events";

/** Phone-only sticky bar on a car page: Call, WhatsApp and Enquire, with the price kept in view. */
export function MobileCarBar({ price, sold, car, whatsapp, phone }: { price: string; sold: boolean; car: EnquiryCar; whatsapp: string; phone: string }) {
  return (
    <div className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-line bg-bg/95 px-3 pt-2 backdrop-blur-md lg:hidden">
      <div className="flex items-center gap-2">
        <div className="me-auto min-w-0 ps-1">
          <p className="truncate text-[0.75rem] text-muted">{car.make} {car.model}</p>
          <p className={`heading num text-[1.125rem] leading-tight ${sold ? "text-muted" : ""}`}>{sold ? "Sold" : price}</p>
        </div>
        {sold ? (
          <button type="button" className="btn btn-primary" onClick={() => openEnquiry(car, "similar")}>Find me one like this</button>
        ) : (
          <>
            <a href={telLink(phone)} className="btn btn-secondary w-12 px-0" aria-label="Call about this car"><IconPhone size={19} /></a>
            <a href={whatsapp} target="_blank" rel="noopener" className="btn btn-secondary w-12 px-0" aria-label="WhatsApp about this car"><IconWhatsApp size={20} className="text-[#128c4a]" /></a>
            <button type="button" className="btn btn-primary px-5" onClick={() => openEnquiry(car)}>Enquire</button>
          </>
        )}
      </div>
    </div>
  );
}
