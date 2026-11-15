import { Suspense } from "react";
import type { Metadata } from "next";
import { getListing, repo } from "@/lib/data";
import { buildFacets } from "@/lib/filters";
import { Inventory } from "@/components/cars/Inventory";

export const metadata: Metadata = {
  title: "Used cars in stock",
  description: "Every car on the Bravo Motors forecourt, with price, mileage and history. Filter by make, body, fuel, price and more.",
  alternates: { canonical: "/cars" },
};

export default async function CarsPage() {
  const [{ cars }, tags] = await Promise.all([getListing(), repo.listTags()]);
  const facets = buildFacets(cars, Object.fromEntries(tags.map((t) => [t.slug, t.label])));
  return (
    <Suspense fallback={<InventorySkeleton />}>
      <Inventory cars={cars} facets={facets} />
    </Suspense>
  );
}

function InventorySkeleton() {
  return (
    <div className="wrap pt-10" aria-busy="true" aria-label="Loading stock">
      <div className="skeleton h-12 w-56" />
      <div className="mt-6 flex gap-2">{Array.from({ length: 6 }, (_, i) => <div key={i} className="skeleton h-10 w-28 rounded-full" />)}</div>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3 lg:ms-[18.5rem]">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="overflow-hidden rounded-[14px] border border-line">
            <div className="skeleton aspect-[4/3] rounded-none" />
            <div className="space-y-2.5 p-4"><div className="skeleton h-5 w-2/3" /><div className="skeleton h-4 w-1/2" /><div className="skeleton h-7 w-1/3" /></div>
          </div>
        ))}
      </div>
    </div>
  );
}
