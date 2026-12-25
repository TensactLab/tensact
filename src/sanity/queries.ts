/**
 * GROQ queries. Each projection returns exactly the shapes in src/lib/data/types.ts.
 * Images and files are returned as plain URLs (`asset->url`).
 */
const BODY = `body[]{ ..., _type == "image" => { "url": asset->url, alt, caption } }`;

export const Q = {
  site: `*[_id == "siteSettings"][0]{
    name, description, contactEmail, footerBlurb, disclaimer,
    announcement{ enabled, badge, text, linkLabel, href, "images": images[].asset->url },
    socials[]{ label, href, icon }
  }`,
  home: `*[_id == "homePage"][0]{ ..., "event": event{ ..., "image": image.asset->url } }`,
  about: `*[_id == "aboutPage"][0]{ title, intro, paragraphs, approach }`,
  research: `*[_type == "researchPaper"] | order(date desc){
    "slug": slug.current, title, summary, area, date, authors,
    "cover": cover.asset->url, ${BODY}
  }`,
  researchPaper: `*[_type == "researchPaper" && slug.current == $slug][0]{
    "slug": slug.current, title, summary, area, date, authors, "cover": cover.asset->url, ${BODY}
  }`,
  projects: `*[_type == "project"] | order(date desc){
    "slug": slug.current, title, summary, area, date, link, "logo": logo.asset->url, "banner": banner.asset->url, ${BODY}
  }`,
  project: `*[_type == "project" && slug.current == $slug][0]{
    "slug": slug.current, title, summary, area, date, link, "logo": logo.asset->url, "banner": banner.asset->url, ${BODY}
  }`,
  news: `*[_type == "newsPost"] | order(date desc){
    "slug": slug.current, title, summary, category, date, "banner": banner.asset->url, ${BODY}
  }`,
  newsPost: `*[_type == "newsPost" && slug.current == $slug][0]{
    "slug": slug.current, title, summary, category, date, "banner": banner.asset->url, ${BODY}
  }`,
  focusAreas: `*[_type == "focusArea"] | order(order asc){ title, text, "art": art.asset->url }`,
  team: `*[_type == "teamMember"] | order(order asc){
    "slug": slug.current, name, role, bio, x, linkedin, github, email, website, location, "photo": photo.asset->url
  }`,
  collaborators: `*[_type == "collaborator"]{ "slug": slug.current, name, description, url, tags, "logo": logo.asset->url, "category": coalesce(category->title, "Other"), "categoryOrder": category->order, order } | order(categoryOrder asc, order asc, name asc)`,
  partners: `*[_type == "partner"] | order(order asc){ "slug": slug.current, name, url, "logo": logo.asset->url, "banner": banner.asset->url }`,
  faqs: `*[_type == "faq"] | order(order asc){ question, answer }`,
  legal: `*[_type == "legalPage" && slug.current == $slug][0]{ "slug": slug.current, title, updated, ${BODY} }`,
  careers: `*[_id == "careersPage"][0]{ title, intro, perksTitle, perks[]{ title, text }, rolesTitle, roles[]{ "slug": slug.current, title, team, location, type, summary, responsibilities, profile }, emptyNote, openApplication, applyNote }`,
  events: `*[_type == "event"] | order(date desc){
    "slug": slug.current, title, status, date, endDate, dateLabel, city, venue, format, summary, about, "image": image.asset->url, externalUrl,
    speakers[]{ name, role, org }, agenda[]{ time, kind, title }, faqs[]{ q, a }
  }`,
  contact: `*[_id == "contactPage"][0]{ title, intro, topics, responseNote, location }`,
  principles: `*[_id == "aboutPage"][0].principles`,
} as const;
