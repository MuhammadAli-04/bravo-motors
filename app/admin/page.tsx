import Link from "next/link";
import { requireActor } from "@/lib/auth";
import { repo } from "@/lib/data";
import { StockTable } from "@/components/admin/StockTable";
import { CsvImport } from "@/components/admin/CsvImport";

export default async function AdminHome() {
  await requireActor();
  const [cars, leads] = await Promise.all([repo.listCars({ includeUnpublished: true }), repo.listLeads()]);
  const rows = [...cars].sort((a, b) => b.added_at.localeCompare(a.added_at)).map((c) => ({
    id: c.id, slug: c.slug, stock_no: c.stock_no, make: c.make, model: c.model, variant: c.variant, year: c.year, mileage: c.mileage, price: c.price, was_price: c.was_price,
    status: c.status, featured: c.featured, published: c.published, added_at: c.added_at, view_count: c.view_count, save_count: c.save_count, price_reduced_at: c.price_reduced_at,
    price_history: c.price_history, discount_starts_at: c.discount_starts_at, discount_ends_at: c.discount_ends_at, sold_at: c.sold_at, pinned_new: c.pinned_new, image: c.images[0]?.url ?? null,
  }));
  const newLeads = leads.filter((l) => l.status === "new").length;
  return (
    <main className="mx-auto max-w-6xl px-4 py-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="heading text-3xl md:text-4xl">Stock</h1>
        {newLeads > 0 && <Link href="/admin/leads" className="text-[0.9375rem] font-semibold underline underline-offset-4">{newLeads} new lead{newLeads > 1 ? "s" : ""} waiting</Link>}
      </div>
      <p className="mt-1 text-ink-2">Tap a button to change a car. The public site updates straight away.</p>
      <div className="mt-5"><StockTable rows={rows} /></div>
      <details className="mt-10 border-t border-line pt-4">
        <summary className="cursor-pointer font-semibold">Import or export a spreadsheet</summary>
        <div className="mt-4 grid gap-6 md:grid-cols-2">
          <CsvImport />
          <div>
            <p className="text-[0.9375rem] text-ink-2">Download every car as a CSV you can open in Excel or Google Sheets.</p>
            <a href="/api/admin/export" className="btn btn-secondary mt-3">Download stock.csv</a>
          </div>
        </div>
      </details>
    </main>
  );
}
