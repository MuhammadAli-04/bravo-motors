import Link from "next/link";
import { notFound } from "next/navigation";
import { requireActor } from "@/lib/auth";
import { repo } from "@/lib/data";
import { carTitle, plateNo } from "@/lib/format";
import { CarForm } from "@/components/admin/CarForm";
export default async function EditCar({ params }: { params: Promise<{ id: string }> }) {
  await requireActor();
  const [car, tags] = await Promise.all([repo.getCarById((await params).id), repo.listTags()]);
  if (!car) notFound();
  return (
    <main className="mx-auto max-w-4xl px-4 py-6">
      <Link href="/admin" className="text-[0.875rem] text-ink-2 hover:underline">← Stock</Link>
      <h1 className="display mt-2 text-3xl">{carTitle(car)}</h1>
      <p className="num text-ink-2">Plate {plateNo(car.stock_no)} · {car.view_count} views · {car.save_count} saves</p>
      <div className="mt-5"><CarForm key={car.updated_at} car={car} tags={tags} /></div>
    </main>
  );
}
