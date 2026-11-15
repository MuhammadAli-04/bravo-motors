---
version: 1
slug: "app-site-page-tsx"
primary_target: "app/(site)/page.tsx"
related_targets: []
---

# Surface brief: landing page (app/(site)/page.tsx)

Scope: public landing page, and by inheritance the public catalogue (/cars, /cars/[slug]) and secondary pages. Mode: Persuade. Admin (/admin) is Operate and inherits the system, calmer and denser.

Audience: UK used-car buyers, mostly on a phone, who use Auto Trader weekly. Job: find a car in this dealer's stock and make contact. Action: search stock, then Call / WhatsApp / Enquire. Proof: real stock counts, real photos, visible sold cars, dated price drops, honest condition notes. Constraints: no invented reviews, statistics or urgency; reduced-motion fallback for every sequence; Template A's look must not appear.

Quality bar (user-confirmed): online car retailers (carwow, Motorpoint), premium approved-used sites (BMW / Porsche approved used), and the earlier dealer list (Stoneacre, Glyn Hopkin, Star Cars London, Direct Cars, Allen Briggs, Redline).

## Direction contract

THESIS: The category standard played straight at a higher craft level: a bright, photo-led UK dealer site where the car photo is one continuous physical object across hero, stock rail, card and detail page. It refuses the dark showroom, gimmicks, glass, gradients and the free-theme scaffold.

OWN-WORLD: White page and cool light-grey alternate sections, near-black ink, one brand colour (Bravo blue #1A47D6) for actions, links, focus and New in; status colours only for meaning (green saving/available, amber reserved, red reduced, black SOLD band). Schibsted Grotesk heavy for headings, Geist for UI with tabular numerals. Flat cards with 1px lines that lift on hover, 14/10px radii, Lucide icons at 1.75 stroke.

STORY: This is one Birmingham dealer's real stock, priced in full. The visitor searches, watches a real car park into the stock rail, opens a car, reads its condition honestly, then calls or WhatsApps.

FIRST VIEWPORT: Full-bleed daylight photo of the featured car; headline bottom-left ("20 cars. Every price on show." plus one-line subhead); white search card overlapping the photo's bottom edge with Buy / Sell tabs, Make, Model, Max price, Body and a primary button carrying the live count; quick pills and one line of live numbers beneath. Sticky white header with nav, search, saved and the phone number.

FORM: seed: none (pinned) — the user took the standing exit: "Polished standard dealer site — a clean white site at the level of the big UK dealer groups", then pinned the brief "a bright, photo-led, very polished UK dealer website ... the familiar standard, done better than the big dealer groups do it". Signature interaction: "one car, one continuous object" (hero photo scroll-scrubs into the first slot of the Just arrived rail; card photo morphs into the detail gallery via ViewTransition; filter reflow). Motion grammar: exponential ease-out, 150–250ms UI, no bounce, no scroll-jacking outside the hero.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
