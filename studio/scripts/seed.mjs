/**
 * Copies the placeholder content in ../src/content into a Sanity dataset, including images from ../public.
 *
 *   npm run seed:dry      checks everything locally, touches nothing
 *   npm run seed          writes to Sanity (needs SANITY_STUDIO_PROJECT_ID and SANITY_AUTH_TOKEN)
 *
 * Safe to run again: documents use fixed IDs and are replaced, never duplicated. Needs Node 22.18 or newer
 * (it reads the TypeScript content files directly).
 */
import { existsSync, readFileSync } from "node:fs";
import { basename, resolve, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const dry = process.argv.includes("--dry");
const load = async (f) => import(pathToFileURL(resolve(root, "src/content", f)).href);

const [{ SITE_SETTINGS }, { HOME, FOCUS_AREAS, PRINCIPLES }, { ABOUT }, { PARTNERS }, { FAQS }, { PROJECTS }, { RESEARCH_PAPERS }, { NEWS_POSTS }, { LEGAL_PAGES }, { CONTACT }, { CAREERS }, { EVENTS }, { COLLABORATORS }] = await Promise.all(
  ["site.ts", "home.ts", "about.ts", "partners.ts", "faq.ts", "projects.ts", "research.ts", "news.ts", "legal.ts", "contact.ts", "careers.ts", "events.ts", "collaborators.ts"].map(load),
);

let client = null;
if (!dry) {
  const projectId = process.env.SANITY_STUDIO_PROJECT_ID;
  const token = process.env.SANITY_AUTH_TOKEN;
  if (!projectId || !token) {
    console.error("Set SANITY_STUDIO_PROJECT_ID and SANITY_AUTH_TOKEN, or run with --dry.");
    process.exit(1);
  }
  const { createClient } = await import("@sanity/client");
  client = createClient({ projectId, dataset: process.env.SANITY_STUDIO_DATASET || "production", token, apiVersion: "2026-02-01", useCdn: false });
  console.log(`Seeding ${projectId} / ${client.config().dataset}`);
}

// ---- assets -------------------------------------------------------------------------------------------------
const cache = new Map();
const missing = [];
let assetCount = 0;
async function asset(kind, publicPath) {
  if (!publicPath) return undefined;
  const file = resolve(root, "public", publicPath.replace(/^\//, ""));
  if (!existsSync(file)) { missing.push(publicPath); return undefined; }
  const key = `${kind}:${file}`;
  if (!cache.has(key)) {
    assetCount++;
    if (dry) cache.set(key, `dry-${assetCount}`);
    else cache.set(key, (await client.assets.upload(kind, readFileSync(file), { filename: basename(file) }))._id);
  }
  return { _type: kind, asset: { _type: "reference", _ref: cache.get(key) } };
}
const image = (p) => asset("image", p);

// ---- text ---------------------------------------------------------------------------------------------------
let n = 0;
const key = () => `k${(++n).toString(36)}`;
/** string[] ("## " starts a heading) -> Portable Text blocks */
const blocks = (body = []) =>
  body.map((t) => {
    const h = t.startsWith("## ");
    return { _type: "block", _key: key(), style: h ? "h2" : "normal", markDefs: [], children: [{ _type: "span", _key: key(), text: h ? t.slice(3) : t, marks: [] }] };
  });
const keyed = (arr = [], fn = (x) => x) => arr.map((x) => ({ _key: key(), ...fn(x) }));
const strings = (arr = []) => arr; // arrays of strings need no _key

// ---- documents ----------------------------------------------------------------------------------------------
const docs = [];
const add = (d) => docs.push(d);

const annImages = (await Promise.all((SITE_SETTINGS.announcement?.images ?? []).map((u) => image(u)))).filter(Boolean);
add({ _id: "siteSettings", _type: "siteSettings", ...SITE_SETTINGS, announcement: { ...SITE_SETTINGS.announcement, images: keyed(annImages) }, socials: keyed(SITE_SETTINGS.socials) });

const { event, ...homeRest } = HOME;
add({
  _id: "homePage", _type: "homePage", ...homeRest,
  contributors: { ...HOME.contributors, steps: strings(HOME.contributors.steps) },
  work: { ...HOME.work, cards: keyed(HOME.work.cards) },
  event: { ...event, image: await image(event?.image) },
});

add({ _id: "careersPage", _type: "careersPage", ...CAREERS, perks: keyed(CAREERS.perks), roles: keyed(CAREERS.roles, (r) => ({ ...r, slug: { _type: "slug", current: r.slug } })) });
add({ _id: "contactPage", _type: "contactPage", title: CONTACT.title, intro: CONTACT.intro, topics: CONTACT.topics, responseNote: CONTACT.responseNote, location: CONTACT.location });
add({ _id: "aboutPage", _type: "aboutPage", title: ABOUT.title, intro: ABOUT.intro, paragraphs: ABOUT.paragraphs, approach: ABOUT.approach, principles: PRINCIPLES });

for (const [i, f] of FOCUS_AREAS.entries()) add({ _id: `focusArea-${i + 1}`, _type: "focusArea", title: f.title, text: f.text, art: await image(f.art), order: (i + 1) * 10 });
for (const [i, f] of FAQS.entries()) add({ _id: `faq-${i + 1}`, _type: "faq", question: f.question, answer: f.answer, order: (i + 1) * 10 });
for (const [i, p] of PARTNERS.entries()) add({ _id: `partner-${p.slug}`, _type: "partner", name: p.name, url: p.url, slug: { _type: "slug", current: p.slug }, logo: await image(p.logo), order: (i + 1) * 10 });
for (const [i, t] of ABOUT.team.entries()) add({ _id: `teamMember-${t.slug}`, _type: "teamMember", name: t.name, role: t.role, bio: t.bio, x: t.x, linkedin: t.linkedin, github: t.github, website: t.website, email: t.email, location: t.location, slug: { _type: "slug", current: t.slug }, photo: await image(t.photo), order: (i + 1) * 10 });
for (const p of PROJECTS) add({ _id: `project-${p.slug}`, _type: "project", title: p.title, summary: p.summary, area: p.area, date: p.date, link: p.link, slug: { _type: "slug", current: p.slug }, logo: await image(p.logo), banner: await image(p.banner), body: blocks(p.body) });
for (const p of RESEARCH_PAPERS) add({ _id: `researchPaper-${p.slug}`, _type: "researchPaper", title: p.title, summary: p.summary, area: p.area, date: p.date, authors: p.authors, slug: { _type: "slug", current: p.slug }, cover: await image(p.cover), body: blocks(p.body) });
for (const p of LEGAL_PAGES) add({ _id: `legalPage-${p.slug}`, _type: "legalPage", title: p.title, updated: p.updated, slug: { _type: "slug", current: p.slug }, body: blocks(p.body) });
for (const p of NEWS_POSTS) add({ _id: `newsPost-${p.slug}`, _type: "newsPost", title: p.title, summary: p.summary, category: p.category, date: p.date, slug: { _type: "slug", current: p.slug }, banner: await image(p.banner), body: blocks(p.body) });

for (const e of EVENTS) add({ _id: `event-${e.slug}`, _type: "event", ...e, slug: { _type: "slug", current: e.slug }, image: await image(e.image), about: e.about, speakers: keyed(e.speakers), agenda: keyed(e.agenda), faqs: keyed(e.faqs) });

const slugify = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const cats = [...new Set(COLLABORATORS.map((c) => c.category))];
cats.forEach((c, i) => add({ _id: `collaboratorCategory-${slugify(c)}`, _type: "collaboratorCategory", title: c, order: (i + 1) * 10 }));
for (const [i, c] of COLLABORATORS.entries()) add({ _id: `collaborator-${c.slug}`, _type: "collaborator", name: c.name, description: c.description, url: c.url, tags: c.tags, slug: { _type: "slug", current: c.slug }, logo: await image(c.logo), category: { _type: "reference", _ref: `collaboratorCategory-${slugify(c.category)}` }, order: (i + 1) * 10 });

// Drop undefined values so Sanity does not get explicit nulls.
const clean = (v) => JSON.parse(JSON.stringify(v));
// SEED_ONLY=collaborator,collaboratorCategory writes just those document types (so nothing you edited elsewhere is touched).
const only = (process.env.SEED_ONLY || "").split(",").map((x) => x.trim()).filter(Boolean);
const out = docs.map(clean).filter((d) => !only.length || only.includes(d._type));

const counts = out.reduce((a, d) => ((a[d._type] = (a[d._type] || 0) + 1), a), {});
console.log("Documents:", counts);
console.log(`Assets: ${assetCount}${missing.length ? `  (missing files: ${missing.join(", ")})` : ""}`);

if (dry) {
  const bad = out.filter((d) => !d._id || !d._type);
  if (bad.length || missing.length) { console.error("Dry run found problems."); process.exit(1); }
  console.log("Dry run OK. Nothing was written.");
} else {
  let tx = client.transaction();
  for (const d of out) tx = tx.createOrReplace(d);
  await tx.commit();
  console.log(`Wrote ${out.length} documents.`);
}
