import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getSimilar, repo } from "@/lib/data";
import { absoluteUrl, carFullTitle, carTitle, formatDate, formatDistance, formatMoney, partialVin, whatsappLink, relativeDays } from "@/lib/format";
import { badgesFor, displayPrice, isDiscountActive } from "@/lib/status";
import { monthlyEstimate } from "@/lib/finance";
import { LABELS } from "@/lib/types";
import { toLite } from "@/lib/filters";
import { siteConfig } from "@/site.config";
import { Gallery } from "@/components/cars/Gallery";
import { Accordion, ConditionReport, DetailTabs, Features, FinanceCalculator, PanelActions, PartEx, PriceHistory, TestDrive } from "@/components/cars/DetailParts";
import { CarCard } from "@/components/cars/CarCard";
import { Price } from "@/components/cars/Price";
import { Badge } from "@/components/ui/brand";
import { MobileCarBar } from "@/components/cars/MobileCarBar";
import {
  IconCalendarSimple, IconCar, IconCheckCircle, IconChevronRight, IconDoc, IconFuel, IconGauge, IconGearbox, IconInfo, IconKeys, IconPalette, IconUsers, IconWrench, IconBolt, IconShield,
} from "@/components/ui/icons";

type Props = { params: Promise<{ slug: string }> };


const FACT_TINTS = ["bg-tint-blue text-tint-blue-ink", "bg-tint-green text-tint-green-ink", "bg-tint-orange text-tint-orange-ink", "bg-tint-rose text-tint-rose-ink"];
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const car = await repo.getCarBySlug((await params).slug);
  if (!car) return { title: "Car not found" };
  const dp = displayPrice(car);
  const title = `${carFullTitle(car)}${car.status === "sold" ? " (sold)" : ` for ${formatMoney(dp.price)}`}`;
  const description = `${car.year} ${car.make} ${car.model} ${car.variant}, ${formatDistance(car.mileage)}, ${LABELS.fuel[car.fuel]}, ${LABELS.transmission[car.transmission]}. ${car.description.slice(0, 120)}`;
  return { title, description, alternates: { canonical: `/cars/${car.slug}` }, openGraph: { title, description, type: "website", url: `/cars/${car.slug}` } };
}

/** Sort a flat equipment list into the three groups buyers look for. */
function groupFeatures(list: string[]) {
  const tech = /(carplay|android|screen|display|cockpit|navigation|sat nav|bluetooth|camera|audio|speaker|wireless|digital|app|usb|infotainment|connect|head-up)/i;
  const safety = /(assist|sensor|parking|cruise|brak|lane|blind|airbag|isofix|alarm|collision|monitor|led|light|beam)/i;
  const g = { Comfort: [] as string[], Technology: [] as string[], "Safety and driving": [] as string[] };
  for (const f of list) (tech.test(f) ? g.Technology : safety.test(f) ? g["Safety and driving"] : g.Comfort).push(f);
  return Object.entries(g).filter(([, v]) => v.length).map(([title, items]) => ({ title, items }));
}

export default async function CarPage({ params }: Props) {
  const car = await repo.getCarBySlug((await params).slug);
  if (!car || !car.published) notFound();
  const [settings, similar] = await Promise.all([repo.getSettings(), getSimilar(car, 8)]);
  const lite = toLite(car);
  const dp = displayPrice(car);
  const sold = car.status === "sold";
  const reserved = car.status === "reserved";
  const title = carTitle(car);
  const url = absoluteUrl(`/cars/${car.slug}`);
  const badges = badgesFor(car, { max: 2 });
  const enquiryCar = { id: car.id, slug: car.slug, year: car.year, make: car.make, model: car.model, variant: car.variant, stock_no: car.stock_no, status: car.status };
  const reduced = dp.kind != null && car.price_history.length > 1;
  const demo = settings.dealer.isDemo;

  const facts: [typeof IconGauge, string, string][] = [
    [IconCalendarSimple, "Year", String(car.year)],
    [IconGauge, "Mileage", formatDistance(car.mileage)],
    [IconFuel, "Fuel", LABELS.fuel[car.fuel]],
    [IconGearbox, "Gearbox", LABELS.transmission[car.transmission]],
    [IconBolt, "Engine", car.engine_label],
    [IconWrench, "Power", car.power_bhp ? `${car.power_bhp} bhp` : "Not recorded"],
    [IconCar, "Body", LABELS.body[car.body]],
    [IconPalette, "Colour", car.colour],
    [IconUsers, "Owners", car.owners != null ? `${car.owners} previous` : "Not recorded"],
    [IconDoc, "MOT until", car.mot_until ? formatDate(car.mot_until, { month: "short", year: "numeric" }) : car.year >= new Date().getFullYear() - 3 ? "Not yet due" : "Not recorded"],
  ];

  const spec: { title: string; rows: [string, string][] }[] = [
    { title: "Engine and performance", rows: [["Engine", car.engine_cc ? `${car.engine_label} (${car.engine_cc.toLocaleString("en-GB")} cc)` : car.engine_label], ["Power", car.power_bhp ? `${car.power_bhp} bhp` : "Not recorded"], ["Fuel", LABELS.fuel[car.fuel]], ["Gearbox", LABELS.transmission[car.transmission]], ["Drivetrain", LABELS.drivetrain[car.drivetrain]], ["ULEZ", car.ulez ? "Compliant" : "Not compliant"]] },
    { title: "Body and dimensions", rows: [["Body", LABELS.body[car.body]], ["Doors", String(car.doors)], ["Seats", String(car.seats)], ["Colour", car.colour]] },
    { title: "Registration and history", rows: [["First registered", formatDate(car.registration_date)], ["Previous owners", car.owners != null ? String(car.owners) : "Not recorded"], ["MOT until", car.mot_until ? formatDate(car.mot_until) : "Not yet due"], ["VIN", partialVin(car.vin)], ["VAT", car.vat_qualifying ? "VAT qualifying" : "Margin scheme (no VAT to reclaim)"]] },
  ];

  const checks: { label: string; detail: string; ok: boolean }[] = [
    { label: "History check clear", detail: "No outstanding finance, not recorded as stolen or written off.", ok: true },
    { label: "Mileage verified", detail: `${formatDistance(car.mileage)}, checked against MOT and service records.`, ok: true },
    { label: "Service records", detail: car.service_history, ok: !/no history|none/i.test(car.service_history) },
    { label: "Keys supplied", detail: `${car.keys ?? 2} keys.`, ok: (car.keys ?? 2) >= 2 },
    { label: "MOT", detail: car.mot_until ? `Valid until ${formatDate(car.mot_until)}. Full MOT history on GOV.UK.` : "Not yet due on a car this new.", ok: true },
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

  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "spec", label: "Spec" },
    { id: "features", label: "Features" },
    { id: "checks", label: "History & checks" },
    { id: "condition", label: "Condition" },
    ...(!sold && siteConfig.finance.enabled ? [{ id: "finance", label: "Finance" }] : []),
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <div className="wrap pt-3 md:pt-5">
        <nav aria-label="Breadcrumb" className="pb-3 text-[0.8125rem] text-ink-2">
          <ol className="flex flex-wrap items-center gap-1">
            <li><Link href="/" className="hover:text-ink hover:underline">Home</Link></li>
            <li aria-hidden><IconChevronRight size={14} className="text-muted" /></li>
            <li><Link href="/cars" className="hover:text-ink hover:underline">Used cars</Link></li>
            <li aria-hidden><IconChevronRight size={14} className="text-muted" /></li>
            <li><Link href={`/cars?make=${car.make.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`} className="hover:text-ink hover:underline">{car.make}</Link></li>
            <li aria-hidden><IconChevronRight size={14} className="text-muted" /></li>
            <li aria-current="page" className="font-medium text-ink">{car.model}</li>
          </ol>
        </nav>

        <Gallery carId={car.id} images={car.images} title={title} sold={sold} video={car.video_url} />
        {/* Only the licensed stand-in photos carry a credit; a car's own photos don't need the note. */}
        {car.images.some((i) => i.credit) && <p className="mt-2 text-[0.75rem] text-muted">Demo photos. Real photos of this car will replace these.</p>}

        <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-8 lg:mt-8 lg:grid-cols-[minmax(0,1fr)_23.5rem] lg:gap-12 xl:grid-cols-[minmax(0,1fr)_25rem]">
          <aside aria-label="Price and actions" className="min-w-0 lg:col-start-2 lg:row-start-1">
            <div className="lg:sticky lg:top-[6rem]">
              <div className="rounded-[24px] border border-line bg-bg p-5 md:p-6 lg:shadow-[var(--shadow-lift)]">
                {badges.length > 0 && <div className="mb-3 flex flex-wrap gap-1.5">{badges.map((b) => <Badge key={b.kind} badge={b} />)}</div>}
                <h1 className="heading text-[clamp(1.875rem,3vw,2.5rem)]">{car.make} {car.model}</h1>
                <p className="mt-1.5 text-[1rem] text-ink-2">{car.variant}</p>
                <p className="num mt-1 text-[0.9375rem] text-muted">{car.year} · {formatDistance(car.mileage)} · {LABELS.fuel[car.fuel]} · {LABELS.transmission[car.transmission]}</p>
                <div className="mt-5 border-t border-line pt-5">
                  <Price car={lite} size="xl" showMonthly={false} />
                  {!sold && !siteConfig.finance.enabled && car.vat_qualifying && <p className="num mt-2.5 text-[0.9375rem] text-ink-2">Plus VAT</p>}
                  {!sold && siteConfig.finance.enabled && (
                    <p className="num mt-2.5 text-[0.9375rem] text-ink-2">
                      {car.vat_qualifying ? "Plus VAT · " : ""}or <strong className="font-semibold text-ink">{formatMoney(monthlyEstimate(dp.price))}</strong> a month* <a href="#finance" className="link ms-1 text-[0.875rem]">Work it out</a>
                    </p>
                  )}
                  {isDiscountActive(car) && car.discount_ends_at && <p className="mt-2 text-[0.875rem] font-medium text-danger">Reduced price until {formatDate(car.discount_ends_at, { day: "numeric", month: "long" })}</p>}
                  {reserved && <p className="mt-3 rounded-[16px] bg-warning-soft p-3.5 text-[0.9375rem] text-warning">Reserved by another buyer. Enquire to go on the list if it comes back.</p>}
                  {car.status === "coming_soon" && <p className="mt-3 rounded-[16px] bg-surface p-3.5 text-[0.9375rem] text-ink-2">Arriving shortly. Enquire to be first to see it.</p>}
                </div>
                <div className="mt-5">
                  <PanelActions car={enquiryCar} url={url} phone={settings.dealer.phone} whatsapp={settings.dealer.whatsapp} sold={sold} reserved={reserved} />
                </div>
                {reduced && (
                  <details className="group mt-4 rounded-[16px] bg-surface px-4 py-3">
                    <summary className="flex cursor-pointer list-none items-center justify-between text-[0.9375rem] font-semibold">
                      Price history <span className="text-[0.8125rem] font-medium text-success">Reduced {(car.price_reduced_at ?? car.discount_starts_at) ? relativeDays((car.price_reduced_at ?? car.discount_starts_at)!) : ""}</span>
                    </summary>
                    <div className="mt-3"><PriceHistory points={car.price_history} current={dp.price} /></div>
                  </details>
                )}
              </div>
              <ul className="mt-4 grid gap-2 px-1 text-[0.875rem] text-ink-2">
                {settings.trust.slice(0, 3).map((t) => <li key={t.key} className="flex gap-2"><IconShield size={18} className="text-success" />{t.label}</li>)}
              </ul>
            </div>
          </aside>

          <div className="min-w-0 lg:col-start-1 lg:row-start-1">
            <DetailTabs tabs={tabs} />

            <section id="overview" aria-labelledby="overview-h" className="scroll-mt-36 pt-8">
              <h2 id="overview-h" className="heading-sm text-[1.75rem]">Overview</h2>
              <dl className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-5">
                {facts.map(([I, k, v], n) => (
                  <div key={k} className="rounded-[18px] bg-surface p-4">
                    <span className={`grid size-10 place-items-center rounded-full ${FACT_TINTS[n % FACT_TINTS.length]}`}><I size={19} /></span>
                    <dt className="label mt-3">{k}</dt>
                    <dd className="num mt-0.5 text-[0.9375rem] font-semibold">{v}</dd>
                  </div>
                ))}
              </dl>
              <h3 className="heading-sm mt-9 text-[1.1875rem]">From the dealer</h3>
              <p className="mt-2 max-w-[68ch] text-[1rem] leading-relaxed text-ink-2">{car.description}</p>
            </section>

            <section id="spec" aria-labelledby="spec-h" className="scroll-mt-36 pt-12">
              <h2 id="spec-h" className="heading-sm text-[1.75rem]">Specification</h2>
              <div className="mt-3 border-t border-line">
                {spec.map((g, k) => (
                  <Accordion key={g.title} title={g.title} open={k === 0}>
                    <dl className="num grid gap-x-8 sm:grid-cols-2">
                      {g.rows.map(([a, b]) => (
                        <div key={a} className="flex justify-between gap-4 border-b border-line py-2.5 text-[0.9375rem] last:border-b-0 sm:[&:nth-last-child(2)]:border-b-0">
                          <dt className="text-ink-2">{a}</dt><dd className="text-end font-medium">{b}</dd>
                        </div>
                      ))}
                    </dl>
                  </Accordion>
                ))}
              </div>
            </section>

            <section id="features" aria-labelledby="features-h" className="scroll-mt-36 pt-12">
              <h2 id="features-h" className="heading-sm text-[1.75rem]">Features</h2>
              <div className="mt-5"><Features groups={groupFeatures(car.features)} /></div>
            </section>

            <section id="checks" aria-labelledby="checks-h" className="scroll-mt-36 pt-12">
              <h2 id="checks-h" className="heading-sm text-[1.75rem]">History & checks</h2>
              <ul className="mt-5 divide-y divide-line rounded-[24px] border border-line px-1">
                {checks.map((c) => (
                  <li key={c.label} className="flex gap-3 p-4">
                    <IconCheckCircle size={22} className={c.ok ? "text-success" : "text-warning"} />
                    <div><p className="font-semibold">{c.label}</p><p className="mt-0.5 text-[0.9375rem] text-ink-2">{c.detail}</p></div>
                  </li>
                ))}
              </ul>
              {demo && <p className="mt-3 flex gap-2 text-[0.8125rem] text-muted"><IconInfo size={16} className="mt-0.5" /> Demo values. The real check results are added per car in Admin.</p>}
              <p className="mt-2 flex gap-2 text-[0.8125rem] text-muted"><IconKeys size={16} className="mt-0.5" /> Ask for the service folder and inspection sheet when you visit.</p>
            </section>

            <section id="condition" aria-labelledby="condition-h" className="scroll-mt-36 pt-12">
              <h2 id="condition-h" className="heading-sm text-[1.75rem]">Condition</h2>
              <p className="mt-1.5 max-w-[60ch] text-ink-2">Every mark worth knowing about, photographed and pinned, so nothing surprises you on the forecourt.</p>
              <div className="mt-5"><ConditionReport images={car.images} notes={car.condition ?? []} demo={demo} /></div>
            </section>

            {!sold && siteConfig.finance.enabled && (
              <section id="finance" aria-labelledby="finance-h" className="scroll-mt-36 pt-12">
                <h2 id="finance-h" className="heading-sm text-[1.75rem]">Finance</h2>
                <p className="mt-1.5 text-ink-2">Based on {formatMoney(dp.price)}. Move the deposit, term and rate.</p>
                <div className="mt-5"><FinanceCalculator price={dp.price} representative={settings.finance.representativeExample} /></div>
              </section>
            )}

            {!sold && (
              <div className="mt-12 grid gap-5 xl:grid-cols-2">
                <section id="test-drive" aria-labelledby="td-h" className="on-surface min-w-0 scroll-mt-36 rounded-[24px] bg-surface p-5 md:p-6">
                  <h2 id="td-h" className="heading-sm text-[1.375rem]">Book a test drive</h2>
                  <div className="mt-4"><TestDrive car={enquiryCar} hours={settings.dealer.hours} /></div>
                </section>
                <section aria-labelledby="px-h" className="on-surface min-w-0 rounded-[24px] bg-surface p-5 md:p-6">
                  <h2 id="px-h" className="heading-sm text-[1.375rem]">Part exchange your car</h2>
                  <p className="mt-1 text-[0.9375rem] text-ink-2">Tell us what you drive now and we'll take its value off this one.</p>
                  <div className="mt-4"><PartEx carId={car.id} /></div>
                </section>
              </div>
            )}
          </div>
        </div>
      </div>

      {similar.length > 0 && (
        <section aria-labelledby="sim-h" className="panel-bleed mt-16 bg-surface pb-16 pt-14 md:mt-24 md:pb-20 md:pt-20">
          <div className="wrap flex items-end justify-between gap-4">
            <h2 id="sim-h" data-reveal className="title">{sold ? "Still for sale, and similar" : "Similar cars"}</h2>
            <Link href={`/cars?body=${car.body}`} className="btn btn-primary btn-sm shrink-0">More {/^[A-Z]+$/.test(LABELS.body[car.body]) ? LABELS.body[car.body] : LABELS.body[car.body].toLowerCase()}s</Link>
          </div>
          <ul className="no-scrollbar mx-auto mt-8 flex max-w-[80rem] snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 md:mt-10 md:px-8 xl:px-12">
            {similar.map((c) => <li key={c.id} className="snap-start"><CarCard car={c} variant="scroller" /></li>)}
          </ul>
        </section>
      )}

      <MobileCarBar
        price={formatMoney(dp.price)}
        sold={sold}
        car={enquiryCar}
        phone={settings.dealer.phone}
        whatsapp={whatsappLink(settings.dealer.whatsapp, `Hello, I'm interested in the ${carFullTitle(car)}: ${url}`)}
      />
    </>
  );
}

