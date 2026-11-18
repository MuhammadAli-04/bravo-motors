"use client";
import Link from "next/link";
import { useCompare, useHydrated } from "@/lib/client/store";
import { useAllCars } from "@/components/site/SiteData";
import { CompareTable } from "./CompareTable";
import { siteConfig } from "@/site.config";

export function CompareView() {
  const hydrated = useHydrated();
  const compare = useCompare();
  const all = useAllCars();
  const cars = compare.ids.map((id) => all.find((c) => c.id === id)).filter(Boolean) as typeof all;
  if (!hydrated) return <div className="skeleton mt-8 h-96" />;
  if (cars.length < 2)
    return (
      <div className="mt-8 max-w-lg rounded-[20px] bg-surface p-6">
        <h2 className="heading-sm text-2xl">{cars.length ? "Pick one more car." : "Nothing to compare yet."}</h2>
        <p className="mt-2 text-ink-2">Tick “Compare” on up to three cars in the stock list. They line up here, spec by spec, with the better figure in each row picked out.</p>
        <Link href="/cars" className="btn btn-primary mt-5">Go to the stock</Link>
      </div>
    );
  return (
    <div className="mt-8">
      <CompareTable cars={cars} onRemove={compare.toggle} />
      <div className="mt-6 flex gap-3"><button type="button" onClick={compare.clear} className="btn btn-secondary">Clear comparison</button></div>
      {siteConfig.finance.enabled && <p className="mt-6 text-[0.75rem] text-muted">*Monthly figures are illustrations only and are not an offer of finance.</p>}
    </div>
  );
}
