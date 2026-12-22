import { siteConfig } from "@/site.config";
import { LABELS, type Car } from "@/lib/types";

const money = new Intl.NumberFormat(siteConfig.locale, {
  style: "currency",
  currency: siteConfig.currency,
  maximumFractionDigits: 0,
});
const num = new Intl.NumberFormat(siteConfig.locale);

export const formatMoney = (n: number) => money.format(Math.round(n));
export const formatNumber = (n: number) => num.format(Math.round(n));
export const formatDistance = (n: number) => `${num.format(n)} ${siteConfig.distanceUnit}`;
export const distanceShort = siteConfig.distanceUnit === "miles" ? "mi" : "km";

/** "Plate 014": the catalogue number every car carries. */
export const plateNo = (n: number) => String(n).padStart(3, "0");

export const carTitle = (c: Pick<Car, "year" | "make" | "model">) => `${c.year} ${c.make} ${c.model}`;
export const carFullTitle = (c: Pick<Car, "year" | "make" | "model" | "variant">) =>
  `${c.year} ${c.make} ${c.model} ${c.variant}`.trim();

export const engineLitres = (cc: number | null) => (cc ? (Math.round(cc / 100) / 10).toFixed(1) : null);

export const specLine = (c: Pick<Car, "engine_label" | "variant">) =>
  [c.engine_label, c.variant].filter(Boolean).join(" / ");

export const keyFacts = (c: Pick<Car, "year" | "mileage" | "fuel" | "transmission">) => [
  String(c.year),
  formatDistance(c.mileage),
  LABELS.fuel[c.fuel],
  LABELS.transmission[c.transmission],
];

export function formatDate(iso: string | null, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" }) {
  if (!iso) return "Not recorded";
  return new Intl.DateTimeFormat(siteConfig.locale, { timeZone: siteConfig.timeZone, ...opts }).format(new Date(iso));
}

export function daysSince(iso: string, now = Date.now()) {
  return Math.floor((now - new Date(iso).getTime()) / 86_400_000);
}

export function relativeDays(iso: string, now = Date.now()) {
  const d = daysSince(iso, now);
  if (d <= 0) return "today";
  if (d === 1) return "yesterday";
  if (d < 30) return `${d} days ago`;
  const m = Math.floor(d / 30);
  return m === 1 ? "a month ago" : `${m} months ago`;
}

/** Only the last 6 characters of a VIN are ever shown publicly. */
export const partialVin = (vin: string | null) => (vin ? `…${vin.slice(-6)}` : "On request");

export function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function carSlug(c: Pick<Car, "year" | "make" | "model" | "variant">, suffix: number | string) {
  return `${slugify(`${c.year} ${c.make} ${c.model} ${c.variant}`)}-${suffix}`;
}

export const absoluteUrl = (path = "/") => new URL(path, siteConfig.url).toString();

export function whatsappLink(number: string, text: string) {
  return `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
}
/** The number as shown on the site: "+44 20 8508 8376" becomes "0208 508 8376". Links keep the stored form (telLink). */
export function formatPhone(phone: string) {
  const digits = phone.replace(/^\s*(\+|00)44\s*(\(0\))?/, "0").replace(/\D/g, "");
  return /^02\d{9}$/.test(digits) ? `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}` : phone.replace("+44 ", "0");
}
export const telLink = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;
export const mailLink = (email: string, subject: string, body: string) => `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replace(/\n/g, "\r\n"))}`;
