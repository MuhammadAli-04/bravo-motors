import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Server-side Supabase client with the service role key. It bypasses Row Level Security,
 * so it only ever runs on the server: every write is validated (and admin writes are
 * authenticated) before it gets here. Never import this file from a client component.
 */
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

/** True when the Supabase keys are set; otherwise the site runs on the demo store. */
export const hasSupabase = Boolean(url && serviceKey);

let client: SupabaseClient | null = null;
export function db(): SupabaseClient {
  if (!url || !serviceKey) throw new Error("Supabase is not configured: set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.");
  client ??= createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  return client;
}

export const CAR_BUCKET = "car-images";
export const LEAD_BUCKET = "lead-photos";
