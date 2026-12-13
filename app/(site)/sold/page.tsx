import Link from "next/link";
import { getListing } from "@/lib/data";
import { CarCard } from "@/components/cars/CarCard";
import { PageHead, pageWrap } from "@/components/site/Page";
export const metadata = { title: "Recently sold", description: "Cars Bravo Motors has sold, kept on show with their final details." };
export default async function Sold() {
  const { archived } = await getListing();
  const cars = [...archived].sort((a, b) => (b.sold_at ?? "").localeCompare(a.sold_at ?? ""));
  return (
    <div className={pageWrap}>
      <PageHead title="Recently sold" intro={cars.length ? `${cars.length} ${cars.length === 1 ? "car" : "cars"} gone to new owners. Each page stays up with the car's details and the price it was advertised at.` : "Each sold car stays up here with its details and the price it was advertised at."} />
      <div className="mt-8">{cars.length ? <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{cars.map((c) => <li key={c.id}><CarCard car={c} /></li>)}</ul> : (
        <div className="rounded-[24px] bg-surface p-6 md:p-10">
          <h2 className="heading-sm text-[1.5rem]">Nothing sold yet.</h2>
          <p className="mt-2 max-w-[48ch] text-ink-2">The first car to go will show here. Everything still for sale is in stock now.</p>
          <Link href="/cars" className="btn btn-primary mt-6">See the cars in stock</Link>
        </div>
      )}</div>
    </div>
  );
}
