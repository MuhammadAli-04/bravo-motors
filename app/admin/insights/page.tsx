import Link from "next/link";
import { requireActor } from "@/lib/auth";
import { repo } from "@/lib/data";
import { carTitle, daysSince, formatMoney } from "@/lib/format";

export default async function Insights() {
  await requireActor();
  const [cars, leads] = await Promise.all([repo.listCars({ includeUnpublished: true }), repo.listLeads()]);
  const live = cars.filter((c) => c.status !== "sold");
  const enq = (id: string) => leads.filter((l) => l.car_id === id).length;
  const top = (k: (c: (typeof cars)[number]) => number, n = 5) => [...live].sort((a, b) => k(b) - k(a)).slice(0, n);
  const avgDays = live.length ? Math.round(live.reduce((a, c) => a + daysSince(c.added_at), 0) / live.length) : 0;
  const cards: { title: string; rows: (typeof cars)[number][]; val: (c: (typeof cars)[number]) => string }[] = [
    { title: "Most viewed", rows: top((c) => c.view_count), val: (c) => `${c.view_count} views` },
    { title: "Most saved", rows: top((c) => c.save_count), val: (c) => `${c.save_count} saves` },
    { title: "Most enquiries", rows: top((c) => enq(c.id)), val: (c) => `${enq(c.id)} leads` },
    { title: "Longest in stock", rows: top((c) => daysSince(c.added_at)), val: (c) => `${daysSince(c.added_at)} days` },
  ];
  return (
    <main className="mx-auto max-w-6xl px-4 py-6">
      <h1 className="display text-3xl md:text-4xl">Insights</h1>
      <p className="mt-1 text-ink-2">Counted from real visits, saves and leads on this site.</p>
      <dl className="num mt-6 grid grid-cols-2 border-y border-day-line md:grid-cols-4">
        {[["Cars for sale", live.length], ["Stock value", formatMoney(live.reduce((a, c) => a + c.price, 0))], ["Average days in stock", avgDays], ["Leads this month", leads.filter((l) => daysSince(l.created_at) < 30).length]].map(([k, v], i) => (
          <div key={String(k)} className={`py-5 ${i % 2 ? "border-s border-day-line ps-4" : "pe-4"} ${i > 1 ? "border-t border-day-line md:border-t-0" : ""} ${i === 2 ? "md:border-s md:ps-4" : ""}`}>
            <dt className="spec-label">{k}</dt><dd className="display mt-2 text-3xl">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {cards.map((c) => {
          return (
            <section key={c.title} className="border border-day-line bg-white p-4">
              <h2 className="font-semibold">{c.title}</h2>
              <ol className="mt-3 divide-y divide-day-line">
                {c.rows.map((r, i) => (
                  <li key={r.id} className="num flex items-center gap-3 py-2 text-[0.9375rem]">
                    <span className="w-4 text-ink-2">{i + 1}</span>
                    <Link href={`/admin/cars/${r.id}`} className="flex-1 truncate hover:underline">{carTitle(r)}</Link>
                    <span className="font-semibold">{c.val(r)}</span>
                  </li>
                ))}
              </ol>
            </section>
          );
        })}
      </div>
    </main>
  );
}
