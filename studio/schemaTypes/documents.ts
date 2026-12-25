import { defineArrayMember, defineField, defineType } from "sanity";
import { orderField, slugField } from "./helpers";

const date = (initial = true) => defineField({ name: "date", type: "date", initialValue: initial ? () => new Date().toISOString().slice(0, 10) : undefined, validation: (r) => r.required() });

export const researchPaper = defineType({
  name: "researchPaper",
  title: "Research paper",
  type: "document",
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    slugField("title"),
    defineField({ name: "summary", type: "text", rows: 4, description: "Abstract shown on the card", validation: (r) => r.required() }),
    defineField({ name: "area", type: "string", description: "e.g. Cryptography" }),
    date(),
    defineField({ name: "authors", type: "string" }),
    defineField({ name: "cover", type: "image", options: { hotspot: true }, description: "Wide cover image, 16:9." }),
    defineField({ name: "body", title: "Article", type: "blockContent", description: "The full paper, written here." }),
  ],
  orderings: [{ title: "Newest first", name: "dateDesc", by: [{ field: "date", direction: "desc" }] }],
  preview: { select: { title: "title", subtitle: "area", media: "cover" } },
});

export const project = defineType({
  name: "project",
  title: "Project",
  type: "document",
  fields: [
    defineField({ name: "title", description: "Project name", type: "string", validation: (r) => r.required() }),
    slugField("title"),
    defineField({ name: "summary", type: "text", rows: 3, validation: (r) => r.required() }),
    defineField({ name: "area", type: "string" }),
    date(),
    defineField({ name: "link", type: "url", description: "GitHub or project site (optional)" }),
    defineField({ name: "logo", type: "image", description: "Square logo, transparent background works best." }),
    defineField({ name: "banner", type: "image", options: { hotspot: true }, description: "Card banner for Latest projects. Portrait 4:5, 800 x 1000 px. Optional: without it the card shows the logo on a tan background." }),
    defineField({ name: "body", type: "blockContent" }),
  ],
  orderings: [{ title: "Newest first", name: "dateDesc", by: [{ field: "date", direction: "desc" }] }],
  preview: { select: { title: "title", subtitle: "area", media: "logo" } },
});

export const newsPost = defineType({
  name: "newsPost",
  title: "News post",
  type: "document",
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    slugField("title"),
    defineField({ name: "summary", type: "text", rows: 3, validation: (r) => r.required() }),
    defineField({ name: "category", type: "string", description: "e.g. Announcements, Engineering" }),
    date(),
    defineField({ name: "banner", type: "image", options: { hotspot: true }, description: "Wide banner, 16:9." }),
    defineField({ name: "body", type: "blockContent" }),
  ],
  orderings: [{ title: "Newest first", name: "dateDesc", by: [{ field: "date", direction: "desc" }] }],
  preview: { select: { title: "title", subtitle: "category", media: "banner" } },
});

export const event = defineType({
  name: "event",
  title: "Event",
  type: "document",
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    slugField("title"),
    defineField({
      name: "status",
      type: "string",
      initialValue: "upcoming",
      options: { list: [{ title: "Upcoming (we host, dated)", value: "upcoming" }, { title: "Planned (we host, no date yet)", value: "planned" }, { title: "Past (we hosted)", value: "past" }, { title: "Attending (someone else's event)", value: "attending" }], layout: "radio" },
      validation: (r) => r.required(),
    }),
    defineField({ name: "date", type: "date", description: "First day. Optional for planned events." }),
    defineField({ name: "endDate", type: "date", description: "Only for events that last more than a day" }),
    defineField({ name: "dateLabel", type: "string", description: "Shown instead of the date when set, e.g. September 2027" }),
    defineField({ name: "city", type: "string", validation: (r) => r.required() }),
    defineField({ name: "venue", type: "string" }),
    defineField({ name: "format", type: "string", description: "e.g. Invite only, Open, Online" }),
    defineField({ name: "summary", type: "text", rows: 3 }),
    defineField({ name: "image", type: "image", options: { hotspot: true }, description: "Optional. Without one, the brand wave illustration is used." }),
    defineField({ name: "externalUrl", type: "url", description: "For events we attend: the event website" }),
    defineField({ name: "about", type: "array", of: [defineArrayMember({ type: "text" })], description: "Paragraphs" }),
    defineField({ name: "speakers", type: "array", of: [defineArrayMember({ type: "object", fields: [defineField({ name: "name", type: "string" }), defineField({ name: "role", type: "string" }), defineField({ name: "org", title: "Organisation", type: "string" })], preview: { select: { title: "name", subtitle: "org" } } })] }),
    defineField({ name: "agenda", type: "array", of: [defineArrayMember({ type: "object", fields: [defineField({ name: "time", type: "string" }), defineField({ name: "kind", type: "string", description: "e.g. Talk, Break, Roundtable" }), defineField({ name: "title", type: "string" })], preview: { select: { title: "title", subtitle: "time" } } })] }),
    defineField({ name: "faqs", title: "FAQs", type: "array", of: [defineArrayMember({ type: "object", fields: [defineField({ name: "q", title: "Question", type: "string" }), defineField({ name: "a", title: "Answer", type: "text", rows: 3 })], preview: { select: { title: "q" } } })] }),
  ],
  orderings: [{ title: "Newest first", name: "dateDesc", by: [{ field: "date", direction: "desc" }] }],
  preview: { select: { title: "title", subtitle: "city", media: "image" } },
});

export const focusArea = defineType({
  name: "focusArea",
  title: "Focus area",
  type: "document",
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    defineField({ name: "text", type: "text", rows: 2 }),
    defineField({ name: "art", title: "Illustration", type: "image", description: "Optional. Without one the bundled illustration is used." }),
    orderField,
  ],
  orderings: [{ title: "Order", name: "order", by: [{ field: "order", direction: "asc" }] }],
  preview: { select: { title: "title", subtitle: "text", media: "art" } },
});

export const teamMember = defineType({
  name: "teamMember",
  title: "Team member",
  type: "document",
  fields: [
    defineField({ name: "name", type: "string", validation: (r) => r.required() }),
    slugField("name"),
    defineField({ name: "role", type: "string" }),
    defineField({ name: "bio", type: "text", rows: 3 }),
    defineField({ name: "photo", type: "image", options: { hotspot: true } }),
    defineField({ name: "x", title: "X link", type: "url" }),
    defineField({ name: "linkedin", title: "LinkedIn link", type: "url" }),
    defineField({ name: "github", title: "GitHub link", type: "url" }),
    defineField({ name: "website", title: "Website", type: "url" }),
    defineField({ name: "email", title: "Contact email", type: "string", validation: (r) => r.email() }),
    defineField({ name: "location", type: "string" }),
    orderField,
  ],
  orderings: [{ title: "Order", name: "order", by: [{ field: "order", direction: "asc" }] }],
  preview: { select: { title: "name", subtitle: "role", media: "photo" } },
});

export const partner = defineType({
  name: "partner",
  title: "Partner",
  type: "document",
  fields: [
    defineField({ name: "name", type: "string", validation: (r) => r.required() }),
    slugField("name"),
    defineField({ name: "logo", type: "image", description: "Shown in the logo strip; the name is used if there is none." }),
    defineField({ name: "url", type: "url" }),
    orderField,
  ],
  orderings: [{ title: "Order", name: "order", by: [{ field: "order", direction: "asc" }] }],
  preview: { select: { title: "name", media: "logo" } },
});

export const faq = defineType({
  name: "faq",
  title: "FAQ",
  type: "document",
  fields: [
    defineField({ name: "question", type: "string", validation: (r) => r.required() }),
    defineField({ name: "answer", type: "text", rows: 4, validation: (r) => r.required() }),
    orderField,
  ],
  orderings: [{ title: "Order", name: "order", by: [{ field: "order", direction: "asc" }] }],
  preview: { select: { title: "question" } },
});

export const legalPage = defineType({
  name: "legalPage",
  title: "Legal page",
  type: "document",
  description: "Privacy policy, terms and cookie policy. Use the slugs privacy, terms and cookies.",
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    defineField({ name: "slug", type: "slug", options: { list: [{ title: "Privacy", value: "privacy" }, { title: "Terms", value: "terms" }, { title: "Cookies", value: "cookies" }] }, validation: (r) => r.required() }),
    defineField({ name: "updated", title: "Last updated", type: "date", initialValue: () => new Date().toISOString().slice(0, 10), validation: (r) => r.required() }),
    defineField({ name: "body", type: "blockContent" }),
  ],
  preview: { select: { title: "title", subtitle: "slug.current" } },
});

export const collaboratorCategory = defineType({
  name: "collaboratorCategory",
  title: "Collaborator category",
  type: "document",
  fields: [
    defineField({ name: "title", type: "string", description: "Shown as a heading on the Partners page, e.g. “Research and academia”", validation: (r) => r.required() }),
    orderField,
  ],
  orderings: [{ title: "Order", name: "order", by: [{ field: "order", direction: "asc" }] }],
  preview: { select: { title: "title" } },
});

export const collaborator = defineType({
  name: "collaborator",
  title: "Collaborator",
  type: "document",
  fields: [
    defineField({ name: "name", type: "string", validation: (r) => r.required() }),
    slugField("name"),
    defineField({ name: "category", type: "reference", to: [{ type: "collaboratorCategory" }], validation: (r) => r.required() }),
    defineField({ name: "description", type: "text", rows: 2, description: "One short line about what they do or what we do together." }),
    defineField({ name: "logo", type: "image", description: "Full colour logo, transparent background. Wide logos: 600 x 160 px; square marks: 320 x 320 px." }),
    defineField({ name: "url", type: "url" }),
    defineField({ name: "tags", title: "Works with", type: "array", of: [{ type: "string" }], options: { layout: "tags" }, description: "Optional small labels shown under the description, e.g. “Open source”." }),
    orderField,
  ],
  orderings: [{ title: "Order", name: "order", by: [{ field: "order", direction: "asc" }] }],
  preview: { select: { title: "name", subtitle: "description", media: "logo" } },
});
