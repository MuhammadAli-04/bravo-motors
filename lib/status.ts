import { siteConfig } from "@/site.config";
import type { Car } from "@/lib/types";

type C = Pick<
  Car,
  | "price" | "was_price" | "discount_starts_at" | "discount_ends_at" | "price_reduced_at"
  | "status" | "sold_at" | "added_at" | "pinned_new" | "featured" | "price_history"
>;

const DAY = 86_400_000;
const t = (iso: string | null) => (iso ? new Date(iso).getTime() : null);

/** A manual discount is live when was_price is set and "now" sits inside its optional window. */
export function isDiscountActive(c: Pick<C, "price" | "was_price" | "discount_starts_at" | "discount_ends_at">, now = Date.now()) {
  if (!c.was_price || c.was_price <= c.price) return false;
  const start = t(c.discount_starts_at);
  const end = t(c.discount_ends_at);
  if (start && now < start) return false;
  if (end && now > end) return false;
  return true;
}

/** A discount that exists but whose window has not opened yet. */
export function isDiscountScheduled(c: Pick<C, "price" | "was_price" | "discount_starts_at">, now = Date.now()) {
  const start = t(c.discount_starts_at);
  return !!c.was_price && c.was_price > c.price && !!start && now < start;
}

export interface DisplayPrice {
  /** What the buyer pays today. */
  price: number;
  /** Struck-through reference price, if any. */
  was: number | null;
  saving: number;
  kind: "discount" | "drop" | null;
}

/**
 * Resolves the price to show.
 *  - live discount  → price, with was_price struck through
 *  - discount set but outside its window → the regular (was) price, no badge
 *  - automatic price drop → price, with the previous price struck through
 */
export function displayPrice(c: C, now = Date.now()): DisplayPrice {
  if (c.was_price && c.was_price > c.price) {
    if (isDiscountActive(c, now)) return { price: c.price, was: c.was_price, saving: c.was_price - c.price, kind: "discount" };
    return { price: c.was_price, was: null, saving: 0, kind: null };
  }
  if (c.price_reduced_at) {
    const prev = previousPrice(c);
    if (prev && prev > c.price) return { price: c.price, was: prev, saving: prev - c.price, kind: "drop" };
  }
  return { price: c.price, was: null, saving: 0, kind: null };
}

/** The last higher price before the current one, from price history. */
export function previousPrice(c: Pick<C, "price" | "price_history">) {
  const h = [...c.price_history].sort((a, b) => a.at.localeCompare(b.at));
  for (let i = h.length - 1; i >= 0; i--) if (h[i].price > c.price) return h[i].price;
  return null;
}

export const effectivePrice = (c: C, now = Date.now()) => displayPrice(c, now).price;

export function isNewArrival(c: Pick<C, "added_at" | "pinned_new" | "status">, days: number = siteConfig.stock.newArrivalDays, now = Date.now()) {
  if (c.status === "sold") return false;
  return c.pinned_new || now - new Date(c.added_at).getTime() < days * DAY;
}

export function isJustLanded(c: Pick<C, "added_at" | "status" | "pinned_new">, now = Date.now()) {
  if (c.status === "sold") return false;
  return c.pinned_new || now - new Date(c.added_at).getTime() < siteConfig.stock.justLandedDays * DAY;
}

/** Sold cars stay in the main listing for N days, then live in the Recently sold archive. */
export function isInMainListing(c: Pick<C, "status" | "sold_at">, days: number = siteConfig.stock.soldVisibleDays, now = Date.now()) {
  if (c.status !== "sold") return true;
  const sold = t(c.sold_at);
  return !!sold && now - sold < days * DAY;
}

export const isForSale = (c: Pick<C, "status">) => c.status === "available" || c.status === "reserved" || c.status === "coming_soon";

export type BadgeKind = "sold" | "reserved" | "coming_soon" | "discounted" | "price_drop" | "new" | "featured";
export interface Badge {
  kind: BadgeKind;
  label: string;
}

/**
 * One consistent rule for every surface: at most `max` badges,
 * priority Sold > Reserved > Discounted > New.
 */
export function badgesFor(c: C, opts: { max?: number; newDays?: number; now?: number } = {}): Badge[] {
  const { max = 2, newDays = siteConfig.stock.newArrivalDays, now = Date.now() } = opts;
  const out: Badge[] = [];
  if (c.status === "sold") return [{ kind: "sold", label: "Sold" }];
  if (c.status === "reserved") out.push({ kind: "reserved", label: "Reserved" });
  if (c.status === "coming_soon") out.push({ kind: "coming_soon", label: "Coming soon" });
  const dp = displayPrice(c, now);
  if (dp.kind === "discount") out.push({ kind: "discounted", label: "Reduced" });
  else if (dp.kind === "drop") out.push({ kind: "price_drop", label: "Price drop" });
  if (c.status !== "coming_soon" && isNewArrival(c, newDays, now)) out.push({ kind: "new", label: "New in" });
  return out.slice(0, max);
}

/** System tags, derived from data. They sit beside the owner's free-form tags in filters. */
export function systemTags(c: C & Pick<Car, "mileage" | "year" | "ulez">, now = Date.now()): string[] {
  const out: string[] = [];
  if (isNewArrival(c, undefined, now)) out.push("new");
  const dp = displayPrice(c, now);
  if (dp.kind === "discount") out.push("discounted");
  if (dp.kind === "drop") out.push("price-drop");
  if (c.featured) out.push("featured");
  if (isLowMileage(c, now)) out.push("low-mileage");
  if (c.ulez) out.push("ulez");
  return out;
}

export function isLowMileage(c: Pick<Car, "mileage" | "year">, now = Date.now()) {
  const age = Math.max(1, new Date(now).getFullYear() - c.year);
  return c.mileage / age <= siteConfig.stock.lowMileagePerYear;
}

export function isNearlyNew(c: Pick<Car, "mileage" | "year">, now = Date.now()) {
  return new Date(now).getFullYear() - c.year <= siteConfig.stock.nearlyNewMaxAgeYears && c.mileage <= siteConfig.stock.nearlyNewMaxMileage;
}

export const SYSTEM_TAG_LABELS: Record<string, string> = {
  new: "New in",
  discounted: "Reduced",
  "price-drop": "Price drop",
  featured: "Featured",
  "low-mileage": "Low mileage",
  ulez: "ULEZ compliant",
};
