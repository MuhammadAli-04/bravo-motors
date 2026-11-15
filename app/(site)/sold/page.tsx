import { getListing } from "@/lib/data";
import { CarCard } from "@/components/cars/CarCard";
import { PageHead, pageWrap } from "@/components/site/Page";
export const metadata = { title: "Recently sold", description: "Cars Bravo Motors has sold, kept on show with their final details." };
export default async function Sold() {
  const { archived } = await getListing();
  const cars = [...archived].sort((a, b) => (b.sold_at ?? "").localeCompare(a.sold_at ?? ""));
  return (
    <div className={pageWrap}>
      <PageHead title="Recently sold" intro={`${cars.length} cars gone to new owners. Each page stays up with the car's details and the price it was advertised at.`} />
      <div className="mt-8">{cars.length ? <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{cars.map((c) => <li key={c.id}><CarCard car={c} /></li>)}</ul> : <p className="text-ink-2">Nothing sold yet.</p>}</div>
    </div>
  );
}
