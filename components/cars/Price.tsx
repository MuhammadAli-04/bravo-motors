import { formatMoney } from "@/lib/format";
import { displayPrice } from "@/lib/status";
import { monthlyEstimate } from "@/lib/finance";
import type { CarLite } from "@/lib/filters";
import { siteConfig } from "@/site.config";

export function Price({ car, size = "md", showMonthly = true, now }: { car: CarLite; size?: "sm" | "md" | "lg" | "xl"; showMonthly?: boolean; now?: number }) {
  const dp = displayPrice(car, now);
  const sold = car.status === "sold";
  const big = { sm: "text-lg", md: "text-[1.375rem]", lg: "text-3xl", xl: "text-4xl md:text-5xl" }[size];
  return (
    <div className="num leading-none">
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <span className={`display-narrow ${big} ${sold ? "text-muted line-through decoration-1" : "text-accent-deep"}`} style={{ fontStretch: "110%" }}>
          {formatMoney(dp.price)}
        </span>
        {dp.was && !sold && <s className="text-sm text-muted decoration-paper-2/60">{formatMoney(dp.was)}</s>}
      </div>
      {!sold && (dp.saving > 0 || showMonthly) && (
        <div className="mt-1.5 flex flex-wrap gap-x-3 text-[0.8125rem] text-muted">
          {dp.saving > 0 && <span className="font-semibold text-accent-deep">Save {formatMoney(dp.saving)}</span>}
          {showMonthly && siteConfig.finance.enabled && car.vat_qualifying === false && <span>From {formatMoney(monthlyEstimate(dp.price))}/mo*</span>}
          {showMonthly && car.vat_qualifying && <span>Plus VAT</span>}
        </div>
      )}
    </div>
  );
}
