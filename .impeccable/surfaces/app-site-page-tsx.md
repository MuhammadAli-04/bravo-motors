---
version: 1
slug: "app-site-page-tsx"
primary_target: "app/(site)/page.tsx"
related_targets: []
---

# Surface brief: landing page (app/(site)/page.tsx)

Scope: public landing page, and by inheritance the public catalogue (/cars, /cars/[slug]) and secondary pages. Mode: Persuade. Admin (/admin) is Operate and inherits the system, calmer and denser.

Audience: UK used-car buyers, mostly on a phone, who use Auto Trader weekly. Job: find a car in this dealer's stock and make contact. Action: search stock, then Call / WhatsApp / Enquire. Proof: real stock counts, real photos, visible sold cars, dated price drops, honest condition notes. Constraints: no invented reviews, statistics or urgency; reduced-motion fallback for every sequence; must work with very small stock (three cars in the demo); the previous "Daylight" look (full-bleed hero photo, overlapping search card, scroll-scrubbed hero) and Template A's look must not reappear.

Quality bar (user-pinned): the DriveNow Framer template (lime-whoever-593271.framer.app) for the theme, and RoyalCar (royalcar.framer.website) for the small motion details. Reference only: no copied code, copy or pictures.

## Direction contract

THESIS: A soft showroom, not a classifieds page: the dealer's name set huge with a real car from stock parked in front of it, then rounded grey panels that each hold one idea. It refuses the full-bleed photo hero with an overlapping search form that every dealer group ships.

OWN-WORLD: White page with #f5f6f7 rounded panels inset from the viewport edge (radius 32), white cards with a faint line (radius 24) and photos inset inside them (radius 16), near-black ink (#0b0b0c), Bravo blue #1453ae only for badges, active filters, links and focus. Pastel tint discs (green, orange, blue, rose) carry icons. Figtree bold/black headings with tight tracking, Geist for UI with tabular numerals. Pill buttons: black primary, grey secondary, white on panels. Black rounded footer panel.

STORY: This is one Pudsey, Leeds dealer's real stock, priced in full. The visitor sees the showroom car and the full-prices promise at once, then real stock with prices just below, browses by body type or the newest arrivals, sees reductions and what has sold, learns what every car has been through, then calls, WhatsApps or visits.

FIRST VIEWPORT: Floating white header card (nav, search, saved, phone pill, black Contact us). Grey hero panel running up behind it: "Bravo Motors" set across the full width in black Figtree; a badge-free black SUV cut-out (stand-in, no price or "in stock" label) rolls in from the right and parks over the letters' lower third; below, h1 "Used cars in Pudsey, Leeds. Every price on show." and one line, a live line only when there is news (reductions, sales), and pill buttons (Browse all cars, Just arrived, Reduced) bottom-right on desktop, centred on phones. No label quotes the stock count. The whole hero fits 1440x900.

FORM: seed: none (pinned) — the user pinned both references: "https://lime-whoever-593271.framer.app/ -> theme; royalcar.framer.website -> minor design animations … implement these changes with a complete revamp of what we have currently". Signature interaction: the hero enters once on load, each line rising out of a soft blur in sequence (photo last-but-one, scaling down into place). Motion grammar: blur-rise reveals on section titles only (never cards), header frosts on scroll, photos zoom 1.04 inside their frames on hover, primary buttons sweep a light band and press to 0.97, arrow discs fill black on hover; exponential ease-out, nothing scroll-linked; reduced motion rests everything.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
