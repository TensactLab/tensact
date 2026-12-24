# Tensact Labs: brand and design system

## Voice
Plain, precise, calm. Short sentences. We publish research and open source software and let the work speak. No hype, no investment or financial claims.

## Typeface
One family everywhere: **Geist Mono** (Google Fonts via `next/font`), weights 400 and 500. Fallback stack: `ui-monospace, SFMono-Regular, Menlo, monospace`.

| Use | Size | Notes |
|---|---|---|
| Page title (h1) | 30 to 58 px (`clamp(30px, 5.4vw, 58px)`) | letter-spacing -0.04em, line-height 1.1, weight 400 |
| Section title (h2) | 25 to 38 px | same tracking. The accent part of a title is set in the muted grey, never italic |
| Body | 15 px, line-height 1.65 | |
| Lede (intro paragraph) | 15 to 16 px | colour `#4a4d49` |
| Label (small caps line above titles) | 11 px, uppercase, letter-spacing 0.14em | colour `#4a4d49` |
| Meta text (dates, counts) | 11 to 13 px | |
| Buttons | 14 px | |

Titles are never italic. Links have no arrows.

## Colour

| Name | Hex | Use |
|---|---|---|
| Paper (background) | `#F2EFE9` | page background, light text on dark |
| Ink | `#101110` | text, primary buttons |
| Deep ink | `#121311` | dark bands, event cards, modal |
| Card | `#FBFAF6` | stat cards, agenda rows, cards on paper |
| Text secondary | `#4a4d49` | ledes, notes |
| Muted | `#92958F` | disabled and quiet text |
| Soft fill | `rgba(16,17,16,.08)` | logo tiles, chips |
| Line | `rgba(16,17,16,.20)` | borders and dividers |
| Project tan | `#E6E2D7` (hover `#DDD8CA`) | project card background |
| Hover ink | `#242624` | primary button hover |
| Accent lime | `#C6F36B` | defined, used sparingly |

Dark areas use Paper as text colour, with 72 percent opacity for secondary text.
Contributor badges: Bronze (50), Blue verified (100), Gold (500), Black (1000), shown only after the name.

## Shape and spacing

- Corners: **no pills, ever**. Four-corner rounded rectangles: 6 px (buttons, small), 8 px (rows, chips), 10 px (cards, event cards), 14 px (figures band). Avatars and thumbnails are rounded squares (8 to 20 px), never circles.
- No borders around stacked logos and avatars on the home figures.
- Content width 1120 px. Section spacing is generous: about 64 to 128 px between sections on desktop.
- Shadows: only soft and low (`0 16px 40px rgba(16,17,16,.1)`) on the figures band. Nothing else casts a shadow.
- Dividers are 1 px lines in the line colour.

## Components

- **Primary button**: ink fill, paper text, 12 x 22 px padding, 6 px corners. **Light** variant on dark. **Ghost**: transparent with a line border.
- **Announcement bar**: dark, one line, up to 3 small thumbnails, a Read more button and a close. Top on desktop, bottom on phones.
- **Figures band**: wave banner behind four cards. Each card has a big number and a stack of overlapping pictures with a +N count.
- **Header**: logo and name left, links centre, "Contact us" button right. Below 1180 px the links move into a menu.
- **Footer**: logo, Explore, Company, Contact columns, horizontal icon-only socials (LinkedIn, X, YouTube), legal line, then Privacy, Terms, Cookies, Cookie settings.
- **Events**: dark card with the wave pattern (or an image), title bottom left, city and date bottom right.

## Illustration and imagery

- Monochrome. Black, grey and cream only. Line and wave motifs (`pattern-waves.svg`), isometric dark panels for the focus areas.
- Photos are greyscale for people. No stock photography. No gradients other than soft darkening overlays.
- The wave pattern is the signature texture: page headers, events, figures band.

## Logo
Mark: a faceted cube (`public/images/brand/logo.svg`) next to the name "Tensact Lab" in Geist Mono 500. Keep clear space equal to the cube's width / 4. Use the ink version on paper and the paper version on dark. Do not recolour, rotate or add effects.

## Motion
Fade and rise on scroll (framer-motion, about 0.5 s, ease `0.2, 0.7, 0.2, 1`). Counters count up once. Everything respects "reduce motion".

## Where this lives in the code
Colours and fonts: `src/styles/tokens.css`. Type: `src/styles/typography.css`. Buttons and cards: `src/styles/ui.css`. Sections: `src/styles/sections.css`.
