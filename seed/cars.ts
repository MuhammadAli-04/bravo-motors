/**
 * 19 demo cars with real photographs (Unsplash licence) covering the main body
 * types and every status, so each state of the site can be seen immediately. All of this is DEMO stock: replace it with
 * real cars in Admin, or with `npm run seed` against Supabase.
 *
 * Dates are relative to "now" so the automatic badges (New in, Price drop,
 * Sold-for-30-days) stay demonstrable whenever the seed is loaded.
 */
import type { Body, Car, CarImage, Drivetrain, Fuel, Lead, Tag, Transmission, Availability } from "@/lib/types";
import { carSlug } from "@/lib/format";
import credits from "./photo-credits.json";

const DAY = 86_400_000;
const NOW = Date.now();
const ago = (days: number) => new Date(NOW - days * DAY).toISOString();
const ahead = (days: number) => new Date(NOW + days * DAY).toISOString();
const date = (iso: string) => iso;

type Credit = { author: string; license: string; source: string; file?: string; width?: number; height?: number; focus?: string };
const CREDITS = credits as Record<string, Credit[]>;

interface SeedCar {
  n: number;
  make: string; model: string; variant: string; year: number;
  reg: string; mileage: number; fuel: Fuel; gearbox: Transmission; body: Body; drive: Drivetrain;
  cc: number | null; engine: string; bhp: number; colour: string; seats?: number; doors?: number; owners: number;
  price: number; was?: number; discountStarts?: string; discountEnds?: string;
  dropFrom?: number; dropDaysAgo?: number;
  status?: Availability; soldDaysAgo?: number; addedDaysAgo: number;
  featured?: boolean; pinnedNew?: boolean; ulez?: boolean; vat?: boolean;
  tags?: string[]; mot: string | null; firstReg: string;
  description: string; features: string[]; service: string;
  views: number; saves: number; spin?: number;
  condition?: Car["condition"]; keys?: number;
}

const S: SeedCar[] = [
  {
    n: 1, make: "Kia", model: "EV6", variant: "GT-Line 77.4kWh RWD", year: 2022, reg: "DE22 MOA", mileage: 26400, fuel: "electric", gearbox: "automatic", body: "hatchback", drive: "rwd", cc: null, engine: "Electric 77.4kWh", bhp: 226, colour: "Red", owners: 1, price: 24995, addedDaysAgo: 2, ulez: true, tags: ["one-owner", "full-service-history"], mot: "2027-03-02", firstReg: "2022-03-03", description: "One-owner EV6 in GT-Line trim with the big 77.4kWh battery, so a real-world 280 miles or so on a charge. Comes with both charging cables, the Kia service book stamped at every interval and the rest of the manufacturer's battery warranty. Runway Red paint is clean apart from what we show in the condition report.", features: ["Heated and ventilated front seats", "Heated steering wheel", "12.3-inch twin screens with navigation", "Apple CarPlay and Android Auto", "Meridian sound system", "Vehicle-to-load socket", "Adaptive cruise control", "Blind spot monitor", "360-degree camera", "Powered tailgate", "19-inch alloy wheels", "LED headlights"], service: "Full Kia history. 2 services, last at 24,800 miles in September.", views: 318, saves: 41, keys: 2, condition: [{"image": 1, "x": 56, "y": 83, "area": "Front left alloy", "note": "Light kerb mark on the outer rim, about 3cm. Shown here. Priced in."}, {"image": 0, "x": 40, "y": 66, "area": "Bonnet", "note": "One small stone chip near the front edge, touched in."}],
  },
  {
    n: 2, make: "Hyundai", model: "Ioniq 5", variant: "Premium 77kWh", year: 2022, reg: "DE22 MOB", mileage: 31200, fuel: "electric", gearbox: "automatic", body: "suv", drive: "rwd", cc: null, engine: "Electric 77kWh", bhp: 214, colour: "Silver", owners: 1, price: 22995, dropFrom: 23995, dropDaysAgo: 4, addedDaysAgo: 23, ulez: true, tags: ["one-owner", "warranty-included"], mot: "2027-05-18", firstReg: "2022-05-19", description: "The Ioniq 5 everyone stops to look at. Premium trim with the larger battery and 800-volt charging, so 10 to 80 per cent takes about 18 minutes on a fast charger. Light-grey interior has been looked after and the sliding centre console works as it should.", features: ["Sliding centre console", "Heated front seats", "Heated steering wheel", "Twin 12.3-inch screens", "Wireless phone charging", "Apple CarPlay and Android Auto", "Adaptive cruise control", "Lane keeping assist", "Rear parking camera", "Vehicle-to-load socket", "20-inch alloy wheels", "LED pixel headlights"], service: "Full Hyundai history. 2 services, last at 30,100 miles.", views: 276, saves: 33, keys: 2, condition: [{"image": 0, "x": 63, "y": 73, "area": "Front right alloy", "note": "Faint scuff on one spoke. Hard to see unless you look for it."}],
  },
  {
    n: 3, make: "Nissan", model: "Qashqai", variant: "1.3 DiG-T MHEV Tekna", year: 2022, reg: "DE22 MOC", mileage: 18700, fuel: "hybrid", gearbox: "automatic", body: "suv", drive: "fwd", cc: 1332, engine: "1.3 petrol mild hybrid", bhp: 156, colour: "Blue", owners: 1, price: 19495, status: "reserved", addedDaysAgo: 9, ulez: true, tags: ["one-owner", "full-service-history"], mot: "2027-06-30", firstReg: "2022-07-01", description: "Top-spec Tekna Qashqai with the Xtronic automatic and mild-hybrid 1.3 petrol. One owner, low miles and serviced at a Nissan dealer. The two-tone paint is in very good order.", features: ["ProPILOT adaptive cruise with lane centring", "Head-up display", "Heated front seats", "Heated steering wheel", "Panoramic glass roof", "Around View Monitor cameras", "12.3-inch digital instruments", "Wireless Apple CarPlay", "Powered tailgate", "19-inch alloy wheels", "Matrix LED headlights"], service: "Full Nissan history. 2 services, last at 17,900 miles.", views: 204, saves: 26, keys: 2,
  },
  {
    n: 4, make: "Hyundai", model: "Kona Electric", variant: "Premium SE 64kWh", year: 2021, reg: "DE21 MOD", mileage: 24900, fuel: "electric", gearbox: "automatic", body: "suv", drive: "fwd", cc: null, engine: "Electric 64kWh", bhp: 201, colour: "Blue", owners: 2, price: 14995, was: 15995, discountStarts: ago(3), discountEnds: ahead(11), addedDaysAgo: 34, ulez: true, tags: ["full-service-history"], mot: "2027-02-10", firstReg: "2021-02-11", description: "Range-topping Kona Electric with the 64kWh battery, which still shows 98 per cent health on the Hyundai report we ran. Quick, easy to park and cheap to run. Two owners, both local.", features: ["Heated and ventilated front seats", "Heated steering wheel", "Head-up display", "Krell sound system", "10.25-inch navigation screen", "Wireless phone charging", "Adaptive cruise control", "Rear parking camera", "Blind spot monitor", "17-inch alloy wheels"], service: "Full Hyundai history. 3 services, last at 23,700 miles.", views: 301, saves: 38, keys: 2, condition: [{"image": 0, "x": 82, "y": 60, "area": "Front bumper", "note": "Small scrape on the lower lip, underneath. Not visible standing up."}],
  },
  {
    n: 5, make: "Hyundai", model: "i30 N", variant: "2.0 T-GDi Performance", year: 2021, reg: "DE21 MOE", mileage: 22300, fuel: "petrol", gearbox: "manual", body: "hatchback", drive: "fwd", cc: 1998, engine: "2.0 petrol turbo", bhp: 276, colour: "Blue", owners: 2, price: 21495, status: "sold", soldDaysAgo: 5, addedDaysAgo: 48, ulez: true, tags: ["full-service-history"], mot: "2027-04-21", firstReg: "2021-04-22", description: "Performance-pack i30 N on the manual gearbox, the one enthusiasts look for. Never tracked according to both owners, standard throughout and serviced on time.", features: ["N Corner Carving Differential", "Rev matching", "Launch control", "Variable exhaust", "Sports bucket seats", "8-inch navigation screen", "Apple CarPlay", "Rear parking camera", "19-inch Pirelli P Zero tyres"], service: "Full Hyundai history. 3 services.", views: 512, saves: 64, keys: 2,
  },
  {
    n: 6, make: "Skoda", model: "Enyaq iV", variant: "80 Loft", year: 2022, reg: "DE22 MOF", mileage: 27800, fuel: "electric", gearbox: "automatic", body: "suv", drive: "rwd", cc: null, engine: "Electric 82kWh", bhp: 201, colour: "Silver", owners: 1, price: 22495, addedDaysAgo: 1, ulez: true, tags: ["one-owner"], mot: "2027-08-09", firstReg: "2022-08-10", description: "Just in, and the most practical car on the forecourt: a huge boot, a flat rear floor and a real 300-mile range from the 82kWh battery. Loft trim with the fabric-and-wool interior. One owner, a retired teacher.", features: ["Heated front seats", "Heated steering wheel", "13-inch central screen with navigation", "Wireless Apple CarPlay", "Adaptive cruise control", "Front and rear parking sensors", "Rear parking camera", "Three-zone climate control", "Powered tailgate", "19-inch alloy wheels"], service: "Full Skoda history. 2 services.", views: 58, saves: 9, keys: 2,
  },
  {
    n: 7, make: "Jaguar", model: "I-PACE", variant: "EV400 SE", year: 2020, reg: "DE20 MOG", mileage: 34500, fuel: "electric", gearbox: "automatic", body: "suv", drive: "awd", cc: null, engine: "Electric 90kWh", bhp: 394, colour: "White", owners: 2, price: 21995, addedDaysAgo: 17, ulez: true, tags: ["full-service-history"], mot: "2027-01-28", firstReg: "2020-01-29", description: "All-wheel-drive I-PACE with nearly 400bhp: properly quick and very comfortable. The software has been updated to the latest version at Jaguar, which improved the range. Leather interior is clean.", features: ["Leather seats", "Heated front seats", "Touch Pro Duo screens", "Navigation", "Adaptive cruise control", "Air suspension", "Meridian sound system", "360-degree surround camera", "Powered tailgate", "20-inch alloy wheels"], service: "Full Jaguar history. 4 services, last at 33,000 miles.", views: 187, saves: 17, keys: 2, condition: [{"image": 0, "x": 82, "y": 82, "area": "Front right alloy", "note": "Kerbed in one place on the rim edge."}],
  },
  {
    n: 8, make: "Tesla", model: "Model 3", variant: "Long Range AWD", year: 2021, reg: "DE21 MOH", mileage: 38900, fuel: "electric", gearbox: "automatic", body: "saloon", drive: "awd", cc: null, engine: "Electric dual motor", bhp: 440, colour: "Red", owners: 1, price: 19995, status: "sold", soldDaysAgo: 12, addedDaysAgo: 41, ulez: true, tags: ["one-owner"], mot: "2027-03-30", firstReg: "2021-03-31", description: "Long Range dual-motor Model 3 in Multi-Coat Red with the white interior. One owner, home-charged and never used for taxi work.", features: ["Autopilot", "Heated front and rear seats", "Glass roof", "15-inch touchscreen", "Premium audio", "Navigation with Supercharger routing", "Phone key", "18-inch Aero wheels"], service: "Tesla service records, all on the account.", views: 423, saves: 51, keys: 2,
  },
  {
    n: 9, make: "Tesla", model: "Model 3", variant: "Long Range AWD", year: 2022, reg: "DE22 MOJ", mileage: 29400, fuel: "electric", gearbox: "automatic", body: "saloon", drive: "awd", cc: null, engine: "Electric dual motor", bhp: 434, colour: "Blue", owners: 1, price: 24995, addedDaysAgo: 6, ulez: true, tags: ["one-owner", "warranty-included"], mot: "2027-06-14", firstReg: "2022-06-15", description: "Deep Blue Model 3 Long Range with dual motors and the white interior. Still inside Tesla's battery and drive unit warranty. One owner, home-charged, never used for taxi work.", features: ["Autopilot", "Heated front and rear seats", "Heated steering wheel", "Glass roof", "15-inch touchscreen", "Premium audio", "Phone key", "Tow bar", "18-inch Aero wheels"], service: "Tesla service records, all on the account.", views: 233, saves: 29, keys: 2,
  },
  {
    n: 10, make: "Volkswagen", model: "ID.4", variant: "Pro Performance Life 77kWh", year: 2021, reg: "DE21 MOK", mileage: 33100, fuel: "electric", gearbox: "automatic", body: "suv", drive: "rwd", cc: null, engine: "Electric 77kWh", bhp: 201, colour: "White", owners: 1, price: 18995, addedDaysAgo: 27, ulez: true, tags: ["one-owner", "full-service-history"], mot: "2027-09-02", firstReg: "2021-09-03", description: "Family-sized ID.4 with the 77kWh battery. Quiet, roomy and easy to live with. One owner, full VW history and the software is up to date.", features: ["Heated front seats", "Heated steering wheel", "10-inch navigation screen", "Wireless App-Connect", "Adaptive cruise control", "Front and rear parking sensors", "Rear parking camera", "LED matrix headlights", "19-inch alloy wheels"], service: "Full VW history. 2 services.", views: 144, saves: 12, keys: 2,
  },
  {
    n: 11, make: "Volkswagen", model: "Golf", variant: "GTI 2.0 TSI DSG", year: 2021, reg: "DE21 MOL", mileage: 19800, fuel: "petrol", gearbox: "automatic", body: "hatchback", drive: "fwd", cc: 1984, engine: "2.0 petrol turbo", bhp: 242, colour: "White", owners: 1, price: 25995, was: 26995, discountStarts: ago(2), discountEnds: ahead(12), addedDaysAgo: 19, ulez: true, tags: ["one-owner", "full-service-history"], mot: "2027-05-07", firstReg: "2021-05-08", description: "Mk8 Golf GTI with the DSG gearbox, one owner and under 20,000 miles. The tartan seats are spotless and it has the larger 18-inch wheels.", features: ["Tartan sports seats", "10-inch digital cockpit", "10-inch navigation", "Wireless App-Connect", "Adaptive cruise control", "Front and rear parking sensors", "Rear parking camera", "Keyless entry", "18-inch Richmond alloy wheels", "IQ.LIGHT LED matrix headlights"], service: "Full VW main dealer history. 2 services.", views: 389, saves: 47, keys: 2,
  },
  {
    n: 12, make: "Vauxhall", model: "Mokka", variant: "1.2 Turbo SRi Nav Premium", year: 2022, reg: "DE22 MON", mileage: 14200, fuel: "petrol", gearbox: "manual", body: "suv", drive: "fwd", cc: 1199, engine: "1.2 petrol turbo", bhp: 128, colour: "Green", owners: 1, price: 15495, addedDaysAgo: 12, featured: true, ulez: true, tags: ["one-owner"], mot: "2027-04-04", firstReg: "2022-04-05", description: "Mamba Green Mokka in SRi trim with the contrast black roof. Low miles, one owner and a very easy car to park.", features: ["10-inch touchscreen with navigation", "Pure Panel digital instruments", "Apple CarPlay and Android Auto", "Front and rear parking sensors", "Rear parking camera", "Keyless start", "Black roof", "18-inch alloy wheels", "LED headlights"], service: "Full Vauxhall history. 2 services.", views: 121, saves: 14, keys: 2,
  },
  {
    n: 13, make: "Vauxhall", model: "Corsa", variant: "1.2 SE Premium", year: 2020, reg: "DE20 MOP", mileage: 21600, fuel: "petrol", gearbox: "manual", body: "hatchback", drive: "fwd", cc: 1199, engine: "1.2 petrol", bhp: 74, colour: "Orange", owners: 1, price: 9495, addedDaysAgo: 30, ulez: true, tags: ["one-owner", "full-service-history"], mot: "2027-07-20", firstReg: "2020-07-21", description: "A cheap-to-run first car: insurance group 7, about 50mpg and one careful owner. Power Orange paint, air conditioning and a 7-inch touchscreen with phone mirroring.", features: ["7-inch touchscreen", "Apple CarPlay and Android Auto", "Air conditioning", "Cruise control", "Rear parking sensors", "Lane departure warning", "16-inch alloy wheels"], service: "Full Vauxhall history. 3 services.", views: 263, saves: 22, keys: 2,
  },
  {
    n: 14, make: "Toyota", model: "Land Cruiser", variant: "2.8 D-4D Invincible", year: 2024, reg: "DE24 MOR", mileage: 8400, fuel: "diesel", gearbox: "automatic", body: "suv", drive: "4x4", cc: 2755, engine: "2.8 diesel", bhp: 201, colour: "Grey", owners: 1, price: 58995, status: "coming_soon", addedDaysAgo: 1, vat: true, seats: 7, tags: ["one-owner", "warranty-included"], mot: null, firstReg: "2024-05-02", description: "Arriving this week: the new-shape Land Cruiser in top Invincible trim with seven seats and the rest of Toyota's warranty. VAT qualifying. Full photographs once it has been prepared.", features: ["Seven seats", "Leather heated and ventilated seats", "12.3-inch touchscreen with navigation", "JBL sound system", "Panoramic camera", "Adaptive cruise control", "Multi-terrain select", "Locking differentials", "Tow bar"], service: "Toyota history. First service done.", views: 97, saves: 21, keys: 2,
  },
  {
    n: 15, make: "Ford", model: "Ranger", variant: "2.0 EcoBlue Wildtrak 4x4", year: 2023, reg: "DE23 MOS", mileage: 16800, fuel: "diesel", gearbox: "automatic", body: "pickup", drive: "4x4", cc: 1996, engine: "2.0 diesel twin turbo", bhp: 202, colour: "Grey", owners: 1, price: 31995, addedDaysAgo: 15, vat: true, seats: 5, doors: 4, tags: ["one-owner", "warranty-included"], mot: "2027-03-15", firstReg: "2023-03-16", description: "Double-cab Wildtrak on the 10-speed automatic, with the roller shutter and tow bar. VAT qualifying, so a business can reclaim it. One owner, still inside Ford's warranty.", features: ["Roller shutter load cover", "Tow bar", "12-inch portrait touchscreen", "Wireless Apple CarPlay", "Heated front seats", "Heated steering wheel", "360-degree camera", "Adaptive cruise control", "18-inch alloy wheels"], service: "Full Ford history. 1 service.", views: 168, saves: 16, keys: 2,
  },
  {
    n: 16, make: "Lexus", model: "UX", variant: "250h F Sport", year: 2020, reg: "DE20 MOT", mileage: 28100, fuel: "hybrid", gearbox: "automatic", body: "suv", drive: "fwd", cc: 1987, engine: "2.0 petrol hybrid", bhp: 181, colour: "Blue", owners: 2, price: 20495, status: "sold", soldDaysAgo: 20, addedDaysAgo: 58, ulez: true, tags: ["full-service-history"], mot: "2027-02-25", firstReg: "2020-02-26", description: "F Sport UX hybrid with full Lexus history.", features: ["Heated sports seats", "Navigation", "Mark Levinson audio", "Adaptive cruise control"], service: "Full Lexus history.", views: 201, saves: 19, keys: 2,
  },
  {
    n: 17, make: "Polestar", model: "2", variant: "Long Range Dual Motor", year: 2021, reg: "DE21 MOU", mileage: 36200, fuel: "electric", gearbox: "automatic", body: "hatchback", drive: "awd", cc: null, engine: "Electric dual motor", bhp: 402, colour: "Grey", owners: 1, price: 21995, status: "sold", soldDaysAgo: 9, addedDaysAgo: 44, ulez: true, tags: ["one-owner"], mot: "2027-06-01", firstReg: "2021-06-02", description: "Dual-motor Polestar 2 with the Plus pack.", features: ["Panoramic glass roof", "Harman Kardon audio", "Google built-in navigation", "Pilot Assist"], service: "Polestar service records.", views: 246, saves: 27, keys: 2,
  },
  {
    n: 18, make: "Mercedes-Benz", model: "GLB", variant: "AMG GLB 35 4MATIC", year: 2021, reg: "DE21 MOV", mileage: 24000, fuel: "petrol", gearbox: "automatic", body: "suv", drive: "awd", cc: 1991, engine: "2.0 petrol turbo", bhp: 302, colour: "Red", owners: 2, price: 33995, addedDaysAgo: 5, ulez: true, seats: 7, tags: ["full-service-history"], mot: "2027-08-27", firstReg: "2021-08-28", description: "A seven-seat SUV with 302bhp. The AMG GLB 35 in Patagonia Red with the Premium Plus pack. Full Mercedes history.", features: ["Seven seats", "AMG Performance seats", "Burmester sound system", "Panoramic sunroof", "Widescreen cockpit", "Navigation", "360-degree camera", "Adaptive damping", "20-inch AMG alloy wheels"], service: "Full Mercedes-Benz history. 3 services.", views: 176, saves: 22, keys: 2,
  },
  {
    n: 19, make: "Ford", model: "Puma", variant: "ST 1.5 EcoBoost", year: 2021, reg: "DE21 MOW", mileage: 17900, fuel: "petrol", gearbox: "manual", body: "suv", drive: "fwd", cc: 1497, engine: "1.5 petrol turbo", bhp: 197, colour: "Green", owners: 1, price: 18995, addedDaysAgo: 26, ulez: true, tags: ["one-owner"], mot: "2027-07-02", firstReg: "2021-07-03", description: "Mean Green Puma ST: the fun small SUV. Performance pack with the limited-slip differential, one owner, low miles.", features: ["Recaro sports seats", "Performance pack with LSD", "Launch control", "B&O sound system", "8-inch SYNC 3 navigation", "Wireless phone charging", "Heated steering wheel", "19-inch alloy wheels"], service: "Full Ford history. 2 services.", views: 158, saves: 18, keys: 2,
  },
];

const VIEWS = ["front three-quarter", "second view", "third view", "fourth view", "fifth view", "sixth view"];
function imagesFor(slug: string, title: string, colour: string): CarImage[] {
  const real = CREDITS[slug] ?? [];
  return real.map((r, i) => ({
    id: `${slug}-${i + 1}`,
    url: `/stock/${slug}/${r.file ?? `${i + 1}.webp`}`,
    alt: `${colour} ${title}, ${VIEWS[i] ?? `photo ${i + 1}`} (demo photo)`,
    width: r.width ?? 1800,
    height: r.height ?? 1200,
    position: i,
    focus: r.focus,
    credit: { author: r.author, license: r.license, source: r.source },
  }));
}

export const seedCars: Car[] = S.map((s) => {
  const slug = carSlug(s, 4820 + s.n);
  const title = `${s.year} ${s.make} ${s.model}`;
  const added = ago(s.addedDaysAgo);
  const history = [{ price: s.dropFrom ?? s.was ?? s.price, at: added }];
  if (s.dropFrom) history.push({ price: s.price, at: ago(s.dropDaysAgo ?? 1) });
  if (s.was && s.discountStarts && new Date(s.discountStarts).getTime() <= NOW) history.push({ price: s.price, at: s.discountStarts });
  const status = s.status ?? "available";
  return {
    id: `car-${String(s.n).padStart(3, "0")}`,
    stock_no: s.n,
    slug,
    make: s.make, model: s.model, variant: s.variant, year: s.year,
    registration_date: s.firstReg, reg: s.reg,
    vin: `WDEMO00000${String(100000 + s.n * 7919).slice(-6)}0`.slice(0, 17),
    mileage: s.mileage, fuel: s.fuel, transmission: s.gearbox, body: s.body, drivetrain: s.drive,
    engine_cc: s.cc, engine_label: s.engine, power_bhp: s.bhp, colour: s.colour,
    seats: s.seats ?? 5, doors: s.doors ?? (s.body === "pickup" || s.body === "saloon" ? 4 : 5),
    owners: s.owners, mot_until: s.mot, ulez: s.ulez ?? false, vat_qualifying: s.vat ?? false,
    price: s.price, was_price: s.was ?? null,
    discount_starts_at: s.discountStarts ?? null, discount_ends_at: s.discountEnds ?? null,
    price_reduced_at: s.dropFrom ? ago(s.dropDaysAgo ?? 1) : null,
    status, status_changed_at: s.soldDaysAgo != null ? ago(s.soldDaysAgo) : added,
    sold_at: s.soldDaysAgo != null ? ago(s.soldDaysAgo) : null,
    featured: s.featured ?? false, pinned_new: s.pinnedNew ?? false,
    description: s.description, features: s.features, service_history: s.service,
    video_url: null, spin_frames: s.spin ?? 0,
    published: true, added_at: added, updated_at: added,
    view_count: s.views, save_count: s.saves,
    images: imagesFor(slug, title, s.colour),
    condition: s.condition ?? [],
    keys: s.keys ?? null,
    tags: s.tags ?? [],
    price_history: history,
  };
});

export const seedTags: Tag[] = [
  { slug: "one-owner", label: "One owner" },
  { slug: "warranty-included", label: "Warranty included" },
  { slug: "full-service-history", label: "Full service history" },
  { slug: "hot-deal", label: "Hot deal" },
];

const car = (n: number) => seedCars[n - 1];
const lead = (i: number, kind: Lead["kind"], n: number | null, daysAgo: number, status: Lead["status"], who: [string, string, string], message: string, meta: Lead["meta"] = {}): Lead => ({
  id: `lead-${String(i).padStart(3, "0")}`, kind, status,
  name: who[0], email: who[1], phone: who[2], message,
  car_id: n ? car(n).id : null, car_slug: n ? car(n).slug : null,
  car_title: n ? `${car(n).year} ${car(n).make} ${car(n).model} ${car(n).variant}` : null,
  meta: { demo: true, ...meta }, created_at: ago(daysAgo),
});

/** Demo leads so the inbox is not empty. Contact details use reserved example ranges. */
export const seedLeads: Lead[] = [
  lead(1, "enquiry", 1, 0.2, "new", ["Demo: A. Rahman", "a.rahman@example.com", "07700 900101"], "Is the EV6 still available? Could I see it Saturday morning?"),
  lead(2, "test_drive", 9, 0.6, "new", ["Demo: S. Whitfield", "s.whitfield@example.com", "07700 900102"], "Test drive request.", { slot: "Saturday 11:00" }),
  lead(3, "part_exchange", 9, 1.3, "contacted", ["Demo: J. Okafor", "j.okafor@example.com", "07700 900103"], "Looking to part exchange my Leaf against the Model 3.", { registration: "DE68 MOO", mileage: 41000 }),
  lead(4, "notify", null, 2.1, "new", ["Demo: P. Kaur", "p.kaur@example.com", "07700 900104"], "Tell me when an automatic estate under £15,000 arrives.", { search: "?body=estate&gearbox=automatic&price=-15000" }),
  lead(5, "enquiry", 13, 3.4, "closed", ["Demo: T. Evans", "t.evans@example.com", "07700 900105"], "What is the insurance group on the Corsa?"),
  lead(6, "sell", null, 4.0, "contacted", ["Demo: M. Hughes", "m.hughes@example.com", "07700 900106"], "Selling my car, no part exchange.", { registration: "DE17 MOO", mileage: 63000 }),
  lead(7, "enquiry", 18, 5.5, "contacted", ["Demo: R. Singh", "r.singh@example.com", "07700 900107"], "Does the GLB have the Premium Plus pack?"),
];
