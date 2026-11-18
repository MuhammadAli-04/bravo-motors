import Link from "next/link";
import { readFileSync } from "node:fs";
import path from "node:path";
import { getListing, getStats, repo } from "@/lib/data";
import { displayPrice, isForSale, isJustLanded } from "@/lib/status";
import { sortCars } from "@/lib/filters";
import { LABELS, type Body } from "@/lib/types";
import { siteConfig } from "@/site.config";
import { Hero } from "@/components/home/Hero";
import { SearchDock, RegInput } from "@/components/home/SearchDock";
import { Featured, JustLanded, PriceDrops, SectionHead, SoldWall, StockStrip } from "@/components/home/Sections";
import { FinanceTeaser, Matcher } from "@/components/home/Interactive";
import { typicalPrice } from "@/lib/finance";
import { Visit } from "@/components/home/Visit";
import { LeadForm } from "@/components/site/LeadForm";
import { IconClipboard, IconShield, IconSwap } from "@/components/ui/icons";

const TILES: { body: Body; label: string; href: string; test?: "electric" }[] = [
  { body: "suv", label: "SUV", href: "/cars?body=suv" },
  { body: "saloon", label: "Saloon", href: "/cars?body=saloon" },
  { body: "hatchback", label: "Hatchback", href: "/cars?body=hatchback" },
  { body: "coupe", label: "Coupe", href: "/cars?body=coupe" },
  { body: "pickup", label: "Pickup", href: "/cars?body=pickup" },
  { body: "hatchback", label: "Electric", href: "/cars?fuel=electric", test: "electric" },
];
const silhouette = (b: string) => readFileSync(path.join(process.cwd(), "public/silhouettes", `${b}.svg`), "utf8");
const TRUST_ICONS = { history: IconShield, inspected: IconClipboard, partex: IconSwap } as const;

export default async function Home() {
  const [{ cars, archived }, stats, settings] = await Promise.all([getListing(), getStats(), repo.getSettings()]);
  const now = Date.now();
  const forSale = cars.filter(isForSale);
  const landed = sortCars(forSale.filter((c) => isJustLanded(c, now)), "newest").slice(0, 8);
  const featured = forSale.filter((c) => c.featured && c.status !== "coming_soon").slice(0, 5);
  const drops = sortCars(forSale.filter((c) => displayPrice(c, now).kind), "reduced").slice(0, 5);
  const sold = sortCars(archived, "newest").sort((a, b) => (b.sold_at ?? "").localeCompare(a.sold_at ?? "")).slice(0, 8);
  const reducedNow = forSale.filter((c) => displayPrice(c, now).kind).length;
  const addedMonth = forSale.filter((c) => now - new Date(c.added_at).getTime() < 30 * 86_400_000).length;

  const strip = [
    { label: "Cars in stock", value: stats.inStock, note: "Counted from the stock list right now" },
    { label: "In this month", value: addedMonth, note: "Added in the last 30 days" },
    { label: "Reduced right now", value: reducedNow, note: "Lower than when they went on sale" },
    { label: "Sold and still shown", value: stats.sold, note: "Kept on the site with their final details" },
  ];
  if (stats.years != null) strip.splice(1, 0, { label: "Years trading", value: stats.years, note: `Since ${settings.dealer.foundedYear}` });
  if (stats.rating != null) strip.push({ label: "Average rating", value: Math.round(stats.rating * 10) / 10, note: `${stats.reviewCount} reviews` });

  const counts = TILES.map((t) => forSale.filter((c) => (t.test === "electric" ? c.fuel === "electric" : c.body === t.body)).length);
  const wrap = "mx-auto max-w-[90rem] px-4 sm:px-6 lg:px-10";

  return (
    <>
      <Hero
        lines={[`${stats.inStock} used cars.`, "Every price on show.", "Every sale, too."]}
        sub={`An independent dealer in ${settings.dealer.city}. Search the forecourt below, or call and ask about anything you can't find.`}
      >
        <div className="hidden md:block"><SearchDock /></div>
      </Hero>
      <div className={`${wrap} -mt-2 md:hidden`}><SearchDock /></div>

      <section aria-label="Why buy here" className={`${wrap} mt-10 md:mt-14`}>
        <ul className="grid gap-px border border-line bg-line sm:grid-cols-3">
          {settings.trust.map((t) => {
            const Icon = TRUST_ICONS[t.key as keyof typeof TRUST_ICONS] ?? IconShield;
            return (
              <li key={t.key} className="flex gap-3.5 bg-ground p-5">
                <Icon size={22} className="mt-0.5 shrink-0 text-accent-deep" />
                <div><p className="font-semibold">{t.label}</p><p className="mt-1 text-[0.875rem] text-paper-2">{t.detail}</p></div>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-label="Stock in numbers" className="mt-20 md:mt-28">
        <div className={wrap}><StockStrip stats={strip.slice(0, 4)} /></div>
      </section>

      <section aria-labelledby="landed" className="mt-24 md:mt-32">
        <span id="landed" className="sr-only">Just landed</span>
        <JustLanded cars={landed} />
      </section>

      {featured.length > 0 && (
        <section aria-labelledby="featured-h" className="mt-24 md:mt-32">
          <div className={wrap}><SectionHead id="featured-h" title="On the plinth" note="Cars we'd point you to first: well specified, well kept, fairly priced." href="/cars" linkLabel="All stock" /></div>
          <div className="mx-auto mt-8 max-w-[90rem] lg:border-y lg:border-line"><Featured cars={featured} /></div>
        </section>
      )}

      <section aria-labelledby="body-h" className={`${wrap} mt-24 md:mt-32`}>
        <SectionHead id="body-h" title="Browse by body" />
        <ul className="mt-8 grid grid-cols-2 gap-px border border-line bg-line md:grid-cols-3 lg:grid-cols-6">
          {TILES.map((t, i) => (
            <li key={t.label} className="bg-ground">
              <Link href={t.href} className={`group flex h-full flex-col p-4 transition-colors hover:bg-ground-2 md:p-5 ${counts[i] === 0 ? "pointer-events-none opacity-45" : ""}`} aria-label={`${t.label}, ${counts[i]} in stock`}>
                <div className="flex items-baseline justify-between">
                  <span className="display-narrow text-lg">{t.label}</span>
                  <span className="num text-[0.875rem] text-muted">{counts[i]}</span>
                </div>
                <span aria-hidden className="mt-6 block text-paper-2 transition-[color,transform] duration-500 ease-[var(--ease-out-expo)] [--bg:var(--color-ground)] group-hover:translate-x-1.5 group-hover:text-paper group-hover:[--bg:var(--color-ground-2)] rtl:-scale-x-100 [&_svg]:h-auto [&_svg]:w-full"
                  dangerouslySetInnerHTML={{ __html: silhouette(t.test === "electric" ? "hatchback" : t.body).replace(/<path d="([^"]+)"\/>/, '<path d="$1"/>') }} />
                {t.test === "electric" && <span className="mt-1 text-[0.75rem] text-muted">Battery electric</span>}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {drops.length > 0 && (
        <section aria-labelledby="drops-h" className={`${wrap} mt-24 md:mt-32`}>
          <SectionHead id="drops-h" title="Price drops" note="Each reduction is real and dated. The old price is the one the car was advertised at." href="/cars?c=price-drops" linkLabel={`All ${reducedNow} reduced`} />
          <PriceDrops cars={drops} />
        </section>
      )}

      <section aria-labelledby="match-h" className="mt-24 bg-ground-2 py-16 md:mt-32 md:py-24">
        <div className={wrap}>
          <h2 id="match-h" className="display mb-10 text-[clamp(1.9rem,4.4vw,3.25rem)]">Not sure what you want?</h2>
          <Matcher />
        </div>
      </section>

      {siteConfig.finance.enabled && (
        <section aria-labelledby="fin-h" className={`${wrap} mt-24 md:mt-32`}>
          <SectionHead id="fin-h" title="What it costs a month" note="Move the sliders. This is an estimate, not a quote." />
          <div className="mt-10"><FinanceTeaser typical={typicalPrice(forSale)} /></div>
        </section>
      )}

      <section aria-labelledby="sell-h" className={`${wrap} mt-24 md:mt-32`}>
        <div className="grid gap-10 border border-line p-5 md:p-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
          <div>
            <h2 id="sell-h" className="display text-[clamp(1.9rem,4.4vw,3.25rem)]">Selling, or part exchanging?</h2>
            <p className="mt-4 max-w-md text-paper-2">Send the registration and mileage. We'll come back with a figure, usually the same day. You don't have to buy from us.</p>
          </div>
          <LeadForm kind="part_exchange" submitLabel="Get a valuation" done="Thanks. We'll call or WhatsApp you with a figure, usually the same day.">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5 sm:col-span-2"><span className="text-[0.875rem] font-medium text-paper-2">Registration</span><RegInput large /></label>
              <label className="flex flex-col gap-1.5"><span className="text-[0.875rem] font-medium text-paper-2">Mileage</span><input name="meta.mileage" required inputMode="numeric" className="field num" /></label>
              <label className="flex flex-col gap-1.5"><span className="text-[0.875rem] font-medium text-paper-2">Mobile</span><input name="phone" type="tel" required autoComplete="tel" className="field" /></label>
              <label className="flex flex-col gap-1.5 sm:col-span-2"><span className="text-[0.875rem] font-medium text-paper-2">Name</span><input name="name" required autoComplete="name" className="field" /></label>
            </div>
          </LeadForm>
        </div>
      </section>

      {sold.length > 0 && (
        <section aria-labelledby="sold-h" className={`${wrap} mt-24 md:mt-32`}>
          <SectionHead id="sold-h" title="Recently sold" note="Gone to new owners. We leave them up so you can see what we sell and what it went for." href="/sold" linkLabel="The full archive" />
          <div className="mt-8"><SoldWall cars={sold} /></div>
        </section>
      )}

      <section aria-labelledby="rev-h" className={`${wrap} mt-24 md:mt-32`}>
        <SectionHead id="rev-h" title="Reviews" />
        {settings.reviews.length ? (
          <ul className="mt-8 grid gap-px border border-line bg-line md:grid-cols-3">
            {settings.reviews.map((r) => (
              <li key={r.id} className="bg-ground p-6">
                <p className="num text-accent-deep" aria-label={`${r.rating} out of 5`}>{"★".repeat(r.rating)}</p>
                <blockquote className="mt-3 text-[1rem]">{r.body}</blockquote>
                <p className="mt-4 text-[0.8125rem] text-muted">{r.author} · {r.source} · {r.date}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-8 max-w-xl border-s-0 text-paper-2">
            No reviews have been added yet. We only show real reviews, each with its source and date. The owner adds them in Admin, Settings.
          </p>
        )}
      </section>

      <section id="visit" aria-labelledby="visit-h" className={`${wrap} mt-24 scroll-mt-24 pb-24 md:mt-32`}>
        <SectionHead id="visit-h" title="Come and see them" />
        <div className="mt-8"><Visit dealer={settings.dealer} /></div>
      </section>
    </>
  );
}

export const metadata = { title: { absolute: `${siteConfig.name}: used cars, plainly described` } };
void LABELS;
