/**
 * Bravo Motors — single source of truth for locale, money, units, brand and
 * business rules. Change values here; nothing else needs editing.
 *
 * Dealer details below are the defaults. The owner overrides them in
 * Admin → Settings (stored in the `settings` table), which wins over this file.
 */

export type Currency = "GBP" | "PKR" | "USD";
export type DistanceUnit = "miles" | "km";

export const siteConfig = {
  /* ── Locale ─────────────────────────────────────────────────────────── */
  currency: "GBP" as Currency,
  distanceUnit: "miles" as DistanceUnit,
  locale: "en-GB",
  /** Flip to "rtl" (and add an Urdu font) when the Urdu build is ready. */
  dir: "ltr" as "ltr" | "rtl",
  timeZone: "Europe/London",

  /* ── Brand ──────────────────────────────────────────────────────────── */
  name: "Bravo Motors",
  shortName: "Bravo",
  tagline: "Used cars, plainly described.",
  description:
    "Independent used car dealer, trading since 2008. Every car in stock, with real prices, real mileage and real photos.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",

  /* ── Dealer details (editable in Admin → Settings) ──────────────────── */
  dealer: {
    /** Still true while the opening hours and the history-check values on car pages are placeholders. */
    isDemo: true,
    addressLines: ["West 44, 44-60 Richardshaw Lane", "Stanningley, Pudsey", "Leeds LS28 7UR"],
    city: "Pudsey, Leeds",
    country: "GB",
    phone: "+44 20 8508 8376",
    whatsapp: "442085088376", // same number as the phone line
    email: "admin@bravomotors.co.uk",
    geo: { lat: 53.800506, lng: -1.663807 }, // LS28 7UR (postcodes.io)
    /** Year the business started trading. null hides the "years trading" counter. */
    foundedYear: null as number | null,
    /** 0 = Sunday. null = closed. 24h "HH:MM". */
    hours: [
      null,
      { open: "09:00", close: "18:00" },
      { open: "09:00", close: "18:00" },
      { open: "09:00", close: "18:00" },
      { open: "09:00", close: "18:00" },
      { open: "09:00", close: "18:00" },
      { open: "10:00", close: "16:00" },
    ] as ({ open: string; close: string } | null)[],
  },

  /**
   * Places to visit besides dealer.addressLines. Same phone line and opening hours.
   * Read straight from this file, not from the settings table.
   */
  extraLocations: [
    { name: "Romford", addressLines: ["7 Mill Lane", "Romford RM6 6TT"], geo: { lat: 51.572848, lng: 0.136007 } }, // postcodes.io
  ],

  /* ── Stock rules ────────────────────────────────────────────────────── */
  stock: {
    /** "New" badge shows for this many days after a car is added. */
    newArrivalDays: 14,
    /** A sold car stays in the main listing this long, then moves to /sold. */
    soldVisibleDays: 30,
    /** Membership of the "Just landed" collection. */
    justLandedDays: 30,
    lowMileagePerYear: 6000,
    nearlyNewMaxAgeYears: 2,
    nearlyNewMaxMileage: 15000,
    /** Price ceiling used by the "Under X" quick collection. */
    underPrice: 10000,
    pageSize: 12,
  },

  /* ── Finance (illustration only) ────────────────────────────────────── */
  finance: {
    /** Off for now: hides every calculator, monthly figure and finance link. Set true to bring it all back. */
    enabled: false as boolean,
    defaultApr: 10.9,
    minApr: 4.9,
    maxApr: 24.9,
    defaultTermMonths: 48,
    terms: [12, 24, 36, 48, 60],
    defaultDepositPct: 10,
    /** Replace with the lender's approved wording before going live. */
    representativeExample:
      "Representative example placeholder. Replace this text with your lender's approved representative example before going live.",
    disclaimer:
      "Figures are estimates for illustration only and are not an offer of finance. Finance is subject to status, terms and conditions. Over 18s only.",
  },

  /* ── Reservation ────────────────────────────────────────────────────── */
  reserve: { depositAmount: 99, holdHours: 48 },

  /* ── Feature flags ──────────────────────────────────────────────────── */
  flags: {
    /** Off for now: hides every Save heart, Compare tick, their links and pages. Set true to bring it all back. */
    savedAndCompare: false as boolean,
    reserveStripe: process.env.NEXT_PUBLIC_FLAG_RESERVE_STRIPE === "true",
    aiFinder: process.env.NEXT_PUBLIC_FLAG_AI_FINDER === "true",
    delivery: process.env.NEXT_PUBLIC_FLAG_DELIVERY === "true",
  },

  /* ── Legal details (footer and Terms). Replace any [bracket] left before going live ─ */
  legal: {
    companyName: "Bravo Motors Limited",
    companyNumber: "06781400", // Companies House, incorporated 31 December 2008
    /** Registered office as on Companies House, on one line. */
    registeredOffice: "West 44, 44-60 Richardshaw Lane, Stanningley, Pudsey, LS28 7UR",
    /** Empty hides the VAT line (footer and Terms). */
    vatNumber: "",
    icoNumber: "[ICO registration number]",
    /** FCA firm reference number; only shown while finance is enabled. */
    fcaNumber: "[FCA firm reference number]",
    /** Shown at the top of the Terms page. Change it whenever the terms change. */
    termsUpdated: "7 December 2026",
  },

  /* ── Trust bar (only claims the dealer can back; editable in Settings) ─ */
  trust: [
    { key: "history", label: "History checked", detail: "Every car is checked for finance, write-off and mileage records before it goes on sale." },
    { key: "inspected", label: "Inspected before sale", detail: "A written inspection sheet comes with the car." },
    { key: "partex", label: "Part exchange welcome", detail: "Send your registration and mileage for a valuation." },
    { key: "warranty", label: "Warranty available", detail: "Three months included, with longer cover if you want it." },
  ],

  social: { instagram: "", facebook: "" },
} as const;

export type SiteConfig = typeof siteConfig;
