export const AVAILABILITY = ["available", "reserved", "sold", "coming_soon"] as const;
export type Availability = (typeof AVAILABILITY)[number];

export const FUELS = ["petrol", "diesel", "hybrid", "plug_in_hybrid", "electric"] as const;
export type Fuel = (typeof FUELS)[number];

export const TRANSMISSIONS = ["manual", "automatic"] as const;
export type Transmission = (typeof TRANSMISSIONS)[number];

export const BODIES = ["suv", "saloon", "hatchback", "coupe", "pickup", "estate", "mpv", "convertible"] as const;
export type Body = (typeof BODIES)[number];

export const DRIVETRAINS = ["fwd", "rwd", "awd", "4x4"] as const;
export type Drivetrain = (typeof DRIVETRAINS)[number];

export const LABELS = {
  availability: { available: "Available", reserved: "Reserved", sold: "Sold", coming_soon: "Coming soon" },
  fuel: { petrol: "Petrol", diesel: "Diesel", hybrid: "Hybrid", plug_in_hybrid: "Plug-in hybrid", electric: "Electric" },
  transmission: { manual: "Manual", automatic: "Automatic" },
  body: { suv: "SUV", saloon: "Saloon", hatchback: "Hatchback", coupe: "Coupe", pickup: "Pickup", estate: "Estate", mpv: "MPV", convertible: "Convertible" },
  drivetrain: { fwd: "Front-wheel drive", rwd: "Rear-wheel drive", awd: "All-wheel drive", "4x4": "4x4" },
} as const;

export interface CarImage {
  id: string;
  url: string;
  alt: string;
  width: number;
  height: number;
  position: number;
  /** CSS object-position for the crop, e.g. "50% 60%". Optional. */
  focus?: string;
  /** Photo credit, required for openly licensed seed photos. */
  credit?: { author: string; license: string; source: string } | null;
}

export interface PricePoint {
  price: number;
  at: string;
}

export interface Car {
  id: string;
  /** Sequential catalogue number, shown as "Plate 014". */
  stock_no: number;
  slug: string;
  make: string;
  model: string;
  variant: string;
  year: number;
  registration_date: string | null;
  reg: string | null;
  vin: string | null;
  mileage: number;
  fuel: Fuel;
  transmission: Transmission;
  body: Body;
  drivetrain: Drivetrain;
  engine_cc: number | null;
  engine_label: string;
  power_bhp: number | null;
  colour: string;
  seats: number;
  doors: number;
  owners: number | null;
  mot_until: string | null;
  ulez: boolean;
  vat_qualifying: boolean;
  /** Current asking price. While a discount is active this is the reduced price. */
  price: number;
  /** Regular price, shown struck through while a discount is active. */
  was_price: number | null;
  discount_starts_at: string | null;
  discount_ends_at: string | null;
  /** Set automatically whenever the price is lowered. */
  price_reduced_at: string | null;
  status: Availability;
  status_changed_at: string;
  sold_at: string | null;
  featured: boolean;
  /** Owner can pin the "New" badge beyond the automatic window. */
  pinned_new: boolean;
  description: string;
  features: string[];
  service_history: string;
  video_url: string | null;
  /** Number of frames at /stock/<slug>/spin/NN.webp for the 360° viewer. 0 = none. */
  spin_frames: number;
  published: boolean;
  added_at: string;
  updated_at: string;
  view_count: number;
  save_count: number;
  images: CarImage[];
  /** Tag slugs: owner-created extras such as "one-owner". */
  tags: string[];
  price_history: PricePoint[];
  /** Honest condition report: marks pinned on a photo (x/y in % of that photo). Optional. */
  condition?: { image: number; x: number; y: number; area: string; note: string }[];
  /** Number of keys supplied. Optional. */
  keys?: number | null;
}

export interface Tag {
  slug: string;
  label: string;
}

export interface MakeWithModels {
  make: string;
  models: string[];
}

export const LEAD_KINDS = ["enquiry", "test_drive", "part_exchange", "notify", "reserve", "sell", "newsletter", "finance", "similar"] as const;
export type LeadKind = (typeof LEAD_KINDS)[number];
export type LeadStatus = "new" | "contacted" | "closed";

export interface Lead {
  id: string;
  kind: LeadKind;
  status: LeadStatus;
  name: string | null;
  email: string | null;
  phone: string | null;
  message: string | null;
  car_id: string | null;
  car_title: string | null;
  car_slug: string | null;
  /** Kind-specific payload: slot, registration, mileage, saved search… */
  meta: Record<string, unknown>;
  created_at: string;
  /** Photos the customer attached (sell form). Viewable URLs, short-lived when stored privately. */
  photos?: string[];
}

export interface AuditEntry {
  id: string;
  actor: string;
  action: string;
  entity: string;
  entity_id: string | null;
  summary: string;
  before: Record<string, unknown> | null;
  after: Record<string, unknown> | null;
  created_at: string;
}

export interface Review {
  id: string;
  author: string;
  rating: number;
  body: string;
  source: string;
  source_url: string | null;
  date: string;
}

export interface Settings {
  dealer: {
    isDemo: boolean;
    addressLines: string[];
    city: string;
    phone: string;
    whatsapp: string;
    email: string;
    geo: { lat: number; lng: number };
    foundedYear: number | null;
    hours: ({ open: string; close: string } | null)[];
  };
  trust: { key: string; label: string; detail: string }[];
  reviews: Review[];
  newArrivalDays: number;
  soldVisibleDays: number;
  finance: { representativeExample: string; defaultApr: number };
}

export type Role = "owner" | "staff";
export interface Actor {
  id: string;
  email: string;
  role: Role;
}
