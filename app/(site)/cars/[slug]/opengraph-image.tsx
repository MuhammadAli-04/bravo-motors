import { repo } from "@/lib/data";
import { carOgImage } from "@/lib/og";

export const runtime = "nodejs";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Car for sale at Bravo Motors";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const car = await repo.getCarBySlug((await params).slug);
  if (!car) return new Response("Not found", { status: 404 });
  return carOgImage(car);
}
