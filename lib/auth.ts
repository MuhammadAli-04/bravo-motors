import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createHmac, timingSafeEqual } from "node:crypto";
import type { Actor } from "@/lib/types";

/**
 * Demo admin auth: a passcode sets a signed cookie.
 * Production swaps this for Supabase Auth magic links (see README); the
 * rest of the admin only calls requireActor().
 */
const SECRET = process.env.ADMIN_SESSION_SECRET ?? "bravo-demo-secret-change-me";
export const DEMO_PASSCODE = process.env.ADMIN_PASSCODE ?? "bravo-demo";
const COOKIE = "bravo_admin";

const sign = (v: string) => createHmac("sha256", SECRET).update(v).digest("hex");

export function sessionValue(email: string, role: Actor["role"]) {
  const payload = Buffer.from(JSON.stringify({ email, role, t: Date.now() })).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export async function getActor(): Promise<Actor | null> {
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return null;
  const [payload, sig] = raw.split(".");
  if (!payload || !sig) return null;
  const a = Buffer.from(sign(payload)), b = Buffer.from(sig);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  const { email, role } = JSON.parse(Buffer.from(payload, "base64url").toString());
  return { id: email, email, role };
}

export async function requireActor(): Promise<Actor> {
  const a = await getActor();
  if (!a) redirect("/admin/login");
  return a;
}

export const ADMIN_COOKIE = COOKIE;
