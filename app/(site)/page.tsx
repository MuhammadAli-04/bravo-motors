import Image from "next/image";
import Link from "next/link";
import { getListing, repo } from "@/lib/data";
import { displayPrice, isForSale } from "@/lib/status";
import { sortCars, type CarLite } from "@/lib/filters";
import { siteConfig } from "@/site.config";
import { Hero } from "@/components/home/Hero";
import { MakeTicker } from "@/components/home/MakeTicker";
import { BodyTiles, PriceDrops, SectionHead, SoldRow, TrustGrid } from "@/components/home/Sections";
import { FinanceTeaser } from "@/components/home/Interactive";
import { typicalPrice } from "@/lib/finance";
import { Visit } from "@/components/home/Visit";
import { CarCard } from "@/components/cars/CarCard";
import { IconArrow, IconAward, IconClipboard, IconShield, IconStar, IconSwap } from "@/components/ui/icons";

const BODY_TILES: { key: string; label: string; href: string; test: (c: CarLite) => boolean; pick?: string }[] = [
  { key: "suv", label: "SUV", href: "/cars?body=suv", test: (c) => c.body === "suv", pick: "Skoda" },
  { key: "hatchback", label: "Hatchback", href: "/cars?body=hatchback", test: (c) => c.body === "hatchback", pick: "Kia" },
  { key: "electric", label: "Electric", href: "/cars?fuel=electric", test: (c) => c.fuel === "electric", pick: "Tesla" },
  { key: "hybrid", label: "Hybrid", href: "/cars?fuel=hybrid,plug_in_hybrid", test: (c) => c.fuel === "hybrid" || c.fuel === "plug_in_hybrid", pick: "Nissan" },
  { key: "7", label: "7 seats", href: "/cars?c=7-seaters", test: (c) => c.seats >= 7, pick: "Mercedes-Benz" },
  { key: "pickup", label: "Pickup & 4x4", href: "/cars?c=4x4", test: (c) => c.body === "pickup" || c.drivetrain === "4x4", pick: "Ford" },
  { key: "saloon", label: "Saloon", href: "/cars?body=saloon", test: (c) => c.body === "saloon" },
  { key: "estate", label: "Estate", href: "/cars?body=estate", test: (c) => c.body === "estate" },
];
const TRUST_ICONS = { history: IconShield, inspected: IconClipboard, partex: IconSwap, warranty: IconAward } as const;
const SELL_POINTS = [
  ["Send the registration and mileage", "Photos help, but they're optional."],
  ["A figure back, usually the same day", "By phone or WhatsApp, whichever you prefer."],
  ["Part exchange or a straight sale", "You don't have to buy a car from us."],
];
const DAY = 86_400_000;
const makeSlug = (m: string) => m.toLowerCase().replace(/[^a-z0-9]+/g, "-");

export default async function Home() {
  const [{ cars, archived }, settings] = await Promise.all([getListing(), repo.getSettings()]);
  const now = Date.now();
  const forSale = cars.filter(isForSale);
  const arrivals = sortCars(forSale.filter((c) => c.images.length), "newest").slice(0, 6);
  const drops = sortCars(forSale.filter((c) => displayPrice(c, now).kind && c.status === "available"), "reduced").slice(0, 3);
  const sold = [...archived].sort((a, b) => (b.sold_at ?? "").localeCompare(a.sold_at ?? "")).slice(0, 4);
  const reducedWeek = forSale.filter((c) => c.price_reduced_at && now - new Date(c.price_reduced_at).getTime() < 7 * DAY).length
    + forSale.filter((c) => !c.price_reduced_at && displayPrice(c, now).kind === "discount" && c.discount_starts_at && now - new Date(c.discount_starts_at).getTime() < 7 * DAY).length;
  const soldMonth = archived.filter((c) => c.sold_at && now - new Date(c.sold_at).getTime() < 30 * DAY).length;
  const n = forSale.length;
  // Labels never quote the stock count: a small forecourt reads as a weak one.
  const seeAll = "Browse all cars";

  // No photo twice on the page: each tile picks the
  // first frame of its own cars that nothing above it has used yet (a car's other angles count).
  const used = new Set<string>();
  const freshPhoto = (pool: CarLite[], prefer?: string) => {
    const ordered = [...pool].sort((a, b) => Number(b.make === prefer) - Number(a.make === prefer));
    for (const round of [0, 1, 2, 3]) for (const c of ordered) {
      const img = c.images[round];
      if (img && !used.has(img.url)) { used.add(img.url); return img; }
    }
    return null;
  };
  const tiles = BODY_TILES.map((t) => {
    const match = forSale.filter(t.test);
    return { label: t.label, href: t.href, count: match.length, image: match.length ? freshPhoto(match, t.pick) : null };
  }).filter((t) => t.count > 0 && t.image).slice(0, 6);

  const makes = Object.entries(forSale.reduce<Record<string, number>>((m, c) => ({ ...m, [c.make]: (m[c.make] ?? 0) + 1 }), {}))
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([name, count]) => ({ name, count, href: `/cars?make=${makeSlug(name)}` }));

  const trust = settings.trust.map((t) => ({ ...t, Icon: TRUST_ICONS[t.key as keyof typeof TRUST_ICONS] ?? IconShield }));
  // The valuation section shows a real car from the forecourt, not a frame used above it.
  const sellPhoto = freshPhoto(forSale);

  const live = [
    reducedWeek ? `${reducedWeek} reduced this week` : null,
    soldMonth ? `${soldMonth} sold this month` : null,
  ].filter(Boolean).join(" · ");

  return (
    <>
      <Hero
        headline={n ? <>Used cars in {settings.dealer.city}. Every price on show.</> : <>New stock arriving soon.</>}
        sub={`An independent dealer with real photos, full prices and an honest condition report on every car.`}
        live={n && live ? live : undefined}
        actions={n ? (
          <>
            <Link href="/cars" className="btn btn-primary btn-lg">{seeAll} <IconArrow size={18} /></Link>
            <Link href="/cars?c=just-landed" className="btn btn-light btn-lg">Just arrived</Link>
            {drops.length > 0 && <Link href="/cars?c=price-drops" className="btn btn-light btn-lg">Reduced</Link>}
          </>
        ) : (
          <>
            <Link href="/contact" className="btn btn-primary btn-lg">Tell us what you want</Link>
            <Link href="/sell" className="btn btn-light btn-lg">Sell us your car</Link>
          </>
        )}
      />

      {makes.length >= 3 && <div className="mt-6 md:mt-8"><MakeTicker makes={makes} /></div>}

      {n === 0 && (
        <section aria-labelledby="empty-h" className="wrap mt-16 md:mt-24">
          <div className="rounded-[24px] border border-line p-6 md:p-10">
            <h2 id="empty-h" className="title">No cars on the forecourt right now.</h2>
            <p className="lede mt-3 max-w-[52ch]">New stock is on its way. Tell us what you&apos;re looking for and we&apos;ll let you know when a match arrives.</p>
          </div>
        </section>
      )}

      {/* Browsing only helps when the tiles split the stock: two tiles that each hold every car are not a choice. */}
      {tiles.filter((t) => t.count < n).length >= 2 && (
        <section aria-labelledby="body-h" className="wrap mt-16 md:mt-24">
          <SectionHead id="body-h" title="Browse by body type" note="Real cars from the forecourt, counted live." />
          <div className="mt-8 md:mt-12"><BodyTiles tiles={tiles} /></div>
        </section>
      )}

      {arrivals.length > 0 && (
        <section aria-labelledby="new-h" className="panel-bleed mt-16 bg-surface py-16 md:mt-24 md:py-24">
          <div className="wrap">
            <SectionHead id="new-h" title="Just arrived" note="The newest cars on the forecourt, each with its full price and real photos." href="/cars" linkLabel={seeAll} />
            <ul className="mt-10 grid gap-5 sm:grid-cols-2 md:mt-14 lg:grid-cols-3 lg:gap-6">
              {arrivals.map((c, i) => <li key={c.id}><CarCard car={c} variant="tile" priority={i < 3} now={now} /></li>)}
            </ul>
          </div>
        </section>
      )}

      {drops.length > 0 && (
        <section aria-labelledby="drops-h" className="wrap mt-16 md:mt-28">
          <SectionHead id="drops-h" title="Price drops" note="Every reduction is real and dated. The old price is the one it was advertised at." href="/cars?c=price-drops" linkLabel="All reduced cars" />
          <div className="mt-10 md:mt-14"><PriceDrops cars={drops} /></div>
        </section>
      )}

      {trust.length > 0 && (
        <section aria-labelledby="why-h" className="panel-bleed mt-16 bg-surface py-16 md:mt-28 md:py-24">
          <div className="wrap">
            <SectionHead id="why-h" title="Why buy from Bravo" note="What every car on the forecourt has been through before it gets a price." />
            <div className="mt-10 md:mt-14"><TrustGrid items={trust} /></div>
          </div>
        </section>
      )}

      <section aria-labelledby="sell-h" className="wrap mt-16 md:mt-28">
        <div className="grid items-center gap-8 md:grid-cols-2 md:gap-12 lg:gap-20">
          {sellPhoto && (
            <div className="relative aspect-[4/3] overflow-hidden rounded-[24px] bg-surface md:aspect-[5/6] md:rounded-[28px]">
              <Image src={sellPhoto.url} alt="" fill sizes="(min-width: 768px) 46vw, 100vw" className="object-cover" style={{ objectPosition: sellPhoto.focus ?? "50% 55%" }} />
            </div>
          )}
          <div className={sellPhoto ? "" : "md:col-span-2 md:max-w-2xl"}>
            <div data-reveal>
              <h2 id="sell-h" className="title">What&apos;s your car worth?</h2>
              <p className="lede mt-4 max-w-[46ch]">Selling outright or part exchanging, the price is a real figure from the people who would buy it.</p>
            </div>
            <ul className="mt-8 space-y-5">
              {SELL_POINTS.map(([a, b]) => (
                <li key={a} className="flex gap-4">
                  <span aria-hidden className="mt-1 grid size-6 shrink-0 place-items-center rounded-full bg-brand-soft"><span className="size-2 rounded-full bg-brand" /></span>
                  <div>
                    <p className="heading-sm text-[1.1875rem]">{a}</p>
                    <p className="mt-0.5 text-[0.9375rem] text-ink-2">{b}</p>
                  </div>
                </li>
              ))}
            </ul>
            <Link href="/sell" className="btn btn-primary btn-lg mt-9">Get a valuation <IconArrow size={18} /></Link>
          </div>
        </div>
      </section>

      {siteConfig.finance.enabled && (
        <section aria-labelledby="fin-h" className="wrap mt-16 md:mt-28">
          <div className="on-surface rounded-[28px] bg-surface p-5 md:p-10">
            <h2 id="fin-h" className="heading-sm text-[1.75rem]">What would it cost a month?</h2>
            <p className="mt-1 text-ink-2">Move the sliders. An estimate, not a quote.</p>
            <div className="mt-6"><FinanceTeaser typical={typicalPrice(forSale)} /></div>
          </div>
        </section>
      )}

      {sold.length > 0 && (
        <section aria-labelledby="sold-h" className="panel-bleed mt-16 bg-surface py-16 md:mt-28 md:py-24">
          <div className="wrap">
            <SectionHead id="sold-h" title="Recently sold" note="Sold cars stay up, so you can see what we sell and what it went for." href="/sold" linkLabel="All sold cars" />
            <div className="mt-10 md:mt-14"><SoldRow cars={sold} /></div>
          </div>
        </section>
      )}

      {settings.reviews.length > 0 && (
        <section aria-labelledby="rev-h" className="wrap mt-16 md:mt-28">
          <SectionHead id="rev-h" title="Reviews" />
          <ul className="mt-10 grid gap-5 md:grid-cols-3">
            {settings.reviews.slice(0, 3).map((r) => (
              <li key={r.id} className="rounded-[24px] border border-line p-6">
                <p className="flex gap-0.5 text-[#f2a900]" aria-label={`${r.rating} out of 5`}>{Array.from({ length: r.rating }, (_, k) => <IconStar key={k} size={16} fill="currentColor" />)}</p>
                <blockquote className="mt-3 text-[1rem] leading-relaxed">{r.body}</blockquote>
                <p className="mt-4 text-[0.8125rem] text-muted">{r.author} · {r.source} · {r.date}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="cta-h" className="mt-16 py-16 md:mt-28 md:py-24">
        <div className="wrap">
          <SectionHead id="cta-h" center title="Come and see one in person" note="Tell us which car and when you'd like to come. Call, WhatsApp or send a message." />
          <div className="mt-8 flex flex-wrap justify-center gap-2.5">
            <Link href="/contact" className="btn btn-primary btn-lg">Book a test drive</Link>
            {n > 0 && <Link href="/cars" className="btn btn-secondary btn-lg">{seeAll}</Link>}
          </div>
        </div>
      </section>

      <section id="visit" aria-labelledby="visit-h" className="panel-bleed scroll-mt-24 bg-surface py-14 md:py-20">
        <div className="wrap">
          <SectionHead id="visit-h" title="Visit the forecourt" href="/visit" linkLabel="Getting here" />
          <div className="mt-10 md:mt-12"><Visit dealer={settings.dealer} /></div>
        </div>
      </section>
    </>
  );
}

export const metadata = { title: { absolute: `${siteConfig.name}: used cars in ${siteConfig.dealer.city}, every price on show` } };
