# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Pinned by the brief: Next.js (App Router) + TypeScript + Tailwind CSS on Vercel; Supabase (Postgres, Auth, Storage, RLS); GSAP + ScrollTrigger + Lenis for scroll; Motion for UI transitions; Zod, React Hook Form, TanStack Query (admin), Resend, Stripe behind a flag.

## Users

- **Buyers** in the UK, mostly on a phone, browsing used cars from one independent dealer. They compare a handful of cars, check price, mileage and history, then call, WhatsApp, enquire, book a test drive or reserve.
- **The owner** of Bravo Motors, who manages stock himself with no developer, mostly from his phone, often standing on the forecourt. He adds a car with photos in under three minutes and marks cars Sold, Reserved, Featured or Discounted with one tap.
- **Staff** (second role) who can edit stock and answer leads.

## Product Purpose

A stock website for Bravo Motors. Visitors browse cars in a bright, photo-led, interactive site; the owner keeps stock current himself. Success: the owner logs in on a phone, adds a car, taps "Sold", and the public site updates immediately.

## Positioning

A single dealer's real stock, shown honestly: sold cars stay visible, price drops show the real history, numbers on the site come from the database. No fake urgency, no invented reviews.

## Operating Context

- Buyers arrive from WhatsApp/Facebook shares (per-car Open Graph images), search, and word of mouth.
- The owner works from a phone: one-tap status toggles, photo upload from the camera roll, WhatsApp replies to leads, share-ready social images.
- Existing stock may arrive from a spreadsheet (CSV import).

## Capabilities and Constraints

- Each car has one availability status (Available, Reserved, Sold, Coming soon) and any number of tags (New arrival, Recent, Discounted, Price drop, Featured, owner-created extras).
- Currency GBP, units miles, locale en-GB by default; all three configurable in `site.config.ts`. Layout is RTL-ready for Urdu later.
- Demo mode: without Supabase keys the site runs on a 19-car seed (real Unsplash photos) so every state is visible.
- Feature flags: Stripe reservation deposits, AI car-finder chat, delivery estimator.
- **Undecided / to be supplied by the owner:** real address, phone, WhatsApp number, opening hours, founding year, reviews, finance representative example, legal text, logo, real stock photos.

## Brand Commitments

- Name: Bravo Motors (UK).
- No logo or colours supplied: wordmark and palette are invented and held in design tokens for a quick swap.
- Voice: direct and plain, specific to a car dealer. No filler slogans.
- This repo's look is the "soft showroom" world (December 2026 revamp, branch feat/revamp-drivenow): white page, inset rounded grey panels, white cards with inset photos, black pill buttons, Figtree headings. The client rejected the earlier "Daylight" look (full-bleed hero photo with an overlapping search card); the user pinned the DriveNow Framer template as the theme reference and RoyalCar as the motion reference. Template A, the dark showroom build, lives in a separate repo and its look must not appear here.

## Evidence on Hand

- No real photos, reviews, address or trading history were supplied.
- Seed photos are real photographs under the Unsplash licence, credited on /credits, labelled as demo photos.
- Dealer details are labelled demo placeholders, editable in admin Settings. Reviews stay empty until real ones are added. Counters read from the database only.

## Product Principles

1. The cars are the hero; interface recedes behind photography.
2. The owner never needs a developer.
3. Only real data: no invented scarcity, reviews or statistics.
4. Mobile first, for buyers and for the owner.
5. Sold cars are proof, not clutter.

## Accessibility & Inclusion

WCAG AA contrast, full keyboard navigation, visible focus, alt text, `prefers-reduced-motion` respected with static fallbacks, all filters usable without a mouse.
