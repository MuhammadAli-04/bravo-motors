import { getListing } from "@/lib/data";
import { SoldWall } from "@/components/home/Sections";
import { PageHead, pageWrap } from "@/components/site/Page";
export const metadata = { title: "Recently sold", description: "Cars Bravo Motors has sold, kept on show with their final details." };
export default async function Sold() {
  const { archived } = await getListing();
  const cars = [...archived].sort((a, b) => (b.sold_at ?? "").localeCompare(a.sold_at ?? ""));
  return (
    <div className={pageWrap}>
      <PageHead title="Recently sold" intro={`${cars.length} cars gone to new owners. Each page stays up with the car's details and the price it was advertised at.`} />
      <div className="mt-10">{cars.length ? <SoldWall cars={cars} /> : <p className="text-paper-2">Nothing sold yet.</p>}</div>
    </div>
  );
}
