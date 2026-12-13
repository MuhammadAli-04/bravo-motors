/**
 * Copies the dealer details (address, phone, email, WhatsApp, map pin, opening hours) from
 * site.config.ts into the Supabase `settings` row, which the site reads in place of the file.
 * Run it after changing the dealer block in site.config.ts:
 *
 *   npm run sync:dealer
 *
 * Only `dealer` is replaced; trust points, reviews and the other stored settings are kept.
 * Needs NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local (or .env).
 */
import { existsSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { defaultSettings } from "@/lib/data/demo";

for (const f of [".env.local", ".env"]) if (existsSync(f)) process.loadEnvFile(f);

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local first.");
  process.exit(1);
}
const db = createClient(url, key, { auth: { persistSession: false } });

async function main() {
  const { data, error } = await db.from("settings").select("value").eq("key", "site").maybeSingle();
  if (error) throw new Error(`Reading settings failed: ${error.message}`);
  const defaults = defaultSettings();
  const value = { ...defaults, ...((data?.value as object) ?? {}), dealer: defaults.dealer };
  const saved = await db.from("settings").upsert({ key: "site", value, updated_at: new Date().toISOString() });
  if (saved.error) throw new Error(`Saving settings failed: ${saved.error.message}`);
  const d = defaults.dealer;
  console.log(`Dealer details updated: ${d.addressLines.join(", ")} · ${d.phone} · ${d.email}`);
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
