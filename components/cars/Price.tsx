import { formatMoney } from "@/lib/format";
import { displayPrice } from "@/lib/status";
import { monthlyEstimate } from "@/lib/finance";
import type { CarLite } from "@/lib/filters";
import { siteConfig } from "@/site.config";

/** Price block: price (ink, heavy, tabular), monthly under it, was-price and saving when reduced. */
export function Price({ car, size = "md", showMonthly = true, now, align = "start" }: { car: CarLite; size?: "sm" | "md" | "lg" | "xl"; showMonthly?: boolean; now?: number; align?: "start" | "end" }) {
  const dp = displayPrice(car, now);
  const sold = car.status === "sold";
  const big = { sm: "text-[1.0625rem]", md: "text-[1.375rem]", lg: "text-[1.75rem]", xl: "text-[2.25rem] md:text-[2.75rem]" }[size];
  return (
    <div className={`num leading-none ${align === "end" ? "text-end" : ""}`}>
      {dp.was && !sold && (
        <p className={`mb-1 flex items-baseline gap-2 text-[0.8125rem] ${align === "end" ? "justify-end" : ""}`}>
          <s className="text-muted decoration-danger/70">{formatMoney(dp.was)}</s>
          <span className="font-semibold text-success">Save {formatMoney(dp.saving)}</span>
        </p>
      )}
      <p className={`heading ${big} tracking-[-0.02em] ${sold ? "text-muted" : "text-ink"}`}>
        {formatMoney(dp.price)}
      </p>
      {sold && <p className="mt-1.5 text-[0.8125rem] text-muted">Sold at this price</p>}
      {!sold && showMonthly && !siteConfig.finance.enabled && car.vat_qualifying && <p className="mt-1.5 text-[0.8125rem] text-muted">Plus VAT</p>}
      {!sold && showMonthly && siteConfig.finance.enabled && (
        <p className="mt-1.5 text-[0.8125rem] text-muted">
          {car.vat_qualifying ? "Plus VAT · " : ""}or <span className="font-semibold text-ink-2">{formatMoney(monthlyEstimate(dp.price))}</span>/mo*
        </p>
      )}
    </div>
  );
}
