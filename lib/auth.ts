import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createHmac, timingSafeEqual } from "node:crypto";
import type { Actor } from "@/lib/types";

/**
 * Admin auth: one email and passcode (ADMIN_EMAIL, ADMIN_PASSCODE in the environment)
 * set a signed cookie. Supabase magic links can replace this later (see README); the
 * rest of the admin only calls requireActor().
 * With nothing set (the demo), any email and the passcode "bravo-demo" work.
 */
const SECRET = process.env.ADMIN_SESSION_SECRET || "bravo-demo-secret-change-me";
const PASSCODE = process.env.ADMIN_PASSCODE || "bravo-demo";
const EMAIL = process.env.ADMIN_EMAIL?.trim().toLowerCase() || null;
const COOKIE = "bravo_admin";

const sign = (v: string) => createHmac("sha256", SECRET).update(v).digest("hex");
const same = (a: string, b: string) => {
  const x = createHmac("sha256", SECRET).update(a).digest(), y = createHmac("sha256", SECRET).update(b).digest();
  return timingSafeEqual(x, y);
};

/** True when the email (if one is configured) and the passcode both match. */
export function checkLogin(email: string, passcode: string) {
  const emailOk = EMAIL ? same(email.trim().toLowerCase(), EMAIL) : email.includes("@");
  const codeOk = same(passcode, PASSCODE);
  return emailOk && codeOk;
}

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
