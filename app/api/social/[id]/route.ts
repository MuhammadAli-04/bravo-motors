import { getActor } from "@/lib/auth";
import { repo } from "@/lib/data";
import { socialPost } from "@/lib/og";
import { slugify } from "@/lib/format";

export const runtime = "nodejs";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await getActor())) return new Response("Sign in first", { status: 401 });
  const car = await repo.getCarById((await params).id);
  if (!car) return new Response("Not found", { status: 404 });
  const kind = new URL(req.url).searchParams.get("kind") === "sold" ? "sold" : "sale";
  const res = await socialPost(car, kind);
  const headers = new Headers(res.headers);
  headers.set("content-disposition", `inline; filename="${slugify(`${car.year} ${car.make} ${car.model} ${kind}`)}.png"`);
  return new Response(res.body, { headers });
}
