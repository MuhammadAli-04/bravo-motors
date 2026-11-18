"use client";
import { IconWhatsApp } from "@/components/ui/icons";
import { openEnquiry, type EnquiryCar } from "@/components/site/events";

/** Phone-only sticky bar on a car page: price on the left, the two actions people actually take. */
export function MobileCarBar({ price, sold, car, whatsapp }: { price: string; sold: boolean; car: EnquiryCar; whatsapp: string }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-2 border-t border-line bg-ground/95 px-3 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur-md lg:hidden">
      <p className={`display-narrow num me-auto text-xl ${sold ? "text-muted" : "text-accent-deep"}`} style={{ fontStretch: "110%" }}>{price}</p>
      {sold ? (
        <button type="button" className="btn-plate min-h-12 px-4 text-[0.875rem]" onClick={() => openEnquiry(car, "similar")}>Find me a similar car</button>
      ) : (
        <>
          <a href={whatsapp} target="_blank" rel="noopener" className="btn-line min-h-12 px-3" aria-label="WhatsApp about this car"><IconWhatsApp size={20} /></a>
          <button type="button" className="btn-plate min-h-12 px-5 text-[0.875rem]" onClick={() => openEnquiry(car)}>Enquire</button>
        </>
      )}
    </div>
  );
}
