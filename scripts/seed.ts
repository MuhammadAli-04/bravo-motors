/**
 * Loads the demo stock into Supabase so the site has cars on day one.
 *
 *   npm run seed            adds the demo cars, tags and default settings (stops if cars already exist)
 *   npm run seed -- --reset deletes every car first, then adds the demo cars
 *
 * Needs NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local, and the
 * migrations in supabase/migrations run first. Demo leads are not copied.
 */
import { existsSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { seedCars, seedTags } from "@/seed/cars";
import { carSlug } from "@/lib/format";
import { defaultSettings } from "@/lib/data/demo";

for (const f of [".env.local", ".env"]) if (existsSync(f)) process.loadEnvFile(f);

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local first.");
  process.exit(1);
}
const db = createClient(url, key, { auth: { persistSession: false } });
const reset = process.argv.includes("--reset");

function check<T>(what: string, r: { data: T; error: { message: string } | null }): NonNullable<T> {
  if (r.error) {
    console.error(`${what} failed: ${r.error.message}`);
    process.exit(1);
  }
  return r.data as NonNullable<T>;
}

async function main() {
  const { count, error } = await db.from("cars").select("id", { count: "exact", head: true });
  if (error) {
    console.error(`Reading the cars table failed: ${error.message}. Have you run the SQL in supabase/migrations?`);
    process.exit(1);
  }
  if ((count ?? 0) > 0 && !reset) {
    console.log(`The cars table already has ${count} cars. Run "npm run seed -- --reset" to replace them with the demo stock.`);
    return;
  }
  if (reset) {
    check("Deleting cars", await db.from("cars").delete().not("id", "is", null));
    console.log("Deleted existing cars.");
  }

  check("Adding tags", await db.from("tags").upsert(seedTags, { onConflict: "slug" }));

  const settings = await db.from("settings").select("key").eq("key", "site").maybeSingle();
  if (!settings.data) check("Adding settings", await db.from("settings").insert({ key: "site", value: defaultSettings() }));

  // In stock-number order, so the database sequence hands out the same numbers as the demo.
  for (const car of [...seedCars].sort((a, b) => a.stock_no - b.stock_no)) {
    const mk = check("Adding a make", await db.from("makes").upsert({ name: car.make }, { onConflict: "name" }).select("id").single());
    const md = check("Adding a model", await db.from("models").upsert({ make_id: mk.id, name: car.model }, { onConflict: "make_id,name" }).select("id").single());

    const row = {
      make_id: mk.id, model_id: md.id, slug: `draft-${crypto.randomUUID()}`,
      variant: car.variant, year: car.year, registration_date: car.registration_date, reg: car.reg, vin: car.vin,
      mileage: car.mileage, fuel: car.fuel, transmission: car.transmission, body: car.body, drivetrain: car.drivetrain,
      engine_cc: car.engine_cc, engine_label: car.engine_label, power_bhp: car.power_bhp, colour: car.colour,
      seats: car.seats, doors: car.doors, owners: car.owners, mot_until: car.mot_until, ulez: car.ulez, vat_qualifying: car.vat_qualifying,
      price: car.price, was_price: car.was_price, discount_starts_at: car.discount_starts_at, discount_ends_at: car.discount_ends_at,
      price_reduced_at: car.price_reduced_at, status: car.status, status_changed_at: car.status_changed_at, sold_at: car.sold_at,
      featured: car.featured, pinned_new: car.pinned_new, description: car.description, features: car.features,
      service_history: car.service_history, video_url: car.video_url, spin_frames: car.spin_frames, published: car.published,
      added_at: car.added_at, view_count: car.view_count, save_count: car.save_count,
      condition: car.condition?.length ? car.condition : null, keys: car.keys ?? null,
    };
    const ins = check(`Adding ${car.make} ${car.model}`, await db.from("cars").insert(row).select("id, stock_no").single());
    check("Setting the link", await db.from("cars").update({ slug: carSlug(car, 4820 + ins.stock_no) }).eq("id", ins.id));

    // The insert trigger logged one price; replace it with the demo's own history (price drops).
    check("Clearing price history", await db.from("price_history").delete().eq("car_id", ins.id));
    if (car.price_history.length) check("Adding price history", await db.from("price_history").insert(car.price_history.map((p) => ({ car_id: ins.id, price: p.price, at: p.at }))));

    if (car.images.length) {
      check("Adding photos", await db.from("car_images").insert(car.images.map((im, i) => ({
        car_id: ins.id, url: im.url, alt: im.alt, width: im.width, height: im.height, position: i, focus: im.focus ?? null, credit: im.credit ?? null,
      }))));
    }
    if (car.tags.length) check("Adding tags to the car", await db.from("car_tags").insert(car.tags.map((tag) => ({ car_id: ins.id, tag }))));
    console.log(`  ${String(ins.stock_no).padStart(3, " ")}  ${car.year} ${car.make} ${car.model}`);
  }
  console.log(`Done: ${seedCars.length} demo cars in Supabase.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
