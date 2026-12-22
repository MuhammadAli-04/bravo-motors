# Bravo Motors: Template B "Daylight"

The second design template for Bravo Motors, an independent UK used-car dealer. It is a bright, photo-led dealer site built to the polish of the online car retailers and approved-used sites. Template A (the dark "showroom at night" build) is the other option for the client.

Both templates are the same product: same data, routes, statuses, admin and lead forms. Only the visual layer is different.

## Run it

```bash
npm install
npm run dev          # http://localhost:3000
```

- Admin: http://localhost:3000/admin with any email and the passcode `bravo-demo`.
- Demo changes are saved to `.data/store.json`. Delete that file (and restart) to reset to the seed.
- For the smoothest scroll effects in a client demo, run the production build: `npm run build && npm start`.

## The "wow": one car, one continuous object

- **Hero to stock (home page).** The hero photo is a real car in stock. Scroll, and it shrinks and parks in the first slot of the "Just arrived" row (`components/home/HeroStage.tsx`, GSAP ScrollTrigger, loaded only on `/`).
- **Card to detail.** Tapping a car card morphs its photo into the detail gallery (React `<ViewTransition>`, no config needed on Next 16.4). Browsers without View Transitions simply navigate.
- **Filtering.** Cards reflow into place and the counts roll to their new numbers (Motion).
- With "reduce motion" switched on, or on very short screens, the hero is a plain photo with the row below, and transitions become quick fades.

A screen recording of both moments is in `exports/09-signature-motion.mp4`.

## What's where

| Page | What it does |
|---|---|
| `/` | Hero with search card (Buy / Sell, live match count), Just arrived row, trust row, shop by body type (real photos), price drops, reasons to buy, reviews, visit us (both addresses) |
| `/cars` | Quick collections, filters (sidebar on desktop, bottom sheet on phones), filters kept in the URL, sort, grid / list, swipeable card photos, "Help me choose" quiz, "Continue your last search", empty state with Notify me |
| `/cars/[slug]` | Photo mosaic and full-screen viewer, sticky price panel with Enquire, Call and Email, in-page tabs (Overview, Spec, Features, Condition, Finance), condition report with pinned marks, test-drive slot picker, part exchange, similar cars, sold behaviour |
| `/sell` | Valuation form |
| `/finance`, `/saved`, `/compare` | Hidden for now. Switch them back on in `site.config.ts` with `finance.enabled` and `flags.savedAndCompare` |
| `/admin` | Stock list with an Available / Reserved / Sold control on every car, Featured and Reduce 5% toggles, Undo toast, add/edit form, leads, insights, activity, CSV import/export |

## How the owner marks cars

On a phone, open **/admin**. Every car row has:

- **Available / Reserved / Sold**: one tap. Sold cars get a black SOLD band and a greyscale photo, and stay in the listing for 30 days. Their own page stays up after that.
- **Featured**: the featured car is the hero photo on the home page and the first car in "Just arrived".
- **Reduce 5%**: applies a discount (old price struck through, "Save £X"). Tap again to remove it.

"New in" shows automatically for 14 days after a car is added. Lowering the price in the edit form marks it **Reduced** and records the price history. Every change shows an **Undo** toast and is written to **Activity**.

## Change the branding (about 5 minutes)

1. **Brand colour**: `--color-brand`, `--color-brand-hover` and `--color-brand-soft` at the top of `app/globals.css`.
2. **Fonts**: replace `app/fonts/schibsted-grotesk-var.woff2` (headings) and `app/fonts/geist-var.woff2` (UI). Share images use `lib/og-fonts/`.
3. **Logo**: `Wordmark` in `components/ui/brand.tsx`.
4. **Name, phone, address, hours, currency, units**: `site.config.ts` (or Admin, Settings for the dealer details). The second address is `extraLocations` in the same file.

## Photos

The demo uses real photos under the Unsplash licence (mostly Autotrader UK's own account), credited on `/credits` and stored in `public/stock/<car>/`. They show cars of the same make and model, not the dealer's actual stock, and every page says so. Readable number plates were blurred.

Honest gap: same-car photo sets were scarce, so two cars have 5 photos, most have 2 or 3, and a few have 1. To replace them, upload real photos per car in **Admin → car → Photos** (resized and converted to WebP automatically). In the seed data (`seed/photo-credits.json`) each photo carries a crop focus (`focus`, e.g. `"50% 60%"`) so cars sit at the same size across the grid.

Condition notes (the pinned marks on the detail page) live in each car's `condition` field. The demo notes are labelled as demo.

## Switching between Template A and Template B for the demo

They are separate projects, so run both side by side:

```bash
# Template A
cd bravo-motors && npm run dev -- -p 3000
# Template B
cd bravo-motors-daylight && npm run dev -- -p 3001
```

Then open http://localhost:3000 and http://localhost:3001 in two tabs. To host both, deploy each folder as its own Vercel project.

## Client exports

`exports/` holds PNGs of the key screens (home, hero, inventory, filter sheet, detail, sold car, sell, admin on a phone) at desktop and phone sizes, plus the motion recording.

## Environment variables

See `.env.example`. The demo needs none. The database needs the three Supabase variables (see Database below). `ADMIN_PASSCODE` and `ADMIN_SESSION_SECRET` set the admin login.

## Database (Supabase)

With no keys the site runs on the demo store (`lib/data/demo.ts`). Set `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` and everything (stock, leads, settings, activity, photos) is read from and written to Supabase instead (`lib/data/supabase.ts`, picked in `lib/data/active.ts`).

1. Create a project at supabase.com (region near your customers, e.g. London `eu-west-2`).
2. SQL editor → paste `supabase/setup.sql` → Run. (Or run `supabase/migrations/0001` to `0004` in order, or `supabase db push` with the CLI.) This creates the tables, Row Level Security, the public `car-images` bucket and the private `lead-photos` bucket.
3. Project Settings → API: copy the Project URL, the anon key and the service_role key into `.env.local` (see `.env.example`).
4. `npm run seed` loads the demo cars (`-- --reset` replaces existing cars). Skip it to start empty and add cars in Admin.
5. Restart `npm run dev`. On Vercel, add the same variables under Project → Settings → Environment Variables and redeploy.

Tables: `cars`, `car_images`, `makes`, `models`, `tags`, `car_tags`, `price_history`, `leads`, `lead_photos`, `settings`, `audit_log`, `staff`, plus the read view `car_listing`. Photos sent with "Sell your car" are resized in the browser, re-encoded on the server and stored in `lead-photos`; staff see them in Admin → Leads through links that expire after an hour.

## Going live (next phase)

- Replace the passcode login in `lib/auth.ts` with Supabase magic links (the `staff` table and `0003_first_owner.sql` are ready for it). Until then set `ADMIN_PASSCODE` and `ADMIN_SESSION_SECRET`.
- Replace the placeholder dealer details, trust claims (including "Warranty available"), the finance representative example and the legal pages.

## Honesty rules built in

No fake urgency and no invented reviews (the section stays empty until real ones are added with source and date). Counts come from the stock list. Sold cars stay visible, and price drops show their dated history.
