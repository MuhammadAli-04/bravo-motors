import { repo } from "@/lib/data";
import { PageHead, pageWrap } from "@/components/site/Page";
export const metadata = { title: "Photo credits" };
export default async function Credits() {
  const cars = await repo.listCars();
  const credited = cars.flatMap((c) => c.images.filter((i) => i.credit).map((i) => ({ car: `${c.year} ${c.make} ${c.model}`, ...i.credit! })));
  return (
    <div className={pageWrap}>
      <PageHead title="Photo credits" />
      <div className="mt-8 max-w-3xl space-y-4 text-paper-2">
        <p>The demo stock is shown with studio stand-in illustrations drawn for this site. They are not photographs of the cars listed.</p>
        <p>Openly licensed photographs (Wikimedia Commons, CC0 / CC BY / CC BY-SA only) can be loaded with <code className="rounded-[2px] bg-ground-2 px-1.5 py-0.5 text-paper">npm run photos:fetch</code>. Each one is credited below with its author, licence and source.</p>
        {credited.length > 0 && (
          <table className="mt-6 w-full text-[0.9375rem]">
            <thead><tr className="border-b border-line text-start"><th className="py-2 text-start">Car</th><th className="text-start">Author</th><th className="text-start">Licence</th><th className="text-start">Source</th></tr></thead>
            <tbody>{credited.map((c, i) => <tr key={i} className="border-b border-line"><td className="py-2">{c.car}</td><td>{c.author}</td><td>{c.license}</td><td><a className="underline" href={c.source}>Commons</a></td></tr>)}</tbody>
          </table>
        )}
      </div>
    </div>
  );
}
