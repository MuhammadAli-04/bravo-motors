import Link from "next/link";
import { requireActor } from "@/lib/auth";
import { repo } from "@/lib/data";
import { CarForm } from "@/components/admin/CarForm";
export default async function NewCar() {
  await requireActor();
  const tags = await repo.listTags();
  return (
    <main className="mx-auto max-w-4xl px-4 py-6">
      <Link href="/admin" className="text-[0.875rem] text-ink-2 hover:underline">← Stock</Link>
      <h1 className="heading mt-2 text-3xl">Add a car</h1>
      <div className="mt-5"><CarForm car={null} tags={tags} /></div>
    </main>
  );
}
