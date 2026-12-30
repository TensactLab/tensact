# Tensact Lab Studio

Sanity Studio used to manage the content of the [Tensact Lab website](../README.md). It is a separate package with its own dependencies.

- Project: `m1e7v0dz` (Tensact Lab), dataset `production`
- Hosted Studio: https://tensact-lab.sanity.studio

## Requirements

- Node.js 22.21 or newer
- Editor access to the Sanity project

## Setup

```bash
cd studio
npm install
cp .env.example .env
npm run dev
```

The Studio starts at http://localhost:3333.

## Environment variables

| Variable | Used by | Description |
| --- | --- | --- |
| `SANITY_STUDIO_PROJECT_ID` | Studio, seed | Sanity project ID |
| `SANITY_STUDIO_DATASET` | Studio, seed | Dataset name. Defaults to `production` |
| `SANITY_AUTH_TOKEN` | Seed, CI | API token with Editor access. Never commit it |

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Run the Studio locally |
| `npm run build` | Build the Studio |
| `npm run deploy` | Deploy the Studio to sanity.studio |
| `npm run seed` | Write the starter content and images to the dataset |
| `npm run seed:dry` | Show what the seed would write, without writing |

## Content model

Documents (many per type): `newsPost`, `researchPaper`, `project`, `event`, `teamMember`, `partner`, `faq`, `focusArea`, `legalPage`, `collaborator`, `collaboratorCategory`.

Singletons (one each, not creatable from the menu): `siteSettings`, `homePage`, `aboutPage`, `contactPage`, `careersPage`.

Schemas live in `schemaTypes/`; the desk structure is in `structure.ts`. Image dimensions for each field are listed in [`../docs/ASSET-SIZES.md`](../docs/ASSET-SIZES.md).

## Seeding content

`scripts/seed.mjs` writes the placeholder content from the website into the dataset. It replaces documents that share an ID, so it overwrites edits made to those documents.

```bash
SANITY_STUDIO_PROJECT_ID=... SANITY_AUTH_TOKEN=... npm run seed
```

To write only some document types and leave everything else untouched, set `SEED_ONLY`:

```bash
SEED_ONLY=collaborator,collaboratorCategory npm run seed
```

## Deployment from GitHub

The workflow `.github/workflows/sanity-setup.yml` deploys the Studio and optionally seeds content without a local terminal.

1. Add the repository secret `SANITY_AUTH_TOKEN` (Settings, Secrets and variables, Actions).
2. Open Actions, choose **Sanity setup**, and select Run workflow.
3. Options: deploy the Studio, seed content, and an optional `seed_only` list of document types.

## Publishing

Changes become public when a document is published. Drafts are visible only inside the Studio. Publishing calls the website's revalidation webhook, so the site updates within seconds.

## Data policy

The dataset is public. Do not store secrets, personal data or submissions in Sanity. Form submissions are handled by the website and stored in Supabase.
