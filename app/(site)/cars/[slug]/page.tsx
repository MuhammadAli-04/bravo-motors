import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getSimilar, repo } from "@/lib/data";
import { absoluteUrl, carFullTitle, carTitle, formatDate, formatDistance, formatMoney, partialVin, plateNo, specLine, whatsappLink } from "@/lib/format";
import { badgesFor, displayPrice, isDiscountActive } from "@/lib/status";
import { monthlyEstimate } from "@/lib/finance";
import { LABELS } from "@/lib/types";
import { toLite } from "@/lib/filters";
import { siteConfig } from "@/site.config";
import { Gallery } from "@/components/cars/Gallery";
import { FinanceCalculator, PanelActions, PartEx, PriceHistory, TestDrive } from "@/components/cars/DetailParts";
import { CarCard } from "@/components/cars/CarCard";
import { Price } from "@/components/cars/Price";
import { Badge, PlateNo } from "@/components/ui/brand";
import { MobileCarBar } from "@/components/cars/MobileCarBar";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const car = await repo.getCarBySlug((await params).slug);
  if (!car) return { title: "Car not found" };
  const dp = displayPrice(car);
  const title = `${carFullTitle(car)}${car.status === "sold" ? " (sold)" : ` for ${formatMoney(dp.price)}`}`;
  const description = `${car.year} ${car.make} ${car.model} ${car.variant}, ${formatDistance(car.mileage)}, ${LABELS.fuel[car.fuel]}, ${LABELS.transmission[car.transmission]}. ${car.description.slice(0, 120)}`;
  return { title, description, alternates: { canonical: `/cars/${car.slug}` }, openGraph: { title, description, type: "website", url: `/cars/${car.slug}` } };
}

export default async function CarPage({ params }: Props) {
  const car = await repo.getCarBySlug((await params).slug);
  if (!car || !car.published) notFound();
  const [settings, similar] = await Promise.all([repo.getSettings(), getSimilar(car, 6)]);
  const lite = toLite(car);
  const dp = displayPrice(car);
  const sold = car.status === "sold";
  const reserved = car.status === "reserved";
  const title = carTitle(car);
  const url = absoluteUrl(`/cars/${car.slug}`);
  const badges = badgesFor(car, { max: 3 });
  const enquiryCar = { id: car.id, slug: car.slug, year: car.year, make: car.make, model: car.model, variant: car.variant, stock_no: car.stock_no, status: car.status };
  const reduced = dp.kind != null && car.price_history.length > 1;

  const spec: [string, string][] = [
    ["Year", String(car.year)],
    ["Mileage", formatDistance(car.mileage)],
    ["Fuel", LABELS.fuel[car.fuel]],
    ["Gearbox", LABELS.transmission[car.transmission]],
    ["Engine", car.engine_cc ? `${car.engine_label} (${car.engine_cc.toLocaleString("en-GB")} cc)` : car.engine_label],
    ["Power", car.power_bhp ? `${car.power_bhp} bhp` : "Not recorded"],
    ["Drivetrain", LABELS.drivetrain[car.drivetrain]],
    ["Body", `${LABELS.body[car.body]}, ${car.doors} doors, ${car.seats} seats`],
    ["Colour", car.colour],
    ["Owners", car.owners != null ? `${car.owners} previous` : "Not recorded"],
    ["MOT until", formatDate(car.mot_until)],
    ["First registered", formatDate(car.registration_date)],
    ["VIN", partialVin(car.vin)],
    ["ULEZ", car.ulez ? "Compliant" : "Not compliant"],
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": ["Vehicle", "Car"],
    name: carFullTitle(car),
    brand: { "@type": "Brand", name: car.make },
    model: car.model,
    vehicleModelDate: String(car.year),
    mileageFromOdometer: { "@type": "QuantitativeValue", value: car.mileage, unitCode: siteConfig.distanceUnit === "miles" ? "SMI" : "KMT" },
    fuelType: LABELS.fuel[car.fuel],
    vehicleTransmission: LABELS.transmission[car.transmission],
    bodyType: LABELS.body[car.body],
    color: car.colour,
    numberOfPreviousOwners: car.owners ?? undefined,
    vehicleEngine: { "@type": "EngineSpecification", name: car.engine_label },
    image: car.images.map((i) => absoluteUrl(i.url)),
    url,
    offers: {
      "@type": "Offer",
      price: dp.price,
      priceCurrency: siteConfig.currency,
      availability: sold ? "https://schema.org/SoldOut" : car.status === "coming_soon" ? "https://schema.org/PreOrder" : reserved ? "https://schema.org/LimitedAvailability" : "https://schema.org/InStock",
      itemCondition: "https://schema.org/UsedCondition",
      seller: { "@type": "AutoDealer", name: siteConfig.name },
    },
  };

  const wrap = "mx-auto max-w-[90rem] px-4 sm:px-6 lg:px-10";
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <div className={`${wrap} pt-20 md:pt-24`}>
        <nav aria-label="Breadcrumb" className="py-3 text-[0.8125rem] text-muted">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li><Link href="/" className="hover:text-paper hover:underline">Home</Link></li>
            <li aria-hidden>/</li>
            <li><Link href="/cars" className="hover:text-paper hover:underline">Stock</Link></li>
            <li aria-hidden>/</li>
            <li><Link href={`/cars?make=${car.make.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`} className="hover:text-paper hover:underline">{car.make}</Link></li>
            <li aria-hidden>/</li>
            <li aria-current="page" className="text-paper-2">{car.model}</li>
          </ol>
        </nav>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_25rem] lg:gap-10 xl:grid-cols-[minmax(0,1fr)_27rem]">
          <div className="min-w-0">
            <Gallery images={car.images} title={title} sold={sold} spin={car.spin_frames} video={car.video_url} slug={car.slug} />
            {car.images.some((i) => !i.credit) && (
              <p className="mt-2 text-[0.75rem] text-muted">Studio stand-in illustration. Real photographs of this car will replace it.</p>
            )}
          </div>

          <aside aria-label="Price and actions" className="lg:row-span-2">
            <div className="lg:sticky lg:top-20">
              <div className="flex flex-wrap items-center gap-2">
                <PlateNo n={car.stock_no} />
                {badges.map((b) => <Badge key={b.kind} badge={b} />)}
              </div>
              <h1 className="display mt-4 text-[clamp(2rem,4vw,3rem)]">
                {car.make} {car.model}
              </h1>
              <p className="mt-2 text-[1.0625rem] text-paper-2">{car.year} · {specLine(car)}</p>
              <p className="num mt-1 text-[0.9375rem] text-muted">{formatDistance(car.mileage)} · {LABELS.fuel[car.fuel]} · {LABELS.transmission[car.transmission]}</p>

              <div className="mt-6 border-y border-line py-5">
                <Price car={lite} size="xl" showMonthly={false} />
                {!sold && siteConfig.finance.enabled && (
                  <p className="num mt-3 text-[0.9375rem] text-paper-2">
                    {car.vat_qualifying ? "Price plus VAT · " : ""}From <strong className="font-semibold text-paper">{formatMoney(monthlyEstimate(dp.price))}</strong> a month* <a href="#finance" className="text-muted underline underline-offset-4 hover:text-paper">Work it out</a>
                  </p>
                )}
                {!sold && !siteConfig.finance.enabled && car.vat_qualifying && <p className="num mt-3 text-[0.9375rem] text-paper-2">Price plus VAT</p>}
                {isDiscountActive(car) && car.discount_ends_at && <p className="mt-2 text-[0.8125rem] text-accent-deep">Reduced price until {formatDate(car.discount_ends_at, { day: "numeric", month: "long" })}</p>}
                {reserved && <p className="mt-3 text-[0.9375rem] text-accent-deep">Reserved by another buyer. Enquire to go on the list if it comes back.</p>}
                {car.status === "coming_soon" && <p className="mt-3 text-[0.9375rem] text-paper-2">Arriving shortly. Enquire to be first to see it.</p>}
              </div>

              <div className="mt-5">
                <PanelActions car={enquiryCar} url={url} phone={settings.dealer.phone} whatsapp={settings.dealer.whatsapp} sold={sold} reserved={reserved} />
              </div>

              {reduced && (
                <div className="mt-6 border-t border-line pt-5">
                  <h2 className="font-semibold">Price history</h2>
                  <div className="mt-3"><PriceHistory points={car.price_history} current={dp.price} /></div>
                </div>
              )}
            </div>
          </aside>

          <div className="min-w-0 space-y-16 pb-8 lg:pe-4">
            <section aria-labelledby="spec-h">
              <h2 id="spec-h" className="display-narrow text-2xl">Specification</h2>
              <dl className="num mt-4 grid border-t border-line sm:grid-cols-2">
                {spec.map(([k, v], i) => (
                  <div key={k} className={`flex items-baseline justify-between gap-4 border-b border-line py-3 sm:block ${i % 2 ? "sm:border-s sm:ps-5" : "sm:pe-5"}`}>
                    <dt className="spec-label">{k}</dt>
                    <dd className="text-end text-[1rem] sm:mt-1 sm:text-start">{v}</dd>
                  </div>
                ))}
              </dl>
            </section>

            <section aria-labelledby="notes-h">
              <h2 id="notes-h" className="display-narrow text-2xl">From the dealer</h2>
              <p className="mt-4 max-w-[65ch] text-[1.0625rem] leading-relaxed text-paper-2">{car.description}</p>
              <h3 className="mt-8 font-semibold">Service history</h3>
              <p className="mt-2 max-w-[65ch] text-paper-2">{car.service_history}</p>
            </section>

            <section aria-labelledby="feat-h">
              <h2 id="feat-h" className="display-narrow text-2xl">Equipment</h2>
              <ul className="mt-4 grid border-t border-line sm:grid-cols-2">
                {car.features.map((f, i) => (
                  <li key={f} className={`border-b border-line py-2.5 text-[0.9375rem] ${i % 2 ? "sm:border-s sm:ps-5" : "sm:pe-5"}`}>{f}</li>
                ))}
              </ul>
            </section>

            {!sold && siteConfig.finance.enabled && (
              <section id="finance" aria-labelledby="fin-h" className="scroll-mt-24">
                <h2 id="fin-h" className="display-narrow text-2xl">Finance calculator</h2>
                <p className="mt-2 text-paper-2">Based on {formatMoney(dp.price)}. Adjust the deposit, term and rate.</p>
                <div className="mt-6"><FinanceCalculator price={dp.price} representative={settings.finance.representativeExample} /></div>
              </section>
            )}

            {!sold && (
              <section aria-labelledby="td-h">
                <h2 id="td-h" className="display-narrow text-2xl">Book a test drive</h2>
                <div className="mt-5"><TestDrive car={enquiryCar} hours={settings.dealer.hours} /></div>
              </section>
            )}

            {!sold && (
              <section aria-labelledby="px-h">
                <h2 id="px-h" className="display-narrow text-2xl">Part exchange your car</h2>
                <p className="mt-2 max-w-[60ch] text-paper-2">Tell us what you're driving now and we'll take its value off the price of this one.</p>
                <div className="mt-5 max-w-xl"><PartEx carId={car.id} /></div>
              </section>
            )}
          </div>
        </div>
      </div>

      {similar.length > 0 && (
        <section aria-labelledby="sim-h" className="mt-16 border-t border-line pb-24 pt-14">
          <div className={wrap}>
            <div className="flex items-end justify-between gap-4">
              <h2 id="sim-h" className="display text-[clamp(1.75rem,3.6vw,2.5rem)]">{sold ? "Still for sale, and similar" : "Similar cars"}</h2>
              <Link href={`/cars?body=${car.body}`} className="text-[0.9375rem] font-semibold hover:text-accent-deep">More {LABELS.body[car.body].toLowerCase()}s</Link>
            </div>
          </div>
          <ul className="mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto px-4 pb-4 no-scrollbar sm:px-6 lg:px-10 xl:mx-auto xl:max-w-[90rem]">
            {similar.map((c) => <li key={c.id} className="snap-start"><CarCard car={c} variant="scroller" /></li>)}
          </ul>
        </section>
      )}

      <MobileCarBar
        price={sold ? "Sold" : formatMoney(dp.price)}
        sold={sold}
        car={enquiryCar}
        whatsapp={whatsappLink(settings.dealer.whatsapp, `Hello, I'm interested in the ${carFullTitle(car)} (Plate ${plateNo(car.stock_no)}): ${url}`)}
      />
    </>
  );
}
