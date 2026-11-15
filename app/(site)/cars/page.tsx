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
    <div className="mx-auto max-w-[90rem] px-4 pt-28 sm:px-6 lg:px-10" aria-busy="true" aria-label="Loading stock">
      <div className="skeleton h-14 w-64" />
      <div className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => <div key={i}><div className="skeleton aspect-[3/2]" /><div className="skeleton mt-3 h-5 w-2/3" /><div className="skeleton mt-2 h-4 w-1/2" /></div>)}
      </div>
    </div>
  );
}
