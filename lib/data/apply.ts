import type { Car } from "@/lib/types";
import type { CarPatch } from "./repo";

/**
 * Business rules applied on every car write, in both stores:
 *  - lowering the price records price history and sets price_reduced_at
 *  - marking Sold stamps sold_at; leaving Sold clears it
 *  - any status change stamps status_changed_at
 */
export function applyCarRules(before: Car | null, patch: CarPatch, nowIso = new Date().toISOString()): CarPatch & { price_history?: Car["price_history"] } {
  const out: CarPatch & { price_history?: Car["price_history"] } = { ...patch, updated_at: nowIso };
  if (!before) return out;

  if (patch.status && patch.status !== before.status) {
    out.status_changed_at = nowIso;
    out.sold_at = patch.status === "sold" ? nowIso : null;
  }

  if (patch.price != null && patch.price !== before.price) {
    out.price_history = [...before.price_history, { price: patch.price, at: nowIso }];
    const isManualDiscount = (patch.was_price ?? before.was_price) != null;
    if (patch.price < before.price && !isManualDiscount) out.price_reduced_at = nowIso;
    if (patch.price > before.price) out.price_reduced_at = null;
  }
  return out;
}
