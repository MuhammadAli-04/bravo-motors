import { NextResponse } from "next/server";
import { repo } from "@/lib/data";

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { id?: string; kind?: string } | null;
  if (!body?.id || !["view", "save", "unsave"].includes(body.kind ?? "")) return NextResponse.json({ ok: false }, { status: 400 });
  await repo.track(body.id.slice(0, 64), body.kind as "view" | "save" | "unsave");
  return NextResponse.json({ ok: true });
}
