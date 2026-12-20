import type { Settings } from "@/lib/types";
import { siteConfig } from "@/site.config";

export interface Location { name: string; addressLines: readonly string[]; geo: { lat: number; lng: number } }

/** Every place a customer can visit: the dealer address first, then siteConfig.extraLocations. */
export function locations(dealer: Settings["dealer"]): Location[] {
  return [{ name: dealer.city.split(",").pop()!.trim(), addressLines: dealer.addressLines, geo: dealer.geo }, ...siteConfig.extraLocations];
}

export const directionsLink = (l: Location) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(l.addressLines.join(", "))}`;
