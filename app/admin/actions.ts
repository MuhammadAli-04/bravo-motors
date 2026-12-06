"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import sharp from "sharp";
import Papa from "papaparse";
import { z } from "zod";
import { repo } from "@/lib/data";
import { ADMIN_COOKIE, checkLogin, requireActor, sessionValue } from "@/lib/auth";
import { slugify } from "@/lib/format";
import { AVAILABILITY, BODIES, DRIVETRAINS, FUELS, TRANSMISSIONS, type Car, type CarImage, type LeadStatus } from "@/lib/types";
import type { CarPatch } from "@/lib/data/repo";

const refresh = () => revalidatePath("/", "layout");

export async function login(_: unknown, fd: FormData) {
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  const code = String(fd.get("passcode") ?? "");
  if (!email.includes("@")) return { error: "Enter your email address." };
  if (!checkLogin(email, code)) return { error: "That email or passcode is wrong." };
  (await cookies()).set(ADMIN_COOKIE, sessionValue(email, "owner"), { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 30 });
  redirect("/admin");
}

export async function logout() {
  (await cookies()).delete(ADMIN_COOKIE);
  redirect("/admin/login");
}

/* ── One-tap status changes ─────────────────────────────────────────────── */
export async function setStatus(id: string, status: Car["status"]) {
  const actor = await requireActor();
  await repo.updateCar(id, { status }, actor);
  refresh();
}

export async function toggleFeatured(id: string, featured: boolean) {
  const actor = await requireActor();
  await repo.updateCar(id, { featured }, actor);
  refresh();
}

/** Show or hide a car on the public site. A car can't go live without a price. */
export async function setPublished(id: string, published: boolean): Promise<{ error?: string }> {
  const actor = await requireActor();
  if (published) {
    const car = await repo.getCarById(id);
    if (!car) return { error: "That car no longer exists." };
    if (car.price < 1) return { error: `Add a price to the ${car.model} before showing it on the site` };
  }
  await repo.updateCar(id, { published }, actor);
  refresh();
  return {};
}

/** Discount: sets was_price to the current price and lowers price by pct. Toggling again removes it. */
export async function toggleDiscount(id: string, pct = 5) {
  const actor = await requireActor();
  const car = await repo.getCarById(id);
  if (!car) return;
  if (car.was_price) await repo.updateCar(id, { price: car.was_price, was_price: null, discount_starts_at: null, discount_ends_at: null }, actor);
  else {
    const next = Math.round((car.price * (1 - pct / 100)) / 5) * 5 - 5;
    await repo.updateCar(id, { was_price: car.price, price: next, discount_starts_at: new Date().toISOString(), discount_ends_at: null }, actor);
  }
  refresh();
}

export async function bulk(ids: string[], action: "sold" | "feature" | "discount" | "delete", pct = 5) {
  const actor = await requireActor();
  if (action === "delete") await repo.deleteCars(ids, actor);
  for (const id of action === "delete" ? [] : ids) {
    if (action === "sold") await repo.updateCar(id, { status: "sold" }, actor);
    if (action === "feature") await repo.updateCar(id, { featured: true }, actor);
    if (action === "discount") {
      const c = await repo.getCarById(id);
      if (c && !c.was_price) await repo.updateCar(id, { was_price: c.price, price: Math.round((c.price * (1 - pct / 100)) / 5) * 5 - 5, discount_starts_at: new Date().toISOString() }, actor);
    }
  }
  refresh();
}

export async function undoLast() {
  const actor = await requireActor();
  const e = await repo.undoLastStatus(actor);
  refresh();
  return e ? e.summary : null;
}

/* ── Add / edit ─────────────────────────────────────────────────────────── */
const num = (v: FormDataEntryValue | null) => (v === null || v === "" ? null : Number(v));
const CarForm = z.object({
  make: z.string().trim().min(1, "Add the make"),
  model: z.string().trim().min(1, "Add the model"),
  variant: z.string().trim().default(""),
  year: z.coerce.number().int().min(1950, "Check the year").max(new Date().getFullYear() + 1, "Check the year"),
  reg: z.string().trim().toUpperCase().nullable(),
  mileage: z.coerce.number().int().min(0, "Mileage can't be negative"),
  fuel: z.enum(FUELS), transmission: z.enum(TRANSMISSIONS), body: z.enum(BODIES), drivetrain: z.enum(DRIVETRAINS),
  engine_cc: z.number().nullable(), engine_label: z.string().trim().default(""), power_bhp: z.number().nullable(),
  colour: z.string().trim().default(""), seats: z.coerce.number().int().min(1).max(9), doors: z.coerce.number().int().min(2).max(5),
  owners: z.number().nullable(), mot_until: z.string().nullable(), registration_date: z.string().nullable(),
  ulez: z.boolean(), vat_qualifying: z.boolean(),
  price: z.coerce.number().int().min(1, "Add a price"),
  was_price: z.number().nullable(), discount_starts_at: z.string().nullable(), discount_ends_at: z.string().nullable(),
  status: z.enum(AVAILABILITY), featured: z.boolean(), pinned_new: z.boolean(), published: z.boolean(),
  description: z.string().trim().default(""), service_history: z.string().trim().default(""),
  features: z.array(z.string()), tags: z.array(z.string()),
  video_url: z.string().url().nullable().or(z.literal("").transform(() => null)),
});

export async function saveCar(_: unknown, fd: FormData) {
  const actor = await requireActor();
  const id = String(fd.get("id") ?? "") || null;
  const s = (k: string) => { const v = fd.get(k); return v === null || v === "" ? null : String(v); };
  const parsed = CarForm.safeParse({
    make: s("make"), model: s("model"), variant: s("variant") ?? "", year: s("year"), reg: s("reg"), mileage: s("mileage"),
    fuel: s("fuel"), transmission: s("transmission"), body: s("body"), drivetrain: s("drivetrain"),
    engine_cc: num(fd.get("engine_cc")), engine_label: s("engine_label") ?? "", power_bhp: num(fd.get("power_bhp")),
    colour: s("colour") ?? "", seats: s("seats") ?? 5, doors: s("doors") ?? 5, owners: num(fd.get("owners")),
    mot_until: s("mot_until"), registration_date: s("registration_date"),
    ulez: fd.get("ulez") === "on", vat_qualifying: fd.get("vat_qualifying") === "on",
    price: s("price"), was_price: num(fd.get("was_price")), discount_starts_at: s("discount_starts_at"), discount_ends_at: s("discount_ends_at"),
    status: s("status") ?? "available", featured: fd.get("featured") === "on", pinned_new: fd.get("pinned_new") === "on", published: fd.get("published") === "on",
    description: s("description") ?? "", service_history: s("service_history") ?? "",
    features: String(fd.get("features") ?? "").split("\n").map((x) => x.trim()).filter(Boolean),
    tags: fd.getAll("tags").map(String),
    video_url: s("video_url") ?? "",
  });
  if (!parsed.success) {
    return { error: "Some fields need a look.", fields: Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), i.message])) };
  }
  const data = parsed.data;
  for (const t of String(fd.get("new_tags") ?? "").split(",").map((x) => x.trim()).filter(Boolean)) {
    const slug = slugify(t);
    await repo.upsertTag({ slug, label: t });
    data.tags.push(slug);
  }
  const images = JSON.parse(String(fd.get("images") ?? "[]")) as CarImage[];
  const toIso = (d: string | null) => (d ? new Date(d).toISOString() : null);
  const body = { ...data, discount_starts_at: toIso(data.discount_starts_at), discount_ends_at: toIso(data.discount_ends_at), images: images.map((im, i) => ({ ...im, position: i })), vin: s("vin"), spin_frames: 0 };
  const car = id ? await repo.updateCar(id, body as CarPatch, actor) : await repo.createCar(body as Parameters<typeof repo.createCar>[0], actor);
  refresh();
  return { ok: true, id: car.id, slug: car.slug };
}

/** Photo upload: auto-rotate, resize to 1600px, encode WebP. */
export async function uploadPhotos(fd: FormData): Promise<CarImage[]> {
  await requireActor();
  const slug = slugify(String(fd.get("slug") || "draft")) || "draft";
  const files = fd.getAll("files").filter((f): f is File => f instanceof File && f.size > 0).slice(0, 20);
  const out: CarImage[] = [];
  for (const f of files) {
    if (!f.type.startsWith("image/") || f.size > 25_000_000) continue;
    const buf = Buffer.from(await f.arrayBuffer());
    const { data, info } = await sharp(buf).rotate().resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true }).webp({ quality: 80 }).toBuffer({ resolveWithObject: true });
    const name = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}.webp`;
    const url = await repo.storeImage(slug, name, data, "image/webp");
    out.push({ id: name, url, alt: "", width: info.width, height: info.height, position: 0, credit: null });
  }
  return out;
}

export async function deleteCar(id: string) {
  const actor = await requireActor();
  await repo.deleteCars([id], actor);
  refresh();
  redirect("/admin");
}

/* ── Leads ──────────────────────────────────────────────────────────────── */
export async function setLeadStatus(id: string, status: LeadStatus) {
  const actor = await requireActor();
  await repo.setLeadStatus(id, status, actor);
  revalidatePath("/admin/leads");
}

/* ── CSV import ─────────────────────────────────────────────────────────── */
export async function importCsv(_: unknown, fd: FormData) {
  const actor = await requireActor();
  const file = fd.get("file");
  if (!(file instanceof File)) return { error: "Choose a CSV file." };
  const { data } = Papa.parse<Record<string, string>>(await file.text(), { header: true, skipEmptyLines: true, transformHeader: (h) => h.trim().toLowerCase().replace(/\s+/g, "_") });
  let ok = 0;
  const errors: string[] = [];
  for (const [i, r] of data.entries()) {
    try {
      const n = (k: string) => (r[k] ? Number(String(r[k]).replace(/[^\d.]/g, "")) : null);
      const pick = <T extends string>(v: string | undefined, all: readonly T[], d: T) => (all.find((x) => x === (v ?? "").toLowerCase().replace(/[\s-]+/g, "_")) ?? d);
      if (!r.make || !r.model || !n("price")) throw new Error("needs make, model and price");
      await repo.createCar({
        make: r.make, model: r.model, variant: r.variant ?? "", year: n("year") ?? new Date().getFullYear(), registration_date: null, reg: r.reg ?? null, vin: r.vin ?? null,
        mileage: n("mileage") ?? 0, fuel: pick(r.fuel, FUELS, "petrol"), transmission: pick(r.transmission ?? r.gearbox, TRANSMISSIONS, "manual"),
        body: pick(r.body, BODIES, "hatchback"), drivetrain: pick(r.drivetrain, DRIVETRAINS, "fwd"), engine_cc: n("engine_cc"), engine_label: r.engine ?? "",
        power_bhp: n("power_bhp"), colour: r.colour ?? "", seats: n("seats") ?? 5, doors: n("doors") ?? 5, owners: n("owners"), mot_until: r.mot_until || null,
        ulez: /^(y|yes|true|1)$/i.test(r.ulez ?? ""), vat_qualifying: /^(y|yes|true|1)$/i.test(r.vat_qualifying ?? ""),
        price: n("price")!, was_price: null, discount_starts_at: null, discount_ends_at: null, status: "available", featured: false, pinned_new: false,
        description: r.description ?? "", features: (r.features ?? "").split("|").map((x) => x.trim()).filter(Boolean), service_history: r.service_history ?? "",
        video_url: null, spin_frames: 0, published: false, images: [], tags: [],
      }, actor);
      ok++;
    } catch (e) {
      errors.push(`Row ${i + 2}: ${(e as Error).message}`);
    }
  }
  refresh();
  return { ok, errors: errors.slice(0, 10) };
}
