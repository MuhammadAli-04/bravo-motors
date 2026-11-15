---
name: Bravo Motors · Template B "Daylight"
description: A bright, photo-led UK used-car dealer site; the familiar standard, built at approved-used craft level.
colors:
  page-white: "#ffffff"
  surface-grey: "#f4f5f7"
  surface-grey-2: "#e9ecf0"
  hairline: "#e1e4e8"
  hairline-strong: "#c9ced6"
  ink: "#0e1116"
  ink-2: "#454c57"
  muted: "#5f6876"
  bravo-blue: "#1a47d6"
  bravo-blue-hover: "#1539ad"
  bravo-blue-soft: "#eaf0fd"
  success-green: "#11804a"
  success-soft: "#e7f5ee"
  reserved-amber: "#b45309"
  reserved-soft: "#fef3c7"
  reduced-red: "#c42020"
  sold-black: "#0e1116"
typography:
  display:
    fontFamily: "Schibsted Grotesk, Helvetica Neue, Arial, sans-serif"
    fontSize: "4.5rem"
    fontWeight: 800
    lineHeight: 1.02
    letterSpacing: "-0.035em"
  heading:
    fontFamily: "Schibsted Grotesk, Helvetica Neue, Arial, sans-serif"
    fontSize: "2.5rem"
    fontWeight: 800
    lineHeight: 1.04
    letterSpacing: "-0.025em"
  heading-sm:
    fontFamily: "Schibsted Grotesk, Helvetica Neue, Arial, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.012em"
  body:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 500
    lineHeight: 1.3
rounded:
  control: "10px"
  card: "14px"
  panel: "20px"
  pill: "999px"
spacing:
  gutter-sm: "20px"
  gutter-md: "32px"
  gutter-lg: "48px"
  section: "96px"
  section-sm: "64px"
components:
  button-primary:
    backgroundColor: "{colors.bravo-blue}"
    textColor: "{colors.page-white}"
    rounded: "{rounded.control}"
    height: "46px"
    padding: "0 18px"
  button-primary-hover:
    backgroundColor: "{colors.bravo-blue-hover}"
  button-secondary:
    backgroundColor: "{colors.page-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    height: "46px"
  pill:
    backgroundColor: "{colors.page-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    height: "40px"
  pill-active:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.page-white}"
  chip-filter:
    backgroundColor: "{colors.bravo-blue-soft}"
    textColor: "{colors.bravo-blue}"
    rounded: "{rounded.pill}"
  card:
    backgroundColor: "{colors.page-white}"
    rounded: "{rounded.card}"
  field:
    backgroundColor: "{colors.page-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    height: "46px"
---

# Design System: Bravo Motors · Template B "Daylight"

## Overview

The category standard played straight, at a higher craft level: a white, daylight, photo-led dealer site that a weekly Auto Trader user feels at home on, finished to the level of online car retailers and approved-used programmes. Real photographs carry the page; the interface is flat, quiet and exact. One authored motion idea runs through it: **the car photo is one continuous object**. The hero photo scroll-scrubs and parks in the first slot of the "Just arrived" rail; a card photo morphs into the detail gallery; filtered cards reflow into place.

## Colors

### Primary
- **Bravo blue `#1a47d6`**: primary buttons, links, focus ring, "New in" badge, active-filter chips, form focus glow. Never decorative. Hover `#1539ad`; tint `#eaf0fd` for chips, icon discs and "continue your search".

### Neutral
- **Page white `#ffffff`** with **surface grey `#f4f5f7`** for alternate sections (finance and sell band, footer, filter inputs, fact tiles) and `#e9ecf0` for hover and skeletons.
- **Ink `#0e1116`** for headings, prices and body; **ink-2 `#454c57`** for secondary text; **muted `#5f6876`** for labels and meta (AA on white and surface grey).
- **Hairlines** `#e1e4e8` (cards, dividers) and `#c9ced6` (control outlines).

### Status (meaning only)
- Green `#11804a` = saving, available, open now, checks passed. Amber `#b45309` on `#fef3c7` = reserved. Red `#c42020` = reduced badge and the strike on a was-price. Black `#0e1116` band, white text = SOLD.

### Named Rules
- **The price is ink.** Prices are never coloured; colour on a card always means a status.
- **One brand colour.** Re-branding is changing `--color-brand` and its two tints.

## Typography

- **Schibsted Grotesk** (variable, 400 to 900; self-hosted) for headings, heavy and tight. **Geist** (variable) for UI and body.
- Numbers use tabular figures (`.num`) in UI text. Large display numbers (prices in the heading face, the monthly figure) switch to proportional lining figures so "£24,995" does not gap at the comma.

### Hierarchy
- Display: hero headline, `clamp(2.25rem, 6vw, 4.5rem)`, 800, -0.035em.
- Heading: page and section titles, `clamp(1.75rem, 3.6vw, 2.5rem)` (pages up to 3rem), 800.
- Heading-sm: card titles, panel and sheet titles, 1.0625 to 1.625rem, 700.
- Body 1rem / 1.5; secondary 0.9375rem; label 0.8125rem 500 muted.

### Named Rules
- **No eyebrows.** A heading carries itself; small labels only name data (spec rows, fact tiles).

## Layout

- Container 80rem, gutters 20 / 32 / 48px. Sections are 64px apart on phones and 96px on desktop; more space above a heading than below.
- Section head: title (and one-line note) left, "View all →" link right.
- Inventory: 17.5rem filter sidebar on desktop, full-height bottom sheet on phones; sticky toolbar under the 64/68px sticky header.
- Detail: gallery full width, then content column plus a 23.5 to 25rem sticky price panel; in-page tabs stick under the header.
- Phones get a sticky bottom action bar (Call / WhatsApp / Search or Enquire).

## Elevation & Depth

Flat by default. Cards are white with a 1px hairline and lift on hover (shadow plus 2px rise). Shadows are reserved for things that float: the hero search card, the sticky price panel, sheets, menus, the compare tray, the header once scrolled.

### Shadow Vocabulary
- `lift`: `0 1px 2px rgb(14 17 22 / .06), 0 8px 24px -6px rgb(14 17 22 / .14)`.
- `overlay`: `0 2px 6px rgb(14 17 22 / .06), 0 24px 48px -12px rgb(14 17 22 / .24)`.
- `header`: hairline plus `0 6px 18px -10px rgb(14 17 22 / .18)`.

## Shapes

Controls 10px, cards 14px, panels and sheets 20px, pills and badges fully round. Card photos are 4:3 with the card's top corners; gallery cover 3:2.

## Components

### Buttons
- **Primary**: Bravo blue, white 600 text, 46px (40 small, 52 large), 10px radius. **Secondary**: white with a 1px strong-hairline inset ring that becomes 1.5px ink on hover. **Ghost** and round **icon** buttons for tertiary actions. Pressed state moves 1px down.

### Chips
- **Pills** (quick collections, filter options, quick searches): white, round, hairline ring; selected = ink fill, white text. **Active-filter chips**: blue tint with an ×.

### Cards / Containers
- **Car card**: 4:3 photo that swipes through up to four photos (dots; arrows on hover with a fine pointer), badges top-left (max two: Sold > Reserved > Reduced > New in), save heart top-right, then make and model, variant, fact chips (year, miles, fuel, gearbox), price block and Compare. The whole card is one link.
- **Price block**: was-price struck in red plus "Save £X" in green above the ink price; "or £X/mo*" below.

### Inputs / Fields
- White, 1px strong hairline, 10px radius, 46px. Focus: blue border plus a 3px blue glow. Error: red border and glow. Filled variant on surface grey for search fields. UK registration input set as a white front plate with the blue UK band.

### Navigation
- Sticky white header: wordmark, five links (active = grey fill), search pill with ⌘K, saved heart with a red count, phone number. Phones: search, saved and a full-screen menu.

### Signature Component: Hero stage
- A pinned stage whose first state is the hero (full-bleed daylight photo, headline bottom-left, white search card overlapping the photo edge, quick pills) and whose last state is the "Just arrived" rail. The photo is a 4:3 box covering the photo area; scroll scales and translates it (no distortion) into the first card's photo slot, then hands off. Reduced motion or short screens render the same DOM as a plain hero followed by a plain rail.

## Do's and Don'ts

### Do:
- **Do** use real photographs of each car, at least four of the same car, with readable plates blurred.
- **Do** keep colour for meaning: blue for action, green for saving, amber for reserved, red for reduced, black for SOLD.
- **Do** show sold cars with the SOLD band and a greyscale photo, and keep their pages live.

### Don't:
- **Don't** add a dark theme, glass panels, gradient text or emoji icons to this template.
- **Don't** reuse Template A's look: graphite ground, plate-yellow accent, Archivo Expanded, hairline specimen cards or PLATE numbers.
- **Don't** show invented reviews, counters or urgency.
