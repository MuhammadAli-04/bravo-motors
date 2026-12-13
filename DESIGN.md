---
name: Bravo Motors · Soft Showroom
description: One Pudsey, Leeds dealer's real stock in a soft showroom of inset grey panels, white cards and black pill buttons.
colors:
  bg: "#ffffff"
  surface: "#f5f6f7"
  surface-2: "#eceef0"
  line: "#e8eaed"
  line-strong: "#d3d7dc"
  ink: "#0b0b0c"
  ink-2: "#4f4d4d"
  muted: "#686666"
  brand: "#1453ae"
  brand-hover: "#0f428c"
  brand-soft: "#e8effc"
  brand-ink: "#ffffff"
  tint-green: "#ebfce4"
  tint-green-ink: "#2f6a1b"
  tint-orange: "#fde9da"
  tint-orange-ink: "#a2490c"
  tint-blue: "#e8effc"
  tint-blue-ink: "#1453ae"
  tint-rose: "#fde8ee"
  tint-rose-ink: "#b3244a"
  success: "#11804a"
  success-soft: "#e7f5ee"
  warning: "#b45309"
  warning-soft: "#fef3c7"
  danger: "#c42020"
  danger-soft: "#fdecec"
  sold: "#0b0b0c"
typography:
  display:
    fontFamily: "Figtree, Helvetica Neue, Arial, sans-serif"
    fontSize: "min(13.2vw, 12rem)"
    fontWeight: 900
    lineHeight: 0.84
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Figtree, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(2rem, 4.4vw, 3.25rem)"
    fontWeight: 700
    lineHeight: 1.02
    letterSpacing: "-0.032em"
  page-heading:
    fontFamily: "Figtree, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(2.25rem, 5vw, 3.75rem)"
    fontWeight: 700
    lineHeight: 1.02
    letterSpacing: "-0.03em"
  title:
    fontFamily: "Figtree, Helvetica Neue, Arial, sans-serif"
    fontSize: "1.3125rem"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.015em"
  price:
    fontFamily: "Figtree, Helvetica Neue, Arial, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.02em"
    fontFeature: "\"lnum\", \"pnum\""
  button:
    fontFamily: "Figtree, Helvetica Neue, Arial, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.005em"
  lede:
    fontFamily: "Bravo UI (Geist), system-ui, Segoe UI, sans-serif"
    fontSize: "clamp(1rem, 1.3vw, 1.125rem)"
    fontWeight: 400
    lineHeight: 1.5
  body:
    fontFamily: "Bravo UI (Geist), system-ui, Segoe UI, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "Bravo UI (Geist), system-ui, Segoe UI, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 500
    lineHeight: 1.3
    fontFeature: "\"tnum\", \"lnum\""
rounded:
  control: "12px"
  photo: "16px"
  inner: "20px"
  card: "24px"
  frame: "28px"
  panel: "32px"
  pill: "999px"
spacing:
  card-inset: "12px"
  header-gap: "8px"
  gutter-sm: "20px"
  gutter-md: "32px"
  gutter-lg: "40px"
  container: "77rem"
  section-sm: "64px"
  section: "96px"
  section-lg: "112px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.bg}"
    typography: "{typography.button}"
    rounded: "{rounded.pill}"
    padding: "0 22px"
    height: "46px"
  button-primary-disabled:
    backgroundColor: "{colors.surface-2}"
    textColor: "{colors.muted}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.pill}"
    padding: "0 22px"
    height: "46px"
  button-secondary-hover:
    backgroundColor: "{colors.surface-2}"
  button-light:
    backgroundColor: "{colors.bg}"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.pill}"
    padding: "0 22px"
    height: "46px"
  button-ghost:
    textColor: "{colors.ink-2}"
    rounded: "{rounded.pill}"
  button-ghost-hover:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
  button-sm:
    padding: "0 16px"
    height: "40px"
  button-lg:
    padding: "0 28px"
    height: "52px"
  arrow-dot:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    size: "40px"
  arrow-dot-hover:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.bg}"
  field:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.control}"
    padding: "10px 15px"
    height: "46px"
  field-focus:
    backgroundColor: "{colors.bg}"
  field-on-surface:
    backgroundColor: "{colors.bg}"
  field-admin:
    backgroundColor: "{colors.bg}"
  pill:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0 16px"
    height: "40px"
  pill-active:
    backgroundColor: "{colors.brand}"
    textColor: "{colors.brand-ink}"
  chip:
    backgroundColor: "{colors.brand-soft}"
    textColor: "{colors.brand}"
    rounded: "{rounded.pill}"
    padding: "0 8px 0 12px"
    height: "34px"
  tag:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink-2}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0 11px"
    height: "28px"
  badge-new:
    backgroundColor: "{colors.brand}"
    textColor: "{colors.brand-ink}"
    rounded: "{rounded.pill}"
    padding: "0 12px"
    height: "28px"
  badge-reduced:
    backgroundColor: "{colors.danger}"
    textColor: "{colors.bg}"
    rounded: "{rounded.pill}"
    height: "28px"
  badge-reserved:
    backgroundColor: "{colors.warning-soft}"
    textColor: "{colors.warning}"
    rounded: "{rounded.pill}"
    height: "28px"
  badge-sold:
    backgroundColor: "{colors.sold}"
    textColor: "{colors.bg}"
    rounded: "{rounded.pill}"
    height: "28px"
  card:
    backgroundColor: "{colors.bg}"
    rounded: "{rounded.card}"
    padding: "{spacing.card-inset}"
  card-photo:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.photo}"
  panel:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.panel}"
  disc:
    rounded: "{rounded.pill}"
    size: "48px"
  disc-green:
    backgroundColor: "{colors.tint-green}"
    textColor: "{colors.tint-green-ink}"
  disc-orange:
    backgroundColor: "{colors.tint-orange}"
    textColor: "{colors.tint-orange-ink}"
  disc-blue:
    backgroundColor: "{colors.tint-blue}"
    textColor: "{colors.tint-blue-ink}"
  disc-rose:
    backgroundColor: "{colors.tint-rose}"
    textColor: "{colors.tint-rose-ink}"
  segmented:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.pill}"
    padding: "4px"
  segmented-selected:
    backgroundColor: "{colors.bg}"
    textColor: "{colors.ink}"
  header:
    backgroundColor: "{colors.bg}"
    rounded: "{rounded.card}"
    height: "64px"
  footer:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.bg}"
    rounded: "{rounded.panel}"
---

# Design System: Bravo Motors · Soft Showroom

## Overview

**Creative North Star: "The Soft Showroom"**

The site is a bright, quiet showroom rather than a classifieds page. A white page holds soft grey panels inset from the edge of the screen, each panel carrying one idea; inside them sit white cards with the car photo set into the card like a print in a mount. The only heavy things are the dealer's name, set huge in black Figtree at the top of the homepage with a real car from stock parked over its letters, and the black pill buttons. Everything else is light grey, hairline and white, so the photographs of the cars do the talking.

Density is calm on the public site and tighter in admin, which uses the same parts on a grey ground. Numbers (prices, mileage, counts) are set in tabular figures and come from the stock itself, so the interface can afford to be plain: its job is to make real stock legible, not to dress it up. The theme took its cue from the DriveNow Framer template and its small motion details from RoyalCar; both were references only, and no code, copy or imagery came from either.

Motion is soft and once-only. The hero rises out of a blur on load, section titles do the same the first time they scroll in, photos zoom slightly inside their frames on hover, and the primary button sweeps a band of light. Nothing is scroll-linked and every sequence rests under reduced motion.

**Key Characteristics:**
- White page; grey panels (radius 32) inset from the viewport, never full-bleed.
- White cards with a hairline and a photo inset 12px inside them.
- Black pill primary buttons; blue kept for badges, active filters, links and focus.
- Figtree bold/black for headings, buttons and prices; Geist for everything read.
- Pastel tint discs carry one icon per idea.
- Floating header card that frosts on scroll; black rounded footer panel.
- Blur-rise motion on the hero (once) and section titles only.

## Colors

A near-monochrome showroom of white, two cool greys and near-black ink, with one blue and four pastel tints used sparingly and always for a reason.

### Primary
- **Showroom Ink** (#0b0b0c): primary buttons, headings, prices, the footer panel, the active nav underline, selected checkboxes and the range fill. Ink, not blue, is the colour of action.

### Secondary
- **Bravo Blue** (#1453ae): New and Featured badges, the selected filter pill, links, the focus ring, input caret, the wordmark's full stop, the "Today" marker in opening hours. Hover state is a deeper blue (#0f428c); the soft wash (#e8effc) grounds removable filter chips and small markers.

### Tertiary
- **Icon tints**: four pastel grounds with a dark ink of the same hue, used only as pairs inside icon discs: green (#ebfce4 / #2f6a1b), orange (#fde9da / #a2490c), blue (#e8effc / #1453ae), rose (#fde8ee / #b3244a). They cycle in that order across a grid of ideas.

### Neutral
- **Page White** (#ffffff): the page, cards, the header card, quiet buttons on a grey panel.
- **Panel Grey** (#f5f6f7): panels, fields at rest, secondary buttons, pills, tags, photo placeholders.
- **Pressed Grey** (#eceef0): hover state of grey controls, disabled primary buttons, range track.
- **Hairline** (#e8eaed): card borders, dividers, table rules.
- **Drawn Edge** (#d3d7dc): field hover border, admin field border, scrollbar thumb.
- **Second Ink** (#4f4d4d): ledes, secondary copy, facts rows.
- **Muted** (#686666): labels, meta lines, struck-through was-prices.

### Status
- **Success** (#11804a on #e7f5ee): "In stock", savings, the open-now dot.
- **Warning** (#b45309 on #fef3c7): Reserved.
- **Danger** (#c42020 on #fdecec): Reduced badges, invalid fields, the saved-count bubble.
- **Sold** (#0b0b0c): the SOLD band across a greyscaled photo.

### Named Rules
**The Ink-Acts, Blue-Marks Rule.** Buttons that do something are ink (or grey/white). Blue marks state and navigation: a badge, a selected filter, a link, focus. A blue primary button is off-system.

**The Status-Means-Something Rule.** Green, amber, red and sold-black appear only when they carry a car's real status or a form's real state, never as decoration.

**The One-Tint-Per-Idea Rule.** A tint appears only as a disc behind one icon that stands for one idea; tints never fill cards, panels or text.

## Typography

**Display Font:** Figtree (variable, via next/font; fallback Helvetica Neue, Arial)
**Body Font:** Bravo UI, self-hosted Geist variable (fallback system-ui, Segoe UI)

**Character:** Figtree set bold to black with tight negative tracking gives the showroom its confident signage; Geist underneath is neutral and precise, and its tabular figures keep prices and mileages in columns.

### Hierarchy
- **Display** (900, min(13.2vw, 12rem), 0.84, -0.04em): the dealer's name across the homepage hero only. Decorative (aria-hidden); the real h1 sits below it.
- **Headline** (700, clamp(2rem, 4.4vw, 3.25rem), 1.02, -0.032em): every section title, paired with one lede line under it.
- **Page heading** (700, clamp(2.25rem, 5vw, 3.75rem), 1.02, -0.03em): the h1 of inner pages. The homepage h1 is smaller (clamp(2rem, 3.6vw, 3.25rem)) because the wordmark already carries the scale.
- **Title** (700, 1.3125rem typical, 1.15, -0.015em): card, tile, panel and sheet titles; sizes run 1rem to 1.5rem by context.
- **Price** (700, 1.5rem on cards, up to 3rem on the detail page, 1, -0.02em): display figures in Figtree with proportional lining numerals so a comma doesn't gap.
- **Button / Nav** (700 buttons, 600 nav, 0.9375rem, -0.005em to -0.01em): set in the display face, not the UI face.
- **Lede** (400, clamp(1rem, 1.3vw, 1.125rem), 1.5, Second Ink): the one line under a title, 48 to 56ch wide.
- **Body** (400, 1rem, 1.55): reading and UI text.
- **Label** (500, 0.8125rem, Muted): names a piece of data; tabular figures.

### Named Rules
**The Two-Face Rule.** Figtree is for things you scan (headings, buttons, nav, prices, the wordmark); Geist is for things you read. Neither borrows the other's job.

**The Tabular-Numbers Rule.** Every price, mileage, count, year and phone number in running UI uses tabular lining figures; only big display prices switch to proportional figures.

## Layout

The page is a stack of full-width bands that alternate between plain white and inset grey panels. Content sits in a centred container 77rem wide with side padding of 20px, 32px from 768px and 40px from 1280px. Grey panels are inset from the viewport by 8px on phones, 16px from 768px and 32px from 1280px, with radius 24 on phones and 32 above; the hero panel runs up behind the floating header with its top corners square. Sections are separated by 64px on phones and 96 to 112px on desktop, and panels carry the same 64/96px inside.

Grids are simple: car cards in one, two then three columns; reasons in two then three or four; recently sold as a sideways snap row on phones that becomes four columns from 768px. Section heads put the title and lede on the left and the section's one action pill on the right, wrapping below on phones; the closing call to action centres. The homepage hero fits a 1440x900 viewport: wordmark, car photo overlapping the wordmark's lower third, then h1, lede and live stock line on the left with the pill buttons bottom-right (centred on phones).

Breakpoints are Tailwind's (640, 768, 1024, 1280px) plus an extra-small step at 26rem.

### Named Rules
**The Inset Panel Rule.** No section bleeds to the screen edge: grey panels and the footer always keep their inset margins and rounded corners at every width.

**The Small-Stock Rule.** The homepage must read well with three cars. The makes ticker only appears with three or more makes in stock; body-type tiles only appear when at least two tiles each hold fewer cars than the whole stock (tiles that all contain every car are not a choice); and no photo appears twice on the homepage: the hero's frame is claimed first and every later tile or section image takes an unused frame.

## Elevation & Depth

Depth comes mostly from tone (white on grey, grey on white) and hairlines. Surfaces are flat at rest; shadows appear as a response to hover, scroll or overlay, with two deliberate exceptions: the hero car photo, which floats over the wordmark, and the sticky price card on the car detail page at desktop width. All shadows are tinted with ink, layered as a tight contact shadow plus a long, soft, negatively-spread drop.

### Shadow Vocabulary
- **Lift** (`0 1px 2px rgb(11 11 12 / 0.04), 0 12px 32px -10px rgb(11 11 12 / 0.16)`): cards and caption cards on hover, small floating chips over photos, the desktop price card.
- **Header** (`0 1px 2px rgb(11 11 12 / 0.04), 0 10px 30px -12px rgb(11 11 12 / 0.18)`): the header card once the page has scrolled.
- **Overlay** (`0 2px 6px rgb(11 11 12 / 0.05), 0 28px 56px -16px rgb(11 11 12 / 0.26)`): sheets, the mobile menu, dialogs.
- **Photo** (`0 2px 4px rgb(11 11 12 / 0.06), 0 30px 60px -24px rgb(11 11 12 / 0.35)`): the hero car photo only.

### Named Rules
**The Lift-On-Response Rule.** A card earns a shadow by being hovered; at rest it has a hairline and nothing else. On hover it rises 2px, the shadow arrives and the hairline goes transparent.

**The Frost-On-Scroll Rule.** The header is a solid white card with a hairline at the top of the page; past 24px of scroll it becomes 80% white with a heavy backdrop blur, a white edge and the header shadow.

## Shapes

Everything is rounded and nested. Radii step down as surfaces nest: panel 32, card 24, photo inside a card 16 (with 12px of card around it), and controls 12. Pills (buttons, filter pills, tags, chips, badges, discs, the arrow dot, the segmented control) are fully round. Stand-alone photo frames that are not inside a card sit between card and panel: 20px on phones, 24 to 28px on desktop (the hero frame and the valuation photo are 28). Borders are 1px hairlines on white cards only; grey panels and grey controls have no border. Sold photos are greyscaled with a black SOLD band across the middle.

### Named Rules
**The Mounted Photo Rule.** A car photo inside a card never touches the card's edge: it sits 12px in with its own 16px radius, like a print in a mount.

## Components

### Buttons
Confident pills in the display face, heavy enough to read as the one thing to press.
- **Shape:** fully round (999px); 46px tall, 22px side padding; small 40px, large 52px.
- **Primary:** ink ground, white Figtree 700. On hover a diagonal band of white light (22% opacity) sweeps across over 700ms, the button rises 1px and gains a soft ink shadow. On press it scales to 0.97 and the shadow drops. Disabled turns Pressed Grey with Muted text.
- **Secondary:** Panel Grey ground, ink text; hover deepens to Pressed Grey. On card hover the card's "View details" secondary fills ink.
- **Light:** white with an inset hairline, for quiet actions sitting on a grey panel (hero "Just arrived"); hover strengthens the edge, adds a small shadow and lifts 1px.
- **Ghost / Icon:** no ground until hover (Panel Grey). Icon buttons are 44px circles.
- **On the black footer:** 10% white grounds, 20% on hover.
- **Arrow dot:** a 40px grey disc with an arrow; when its group is hovered it fills ink, turns white and slides 3px forward.

### Chips, Pills, Tags and Badges
- **Pill (filter / collection):** Panel Grey, 40px, ink 500 text; hover Pressed Grey; press 0.97; selected turns Bravo Blue with white text. On a grey panel the resting pill turns white.
- **Chip (applied filter, removable):** blue wash with blue 600 text, 34px; hover a slightly deeper wash.
- **Tag (body type, condition):** small grey pill, 28px, Second Ink 500 text.
- **Badge (status on a photo):** 28px pill in Figtree 700 with a hairline shadow. New and Featured are blue, Reduced red, Reserved amber on its soft ground, Sold black, Coming soon white. At most two per card, priority Sold > Reserved > Reduced > New.

### Cards / Containers
- **Car card:** white, 1px hairline, radius 24, 12px inset; mounted photo (4:3, radius 16) that swipes between frames, with badges top-start and a white save button top-end. Below: body-type tag and year, title, variant, a dot-separated facts row, price, and a full-width secondary "View details". Hover: lift, photo zooms to 1.04, button fills ink.
- **Reason card:** white, hairline, radius 24, 24 to 28px padding; a tint disc, a title and one plain sentence.
- **Body-type tile:** a stand-alone photo (radius 18/24) with a separate white caption card under it holding the label, live count and an arrow dot.
- **Panel:** Panel Grey, radius 32, no border; holds a section's cards. Anything interactive inside a grey panel (fields, pills) flips to white so it still reads.
- **Footer:** a black rounded panel (radius 24, 32 from 768px) inset like the grey panels, with white Figtree links that draw an underline from the left on hover.

### Inputs / Fields
- **Style:** filled Panel Grey, transparent 1px border, radius 12, 46px tall; placeholder in a soft grey.
- **Hover:** the border draws in (#d3d7dc).
- **Focus:** the field turns white with a blue border and a 4px blue glow at 14%.
- **Error:** red border with a 4px red glow at 12%.
- **On a grey panel:** white at rest.
- **Admin:** admin sits on the grey ground with white cards, so its fields are white with a drawn edge (#d3d7dc) at all times; focus switches the edge to blue.
- **Checkbox / radio:** 20px, radius 6 (round for radio), fills ink when checked. **Range:** 4px track filled ink, white thumb with an ink ring.
- **Segmented control:** a grey pill track; the selected segment is a white pill with a hairline and a small shadow.

### Navigation
- **Header:** a floating white card inset 8px from the edges (16px from 768px, 32px from 1280px, aligned with the panels), 56px tall with radius 20 on phones, 64px and radius 24 from 768px. Wordmark left; centred nav links in Figtree 600 with an ink underline that grows from the left on hover and stays for the current page; the Used cars link carries a live stock count in a grey pill. Right side: a grey search pill with a Ctrl/⌘ K hint, saved (heart with a red count bubble), the phone number in a grey pill, and a black "Contact us" primary.
- **Mobile:** the links fold into a full-height white sheet card (radius 24, overlay shadow) with large Figtree rows and a full-width black call button.
- **Wordmark:** "Bravo Motors" in Figtree 800 with -0.045em tracking and a small blue full stop (white at 70% on the footer).

### Makes Ticker
The makes in stock, in large Figtree at 35% ink, running sideways in a 38s loop with faded edges; a make darkens to full ink on hover and its count turns blue. It pauses on hover, on focus and with its own pause button, and stops entirely under reduced motion.

### Motion
- **Hero entrance (once, on load):** each part rises 22px out of a 12px blur over 1000ms, staggered 110ms; the car photo rises last-but-one over 1300ms, scaling down from 1.05.
- **Title reveal:** section heads rise 20px out of a 10px blur over 900ms the first time they enter the viewport. Content is visible without script; only titles still below the fold are hidden, and only when motion is allowed.
- **Hover:** photos zoom to 1.04 over 900ms inside their frames; cards lift over 300ms; the primary sweeps over 700ms.
- **Pages:** the car photo morphs between card and detail page with a 420ms view transition.
- **Sheets:** slide up from the bottom on phones, in from the side above 768px (340ms).
- **Easing:** exponential ease-out (`cubic-bezier(0.16, 1, 0.3, 1)`) for movement, quart ease-out for small state changes.

### Named Rules
**The Titles-Only Reveal Rule.** Blur-rise belongs to the hero and to section titles. Cards, grids, photos and prices are never animated in; they are simply there.

**The Once-Only Rule.** The hero plays its entrance a single time on load, and each title reveals once; nothing replays, loops on scroll or is tied to scroll position. The ticker is the only continuous motion, and it can be paused.

## Do's and Don'ts

### Do:
- **Do** make primary actions ink pills (46px, radius 999) and let the light sweep and 0.97 press be their only flourish.
- **Do** reserve Bravo Blue (#1453ae) for badges, the active filter, links, chips and focus.
- **Do** nest radii panel 32 > card 24 > mounted photo 16, with 12px of card around the photo.
- **Do** keep grey panels and the footer inset from the viewport edge at every width.
- **Do** flip fields and pills to white when they sit on a grey panel, and give admin fields a drawn edge.
- **Do** set every price, mileage and count in tabular figures, and take every number from the stock.
- **Do** put one tinted disc with one icon at the head of each reason card, cycling green, orange, blue, rose.
- **Do** hide the ticker below three makes and the body-type tiles unless at least two of them split the stock, and never show the same photo twice on the homepage.
- **Do** give every motion sequence a resting state under reduced motion.

### Don't:
- **Don't** make a primary button blue, or use blue as a section or card background.
- **Don't** animate cards, grids or photos into view; only the hero and section titles rise out of blur.
- **Don't** run a full-bleed hero photo with a search form overlapping it (the rejected earlier look), or let any panel touch the screen edge.
- **Don't** put a shadow on a card at rest; lift it on hover.
- **Don't** use the tints or status colours as decoration.
- **Don't** set body copy, ledes or labels in Figtree, or headings and buttons in Geist.
- **Don't** link motion to scroll position or replay the hero entrance.
