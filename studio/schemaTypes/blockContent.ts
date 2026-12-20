import { defineArrayMember, defineType } from "sanity";

/** Rich text for articles and project pages. */
export const blockContent = defineType({
  name: "blockContent",
  type: "array",
  of: [
    defineArrayMember({
      type: "block",
      styles: [
        { title: "Paragraph", value: "normal" },
        { title: "Heading 2", value: "h2" },
        { title: "Heading 3", value: "h3" },
        { title: "Quote", value: "blockquote" },
      ],
      lists: [{ title: "Bullet", value: "bullet" }, { title: "Numbered", value: "number" }],
      marks: {
        decorators: [{ title: "Bold", value: "strong" }, { title: "Italic", value: "em" }, { title: "Code", value: "code" }],
        annotations: [{ name: "link", type: "object", title: "Link", fields: [{ name: "href", type: "url", validation: (r) => r.uri({ scheme: ["http", "https", "mailto"] }) }] }],
      },
    }),
    defineArrayMember({
      type: "image",
      options: { hotspot: true },
      fields: [{ name: "alt", type: "string" }, { name: "caption", type: "string" }],
    }),
  ],
});
