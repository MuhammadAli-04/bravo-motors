import { carSlug } from "@/lib/format";
import type { Actor, AuditEntry, Car, CarImage, Lead, Settings, Tag } from "@/lib/types";
import { CAR_BUCKET, LEAD_BUCKET, db } from "@/lib/supabase/server";
import { defaultSettings } from "./demo";
import { STATUS_FIELDS, type CarInput, type CarPatch, type Repo } from "./repo";

/**
 * Supabase store. Same behaviour as the demo store (lib/data/demo.ts):
 *  - price history, price_reduced_at, status_changed_at and sold_at are stamped by the
 *    database trigger cars_before_update (supabase/migrations/0001_schema.sql)
 *  - every admin change writes an audit_log row, so Undo and Activity work the same
 * Runs with the service role key on the server only (lib/supabase/server.ts).
 */

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SETTINGS_KEY = "site";
const SIGNED_URL_SECONDS = 60 * 60;

/** Columns of public.cars that map 1:1 to Car fields. */
const CAR_COLUMNS = [
  "variant", "year", "registration_date", "reg", "vin", "mileage", "fuel", "transmission", "body", "drivetrain",
  "engine_cc", "engine_label", "power_bhp", "colour", "seats", "doors", "owners", "mot_until", "ulez", "vat_qualifying",
  "price", "was_price", "discount_starts_at", "discount_ends_at", "status", "featured", "pinned_new", "description",
  "features", "service_history", "video_url", "spin_frames", "published", "condition", "keys",
] as const;

function fail(what: string, error: { message: string } | null): never {
  throw new Error(`Supabase: ${what} failed${error ? `: ${error.message}` : ""}`);
}

type Row = Record<string, unknown>;

function toCar(r: Row): Car {
  const images = ((r.images as Row[] | null) ?? []).map((i): CarImage => ({
    id: String(i.id), url: String(i.url), alt: String(i.alt ?? ""), width: Number(i.width), height: Number(i.height),
    position: Number(i.position ?? 0), ...(i.focus ? { focus: String(i.focus) } : {}), credit: (i.credit as CarImage["credit"]) ?? null,
  }));
  const car = { ...r, images, tags: (r.tags as string[] | null) ?? [], price_history: (r.price_history as Car["price_history"] | null) ?? [] } as Row;
  delete car.make_id;
  delete car.model_id;
  if (car.condition == null) delete car.condition;
  return car as unknown as Car;
}

const pickColumns = (o: Record<string, unknown>) => Object.fromEntries(CAR_COLUMNS.filter((k) => k in o).map((k) => [k, o[k]]));
const pick = (o: Record<string, unknown>, keys: string[]) => Object.fromEntries(keys.filter((k) => k in o).map((k) => [k, o[k]]));

async function makeModelIds(make: string, model: string): Promise<{ make_id: number; model_id: number }> {
  const s = db();
  const mk = await s.from("makes").upsert({ name: make }, { onConflict: "name" }).select("id").single();
  if (mk.error) fail("saving the make", mk.error);
  const md = await s.from("models").upsert({ make_id: mk.data.id, name: model }, { onConflict: "make_id,name" }).select("id").single();
  if (md.error) fail("saving the model", md.error);
  return { make_id: mk.data.id, model_id: md.data.id };
}

async function replaceImages(carId: string, images: CarImage[]) {
  const s = db();
  const del = await s.from("car_images").delete().eq("car_id", carId);
  if (del.error) fail("clearing photos", del.error);
  if (!images.length) return;
  const ins = await s.from("car_images").insert(images.map((im, i) => ({
    car_id: carId, url: im.url, alt: im.alt ?? "", width: im.width || 1600, height: im.height || 1067,
    position: i, focus: im.focus ?? null, credit: im.credit ?? null,
  })));
  if (ins.error) fail("saving photos", ins.error);
}

async function replaceTags(carId: string, tags: string[]) {
  const s = db();
  const del = await s.from("car_tags").delete().eq("car_id", carId);
  if (del.error) fail("clearing tags", del.error);
  if (!tags.length) return;
  const known = await s.from("tags").select("slug").in("slug", tags);
  const ok = new Set((known.data ?? []).map((t) => t.slug as string));
  const rows = tags.filter((t) => ok.has(t)).map((tag) => ({ car_id: carId, tag }));
  if (rows.length) {
    const ins = await s.from("car_tags").insert(rows);
    if (ins.error) fail("saving tags", ins.error);
  }
}

async function audit(actor: Actor, action: string, entity: string, entityId: string | null, summary: string, before: Row | null, after: Row | null) {
  const { error } = await db().from("audit_log").insert({ actor: actor.email, action, entity, entity_id: entityId, summary, before, after });
  if (error) console.error("audit_log insert failed:", error.message);
}

async function getCar(column: "id" | "slug", value: string): Promise<Car | null> {
  if (column === "id" && !UUID.test(value)) return null;
  const { data, error } = await db().from("car_listing").select("*").eq(column, value).maybeSingle();
  if (error) fail("loading a car", error);
  return data ? toCar(data) : null;
}

async function signed(paths: string[]): Promise<string[]> {
  if (!paths.length) return [];
  const { data, error } = await db().storage.from(LEAD_BUCKET).createSignedUrls(paths, SIGNED_URL_SECONDS);
  if (error) { console.error("signing lead photos failed:", error.message); return []; }
  return data.map((d) => d.signedUrl ?? "");
}

export const supabaseRepo: Repo = {
  mode: "supabase",

  async listCars(opts) {
    let q = db().from("car_listing").select("*").order("added_at", { ascending: false });
    if (!opts?.includeUnpublished) q = q.eq("published", true);
    const { data, error } = await q;
    if (error) fail("loading cars", error);
    return (data ?? []).map(toCar);
  },
  getCarBySlug: (slug) => getCar("slug", slug),
  getCarById: (id) => getCar("id", id),

  async createCar(input: CarInput, actor) {
    const s = db();
    const ids = await makeModelIds(input.make, input.model);
    // The slug carries the stock number, which the database assigns: insert, then set it.
    const ins = await s.from("cars").insert({ ...pickColumns(input as unknown as Row), ...ids, slug: `draft-${crypto.randomUUID()}`, sold_at: input.status === "sold" ? new Date().toISOString() : null }).select("id, stock_no").single();
    if (ins.error) fail("adding the car", ins.error);
    const slug = carSlug(input, 4820 + ins.data.stock_no);
    const up = await s.from("cars").update({ slug }).eq("id", ins.data.id);
    if (up.error) fail("setting the car's link", up.error);
    await replaceImages(ins.data.id, input.images ?? []);
    await replaceTags(ins.data.id, input.tags ?? []);
    await audit(actor, "car.create", "car", ins.data.id, `Added ${input.year} ${input.make} ${input.model}`, null, { slug });
    return (await getCar("id", ins.data.id))!;
  },

  async updateCar(id, patch: CarPatch, actor, action = "car.update") {
    const before = await getCar("id", id);
    if (!before) throw new Error("Car not found");
    const merged = { ...before, ...patch } as Car;
    const row: Row = pickColumns(patch as Row);
    if (patch.make || patch.model) Object.assign(row, await makeModelIds(merged.make, merged.model));
    if (patch.year || patch.make || patch.model || patch.variant) row.slug = carSlug(merged, 4820 + before.stock_no);
    if (Object.keys(row).length) {
      const { error } = await db().from("cars").update(row).eq("id", id);
      if (error) fail("saving the car", error);
    }
    if (patch.images) await replaceImages(id, patch.images);
    if (patch.tags) await replaceTags(id, patch.tags);

    const next = (await getCar("id", id))!;
    const keys = Object.keys(patch).filter((k) => k !== "updated_at");
    const statusKeys = keys.filter((k) => (STATUS_FIELDS as readonly string[]).includes(k));
    await audit(
      actor, statusKeys.length && statusKeys.length === keys.length ? "car.status" : action, "car", id,
      `${next.year} ${next.make} ${next.model}: ${keys.join(", ")}`,
      pick(before as unknown as Row, keys), pick(next as unknown as Row, keys),
    );
    return next;
  },

  async deleteCars(ids, actor) {
    const valid = ids.filter((i) => UUID.test(i));
    if (!valid.length) return;
    const { data, error } = await db().from("car_listing").select("id, slug, year, make, model").in("id", valid);
    if (error) fail("loading cars to delete", error);
    const del = await db().from("cars").delete().in("id", valid);
    if (del.error) fail("deleting cars", del.error);
    for (const c of data ?? []) await audit(actor, "car.delete", "car", c.id, `Deleted ${c.year} ${c.make} ${c.model}`, { slug: c.slug }, null);
  },

  async listTags() {
    const { data, error } = await db().from("tags").select("slug, label").order("label");
    if (error) fail("loading tags", error);
    return (data ?? []) as Tag[];
  },
  async upsertTag(tag) {
    const { error } = await db().from("tags").upsert(tag, { onConflict: "slug", ignoreDuplicates: true });
    if (error) fail("saving a tag", error);
  },

  async getSettings() {
    const { data, error } = await db().from("settings").select("value").eq("key", SETTINGS_KEY).maybeSingle();
    if (error) fail("loading settings", error);
    return { ...defaultSettings(), ...((data?.value as Partial<Settings>) ?? {}) };
  },
  async saveSettings(next, actor) {
    const { error } = await db().from("settings").upsert({ key: SETTINGS_KEY, value: next, updated_at: new Date().toISOString() });
    if (error) fail("saving settings", error);
    await audit(actor, "settings.update", "settings", null, "Updated settings", null, null);
  },

  async createLead(input, photos = []) {
    const s = db();
    const car_id = input.car_id && UUID.test(input.car_id) ? input.car_id : null;
    const { data, error } = await s.from("leads").insert({ ...input, car_id }).select("*").single();
    if (error) fail("saving the message", error);
    const paths: string[] = [];
    for (const p of photos) {
      const path = `${data.id}/${p.name}`;
      const up = await s.storage.from(LEAD_BUCKET).upload(path, p.data, { contentType: p.contentType, upsert: false });
      if (up.error) { console.error("lead photo upload failed:", up.error.message); continue; }
      paths.push(path);
    }
    if (paths.length) {
      const ins = await s.from("lead_photos").insert(paths.map((path, position) => ({ lead_id: data.id, path, position })));
      if (ins.error) console.error("lead_photos insert failed:", ins.error.message);
    }
    return data as Lead;
  },
  async listLeads() {
    const { data, error } = await db().from("leads").select("*, lead_photos(path, position)").order("created_at", { ascending: false }).limit(500);
    if (error) fail("loading leads", error);
    const rows = (data ?? []) as (Lead & { lead_photos?: { path: string; position: number }[] })[];
    const all = rows.flatMap((l) => (l.lead_photos ?? []).sort((a, b) => a.position - b.position).map((p) => p.path));
    const urls = await signed(all);
    const byPath = new Map(all.map((p, i) => [p, urls[i]]));
    return rows.map(({ lead_photos, ...l }) => {
      const photos = (lead_photos ?? []).sort((a, b) => a.position - b.position).map((p) => byPath.get(p.path)).filter((u): u is string => Boolean(u));
      return photos.length ? { ...l, photos } : l;
    });
  },
  async setLeadStatus(id, status, actor) {
    if (!UUID.test(id)) return;
    const s = db();
    const { data: lead } = await s.from("leads").select("name, status").eq("id", id).maybeSingle();
    if (!lead) return;
    const { error } = await s.from("leads").update({ status }).eq("id", id);
    if (error) fail("updating the lead", error);
    await audit(actor, "lead.status", "lead", id, `Lead from ${lead.name ?? "unknown"}: ${lead.status} → ${status}`, { status: lead.status }, { status });
  },

  async listAudit(limit = 100) {
    const { data, error } = await db().from("audit_log").select("*").order("created_at", { ascending: false }).limit(limit);
    if (error) fail("loading activity", error);
    return (data ?? []) as AuditEntry[];
  },

  async undoLastStatus(actor) {
    const s = db();
    const { data, error } = await s.from("audit_log").select("*").eq("action", "car.status").not("summary", "like", "Undo%").order("created_at", { ascending: false }).limit(1).maybeSingle();
    if (error) fail("finding the last change", error);
    const entry = data as AuditEntry | null;
    if (!entry?.entity_id || !entry.before) return null;
    const row = pickColumns(entry.before);
    if (Object.keys(row).length) {
      const up = await s.from("cars").update(row).eq("id", entry.entity_id);
      if (up.error) fail("undoing the change", up.error);
    }
    await s.from("audit_log").delete().eq("id", entry.id);
    await audit(actor, "car.undo", "car", entry.entity_id, `Undo: ${entry.summary}`, entry.after, entry.before);
    return entry;
  },

  async track(carId, kind) {
    if (!UUID.test(carId)) return;
    const { error } = await db().rpc("track_car", { p_car: carId, p_kind: kind });
    if (error) console.error("track_car failed:", error.message);
  },

  async storeImage(slug, fileName, data, contentType) {
    const path = `${slug}/${fileName}`;
    const { error } = await db().storage.from(CAR_BUCKET).upload(path, data, { contentType, upsert: true });
    if (error) fail("uploading the photo", error);
    return db().storage.from(CAR_BUCKET).getPublicUrl(path).data.publicUrl;
  },
};
