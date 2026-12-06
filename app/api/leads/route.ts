import { NextResponse } from "next/server";
import sharp from "sharp";
import { z } from "zod";
import { repo } from "@/lib/data";
import type { Upload } from "@/lib/data/repo";
import { LEAD_KINDS } from "@/lib/types";

const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  list.push(now);
  hits.set(ip, list);
  return list.length > 8;
}

const phone = z.string().trim().regex(/^[+\d][\d\s()-]{6,}$/, "Enter a phone number we can call or WhatsApp.");
const Schema = z.object({
  kind: z.enum(LEAD_KINDS),
  carId: z.string().max(64).nullable().optional(),
  name: z.string().trim().max(80).optional(),
  phone: z.union([phone, z.literal("")]).optional(),
  email: z.union([z.string().trim().email("Enter a valid email address."), z.literal("")]).optional(),
  message: z.string().trim().max(2000).optional(),
  website: z.string().optional(),
  meta: z.record(z.string(), z.unknown()).optional(),
});

/** Photos are resized in the browser first (components/site/SellFields.tsx), so each arrives well under this. */
const PHOTO_KINDS = new Set(["sell", "part_exchange"]);
const MAX_PHOTOS = 10;
const MAX_PHOTO_BYTES = 4 * 1024 * 1024;

/** JSON from most forms; multipart (a "payload" JSON field plus "photos" files) from the sell form. */
async function readBody(req: Request): Promise<{ raw: unknown; files: File[] }> {
  if ((req.headers.get("content-type") ?? "").startsWith("multipart/form-data")) {
    const fd = await req.formData().catch(() => null);
    if (!fd) return { raw: null, files: [] };
    let raw: unknown = null;
    try { raw = JSON.parse(String(fd.get("payload") ?? "null")); } catch { /* invalid payload */ }
    const files = fd.getAll("photos").filter((f): f is File => f instanceof File && f.size > 0);
    return { raw, files };
  }
  return { raw: await req.json().catch(() => null), files: [] };
}

/** Re-encode each photo on the server: auto-rotate, at most 1600px, WebP, location data dropped. */
async function preparePhotos(files: File[]): Promise<Upload[]> {
  const out: Upload[] = [];
  for (const f of files.slice(0, MAX_PHOTOS)) {
    if (!f.type.startsWith("image/") || f.size > MAX_PHOTO_BYTES) continue;
    try {
      const data = await sharp(Buffer.from(await f.arrayBuffer())).rotate().resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true }).webp({ quality: 80 }).toBuffer();
      out.push({ name: `${String(out.length + 1).padStart(2, "0")}-${Math.random().toString(36).slice(2, 8)}.webp`, data, contentType: "image/webp" });
    } catch {
      /* not a readable image: skip it */
    }
  }
  return out;
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (limited(ip)) return NextResponse.json({ error: "Too many messages in a short time. Please call us instead." }, { status: 429 });

  const { raw, files } = await readBody(req);
  const parsed = Schema.safeParse(raw);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const i of parsed.error.issues) fields[String(i.path[0])] = i.message;
    return NextResponse.json({ error: "Check the highlighted fields.", fields }, { status: 400 });
  }
  const d = parsed.data;
  if (d.website) return NextResponse.json({ ok: true }); // honeypot

  const needsContact = d.kind !== "newsletter";
  if (needsContact && !d.phone && !d.email) {
    return NextResponse.json({ error: "Add a phone number or email so we can reply.", fields: { phone: "Add a phone number or email so we can reply." } }, { status: 400 });
  }
  if (d.kind === "newsletter" && !d.email) return NextResponse.json({ error: "Enter your email address.", fields: { email: "Enter your email address." } }, { status: 400 });
  if (["enquiry", "test_drive", "part_exchange", "sell", "reserve"].includes(d.kind) && !d.name) {
    return NextResponse.json({ error: "Add your name.", fields: { name: "Add your name so we know who to ask for." } }, { status: 400 });
  }

  if (files.length > MAX_PHOTOS) return NextResponse.json({ error: `Add up to ${MAX_PHOTOS} photos.` }, { status: 400 });
  const photos = PHOTO_KINDS.has(d.kind) && files.length ? await preparePhotos(files) : [];

  const car = d.carId ? await repo.getCarById(d.carId) : null;
  await repo.createLead({
    kind: d.kind,
    name: d.name || null,
    email: d.email || null,
    phone: d.phone || null,
    message: d.message || null,
    car_id: car?.id ?? null,
    car_slug: car?.slug ?? null,
    car_title: car ? `${car.year} ${car.make} ${car.model} ${car.variant}` : null,
    meta: Object.fromEntries(Object.entries(d.meta ?? {}).slice(0, 20).map(([k, v]) => [k, typeof v === "string" ? v.slice(0, 300) : v])),
  }, photos);
  return NextResponse.json({ ok: true });
}
