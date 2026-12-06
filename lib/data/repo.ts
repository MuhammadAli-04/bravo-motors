import type { Actor, AuditEntry, Car, Lead, LeadStatus, Settings, Tag } from "@/lib/types";

export type CarInput = Omit<
  Car,
  "id" | "stock_no" | "slug" | "added_at" | "updated_at" | "view_count" | "save_count" | "price_history" | "status_changed_at" | "sold_at" | "price_reduced_at"
> & { id?: string };

export type CarPatch = Partial<Omit<Car, "id" | "stock_no" | "price_history" | "view_count" | "save_count">>;

/** A file already checked and re-encoded on the server, ready to store. */
export type Upload = { name: string; data: Buffer; contentType: string };

export interface Repo {
  readonly mode: "demo" | "supabase";
  listCars(opts?: { includeUnpublished?: boolean }): Promise<Car[]>;
  getCarBySlug(slug: string): Promise<Car | null>;
  getCarById(id: string): Promise<Car | null>;
  createCar(input: CarInput, actor: Actor): Promise<Car>;
  updateCar(id: string, patch: CarPatch, actor: Actor, action?: string): Promise<Car>;
  deleteCars(ids: string[], actor: Actor): Promise<void>;
  listTags(): Promise<Tag[]>;
  upsertTag(tag: Tag): Promise<void>;
  getSettings(): Promise<Settings>;
  saveSettings(s: Settings, actor: Actor): Promise<void>;
  /** Stores a lead; photos (sell form) are kept privately and linked to it. */
  createLead(lead: Omit<Lead, "id" | "created_at" | "status" | "photos">, photos?: Upload[]): Promise<Lead>;
  listLeads(): Promise<Lead[]>;
  setLeadStatus(id: string, status: LeadStatus, actor: Actor): Promise<void>;
  listAudit(limit?: number): Promise<AuditEntry[]>;
  /** Reverts the most recent status change, returns what was undone. */
  undoLastStatus(actor: Actor): Promise<AuditEntry | null>;
  track(carId: string, kind: "view" | "save" | "unsave"): Promise<void>;
  /** Persists an uploaded, already-optimised image; returns its public URL. */
  storeImage(carSlug: string, fileName: string, data: Buffer, contentType: string): Promise<string>;
}

/** Fields whose change counts as a "status change" for undo. */
export const STATUS_FIELDS = ["status", "featured", "was_price", "price", "discount_starts_at", "discount_ends_at", "pinned_new", "published"] as const;
