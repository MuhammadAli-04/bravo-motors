import { NextResponse } from "next/server";
import { z } from "zod";
import { repo } from "@/lib/data";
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

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (limited(ip)) return NextResponse.json({ error: "Too many messages in a short time. Please call us instead." }, { status: 429 });

  const parsed = Schema.safeParse(await req.json().catch(() => null));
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
  });
  return NextResponse.json({ ok: true });
}
