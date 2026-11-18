"use client";
import Image from "next/image";
import Link from "next/link";
import { carTitle, formatDistance, formatMoney, formatDate } from "@/lib/format";
import { displayPrice } from "@/lib/status";
import { monthlyEstimate } from "@/lib/finance";
import { LABELS } from "@/lib/types";
import type { CarLite } from "@/lib/filters";
import { IconClose } from "@/components/ui/icons";
import { PlateNo } from "@/components/ui/brand";
import { siteConfig } from "@/site.config";

type Row = [string, (c: CarLite) => string | number, ("min" | "max")?];
const ALL_ROWS: Row[] = [
  ["Price", (c) => displayPrice(c).price, "min"],
  ["From / month*", (c) => Math.round(monthlyEstimate(displayPrice(c).price)), "min"],
  ["Year", (c) => c.year, "max"],
  ["Mileage", (c) => c.mileage, "min"],
  ["Fuel", (c) => LABELS.fuel[c.fuel]],
  ["Gearbox", (c) => LABELS.transmission[c.transmission]],
  ["Engine", (c) => c.engine_label],
  ["Power", (c) => c.power_bhp ?? 0, "max"],
  ["Body", (c) => LABELS.body[c.body]],
  ["Drive", (c) => LABELS.drivetrain[c.drivetrain]],
  ["Seats", (c) => c.seats, "max"],
  ["Owners", (c) => c.owners ?? "Not recorded", "min"],
  ["Colour", (c) => c.colour],
  ["MOT until", (c) => (c.mot_until ? formatDate(c.mot_until, { month: "short", year: "numeric" }) : "—")],
  ["ULEZ", (c) => (c.ulez ? "Compliant" : "No")],
];
const ROWS = ALL_ROWS.filter((r) => siteConfig.finance.enabled || r[0] !== "From / month*");
const fmt = (label: string, v: string | number) =>
  typeof v !== "number" ? v : label === "Price" || label.startsWith("From") ? formatMoney(v) : label === "Mileage" ? formatDistance(v) : label === "Power" ? (v ? `${v} bhp` : "—") : String(v);

export function CompareTable({ cars, onRemove }: { cars: CarLite[]; onRemove?: (id: string) => void }) {
  const best = (r: Row) => {
    if (!r[2] || cars.length < 2) return null;
    const vals = cars.map((c) => r[1](c)).filter((v): v is number => typeof v === "number" && v > 0);
    if (!vals.length) return null;
    return r[2] === "min" ? Math.min(...vals) : Math.max(...vals);
  };
  return (
    <div className="overflow-x-auto" data-lenis-prevent>
      <table className="num w-full min-w-[36rem] border-collapse text-[0.9375rem]">
        <caption className="sr-only">Side-by-side comparison of {cars.length} cars</caption>
        <thead>
          <tr>
            <th scope="col" className="w-36 text-start align-bottom"><span className="sr-only">Spec</span></th>
            {cars.map((c) => (
              <th key={c.id} scope="col" className="px-3 pb-3 text-start align-top font-normal">
                <div className={`relative aspect-[3/2] overflow-hidden bg-ground-2 ${c.status === "sold" ? "is-sold" : ""}`}>
                  {c.images[0] && <Image src={c.images[0].url} alt={c.images[0].alt} fill sizes="300px" className="object-cover" />}
                  {onRemove && (
                    <button type="button" onClick={() => onRemove(c.id)} className="absolute end-1.5 top-1.5 grid size-9 place-items-center rounded-[2px] bg-ground/85 text-paper" aria-label={`Remove ${carTitle(c)} from compare`}>
                      <IconClose size={16} />
                    </button>
                  )}
                </div>
                <div className="mt-2.5"><PlateNo n={c.stock_no} /></div>
                <Link href={`/cars/${c.slug}`} className="display-narrow mt-2 block text-lg hover:underline">{carTitle(c)}</Link>
                <p className="text-[0.8125rem] text-muted">{c.variant}</p>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ROWS.map((r) => {
            const b = best(r);
            return (
              <tr key={r[0]} className="border-t border-line">
                <th scope="row" className="spec-label py-2.5 pe-3 text-start align-top">{r[0]}</th>
                {cars.map((c) => {
                  const v = r[1](c);
                  const isBest = b != null && v === b;
                  return (
                    <td key={c.id} className={`px-3 py-2.5 align-top ${isBest ? (r[0] === "Price" ? "font-semibold text-accent-deep" : "font-semibold text-paper") : "text-paper-2"}`}>
                      {fmt(r[0], v)}
                      {isBest && <span className="sr-only"> (best)</span>}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
