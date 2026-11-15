import { siteConfig } from "@/site.config";
import type { Settings } from "@/lib/types";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export const dayName = (i: number) => DAYS[i];

/** Current day/minute in the dealer's time zone. */
function londonNow(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: siteConfig.timeZone, weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(now);
  const wd = parts.find((p) => p.type === "weekday")!.value;
  const h = Number(parts.find((p) => p.type === "hour")!.value) % 24;
  const m = Number(parts.find((p) => p.type === "minute")!.value);
  return { day: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(wd), minutes: h * 60 + m };
}
const toMin = (s: string) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3, 5));

export function openState(hours: Settings["dealer"]["hours"], now = new Date()) {
  const { day, minutes } = londonNow(now);
  const today = hours[day];
  if (today && minutes >= toMin(today.open) && minutes < toMin(today.close)) {
    return { open: true, label: `Open now`, detail: `until ${today.close}` };
  }
  if (today && minutes < toMin(today.open)) return { open: false, label: "Closed now", detail: `Opens at ${today.open}` };
  for (let i = 1; i <= 7; i++) {
    const d = (day + i) % 7;
    const h = hours[d];
    if (h) return { open: false, label: "Closed now", detail: `Opens ${i === 1 ? "tomorrow" : dayName(d)} at ${h.open}` };
  }
  return { open: false, label: "Closed", detail: "" };
}

/** Monday-first rows for display. */
export const hoursRows = (hours: Settings["dealer"]["hours"]) =>
  [1, 2, 3, 4, 5, 6, 0].map((d) => ({ day: dayName(d), hours: hours[d] ? `${hours[d]!.open} to ${hours[d]!.close}` : "Closed", d }));
