# Tensact Lab Website

Public website of Tensact Lab, live at [tensact.zequel.xyz](https://tensact.zequel.xyz).

Built with Next.js 15 (App Router), React 19 and TypeScript. Content is managed in Sanity, form submissions are stored in Supabase, and repository and video data come from GitHub and YouTube.

## Contents

- [Architecture](#architecture)
- [Getting started](#getting-started)
- [Scripts](#scripts)
- [Environment variables](#environment-variables)
- [Project structure](#project-structure)
- [Content management](#content-management)
- [Forms and data storage](#forms-and-data-storage)
- [Share previews](#share-previews)
- [Security](#security)
- [Deployment](#deployment)
- [Further documentation](#further-documentation)

## Architecture

| Concern | Implementation |
| --- | --- |
| Rendering | Server components with incremental static regeneration (ISR) |
| Styling | Plain CSS in `src/styles`, design tokens in `tokens.css` |
| Motion | `framer-motion`, `gsap`, and a canvas-rendered globe (`world-atlas` data) |
| Content | Sanity, read over HTTP with GROQ (`src/sanity`). Typed fallbacks in `src/content` are used when Sanity is not configured |
| Repositories | Rows in the Supabase table `github_repos`, enriched from the GitHub API (`src/lib/github.ts`) |
| Videos | YouTube Data API, with RSS and page fallbacks (`src/lib/youtube.ts`) |
| Forms | Route handlers in `src/app/api`, validated server-side and stored in Supabase |
| Bot protection | Cloudflare Turnstile on every form: shown when the visitor presses send, verified on the server |
| Email | Resend (optional, off unless configured) |

Content changes in Sanity reach the site within seconds through a webhook that revalidates cached data (`/api/revalidate`).

## Getting started

Requirements: Node.js 22 or newer.

```bash
npm install
cp .env.example .env.local   # then fill in the values you need
npm run dev
```

The site runs without any credentials: Sanity content falls back to `src/content`, and forms accept submissions in development only when Supabase is configured. Turnstile is skipped in development when no secret key is set.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Production build (also type-checks and lints) |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run the TypeScript compiler without emitting files |

## Environment variables

Set these in the hosting provider (Vercel) and in `.env.local` for local work. Variables without the `NEXT_PUBLIC_` prefix are server only and must never be exposed to the browser.

| Variable | Required | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Recommended | Canonical site URL used in metadata and sitemaps |
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | For CMS | Sanity project ID |
| `NEXT_PUBLIC_SANITY_DATASET` | No | Sanity dataset. Defaults to `production` |
| `SANITY_REVALIDATE_SECRET` | For CMS | Shared secret for `/api/revalidate` and `/api/github-status` |
| `SUPABASE_URL` | For forms and repositories | Supabase project URL (`NEXT_PUBLIC_SUPABASE_URL` is also accepted) |
| `SUPABASE_SERVICE_ROLE_KEY` | For forms and repositories | Service-role key. Server only |
| `SUBMISSION_HASH_SALT` | Recommended | Random string used to hash visitor IP addresses before storage |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Yes in production | Cloudflare Turnstile site key |
| `TURNSTILE_SECRET_KEY` | Yes in production | Cloudflare Turnstile secret key. Server only |
| `GITHUB_TOKEN` | Recommended | Read-only token that raises the GitHub API rate limit |
| `YOUTUBE_API_KEY` | Recommended | YouTube Data API v3 key for the video gallery |
| `RESEND_API_KEY`, `RESEND_FROM` | No | Enable email notifications |
| `NOTIFY_EMAIL` | No | Address that receives notifications |
| `SEND_RECEIPTS` | No | Set to `true` to email a receipt to people who submit a form |
| `CSP_REPORT_ONLY` | No | Set to `1` to send the Content Security Policy in report-only mode |

In production, forms are rejected with HTTP 503 until `TURNSTILE_SECRET_KEY` is set. This is intentional: the site never accepts unverified submissions.

## Project structure

```
src/
  app/            Routes, route handlers (api/), metadata and share images
  components/     UI components (cards, forms, globe, layout, video, ui)
  sections/       Page sections, grouped by page
  config/         Site settings (site.ts) and globe data (globe.ts)
  content/        Fallback content used when Sanity is not configured
  lib/            Data access, GitHub, YouTube, Supabase, Turnstile, formatting
  sanity/         GROQ queries and the fetch client
  styles/         CSS (tokens, typography, header, home, pages, ui)
studio/           Sanity Studio (separate package, see studio/README.md)
supabase/         SQL: schema.sql (github_repos) and migrations/
docs/             Brand and asset guidelines
.github/          Workflow that deploys the Studio and seeds content
```

## Content management

Editors work in the Sanity Studio at [tensact-lab.sanity.studio](https://tensact-lab.sanity.studio). Publishing a document triggers the revalidation webhook.

Configure the webhook once at sanity.io/manage for the project:

- URL: `https://<domain>/api/revalidate?secret=<SANITY_REVALIDATE_SECRET>`
- Method: POST, triggered on create, update and delete

Repositories shown on the site are managed in the Supabase table `github_repos` (`url`, `hidden`). Run `supabase/schema.sql` once to create it. Only public repositories are displayed.

To check the GitHub, Supabase and YouTube connections, open `/api/github-status?secret=<SANITY_REVALIDATE_SECRET>`. It reports counts and status codes only.

## Forms and data storage

The site has five forms: contact, careers application (with CV upload), event requests, collaborator applications and the newsletter. Each posts to a route handler that:

1. rejects honeypot hits,
2. validates and sanitises every field,
3. verifies the Cloudflare Turnstile token,
4. applies a per-visitor rate limit (IP address stored only as a salted hash),
5. writes to Supabase using the service-role key, and optionally sends email.

Apply `supabase/migrations/0002_submissions.sql` to create the tables. Row-level security is enabled and anonymous access is revoked; attachments go to the private bucket `submission-attachments`.

### Cloudflare Turnstile setup

1. In the Cloudflare dashboard open Turnstile and add a widget for the site's domain (managed mode).
2. Set the site key as `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and the secret key as `TURNSTILE_SECRET_KEY`.
3. Redeploy. Cloudflare's dummy keys (see `.env.example`) can be used locally.

## Share previews

Each news post, research paper, project and event has `opengraph-image` and `twitter-image` routes. When the content has its own thumbnail (banner, cover or event image), that image is served as the preview (Sanity images are cropped to 1200x630 JPEG); content without one gets a generated card. See `src/lib/share.ts`. Social networks cache previews, so after changing an image share the link with a new query string (for example `?v=2`) to see the update.

## Security

- **Response headers** (`next.config.ts`): Content Security Policy, HSTS, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` and `Cross-Origin-Opener-Policy`. The CSP allows only Cloudflare Turnstile, YouTube (no-cookie) and the GitHub API as external sources.
- **Secrets**: service-role and secret keys are read only in server code. Shared secrets are compared in constant time (`src/lib/secret.ts`).
- **Input handling**: all form input is length-limited and stripped of control characters; no user content is rendered as raw HTML.
- **Abuse protection**: Turnstile on all forms, honeypot fields, per-visitor rate limiting, upload type and size checks.
- **Data protection**: no secrets or personal data are stored in Sanity; submissions live in Supabase behind row-level security with a private storage bucket.

To report a vulnerability, email the address listed on the contact page rather than opening a public issue.

## Deployment

The site is deployed on Vercel from the `main` branch of `TensactLab/tensact`.

1. Add the environment variables above in the Vercel project.
2. Push to `main`. Vercel runs `npm install` and `npm run build`.
3. Create the Sanity revalidation webhook (see Content management).

## Further documentation

- [`docs/BRAND.md`](docs/BRAND.md): colours, typography and logo rules
- [`docs/ASSET-SIZES.md`](docs/ASSET-SIZES.md): image sizes for every content type
- [`studio/README.md`](studio/README.md): Sanity Studio
