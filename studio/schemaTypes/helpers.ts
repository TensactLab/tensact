import { defineField } from "sanity";

/** `title` in regular type, `accent` in italic: "Latest" + "projects." */
export const headingFields = (withText = true) => [
  defineField({ name: "title", type: "string", description: "Regular text, e.g. “Latest”", validation: (r) => r.required() }),
  defineField({ name: "accent", type: "string", description: "Shown in italic after the title, e.g. “projects.”" }),
  ...(withText ? [defineField({ name: "text", type: "text", rows: 2, description: "Short line under the heading" })] : []),
];

export const orderField = defineField({
  name: "order",
  type: "number",
  description: "Lower numbers come first",
  initialValue: 100,
});

export const slugField = (source: string) =>
  defineField({ name: "slug", type: "slug", options: { source, maxLength: 96 }, validation: (r) => r.required() });
