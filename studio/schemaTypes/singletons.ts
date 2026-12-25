import { defineArrayMember, defineField, defineType, type FieldDefinition } from "sanity";
import { headingFields } from "./helpers";

const str = (name: string, title?: string) => defineField({ name, title, type: "string" });
const url = (name: string, title?: string) => defineField({ name, title, type: "string", description: "A page on the site (/about) or a full link" });

/** A heading group plus extra fields, as one collapsible object. */
const section = (name: string, title: string, extra: FieldDefinition[] = [], withText = true) =>
  defineField({
    name,
    title,
    type: "object",
    options: { collapsible: true, collapsed: true },
    fields: [...headingFields(withText), ...extra],
  });

export const siteSettings = defineType({
  name: "siteSettings",
  title: "Site settings",
  type: "document",
  fields: [
    str("name", "Organisation name"),
    defineField({ name: "description", type: "text", rows: 3, description: "Used for search engines and link previews" }),
    defineField({ name: "contactEmail", type: "string", validation: (r) => r.email() }),
    defineField({ name: "footerBlurb", type: "text", rows: 3 }),
    defineField({ name: "disclaimer", type: "text", rows: 2, description: "Small print in the footer" }),
    defineField({
      name: "announcement",
      title: "Announcement pill",
      type: "object",
      description: "The small pill at the bottom of every page",
      fields: [
        defineField({ name: "enabled", type: "boolean", initialValue: true }),
        str("badge", "Badge (not shown, kept for older content)"),
        str("text", "Title (one line)"),
        defineField({ name: "images", title: "Small pictures", type: "array", of: [defineArrayMember({ type: "image" })], validation: (r) => r.max(3), description: "Up to 3 profile photos or thumbnails shown before the title" }),
        str("linkLabel"),
        url("href"),
      ],
    }),
    defineField({
      name: "socials",
      title: "Social links",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            str("label"),
            defineField({ name: "href", type: "url", validation: (r) => r.required() }),
            defineField({ name: "icon", type: "string", options: { list: ["x", "linkedin", "youtube", "reddit", "medium"], layout: "radio" }, validation: (r) => r.required() }),
          ],
          preview: { select: { title: "label", subtitle: "href" } },
        }),
      ],
    }),
  ],
  preview: { prepare: () => ({ title: "Site settings" }) },
});

export const homePage = defineType({
  name: "homePage",
  title: "Home page",
  type: "document",
  fields: [
    section("hero", "Hero", [str("ctaLabel"), url("ctaHref"), str("secondaryLabel"), url("secondaryHref"), str("partnersLabel", "Partner strip label")]),
    section("intro", "Intro above the stats"),
    defineField({ name: "statement", type: "text", rows: 5, description: "The large paragraph that lights up as you scroll" }),
    section("projects", "Latest projects"),
    section("focus", "Focus areas"),
    section("research", "Latest research"),
    section("insights", "Insights and notes"),
    section("mission", "Mission (dark band)", [str("ctaLabel"), url("ctaHref")]),
    defineField({
      name: "event",
      title: "Event (dark band)",
      type: "object",
      options: { collapsible: true, collapsed: true },
      description: "Leave empty to hide the event block",
      fields: [str("label"), str("title"), defineField({ name: "text", type: "text", rows: 3 }), str("date"), str("format"), str("ctaLabel"), url("ctaHref"), defineField({ name: "image", type: "image" })],
    }),
    section("globe", "Globe"),
    section("contributors", "Contributors programme", [
      defineField({ name: "steps", type: "array", of: [defineArrayMember({ type: "string" })] }),
      str("ctaLabel"),
      str("browseLabel"),
    ]),
    section("work", "How we work with you", [
      defineField({
        name: "cards",
        type: "array",
        of: [defineArrayMember({ type: "object", fields: [str("title"), defineField({ name: "text", type: "text", rows: 3 }), str("ctaLabel"), url("href")], preview: { select: { title: "title" } } })],
      }),
    ]),
    section("newsletter", "Newsletter", [str("placeholder"), str("button"), str("note")]),
    section("faq", "FAQ band", [str("ctaLabel"), url("ctaHref")], false),
  ],
  preview: { prepare: () => ({ title: "Home page" }) },
});

export const aboutPage = defineType({
  name: "aboutPage",
  title: "About page",
  type: "document",
  fields: [
    str("title"),
    defineField({ name: "intro", type: "text", rows: 3 }),
    defineField({ name: "paragraphs", type: "array", of: [defineArrayMember({ type: "text", rows: 3 })] }),
    section("approach", "Approach heading"),
    defineField({ name: "principles", type: "array", of: [defineArrayMember({ type: "string" })], description: "The five principles shown in the diagram, in order" }),
  ],
  preview: { prepare: () => ({ title: "About page" }) },
});

export const contactPage = defineType({
  name: "contactPage",
  title: "Contact page",
  type: "document",
  fields: [
    str("title"),
    defineField({ name: "intro", type: "text", rows: 3 }),
    defineField({ name: "topics", type: "array", of: [defineArrayMember({ type: "string" })], description: "Choices in the form's Topic menu" }),
    str("location"),
    defineField({ name: "responseNote", type: "string" }),
  ],
  preview: { prepare: () => ({ title: "Contact page" }) },
});

export const careersPage = defineType({
  name: "careersPage",
  title: "Careers page",
  type: "document",
  fields: [
    str("title"),
    defineField({ name: "intro", type: "text", rows: 4 }),
    str("perksTitle", "Perks heading"),
    defineField({ name: "perks", type: "array", of: [defineArrayMember({ type: "object", fields: [str("title"), defineField({ name: "text", type: "text", rows: 2 })], preview: { select: { title: "title" } } })] }),
    str("rolesTitle", "Roles heading"),
    defineField({
      name: "roles",
      title: "Open roles",
      type: "array",
      description: "Leave empty when nothing is open.",
      of: [defineArrayMember({ type: "object", fields: [str("title"), defineField({ name: "slug", type: "slug", options: { source: (_doc, opts) => (opts.parent as { title?: string })?.title ?? "" }, validation: (r) => r.required() }), str("team"), str("location"), str("type", "Type (Full time, Contract...)"), defineField({ name: "summary", type: "text", rows: 3 }), defineField({ name: "responsibilities", title: "Key responsibilities", type: "array", of: [defineArrayMember({ type: "string" })] }), defineField({ name: "profile", title: "Candidate profile", type: "array", of: [defineArrayMember({ type: "string" })] })], preview: { select: { title: "title", subtitle: "team" } } })],
    }),
    str("emptyNote", "Message when no roles are open"),
    str("openApplication", "Open application text"),
    str("applyNote", "Note under the application form"),
  ],
  preview: { prepare: () => ({ title: "Careers page" }) },
});
