# Tensact Studio

The editor for the website's content. It is a separate app in this folder: the website does not import it, and it is not built by Vercel.

## Your project (already created)

Project **Tensact Lab**, ID `m1e7v0dz`, dataset `production` (in the Absalex labs organisation). The dataset is empty and no schema is deployed yet. In order:

1. `cd studio && cp .env.example .env` (the project ID is filled in), `npm install`.
2. `npm run deploy` to publish the Studio and its schema.
3. In sanity.io/manage, project Tensact Lab, API, Tokens: create a token with Editor access, put it in `studio/.env` as `SANITY_AUTH_TOKEN`, then `npm run seed:dry` and `npm run seed` to copy the placeholder content and images in.
4. In Vercel add `NEXT_PUBLIC_SANITY_PROJECT_ID=m1e7v0dz` and `NEXT_PUBLIC_SANITY_DATASET=production`, then redeploy. Delete the token afterwards if you do not need it again.

## One-time setup

1. Create a project at https://www.sanity.io/manage (name it "Tensact Labs", dataset `production`). Copy the project ID.
2. In `studio/`, copy `.env.example` to `.env` and fill in `SANITY_STUDIO_PROJECT_ID`.
3. Install and run (Node 22.21 or newer):
   ```
   cd studio
   npm install
   npm run dev          # http://localhost:3333
   ```
4. Fill the dataset with the placeholder content (optional, recommended):
   - Create a token with **Editor** access under Project, API, Tokens, and put it in `.env` as `SANITY_AUTH_TOKEN`.
   - `npm run seed:dry` checks the content locally. `npm run seed` writes it. It is safe to run again.
5. Put the Studio online: `npm run deploy` (choose a hostname such as `tensact`).
6. Allow the website to read: in sanity.io/manage, API, CORS origins, add your site URL (`https://tensact.zequel.xyz`) only if you later fetch from the browser. The site reads on the server, so this is not needed today.

## Connect the website

In Vercel, Project Settings, Environment Variables:

| Name | Value |
| --- | --- |
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | the project ID |
| `NEXT_PUBLIC_SANITY_DATASET` | `production` |
| `SANITY_REVALIDATE_SECRET` | a long random string |
| `NEWSLETTER_WEBHOOK_URL` | where signups are sent (Mailchimp, Buttondown, Zapier, and so on) |
| `CONTACT_WEBHOOK_URL` | where Contact page messages are sent (Formspree, Zapier, Slack relay, and so on) |
| `CAREERS_WEBHOOK_URL` | where job applications (with the CV file) are sent, as a multipart POST |
| `EVENTS_WEBHOOK_URL` | where event invite requests are sent (JSON POST) |
| `GITHUB_TOKEN` | optional, raises the GitHub rate limit for contributors |

Redeploy once. The site now reads from Sanity. Without `NEXT_PUBLIC_SANITY_PROJECT_ID` it shows the placeholder content in `src/content`.

### Publish changes instantly

Pages refresh themselves within an hour. For instant updates, add a webhook in sanity.io/manage, API, Webhooks:

- URL: `https://tensact.zequel.xyz/api/revalidate?secret=YOUR_SECRET`
- Trigger on: create, update, delete. Dataset: `production`. Projection: leave empty.

## What to edit where

- **Site settings**: name, email, footer text, announcement pill, social links.
- **Home page**: every heading and line of text on the home page, and the optional event block.
- **About page**: intro, paragraphs, principles. Team, partners and FAQs are separate lists.
- **Research paper**: a cover image and the full article text. Each paper is a page on the site.
- **Legal page**: privacy, terms and cookies text (slugs `privacy`, `terms`, `cookies`).
- **Project**, **News post**: logo or banner, text, article body.

Do not store passwords or private data in Sanity: the dataset is public. Newsletter emails go to the webhook above, never to Sanity.

## From a phone: GitHub Actions

No terminal needed. In GitHub: repo Settings, Secrets and variables, Actions, add `SANITY_AUTH_TOKEN` (an Editor or Administrator token). Then Actions, "Sanity setup", Run workflow. Tick "Deploy the Studio" the first time, and "Seed content" once (it overwrites documents with the same IDs). The Studio is then at https://tensact-lab.sanity.studio (change `SANITY_STUDIO_HOST` in `.github/workflows/sanity-setup.yml` if that name is taken). Remember to set `NEXT_PUBLIC_SANITY_PROJECT_ID=m1e7v0dz` in Vercel afterwards.
