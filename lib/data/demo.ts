import { promises as fs } from "node:fs";
import path from "node:path";
import { seedCars, seedLeads, seedTags } from "@/seed/cars";
import { siteConfig } from "@/site.config";
import { carSlug } from "@/lib/format";
import type { Actor, AuditEntry, Car, Lead, Settings, Tag } from "@/lib/types";
import { applyCarRules } from "./apply";
import { STATUS_FIELDS, type CarInput, type CarPatch, type Repo } from "./repo";

/**
 * Demo store: runs the whole site with no database.
 * Writes go to .data/store.json locally (or /tmp on serverless, which resets
 * on cold start). Add Supabase keys to switch to the real database.
 */
interface Store {
  version: 1;
  cars: Car[];
  tags: Tag[];
  leads: Lead[];
  audit: AuditEntry[];
  settings: Settings;
}

const DIR = process.env.VERCEL ? "/tmp/bravo" : path.join(process.cwd(), ".data");
const FILE = path.join(DIR, "store.json");
const UPLOADS = path.join(process.cwd(), "public", "uploads");

export const defaultSettings = (): Settings => ({
  dealer: { ...siteConfig.dealer, addressLines: [...siteConfig.dealer.addressLines], hours: [...siteConfig.dealer.hours] },
  trust: siteConfig.trust.map((t) => ({ ...t })),
  reviews: [],
  newArrivalDays: siteConfig.stock.newArrivalDays,
  soldVisibleDays: siteConfig.stock.soldVisibleDays,
  finance: { representativeExample: siteConfig.finance.representativeExample, defaultApr: siteConfig.finance.defaultApr },
});

const g = globalThis as unknown as { __bravoStore?: Store; __bravoWrite?: Promise<void> };

async function load(): Promise<Store> {
  if (g.__bravoStore) return g.__bravoStore;
  try {
    g.__bravoStore = JSON.parse(await fs.readFile(FILE, "utf8")) as Store;
  } catch {
    g.__bravoStore = { version: 1, cars: structuredClone(seedCars), tags: [...seedTags], leads: [...seedLeads], audit: [], settings: defaultSettings() };
  }
  return g.__bravoStore;
}

async function save(s: Store) {
  g.__bravoStore = s;
  const write = async () => {
    try {
      await fs.mkdir(DIR, { recursive: true });
      await fs.writeFile(FILE, JSON.stringify(s));
    } catch {
      /* read-only filesystem: keep in memory */
    }
  };
  g.__bravoWrite = (g.__bravoWrite ?? Promise.resolve()).then(write);
  await g.__bravoWrite;
}

const uid = (p: string) => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

function audit(s: Store, actor: Actor, action: string, entity: string, entityId: string | null, summary: string, before: Record<string, unknown> | null, after: Record<string, unknown> | null) {
  s.audit.unshift({ id: uid("aud"), actor: actor.email, action, entity, entity_id: entityId, summary, before, after, created_at: new Date().toISOString() });
  s.audit = s.audit.slice(0, 500);
}

const pick = (o: Record<string, unknown>, keys: string[]) => Object.fromEntries(keys.filter((k) => k in o).map((k) => [k, o[k]]));

export const demoRepo: Repo = {
  mode: "demo",

  async listCars(opts) {
    const s = await load();
    return opts?.includeUnpublished ? s.cars : s.cars.filter((c) => c.published);
  },
  async getCarBySlug(slug) {
    return (await load()).cars.find((c) => c.slug === slug) ?? null;
  },
  async getCarById(id) {
    return (await load()).cars.find((c) => c.id === id) ?? null;
  },

  async createCar(input: CarInput, actor) {
    const s = await load();
    const now = new Date().toISOString();
    const stock_no = Math.max(0, ...s.cars.map((c) => c.stock_no)) + 1;
    const car: Car = {
      ...input,
      id: uid("car"),
      stock_no,
      slug: carSlug(input, 4820 + stock_no),
      added_at: now,
      updated_at: now,
      status_changed_at: now,
      sold_at: input.status === "sold" ? now : null,
      price_reduced_at: null,
      view_count: 0,
      save_count: 0,
      price_history: [{ price: input.price, at: now }],
    };
    s.cars.push(car);
    audit(s, actor, "car.create", "car", car.id, `Added ${car.year} ${car.make} ${car.model}`, null, { slug: car.slug });
    await save(s);
    return car;
  },

  async updateCar(id, patch: CarPatch, actor, action = "car.update") {
    const s = await load();
    const i = s.cars.findIndex((c) => c.id === id);
    if (i < 0) throw new Error("Car not found");
    const before = s.cars[i];
    const applied = applyCarRules(before, patch);
    const next: Car = { ...before, ...applied } as Car;
    if (patch.year || patch.make || patch.model || patch.variant) next.slug = carSlug(next, 4820 + next.stock_no);
    s.cars[i] = next;
    const keys = Object.keys(patch).filter((k) => k !== "updated_at");
    const statusKeys = keys.filter((k) => (STATUS_FIELDS as readonly string[]).includes(k));
    audit(
      s, actor, statusKeys.length && statusKeys.length === keys.length ? "car.status" : action, "car", id,
      `${next.year} ${next.make} ${next.model}: ${keys.join(", ")}`,
      pick(before as unknown as Record<string, unknown>, keys),
      pick(next as unknown as Record<string, unknown>, keys),
    );
    await save(s);
    return next;
  },

  async deleteCars(ids, actor) {
    const s = await load();
    const gone = s.cars.filter((c) => ids.includes(c.id));
    s.cars = s.cars.filter((c) => !ids.includes(c.id));
    for (const c of gone) audit(s, actor, "car.delete", "car", c.id, `Deleted ${c.year} ${c.make} ${c.model}`, { slug: c.slug }, null);
    await save(s);
  },

  async listTags() {
    return (await load()).tags;
  },
  async upsertTag(tag) {
    const s = await load();
    if (!s.tags.some((t) => t.slug === tag.slug)) s.tags.push(tag);
    await save(s);
  },

  async getSettings() {
    const s = await load();
    return { ...defaultSettings(), ...s.settings };
  },
  async saveSettings(next, actor) {
    const s = await load();
    audit(s, actor, "settings.update", "settings", null, "Updated settings", null, null);
    s.settings = next;
    await save(s);
  },

  async createLead(input, photos = []) {
    const s = await load();
    const id = uid("lead");
    // Demo only: files go under public/uploads/leads. With Supabase they go to a private bucket.
    const urls: string[] = [];
    if (photos.length) {
      const dir = path.join(UPLOADS, "leads", id);
      await fs.mkdir(dir, { recursive: true });
      for (const p of photos) {
        await fs.writeFile(path.join(dir, p.name), p.data);
        urls.push(`/uploads/leads/${id}/${p.name}`);
      }
    }
    const lead: Lead = { ...input, id, status: "new", created_at: new Date().toISOString(), ...(urls.length ? { photos: urls } : {}) };
    s.leads.unshift(lead);
    await save(s);
    return lead;
  },
  async listLeads() {
    return (await load()).leads;
  },
  async setLeadStatus(id, status, actor) {
    const s = await load();
    const l = s.leads.find((x) => x.id === id);
    if (!l) return;
    audit(s, actor, "lead.status", "lead", id, `Lead from ${l.name ?? "unknown"}: ${l.status} → ${status}`, { status: l.status }, { status });
    l.status = status;
    await save(s);
  },

  async listAudit(limit = 100) {
    return (await load()).audit.slice(0, limit);
  },

  async undoLastStatus(actor) {
    const s = await load();
    const entry = s.audit.find((a) => a.action === "car.status" && !a.summary.startsWith("Undo"));
    if (!entry || !entry.entity_id || !entry.before) return null;
    const i = s.cars.findIndex((c) => c.id === entry.entity_id);
    if (i < 0) return null;
    const before = s.cars[i];
    s.cars[i] = { ...before, ...(entry.before as Partial<Car>), updated_at: new Date().toISOString() };
    if ("status" in entry.before) {
      s.cars[i].sold_at = entry.before.status === "sold" ? before.sold_at : null;
    }
    s.audit = s.audit.filter((a) => a.id !== entry.id);
    audit(s, actor, "car.undo", "car", entry.entity_id, `Undo: ${entry.summary}`, entry.after, entry.before);
    await save(s);
    return entry;
  },

  async track(carId, kind) {
    const s = await load();
    const c = s.cars.find((x) => x.id === carId);
    if (!c) return;
    if (kind === "view") c.view_count++;
    if (kind === "save") c.save_count++;
    if (kind === "unsave") c.save_count = Math.max(0, c.save_count - 1);
    await save(s);
  },

  async storeImage(slug, fileName, data) {
    const dir = path.join(UPLOADS, slug);
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(dir, fileName), data);
    return `/uploads/${slug}/${fileName}`;
  },
};
