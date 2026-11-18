---
name: bravo-motors
world: the-daylight-showroom-specimen-catalogue
---

# Bravo Motors design system

**Direction:** "The daylight showroom" (cars on a warm paper cyclorama, a showroom by day) with "The specimen catalogue" (every car numbered, spec-plated, ruled with hairlines), and "The pinned poster" for the hero scroll. The public site and the admin now share the same daylight palette.

Token names are kept from the earlier dark theme so components did not change: `ground` is the surface, `paper` is the text on it.

## Colour: Restrained, one accent
| Token | Value | Job |
|---|---|---|
| `ground` / `ground-2` / `ground-3` | `#f3efe7` / `#ebe6dc` / `#e1dace` | Warm catalogue paper, raised surfaces, hover |
| `line` / `line-soft` | `#d4ccbe` / `#e3ddd2` | Hairline rules everywhere |
| `paper` / `paper-2` / `muted` | `#1a1714` / `#4a443b` / `#635c51` | Text in three steps; all pass WCAG AA on every ground |
| `plate` | `#fbfaf6` | Front-plate white: `PlateNo`, form fields |
| `accent` / `accent-ink` | `#f4c430` / `#15120c` | UK rear-plate yellow as a **fill**: primary action, price badges, selected chips |
| `accent-deep` | `#7a5a00` | The same hue for **text, rules and focus** (yellow text fails contrast on paper): prices, savings, active icons, focus ring |
| `day`, `day-2`, `ink`, `ink-2`, `day-line` | `#f3efe7`… | Admin daylight variant |

## Type
- **Display:** Archivo, variable, `font-stretch: 125%`, weight 800, tracking −0.035em, leading 0.92. Headlines and section titles only. `.display-narrow` (100%) for card and car titles.
- **Text:** Public Sans variable. All numbers use `.num` (tabular, lining figures).
- `.spec-label`: 11px, uppercase, 0.08em tracking. Labels data in spec plates. It is never used as a heading eyebrow.

## Components
- **Plate number** (`PlateNo`): white front-plate chip with a hairline edge, "PLATE 014". Every car carries one.
- **Badge**: one component, max 2 per card, priority Sold > Reserved > Discounted > New. Sold = ink fill; Reserved = accent-deep outline; Reduced / Price drop = accent fill; New = paper.
- **SOLD ribbon**: diagonal ink band; the photo goes greyscale and slightly faded (`.is-sold`).
- **Buttons**: `.btn-plate` (yellow rear plate, heavy expanded lettering, 3px corners) is the primary action; `.btn-line` (hairline outline) is secondary; `.btn-ink` is the admin primary.
- **Registration input**: entered on a yellow rear plate with the UK band.
- **Spec plate**: a two-column `dl` on hairlines.
- Section heads sit on a hairline with the display title on the left and the link on the right.

## Motion
One authored moment: **the headlights**. A pinned, scroll-scrubbed 32-frame canvas sequence. The car resolves out of daylight haze as its DRLs and then full beam come up, and it approaches; headline lines go from faint (14% opacity) to full ink; a road line draws across. Elsewhere: odometer roll on the stock strip, scroll-driven horizontal Just landed (desktop), exponential ease-out (`--ease-out-expo`). Lenis smooth scroll. With `prefers-reduced-motion`, everything is static and the final frame shows.

## Layout
Max width 90rem, gutters 16 / 24 / 40px. Sections are separated by 96–128px. Left-aligned throughout. Photography bleeds; cards have no boxes, only rules.

## Imagery provenance
Stand-in car renders (light studio) and hero frames are authored procedurally by `scripts/render-standins.mjs` (SVG → sharp; it reads `.impeccable/tmp/cars.json`, a dump of `seed/cars.ts`) and labelled as stand-ins on the site. Real photographs are credited via `seed/photo-credits.json`.
