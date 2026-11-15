# Bravo Motors: demo site

A stock website for an independent UK used car dealer. Buyers browse in a dark, showroom-at-night catalogue. The owner manages stock from his phone.

This is the **demo build**: it runs with no database on 24 seeded cars, so every state is visible straight away (sold, reserved, reduced, scheduled discount, price drop, coming soon, featured).

## Run it

```bash
npm install
npm run dev          # http://localhost:3000
```

Admin: http://localhost:3000/admin, any email, passcode `bravo-demo`.

Demo data changes are saved to `.data/store.json`. Delete that file to reset to the seed.

## What's where

| Page | What it does |
|---|---|
| `/` | Pinned "headlights" scroll sequence, search dock (Buy / Sell), stock counter, Just landed scroller, featured cars, body types, price drops, Find my car quiz, finance teaser, part exchange, recently sold, reviews, visit us |
| `/cars` | Filters in the URL (shareable), quick collections, 6 sorts, grid / list / contact sheet, load more with scroll restore, "Continue your last search", empty state with Notify me |
| `/cars/[slug]` | Gallery with swipe, keys and full screen; sticky price panel; spec plate; price history; finance calculator; test-drive slot picker; part exchange; similar cars; sold behaviour; Vehicle/Offer JSON-LD; auto OG image |
| `/saved`, `/compare` | Saved cars (with a share link) and a 3-car comparison |
| `/sold`, `/sell`, `/finance` | Sold archive, valuation form, full calculator |
| `/admin` | Stock with one-tap Sold / Reserved / Featured / −5%, bulk actions, Undo; 5-step add/edit form with photo manager; leads inbox; insights; activity log; CSV import/export; social post images |

Global: ⌘K / Ctrl+K command palette, "View" cursor on cards (desktop), sticky mobile Call / WhatsApp / Enquire bar, compare drawer.

## How the owner marks cars

On a phone, open **/admin**. Each car has four buttons:

- **Sold**: one tap. The car turns greyscale with a SOLD ribbon, stays in the listing for 30 days, then moves to Recently sold. Reserve and Test drive switch off on its page.
- **Reserved**: shows an amber RESERVED badge.
- **Featured**: puts it in "On the plinth" on the home page.
- **−5%**: applies a 5% discount (old price struck through, "Save £X"). Tap again to remove it.

The **New in** badge appears automatically for 14 days after a car is added (tick "Keep New in badge" to pin it). Lowering the price in the edit form sets **Price drop** automatically and records the price history. Fill in **Was price** plus optional start and end dates for a **scheduled discount** that switches itself on and off.

Every change shows an **Undo** toast and is written to **Activity**.

## Change the branding (about 5 minutes)

1. **Colours**: edit the `@theme` block at the top of `app/globals.css` (`--color-ground`, `--color-paper`, `--color-accent`, and so on).
2. **Fonts**: replace `app/fonts/archivo-var.woff2` (display) and `app/fonts/public-sans-var.woff2` (text).
3. **Name, currency, units, locale, hours, phone**: `site.config.ts`. Currency can be `GBP`, `PKR` or `USD`; units `miles` or `km`; set `dir: "rtl"` for Urdu.
4. **Wordmark**: `components/ui/brand.tsx`.

## Photos

The demo uses **studio stand-in illustrations** drawn by `scripts/render-standins.mjs`, labelled as stand-ins on every page. To pull openly licensed photos (CC0 / CC BY / CC BY-SA) from Wikimedia Commons with credits:

```bash
npm run photos:fetch
```

Real stock photos are uploaded in Admin → car → Photos. They are resized and converted to WebP automatically.

## Environment variables

See `.env.example`. The demo needs none. `ADMIN_PASSCODE` and `ADMIN_SESSION_SECRET` change the demo login.

## Going live (next phase)

- `supabase/migrations/` holds the full schema, RLS policies (public reads published cars only, staff write) and storage bucket. Swap `lib/data/index.ts` to a Supabase repo implementing `lib/data/repo.ts`.
- Replace the passcode login in `lib/auth.ts` with Supabase magic links.
- Feature flags in `.env`: `NEXT_PUBLIC_FLAG_RESERVE_STRIPE`, `NEXT_PUBLIC_FLAG_AI_FINDER`, `NEXT_PUBLIC_FLAG_DELIVERY`.
- Replace the placeholder dealer details, the finance representative example and the legal pages.
- On Vercel, demo writes go to `/tmp` and reset on cold starts. Use Supabase for anything real.

## Honesty rules built in

No fake urgency, no invented reviews (the section stays empty until real ones are added with source and date), and counters read from the stock list only. Sold cars stay visible.
