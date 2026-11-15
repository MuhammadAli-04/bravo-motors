---
name: bravo-motors
world: the-dark-room-specimen-catalogue
---

# Bravo Motors design system

**Direction (pinned by the brief):** "The dark room" (cars lit against darkness, a showroom at night) with "The specimen catalogue" (every car numbered, spec-plated, ruled with hairlines), and "The pinned poster" for the hero scroll. The admin is the same catalogue in daylight.

## Colour: Restrained, one accent
| Token | Value | Job |
|---|---|---|
| `ground` / `ground-2` / `ground-3` | `#13110f` / `#1b1916` / `#25221e` | Warm graphite room, raised surfaces, hover |
| `line` / `line-soft` | `#3a352f` / `#2a2622` | Hairline rules everywhere |
| `paper` / `paper-2` / `muted` | `#eee8dc` / `#c9c1b4` / `#a29a8d` | Text in three steps (front-plate off-white) |
| `accent` / `accent-ink` | `#f4c430` / `#15120c` | UK rear-plate yellow: price, saving, primary action, focus. Nothing else. |
| `day`, `day-2`, `ink`, `ink-2`, `day-line` | `#f3efe7`… | Admin daylight variant |

## Type
- **Display:** Archivo, variable, `font-stretch: 125%`, weight 800, tracking −0.035em, leading 0.92. Headlines and section titles only. `.display-narrow` (100%) for card and car titles.
- **Text:** Public Sans variable. All numbers use `.num` (tabular, lining figures).
- `.spec-label`: 11px, uppercase, 0.08em tracking. Labels data in spec plates. It is never used as a heading eyebrow.

## Components
- **Plate number** (`PlateNo`): white front-plate chip, "PLATE 014". Every car carries one.
- **Badge**: one component, max 2 per card, priority Sold > Reserved > Discounted > New. Sold = paper; Reserved = accent outline; Reduced / Price drop = accent fill; New = paper.
- **SOLD ribbon**: diagonal paper band; the photo goes greyscale (`.is-sold`).
- **Buttons**: `.btn-plate` (yellow rear plate, heavy expanded lettering, 3px corners) is the primary action; `.btn-line` (hairline outline) is secondary; `.btn-ink` is the admin primary.
- **Registration input**: entered on a yellow rear plate with the UK band.
- **Spec plate**: a two-column `dl` on hairlines.
- Section heads sit on a hairline with the display title on the left and the link on the right.

## Motion
One authored moment: **the headlights**. A pinned, scroll-scrubbed 32-frame canvas sequence. The car goes from dark to DRLs to full beam and approaches; headline lines go from unlit (14% opacity) to lit; a road line draws across. Elsewhere: odometer roll on the stock strip, scroll-driven horizontal Just landed (desktop), exponential ease-out (`--ease-out-expo`). Lenis smooth scroll. With `prefers-reduced-motion`, everything is static and the final frame shows.

## Layout
Max width 90rem, gutters 16 / 24 / 40px. Sections are separated by 96–128px. Left-aligned throughout. Photography bleeds; cards have no boxes, only rules.

## Imagery provenance
Stand-in car renders and hero frames are authored procedurally by `scripts/render-standins.mjs` (SVG → sharp) and labelled as stand-ins on the site. Real photographs are credited via `seed/photo-credits.json`.
