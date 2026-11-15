import { repo } from "@/lib/data";
import { PageHead, pageWrap } from "@/components/site/Page";
export const metadata = { title: "Photo credits" };
export default async function Credits() {
  const cars = await repo.listCars();
  const credited = cars.flatMap((c) => c.images.filter((i) => i.credit).map((i) => ({ car: `${c.year} ${c.make} ${c.model}`, ...i.credit! })));
  return (
    <div className={pageWrap}>
      <PageHead title="Photo credits" />
      <div className="mt-8 max-w-3xl space-y-4 text-ink-2">
        <p>The demo stock is shown with real photographs used under the Unsplash licence. They show cars of the same make and model, not the exact cars listed. Real photos of each car will replace them.</p>
        <p>The Unsplash licence does not require credit, but we credit every photographer anyway.</p>
        {credited.length > 0 && (
          <table className="mt-6 w-full text-[0.9375rem] text-ink">
            <thead><tr className="border-b border-line text-start"><th className="py-2 text-start">Car</th><th className="text-start">Author</th><th className="text-start">Licence</th><th className="text-start">Source</th></tr></thead>
            <tbody>{credited.map((c, i) => <tr key={i} className="border-b border-line"><td className="py-2">{c.car}</td><td>{c.author}</td><td>{c.license}</td><td><a className="link" href={c.source} target="_blank" rel="noopener">Unsplash</a></td></tr>)}</tbody>
          </table>
        )}
      </div>
    </div>
  );
}
