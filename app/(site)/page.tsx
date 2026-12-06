import Link from "next/link";
import { getListing, repo } from "@/lib/data";
import { displayPrice, isForSale } from "@/lib/status";
import { sortCars, type CarLite } from "@/lib/filters";
import { siteConfig } from "@/site.config";
import { HeroStage } from "@/components/home/HeroStage";
import { SearchCard, RegInput } from "@/components/home/SearchCard";
import { BodyTiles, PriceDrops, SectionHead, SoldRow } from "@/components/home/Sections";
import { FinanceTeaser } from "@/components/home/Interactive";
import { typicalPrice } from "@/lib/finance";
import { Visit } from "@/components/home/Visit";
import { CarCard } from "@/components/cars/CarCard";
import { ContactForm, ContactMethods } from "@/components/site/ContactBlock";
import { PhotoPicker } from "@/components/site/SellFields";
import { LeadForm } from "@/components/site/LeadForm";
import { IconAward, IconClipboard, IconShield, IconStar, IconSwap } from "@/components/ui/icons";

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
const QUICK = [
  { label: "Automatic", href: "/cars?c=automatic" },
  { label: `Under ${new Intl.NumberFormat("en-GB", { style: "currency", currency: siteConfig.currency, maximumFractionDigits: 0 }).format(siteConfig.stock.underPrice)}`, href: "/cars?c=under" },
  { label: "Electric & hybrid", href: "/cars?c=electric-hybrid" },
  { label: "7 seats", href: "/cars?c=7-seaters" },
  { label: "Reduced", href: "/cars?c=price-drops" },
];
const TRUST_ICONS = { history: IconShield, inspected: IconClipboard, partex: IconSwap, warranty: IconAward } as const;
const DAY = 86_400_000;

export default async function Home() {
  const [{ cars, archived }, settings] = await Promise.all([getListing(), repo.getSettings()]);
  const now = Date.now();
  const forSale = cars.filter(isForSale);
  const hero = forSale.find((c) => c.featured && c.status === "available" && c.images.length) ?? forSale[0];
  // 8 fill two rows of four. The hero car is left out of the grid only when there are more than
  // 8 cars to show; with fewer, every car belongs in the grid, the hero car included.
  const GRID = 8;
  const withPhotos = forSale.filter((c) => c.images.length);
  const pool = withPhotos.length > GRID ? withPhotos.filter((c) => c.id !== hero?.id) : withPhotos.length ? withPhotos : forSale;
  const arrived: CarLite[] = sortCars(pool, "newest").slice(0, GRID);
  const drops = sortCars(forSale.filter((c) => displayPrice(c, now).kind && c.status === "available"), "reduced").slice(0, 3);
  const sold = [...archived].sort((a, b) => (b.sold_at ?? "").localeCompare(a.sold_at ?? "")).slice(0, 6);
  const reducedWeek = forSale.filter((c) => c.price_reduced_at && now - new Date(c.price_reduced_at).getTime() < 7 * DAY).length
    + forSale.filter((c) => !c.price_reduced_at && displayPrice(c, now).kind === "discount" && c.discount_starts_at && now - new Date(c.discount_starts_at).getTime() < 7 * DAY).length;
  const soldMonth = archived.filter((c) => c.sold_at && now - new Date(c.sold_at).getTime() < 30 * DAY).length;

  const tiles = BODY_TILES.map((t) => {
    const match = forSale.filter(t.test).filter((c) => c.images.length);
    const pick = match.find((c) => c.make === t.pick) ?? match[0];
    return { label: t.label, href: t.href, count: forSale.filter(t.test).length, image: pick?.images[0] ?? null };
  }).filter((t) => t.count > 0).slice(0, 6);

  const live = [
    `${forSale.length} in stock`,
    reducedWeek ? `${reducedWeek} reduced this week` : null,
    soldMonth ? `${soldMonth} sold this month` : null,
  ].filter(Boolean).join(" · ");

  return (
    <>
      <HeroStage
        hero={hero}
        headline={forSale.length ? <>{forSale.length} {forSale.length === 1 ? "car" : "cars"}. Every price on show.</> : <>New stock arriving soon.</>}
        sub={`An independent used car dealer in ${settings.dealer.city}. Real photos, full prices and an honest condition report on every car.`}
        search={<SearchCard />}
        below={
          <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
            <ul className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 md:mx-0 md:px-0" aria-label="Quick searches">
              {QUICK.map((q) => <li key={q.href} className="shrink-0"><Link href={q.href} className="pill min-h-9 bg-bg">{q.label}</Link></li>)}
            </ul>
            <p className="num hidden shrink-0 text-[0.875rem] font-medium text-ink-2 lg:block">{live}</p>
          </div>
        }
      />

      <section aria-labelledby="used-h" className="wrap mt-14 md:mt-20">
        {forSale.length > 0 ? (
          <>
            <SectionHead id="used-h" title="Used cars" note="The newest cars on the forecourt." href="/cars" linkLabel={`See all ${forSale.length} ${forSale.length === 1 ? "car" : "cars"}`} />
            <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {arrived.map((c, i) => (
                <li key={c.id} className={i > 3 ? "hidden sm:block" : ""}><CarCard car={c} variant="tile" priority={i < 2} /></li>
              ))}
            </ul>
          </>
        ) : (
          <>
            <SectionHead id="used-h" title="Used cars" />
            <div className="mt-6 rounded-[20px] border border-line p-6 md:p-8">
              <p className="text-[1.125rem] font-semibold">No cars on the forecourt right now.</p>
              <p className="mt-1 max-w-[52ch] text-ink-2">New stock is on its way. Tell us what you&apos;re looking for and we&apos;ll let you know when a match arrives.</p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link href="/contact" className="btn btn-primary">Tell us what you want</Link>
                <Link href="/sell" className="btn btn-secondary">Sell us your car</Link>
              </div>
            </div>
          </>
        )}
      </section>

      {settings.trust.length > 0 && (
        <section aria-label="Why buy here" className="wrap mt-10 md:mt-14">
          <ul className="grid gap-x-8 gap-y-5 border-y border-line py-6 sm:grid-cols-2 lg:grid-cols-4">
            {settings.trust.map((t) => {
              const Icon = TRUST_ICONS[t.key as keyof typeof TRUST_ICONS] ?? IconShield;
              return (
                <li key={t.key} className="flex gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-soft text-brand"><Icon size={20} /></span>
                  <div><p className="font-semibold">{t.label}</p><p className="mt-0.5 text-[0.875rem] leading-snug text-ink-2">{t.detail}</p></div>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {tiles.length > 0 && (
        <section aria-labelledby="body-h" className="wrap mt-16 md:mt-24">
          <SectionHead id="body-h" title="Shop by body type" href="/cars" linkLabel="All used cars" />
          <div className="mt-6"><BodyTiles tiles={tiles} /></div>
        </section>
      )}

      {drops.length > 0 && (
        <section aria-labelledby="drops-h" className="wrap mt-16 md:mt-24">
          <SectionHead id="drops-h" title="Price drops" note="Every reduction is real and dated. The old price is the one it was advertised at." href="/cars?c=price-drops" linkLabel="All reduced cars" />
          <div className="mt-6"><PriceDrops cars={drops} /></div>
        </section>
      )}

      <section aria-label={siteConfig.finance.enabled ? "Finance and selling" : "Selling your car"} className="mt-16 bg-surface py-14 md:mt-24 md:py-20">
        <div className={`wrap grid gap-5 ${siteConfig.finance.enabled ? "lg:grid-cols-2" : ""}`}>
          {siteConfig.finance.enabled && (
            <div className="rounded-[20px] bg-bg p-5 md:p-7">
              <h2 className="heading-sm text-[1.625rem]">What would it cost a month?</h2>
              <p className="mt-1 text-ink-2">Move the sliders. An estimate, not a quote.</p>
              <div className="mt-6"><FinanceTeaser typical={typicalPrice(forSale)} /></div>
            </div>
          )}
          <div className={`rounded-[20px] bg-bg p-5 md:p-7 ${siteConfig.finance.enabled ? "" : "mx-auto w-full max-w-3xl"}`}>
            <h2 className="heading-sm text-[1.625rem]">What&apos;s your car worth?</h2>
            <p className="mt-1 text-ink-2">Send the registration and mileage. We reply with a figure, usually the same day. You don&apos;t have to buy from us.</p>
            <LeadForm kind="part_exchange" submitLabel="Get a valuation" full done="Thanks. We'll call or WhatsApp you with a figure, usually the same day." className="mt-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="flex flex-col gap-1.5 sm:col-span-2"><span className="text-[0.875rem] font-medium">Registration</span><RegInput large /></label>
                <label className="flex flex-col gap-1.5"><span className="text-[0.875rem] font-medium">Mileage</span><input name="meta.mileage" required inputMode="numeric" className="field num" placeholder="42,000" /></label>
                <label className="flex flex-col gap-1.5"><span className="text-[0.875rem] font-medium">Mobile</span><input name="phone" type="tel" required autoComplete="tel" className="field" /></label>
                <label className="flex flex-col gap-1.5 sm:col-span-2"><span className="text-[0.875rem] font-medium">Name</span><input name="name" required autoComplete="name" className="field" /></label>
                <div className="sm:col-span-2"><PhotoPicker /></div>
              </div>
            </LeadForm>
          </div>
        </div>
      </section>

      {sold.length > 0 && (
        <section aria-labelledby="sold-h" className="wrap mt-16 md:mt-24">
          <SectionHead id="sold-h" title="Recently sold" note="We keep sold cars up so you can see what we sell, and what it went for." href="/sold" linkLabel="All sold cars" />
          <div className="mt-6"><SoldRow cars={sold} /></div>
        </section>
      )}

      {settings.reviews.length > 0 && (
        <section aria-labelledby="rev-h" className="wrap mt-16 md:mt-24">
          <h2 id="rev-h" className="heading text-[clamp(1.75rem,3.6vw,2.5rem)]">Reviews</h2>
          <ul className="mt-5 grid gap-4 md:grid-cols-3">
            {settings.reviews.slice(0, 3).map((r) => (
              <li key={r.id} className="rounded-2xl border border-line p-5">
                <p className="flex gap-0.5 text-[#f2a900]" aria-label={`${r.rating} out of 5`}>{Array.from({ length: r.rating }, (_, k) => <IconStar key={k} size={16} fill="currentColor" />)}</p>
                <blockquote className="mt-2 text-[0.9375rem]">{r.body}</blockquote>
                <p className="mt-3 text-[0.8125rem] text-muted">{r.author} · {r.source} · {r.date}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section id="visit" aria-labelledby="visit-h" className="wrap mt-16 scroll-mt-24 md:mt-24">
        <SectionHead id="visit-h" title="Visit us" href="/visit" linkLabel="Getting here and opening times" />
        <div className="mt-5"><Visit dealer={settings.dealer} /></div>
      </section>

      <section id="contact" aria-labelledby="contact-h" className="mt-16 scroll-mt-24 pb-20 md:mt-24 md:pb-28">
        <div className="wrap grid gap-8 lg:grid-cols-[1fr_1.25fr] lg:gap-8">
          <div>
            <h2 id="contact-h" className="heading text-[clamp(1.75rem,3.6vw,2.5rem)]">Contact us</h2>
            <p className="mt-1.5 max-w-md text-[1rem] text-ink-2">Ask about a car, a part exchange or anything else. Call, WhatsApp, or send a message.</p>
            <div className="mt-6"><ContactMethods dealer={settings.dealer} /></div>
          </div>
          <div className="rounded-[20px] bg-surface p-5 md:p-7"><ContactForm /></div>
        </div>
      </section>
    </>
  );
}

export const metadata = { title: { absolute: `${siteConfig.name}: used cars in ${siteConfig.dealer.city}, every price on show` } };
