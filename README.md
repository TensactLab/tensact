# Tensact Lab — Website (frontend)

Next.js 15 (App Router) · React 19 · TypeScript · GSAP (globe and logo animation) · plain CSS in `src/styles`.
No backend, auth, or CMS is implemented. The code is organised so a CMS can be added later without touching the UI.

## Run
```bash
npm install
npm run dev          # http://localhost:3000
npm run typecheck
npm run build && npm start
```
Deploy on Vercel with the Next.js defaults (no environment variables).

## Structure
```
src/
  app/                 Routes: /, /research, /projects (+ /projects/[slug]), /news (+ /news/[slug]), /about
  sections/home/       One file per landing-page section
  sections/about/      Team and contact sections
  components/
    layout/            SiteHeader (+ menu videos), SiteFooter, Logo
    cards/             PaperCard, NewsCard, ProjectTile
    ui/                SearchableGrid, ArticleLayout, ShareButtons, SocialLinks, PageHeader
    globe/             Landing globe
  config/              site.ts (name, nav, socials, YouTube channel), globe.ts
  content/             Placeholder content (TypeScript). A CMS can replace it.
  lib/data/            types.ts + index.ts: the getters every page uses (the CMS swap point)
  lib/youtube.ts       Latest channel videos for the menu
  styles/              tokens, typography, header, ui, globe, home, pages, footer
```

## Preparing for a CMS
Pages never import from `src/content` directly. They call `getResearchPapers()`, `getProjects()`, `getNewsPosts()`, `getHomeContent()`, etc. from `src/lib/data`. When you pick a CMS, change those function bodies to fetch from it and return the same types (`types.ts`). Nothing else changes.

## Landing globe
`Globe` draws an orthographic orb with a 10° grid and every country border, using Natural Earth data from the `world-atlas` package (loaded lazily). Nigeria is filled with the accent colour and labelled; drag sideways to look around and it eases back. To highlight another country, change `GLOBE.highlight` / `GLOBE.home` in `src/config/globe.ts`. If the data cannot load, a coarse built-in outline is used.

## Brand colours
`src/styles/tokens.css` and `src/theme/index.ts`.

## Partners section
`src/sections/home/Partners.tsx` + `PartnersShowcase.tsx`. Data: `src/content/partners.ts` (name, optional `logo`, quote, author, role). Add logos in `public/images/partners/`. Logos loop upward; the one in the centre row shows its note.

## Logo
`public/images/brand/logo.svg` (also used as the favicon at `src/app/icon.svg`). Rendered with the "Tensact Lab" wordmark by `src/components/layout/Logo.tsx`.

## Illustrations
Illustrations are ASCII art: `src/components/ascii/` draws live banners and the focus-area scenes, and `scripts/gen-ascii-covers.mjs` makes the static cover images for news and research (`node scripts/gen-ascii-covers.mjs`).


## Adding content
- **Research article:** add an entry to `src/content/research.ts` (or, with Sanity, a "Research paper" document) with a cover image (16:9) and the full text in `body`. Each paper is a page at `/research/<slug>`. The search box matches title, abstract, topic and date.
- **News post:** add a 16:9 banner to `public/images/news/` and an entry in `src/content/news.ts` (`body` is a list of paragraphs; a line starting with `## ` is a heading).
- **Project:** add a logo (svg or png) to `public/images/projects/` and an entry in `src/content/projects.ts`.
- All current papers, posts and projects are fictional placeholders. Replace them with real ones.

## Share buttons
News and project pages show copy link, X and LinkedIn icons (`ShareButtons.tsx`). Every post and project has a generated 1200×630 social preview (`opengraph-image.tsx`). Set `NEXT_PUBLIC_SITE_URL` in Vercel to your domain (it defaults to `https://tensact.zequel.xyz`).

## Social icons and YouTube
Company links live in `SOCIALS` in `src/config/site.ts` and appear in the menu, footer and contact section as plain icons stacked vertically. The menu also shows the latest videos from the YouTube channel (`YOUTUBE` in the same file), read from the channel's public RSS feed and refreshed hourly. If YouTube cannot be reached, only the "Watch on YouTube" link is shown.

## Contributors program
`src/sections/home/Contributors.tsx` shows the people who have contributed on GitHub, in a tile grid around the Tensact logo (`ContributorGrid.tsx`). Data comes from the GitHub API (`src/lib/github.ts`), is merged across repositories, ranked by contributions, and refreshed hourly. Bots are hidden. Set the account, repositories to include, and logins to hide in `GITHUB` in `src/config/site.ts`. Empty tiles stay as dashed placeholders. If GitHub cannot be reached, the grid shows only placeholders. Optional: add a `GITHUB_TOKEN` environment variable in Vercel (a token with no scopes) to avoid GitHub's low anonymous rate limit.


## Redesign and Sanity (v14)

The home page follows a new structure (hero, stats, statement, projects, focus areas, research, insights, mission, globe, contributors, work with us, newsletter, FAQ) and all content can be managed in Sanity. See `studio/README.md` for setup. The Studio is its own app: `cd studio && npm install`.

Environment variables: `NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET`, `SANITY_REVALIDATE_SECRET`, `NEWSLETTER_WEBHOOK_URL`, `CONTACT_WEBHOOK_URL`, `GITHUB_TOKEN` (optional), `NEXT_PUBLIC_SITE_URL` (optional).

If you update an existing repo instead of replacing it, delete these old files first:

```
git rm -f src/sections/home/{PartnersShowcase,Partners,StatementPager,WhatWeDo,InsideLab,Closing}.tsx
git rm -rf src/lib/content
```

## v15 changes

- Fonts: Instrument Serif (headings), DM Sans (text), DM Mono (labels).
- Announcement is a rounded box: under the header on desktop, at the bottom on phones. The duplicate in the hero was removed.
- Motion uses `framer-motion` (new dependency, installed by `npm install`). See `src/components/motion/`. People who prefer reduced motion get no animation.
- Globe: dotted routes travel between cities. Edit the cities and routes in `src/config/globe.ts`.
- Research is full articles, not PDFs. New pages: `/privacy`, `/terms`, `/cookies` (placeholder text in `src/content/legal.ts`, also editable in Sanity as "Legal page"; have a lawyer review it).
- Agreement and cookie box on the first visit (`ConsentBanner.tsx`). The choice is saved in localStorage and a `tensact-consent` cookie; "Cookie settings" in the footer reopens it. No analytics is installed yet: when you add one, load it only if `readConsent()?.analytics` is true.
- Contributors: click a person to see their details, projects and recent commits over a blurred page. Their profile is read from GitHub in the browser when the box opens.

Remove these old files from your repo if they exist:

```
git rm -rf public/papers public/images/papers scripts/pdf-preview.sh
```

## v16 changes

- Font: Geist Mono (Vercel) via next/font. Nothing to download.
- Contributors: profile cards (rank, avatar, contributions, share bar, projects) with a figures strip; invitation cards appear until there is data.
- Globe: no green, Nigeria is a soft grey with an outline, thinner dotted routes.

## v17 changes

- Contributors: back to the avatar honeycomb, tidied (rounded-square tiles, dark logo tile in the middle, a legend under the grid). Click a tile for details.
- Nothing is pill-shaped any more: buttons, tags, chips and menus use rounded corners (6 to 10px).


## v18 notes

- Font: Geist Mono through `next/font/google` (no font files to host).
- Illustrations are now live ASCII art (`src/components/ascii`), with static ASCII covers for research and news (`npm run`-free: `node scripts/gen-ascii-covers.mjs`).
- Contributor badges: bronze (50), blue verified (100), gold (500), black (1000), shown before the name. Details open on a dark blur overlay.
- Contact page at `/contact` (text in Sanity "Contact page"). Messages are forwarded to `CONTACT_WEBHOOK_URL`; without it the form shows the email fallback.
- Links no longer use arrows. Inner pages carry an ASCII band to match the home page.

### Delete these from your repo (no longer used)

`public/fonts`, `public/images/illustrations`, `public/images/pattern-waves.svg`, `scripts/illustrations`, `scripts/generate-closing-illustration.py`, `src/components/ui/Illustration.tsx`, `src/styles/fonts.css`, `src/sections/about/ContactSection.tsx`.
