/**
 * 24 demo cars covering every body type and every status, so each state of
 * the site can be seen immediately. All of this is DEMO stock: replace it with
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

type Credit = { author: string; license: string; source: string; file?: string };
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
  tags?: string[]; mot: string; firstReg: string;
  description: string; features: string[]; service: string;
  views: number; saves: number; spin?: number;
}

const S: SeedCar[] = [
  {
    n: 1, make: "BMW", model: "3 Series", variant: "320d M Sport", year: 2021, reg: "BM21 DEM", mileage: 38400, fuel: "diesel", gearbox: "automatic", body: "saloon", drive: "rwd",
    cc: 1995, engine: "2.0 diesel", bhp: 187, colour: "Blue", owners: 2, price: 21995, addedDaysAgo: 22, featured: true, ulez: true,
    tags: ["full-service-history", "warranty-included"], mot: date("2027-03-14"), firstReg: date("2021-03-15"),
    description: "A tidy 320d in M Sport trim with the 8-speed automatic. Two owners, both local. Serviced on time at a BMW specialist, with the invoices in the folder. Tyres are matching Michelins with plenty of tread. One small stone chip on the bonnet, shown in the photos.",
    features: ["Live Cockpit Professional", "Heated front seats", "Parking assistant with reversing camera", "LED headlights", "18-inch M alloy wheels", "Apple CarPlay", "Cruise control with braking", "Ambient lighting"],
    service: "Full history. 4 services, last at 36,900 miles in August.", views: 412, saves: 37,
  },
  {
    n: 2, make: "Audi", model: "A3", variant: "Sportback 35 TFSI S line", year: 2019, reg: "AU19 DEM", mileage: 41200, fuel: "petrol", gearbox: "automatic", body: "hatchback", drive: "fwd",
    cc: 1498, engine: "1.5 petrol", bhp: 148, colour: "Grey", owners: 2, price: 16495, addedDaysAgo: 3, ulez: true,
    tags: ["full-service-history"], mot: date("2027-05-02"), firstReg: date("2019-05-03"),
    description: "S line A3 with the S tronic gearbox. Came to us as a part exchange from its second owner. Clean inside, no smoking, no pets. New front discs and pads fitted before sale.",
    features: ["Virtual Cockpit", "Half-leather sports seats", "Rear parking sensors", "LED headlights", "Smartphone interface", "Dual-zone climate control", "17-inch alloy wheels"],
    service: "Full Audi history. 4 stamps, last at 39,800 miles.", views: 96, saves: 11,
  },
  {
    n: 3, make: "Volkswagen", model: "Golf", variant: "1.5 TSI Life", year: 2020, reg: "VW70 DEM", mileage: 29800, fuel: "petrol", gearbox: "manual", body: "hatchback", drive: "fwd",
    cc: 1498, engine: "1.5 petrol", bhp: 128, colour: "Silver", owners: 1, price: 15995, was: 16995, discountStarts: ago(4), discountEnds: ahead(10), addedDaysAgo: 41, ulez: true,
    tags: ["one-owner", "full-service-history"], mot: date("2027-10-20"), firstReg: date("2020-10-21"),
    description: "One-owner Mk8 Golf, bought new by a retired couple and used mostly for shopping runs. Under 30,000 miles and it shows. Both keys, book pack and the original invoice.",
    features: ["10-inch digital cockpit", "Adaptive cruise control", "Front and rear parking sensors", "Wireless App-Connect", "LED headlights", "Lane assist", "16-inch alloy wheels"],
    service: "Full VW main dealer history. 3 services.", views: 288, saves: 29,
  },
  {
    n: 4, make: "Ford", model: "Fiesta", variant: "1.0 EcoBoost ST-Line", year: 2018, reg: "FD18 DEM", mileage: 52100, fuel: "petrol", gearbox: "manual", body: "hatchback", drive: "fwd",
    cc: 999, engine: "1.0 petrol", bhp: 138, colour: "Red", owners: 3, price: 9495, status: "sold", soldDaysAgo: 6, addedDaysAgo: 34, ulez: true,
    tags: [], mot: date("2027-06-11"), firstReg: date("2018-06-12"),
    description: "ST-Line Fiesta with the 140 engine. Timing belt service done at 50,000 miles with the receipt on file. A good first car that is cheap to insure and run.",
    features: ["SYNC 3 with 8-inch touchscreen", "Sports suspension", "ST-Line body kit", "Cruise control", "Heated windscreen", "17-inch alloy wheels"],
    service: "5 services. Belt and water pump changed at 50,100 miles.", views: 530, saves: 44,
  },
  {
    n: 5, make: "Tesla", model: "Model 3", variant: "Long Range AWD", year: 2022, reg: "TS22 DEM", mileage: 22700, fuel: "electric", gearbox: "automatic", body: "saloon", drive: "awd",
    cc: null, engine: "Dual motor", bhp: 434, colour: "White", owners: 1, price: 26995, addedDaysAgo: 5, featured: true, ulez: true,
    tags: ["one-owner", "warranty-included"], mot: date("2027-04-08"), firstReg: date("2022-04-09"),
    description: "Long Range Model 3 with the heat pump and the updated interior. One owner, charged at home on a 7kW wall box. Battery health report available to view. Remaining Tesla battery and drive unit warranty until 2030.",
    features: ["Autopilot", "15-inch touchscreen", "Glass roof", "Heated front and rear seats", "Heated steering wheel", "Premium audio", "Power tailgate", "19-inch Sport wheels"],
    service: "Tesla service record clean. Cabin filters and brake fluid done this year.", views: 205, saves: 31, spin: 0,
  },
  {
    n: 6, make: "Nissan", model: "Qashqai", variant: "1.3 DiG-T N-Connecta", year: 2019, reg: "NS69 DEM", mileage: 46300, fuel: "petrol", gearbox: "manual", body: "suv", drive: "fwd",
    cc: 1332, engine: "1.3 petrol", bhp: 138, colour: "Blue", owners: 2, price: 12995, status: "reserved", addedDaysAgo: 27, ulez: true,
    tags: ["full-service-history"], mot: date("2027-09-29"), firstReg: date("2019-09-30"),
    description: "N-Connecta Qashqai with the glass roof pack. Family car from new, well looked after. Two new front tyres and a fresh MOT with no advisories.",
    features: ["Around View Monitor", "Panoramic glass roof", "NissanConnect navigation", "Front and rear parking sensors", "Dual-zone climate control", "18-inch alloy wheels"],
    service: "Full Nissan history. 4 services.", views: 341, saves: 26,
  },
  {
    n: 7, make: "Kia", model: "Sportage", variant: "1.6 CRDi GT-Line", year: 2020, reg: "KA20 DEM", mileage: 35900, fuel: "diesel", gearbox: "automatic", body: "suv", drive: "fwd",
    cc: 1598, engine: "1.6 diesel", bhp: 134, colour: "White", owners: 1, price: 17495, addedDaysAgo: 19, ulez: true,
    tags: ["one-owner", "warranty-included"], mot: date("2027-03-01"), firstReg: date("2020-03-02"),
    description: "One owner, with the balance of Kia's seven-year warranty until March 2027. GT-Line trim with the dual-clutch automatic. Towbar fitted from new and barely used.",
    features: ["8-inch navigation", "Heated front and rear seats", "Reversing camera", "Detachable towbar", "LED headlights", "Keyless entry and start", "19-inch alloy wheels"],
    service: "Full Kia history, which keeps the warranty valid.", views: 174, saves: 15,
  },
  {
    n: 8, make: "Land Rover", model: "Discovery Sport", variant: "2.0 TD4 HSE", year: 2017, reg: "LR67 DEM", mileage: 68400, fuel: "diesel", gearbox: "automatic", body: "suv", drive: "4x4", seats: 7,
    cc: 1999, engine: "2.0 diesel", bhp: 178, colour: "Grey", owners: 3, price: 15995, dropFrom: 16995, dropDaysAgo: 5, addedDaysAgo: 48, ulez: true,
    tags: ["full-service-history"], mot: date("2027-11-17"), firstReg: date("2017-11-18"),
    description: "Seven-seat HSE with the panoramic roof. Timing chain and DPF checked by a Land Rover specialist before it went on sale, report included. Priced to reflect the mileage.",
    features: ["7 seats", "Fixed panoramic roof", "Windsor leather", "Meridian sound system", "Powered tailgate", "Heated front seats", "Terrain Response", "19-inch alloy wheels"],
    service: "6 services, mix of main dealer and specialist.", views: 263, saves: 19,
  },
  {
    n: 9, make: "Toyota", model: "Corolla", variant: "1.8 Hybrid Icon Tech", year: 2021, reg: "TY21 DEM", mileage: 27300, fuel: "hybrid", gearbox: "automatic", body: "hatchback", drive: "fwd",
    cc: 1798, engine: "1.8 hybrid", bhp: 120, colour: "Red", owners: 1, price: 17995, addedDaysAgo: 16, ulez: true,
    tags: ["one-owner", "full-service-history"], mot: date("2027-06-24"), firstReg: date("2021-06-25"),
    description: "Self-charging hybrid, one owner, serviced at Toyota every year, which extends the warranty up to ten years. Averaging over 60 mpg according to the trip computer.",
    features: ["Toyota Safety Sense", "Navigation", "Reversing camera", "Heated front seats", "Front and rear parking sensors", "Adaptive cruise control", "16-inch alloy wheels"],
    service: "Full Toyota history. Hybrid health check passed in June.", views: 158, saves: 17,
  },
  {
    n: 10, make: "Mercedes-Benz", model: "C-Class", variant: "C220d AMG Line Coupe", year: 2016, reg: "MB66 DEM", mileage: 71900, fuel: "diesel", gearbox: "automatic", body: "coupe", drive: "rwd", seats: 4, doors: 2,
    cc: 2143, engine: "2.1 diesel", bhp: 168, colour: "Black", owners: 3, price: 13495, was: 14250, discountStarts: ago(9), addedDaysAgo: 55, ulez: true,
    tags: ["hot-deal"], mot: date("2027-09-05"), firstReg: date("2016-09-06"),
    description: "AMG Line coupe on the 9-speed automatic. Higher mileage, mostly motorway. Rear tyres replaced last month. A couple of kerb marks on the nearside rear wheel, otherwise very presentable.",
    features: ["Artico leather", "Garmin navigation", "Reversing camera", "Heated front seats", "LED High Performance headlights", "AMG body styling", "18-inch AMG alloy wheels"],
    service: "7 services. Last at 70,200 miles.", views: 318, saves: 24,
  },
  {
    n: 11, make: "Ford", model: "Ranger", variant: "3.2 TDCi Wildtrak Double Cab", year: 2019, reg: "FR19 DEM", mileage: 58200, fuel: "diesel", gearbox: "automatic", body: "pickup", drive: "4x4",
    cc: 3198, engine: "3.2 diesel", bhp: 197, colour: "Grey", owners: 2, price: 21995, vat: true, addedDaysAgo: 24,
    tags: [], mot: date("2027-02-18"), firstReg: date("2019-02-19"),
    description: "Five-cylinder Wildtrak with the roller shutter and load liner. Used as a site manager's vehicle, never as a tipper. Price shown is plus VAT. Not ULEZ compliant.",
    features: ["Roller shutter load cover", "Load bed liner", "Leather and fabric Wildtrak seats", "SYNC 3 navigation", "Reversing camera", "Tow bar", "Selectable four-wheel drive", "18-inch alloy wheels"],
    service: "5 services at Ford Transit Centre.", views: 221, saves: 14,
  },
  {
    n: 12, make: "Toyota", model: "Hilux", variant: "2.4 D-4D Invincible Double Cab", year: 2020, reg: "TH20 DEM", mileage: 44700, fuel: "diesel", gearbox: "manual", body: "pickup", drive: "4x4",
    cc: 2393, engine: "2.4 diesel", bhp: 148, colour: "White", owners: 1, price: 23995, vat: true, status: "sold", soldDaysAgo: 12, addedDaysAgo: 39, ulez: true,
    tags: ["one-owner"], mot: date("2027-07-07"), firstReg: date("2020-07-08"),
    description: "One-company-owner Hilux with a hardtop canopy. Price was plus VAT.",
    features: ["Hardtop canopy", "Toyota Touch 2", "Reversing camera", "Heated front seats", "Keyless entry", "Rear differential lock", "18-inch alloy wheels"],
    service: "Full Toyota history.", views: 402, saves: 33,
  },
  {
    n: 13, make: "MG", model: "MG4", variant: "EV Trophy Long Range", year: 2023, reg: "MG73 DEM", mileage: 9800, fuel: "electric", gearbox: "automatic", body: "hatchback", drive: "rwd",
    cc: null, engine: "64 kWh", bhp: 201, colour: "Orange", owners: 1, price: 19995, addedDaysAgo: 1, ulez: true,
    tags: ["one-owner", "warranty-included"], mot: date("2026-12-14"), firstReg: date("2023-12-15"),
    description: "Under 10,000 miles and still inside MG's seven-year warranty. Trophy trim adds the 360 camera and heated seats. Comes with both charging cables.",
    features: ["360-degree camera", "Heated front seats and steering wheel", "10.25-inch touchscreen", "Wireless phone charging", "MG Pilot driver assistance", "Vehicle-to-load", "18-inch alloy wheels"],
    service: "First service done at 9,200 miles.", views: 48, saves: 9,
  },
  {
    n: 14, make: "BMW", model: "4 Series", variant: "420d M Sport Coupe", year: 2018, reg: "BM18 DEM", mileage: 55600, fuel: "diesel", gearbox: "automatic", body: "coupe", drive: "rwd", seats: 4, doors: 2,
    cc: 1995, engine: "2.0 diesel", bhp: 187, colour: "Grey", owners: 2, price: 15495, dropFrom: 15995, dropDaysAgo: 11, addedDaysAgo: 37, ulez: true,
    tags: ["full-service-history"], mot: date("2027-04-27"), firstReg: date("2018-04-28"),
    description: "Facelift 420d coupe with the Professional navigation and heated leather. Two owners. Front bumper has been professionally repainted after a parking scuff, which we will show you.",
    features: ["Professional navigation", "Dakota leather", "Heated front seats", "Front and rear parking sensors", "LED headlights", "M Sport suspension", "19-inch M alloy wheels"],
    service: "Full BMW history on the digital record.", views: 245, saves: 21,
  },
  {
    n: 15, make: "Skoda", model: "Octavia", variant: "2.0 TDI SE L Estate", year: 2019, reg: "SK19 DEM", mileage: 62300, fuel: "diesel", gearbox: "automatic", body: "estate", drive: "fwd",
    cc: 1968, engine: "2.0 diesel", bhp: 148, colour: "Grey", owners: 2, price: 12495, status: "sold", soldDaysAgo: 21, addedDaysAgo: 52, ulez: true,
    tags: [], mot: date("2027-03-21"), firstReg: date("2019-03-22"),
    description: "DSG estate with the 610-litre boot. An honest motorway car.",
    features: ["Columbus navigation", "Alcantara and leather seats", "Adaptive cruise control", "Electric tailgate", "Heated front seats", "17-inch alloy wheels"],
    service: "Full history. DSG oil changed at 60,000 miles.", views: 367, saves: 22,
  },
  {
    n: 16, make: "Volkswagen", model: "Touran", variant: "1.6 TDI SE Family", year: 2017, reg: "VT17 DEM", mileage: 74800, fuel: "diesel", gearbox: "manual", body: "mpv", drive: "fwd", seats: 7,
    cc: 1598, engine: "1.6 diesel", bhp: 113, colour: "Blue", owners: 2, price: 11495, addedDaysAgo: 29, ulez: true,
    tags: ["full-service-history"], mot: date("2027-05-30"), firstReg: date("2017-05-31"),
    description: "Seven seats with three separate Isofix chairs in the middle row. SE Family adds the panoramic roof and navigation. Cambelt changed at 70,000 miles.",
    features: ["7 seats", "Panoramic sunroof", "Discover navigation", "3 Isofix points in row two", "Front and rear parking sensors", "Adaptive cruise control", "16-inch alloy wheels"],
    service: "Full history, 7 stamps.", views: 133, saves: 10,
  },
  {
    n: 17, make: "Hyundai", model: "Tucson", variant: "1.6 T-GDi Hybrid Premium", year: 2022, reg: "HY22 DEM", mileage: 19400, fuel: "hybrid", gearbox: "automatic", body: "suv", drive: "fwd",
    cc: 1598, engine: "1.6 hybrid", bhp: 227, colour: "Green", owners: 1, price: 24495, status: "coming_soon", addedDaysAgo: 2, ulez: true,
    tags: ["one-owner", "warranty-included"], mot: date("2027-08-11"), firstReg: date("2022-08-12"),
    description: "Arriving this week. One owner, Hyundai warranty until August 2027. Being inspected and valeted now; full photos will follow. Enquire to be first to see it.",
    features: ["10.25-inch navigation", "Krell premium audio", "Heated front seats", "Blind-spot collision warning", "Smart cruise control", "Wireless charging", "18-inch alloy wheels"],
    service: "Full Hyundai history.", views: 61, saves: 12,
  },
  {
    n: 18, make: "MINI", model: "Convertible", variant: "1.5 Cooper", year: 2017, reg: "MN17 DEM", mileage: 47900, fuel: "petrol", gearbox: "manual", body: "convertible", drive: "fwd", seats: 4, doors: 2,
    cc: 1499, engine: "1.5 petrol", bhp: 134, colour: "White", owners: 3, price: 10995, addedDaysAgo: 33, ulez: true,
    tags: [], mot: date("2027-04-03"), firstReg: date("2017-04-04"),
    description: "Cooper Convertible with the Chili pack. The electric roof works as it should and the hood fabric is free of tears. A weekend car for its last owner.",
    features: ["Electric folding roof", "Chili pack", "Heated front seats", "MINI Visual Boost", "Rear parking sensors", "Cruise control", "17-inch alloy wheels"],
    service: "5 services. Last in March.", views: 189, saves: 18,
  },
  {
    n: 19, make: "Vauxhall", model: "Corsa", variant: "1.4 SRi", year: 2016, reg: "VX16 DEM", mileage: 61200, fuel: "petrol", gearbox: "manual", body: "hatchback", drive: "fwd",
    cc: 1398, engine: "1.4 petrol", bhp: 89, colour: "Black", owners: 3, price: 5995, was: 6495, discountStarts: ago(2), addedDaysAgo: 44, ulez: true,
    tags: ["hot-deal"], mot: date("2027-10-09"), firstReg: date("2016-03-10"),
    description: "A straightforward first car. Low insurance group, 12 months MOT, two keys. Some age-related marks, priced accordingly.",
    features: ["IntelliLink touchscreen", "Cruise control", "Heated windscreen", "Sports seats", "Bluetooth", "16-inch alloy wheels"],
    service: "Part history, 5 stamps.", views: 476, saves: 35,
  },
  {
    n: 20, make: "Mercedes-Benz", model: "A-Class", variant: "A200 AMG Line", year: 2020, reg: "MA20 DEM", mileage: 33100, fuel: "petrol", gearbox: "automatic", body: "hatchback", drive: "fwd",
    cc: 1332, engine: "1.3 petrol", bhp: 161, colour: "Grey", owners: 2, price: 19495, status: "reserved", addedDaysAgo: 12, ulez: true,
    tags: ["full-service-history"], mot: date("2027-01-22"), firstReg: date("2020-01-23"),
    description: "AMG Line with the Executive pack: bigger screen, heated seats and parking assist. Two owners.",
    features: ["MBUX with 10.25-inch display", "Heated front seats", "Active Parking Assist", "Reversing camera", "LED headlights", "18-inch AMG alloy wheels"],
    service: "Full Mercedes digital history.", views: 297, saves: 28,
  },
  {
    n: 21, make: "Volvo", model: "XC40", variant: "Recharge T4 Inscription", year: 2021, reg: "VO21 DEM", mileage: 24900, fuel: "plug_in_hybrid", gearbox: "automatic", body: "suv", drive: "fwd",
    cc: 1477, engine: "1.5 plug-in hybrid", bhp: 208, colour: "Black", owners: 1, price: 24995, addedDaysAgo: 9, featured: true, ulez: true,
    tags: ["one-owner", "full-service-history"], mot: date("2027-09-13"), firstReg: date("2021-09-14"),
    description: "Plug-in XC40 with around 27 miles of electric range, enough for most school runs. One owner, full Volvo history, both charging cables in the boot.",
    features: ["Google built-in navigation", "Harman Kardon audio", "Leather upholstery", "Powered tailgate", "Heated front seats", "360-degree camera", "19-inch alloy wheels"],
    service: "Full Volvo history, 3 services.", views: 182, saves: 20,
  },
  {
    n: 22, make: "Jaguar", model: "XE", variant: "2.0d R-Dynamic S", year: 2019, reg: "JG69 DEM", mileage: 49300, fuel: "diesel", gearbox: "automatic", body: "saloon", drive: "rwd",
    cc: 1999, engine: "2.0 diesel", bhp: 178, colour: "Red", owners: 2, price: 14995, was: 15995, discountStarts: ahead(3), discountEnds: ahead(17), addedDaysAgo: 31, ulez: true,
    tags: [], mot: date("2027-10-01"), firstReg: date("2019-10-02"),
    description: "Facelift XE with the twin-screen Touch Pro Duo interior. Two owners. A reduction is scheduled for this car, which shows how a timed discount switches itself on.",
    features: ["Touch Pro Duo", "Leather sports seats", "Reversing camera", "Heated front seats", "LED headlights", "Lane keep assist", "18-inch alloy wheels"],
    service: "4 services at Jaguar.", views: 147, saves: 13,
  },
  {
    n: 23, make: "Honda", model: "Civic", variant: "1.0 VTEC Turbo SR", year: 2018, reg: "HN18 DEM", mileage: 39700, fuel: "petrol", gearbox: "manual", body: "hatchback", drive: "fwd",
    cc: 988, engine: "1.0 petrol", bhp: 127, colour: "Silver", owners: 2, price: 11995, status: "sold", soldDaysAgo: 45, addedDaysAgo: 80, ulez: true,
    tags: [], mot: date("2027-02-08"), firstReg: date("2018-02-09"),
    description: "SR trim Civic with navigation and a reversing camera.",
    features: ["Honda Connect with Garmin navigation", "Reversing camera", "Dual-zone climate control", "Honda Sensing", "17-inch alloy wheels"],
    service: "Full Honda history.", views: 512, saves: 30,
  },
  {
    n: 24, make: "Porsche", model: "Macan", variant: "2.0 PDK", year: 2020, reg: "PO20 DEM", mileage: 31200, fuel: "petrol", gearbox: "automatic", body: "suv", drive: "awd",
    cc: 1984, engine: "2.0 petrol", bhp: 242, colour: "Grey", owners: 2, price: 39995, addedDaysAgo: 11, featured: true, ulez: true,
    tags: ["full-service-history", "warranty-included"], mot: date("2027-06-18"), firstReg: date("2020-06-19"),
    description: "Facelift Macan with the panoramic roof, 14-way seats and BOSE. Two owners, full Porsche Centre history and a 111-point check passed last month. Tyres are N-rated.",
    features: ["Panoramic roof", "14-way electric comfort seats", "BOSE surround sound", "Porsche Communication Management", "Park Assist with reversing camera", "Air suspension", "20-inch Macan Turbo wheels"],
    service: "Full Porsche Centre history, 2 services plus brake fluid.", views: 356, saves: 41,
  },
];

function imagesFor(slug: string, title: string, status: Availability | undefined): CarImage[] {
  const real = CREDITS[slug] ?? [];
  const count = real.length || (status === "coming_soon" ? 1 : 3);
  return Array.from({ length: count }, (_, i) => ({
    id: `${slug}-${i + 1}`,
    url: `/stock/${slug}/${i + 1}.webp`,
    alt: real.length
      ? `${title}, photo ${i + 1}`
      : `Studio stand-in for the ${title}; real photographs to follow`,
    width: 1600,
    height: 1067,
    position: i,
    credit: real[i] ? { author: real[i].author, license: real[i].license, source: real[i].source } : null,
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
    images: imagesFor(slug, title, s.status),
    tags: s.tags ?? [],
    price_history: history,
  };
});

export const seedTags: Tag[] = [
  { slug: "one-owner", label: "One owner" },
  { slug: "full-service-history", label: "Full service history" },
  { slug: "hot-deal", label: "Hot deal" },
  { slug: "warranty-included", label: "Warranty included" },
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
  lead(1, "enquiry", 1, 0.2, "new", ["Demo: A. Rahman", "a.rahman@example.com", "07700 900101"], "Is the 320d still available? Could I see it Saturday morning?"),
  lead(2, "test_drive", 24, 0.6, "new", ["Demo: S. Whitfield", "s.whitfield@example.com", "07700 900102"], "Test drive request.", { slot: "Saturday 11:00" }),
  lead(3, "part_exchange", 5, 1.3, "contacted", ["Demo: J. Okafor", "j.okafor@example.com", "07700 900103"], "Looking to part exchange my Leaf against the Model 3.", { registration: "DE68 MOO", mileage: 41000 }),
  lead(4, "notify", null, 2.1, "new", ["Demo: P. Kaur", "p.kaur@example.com", "07700 900104"], "Tell me when an automatic estate under £15,000 arrives.", { search: "?body=estate&gearbox=automatic&price=-15000" }),
  lead(5, "enquiry", 19, 3.4, "closed", ["Demo: T. Evans", "t.evans@example.com", "07700 900105"], "What is the insurance group on the Corsa?"),
  lead(6, "sell", null, 4.0, "contacted", ["Demo: M. Hughes", "m.hughes@example.com", "07700 900106"], "Selling my car, no part exchange.", { registration: "DE17 MOO", mileage: 63000 }),
  lead(7, "enquiry", 24, 5.5, "contacted", ["Demo: R. Singh", "r.singh@example.com", "07700 900107"], "Does the Macan have the Sport Chrono pack?"),
];
