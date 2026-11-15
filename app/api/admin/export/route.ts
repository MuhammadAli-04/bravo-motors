import Papa from "papaparse";
import { getActor } from "@/lib/auth";
import { repo } from "@/lib/data";

export async function GET() {
  if (!(await getActor())) return new Response("Sign in first", { status: 401 });
  const cars = await repo.listCars({ includeUnpublished: true });
  const csv = Papa.unparse(cars.map((c) => ({
    plate: c.stock_no, make: c.make, model: c.model, variant: c.variant, year: c.year, reg: c.reg, mileage: c.mileage, price: c.price, was_price: c.was_price ?? "",
    status: c.status, fuel: c.fuel, gearbox: c.transmission, body: c.body, drivetrain: c.drivetrain, engine: c.engine_label, engine_cc: c.engine_cc ?? "", power_bhp: c.power_bhp ?? "",
    colour: c.colour, seats: c.seats, doors: c.doors, owners: c.owners ?? "", mot_until: c.mot_until ?? "", ulez: c.ulez ? "yes" : "no", vat_qualifying: c.vat_qualifying ? "yes" : "no",
    featured: c.featured ? "yes" : "no", published: c.published ? "yes" : "no", tags: c.tags.join("|"), features: c.features.join("|"), url: `/cars/${c.slug}`,
  })));
  return new Response(csv, { headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="bravo-stock-${new Date().toISOString().slice(0, 10)}.csv"` } });
}
