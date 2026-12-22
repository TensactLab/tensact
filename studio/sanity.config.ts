import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { schemaTypes } from "./schemaTypes";
import { structure } from "./structure";

const SINGLETONS = ["siteSettings", "homePage", "aboutPage", "contactPage", "careersPage"];
const projectId = process.env.SANITY_STUDIO_PROJECT_ID;
if (!projectId) throw new Error("Set SANITY_STUDIO_PROJECT_ID (see .env.example).");

export default defineConfig({
  name: "tensact",
  title: "Tensact Labs",
  projectId,
  dataset: process.env.SANITY_STUDIO_DATASET || "production",
  plugins: [structureTool({ structure })],
  schema: {
    types: schemaTypes,
    // The three singletons are never created from the "new document" menu.
    templates: (templates) => templates.filter(({ schemaType }) => !SINGLETONS.includes(schemaType)),
  },
  document: {
    // ...and cannot be duplicated or deleted.
    actions: (input, { schemaType }) =>
      SINGLETONS.includes(schemaType) ? input.filter(({ action }) => action && !["duplicate", "delete", "unpublish"].includes(action)) : input,
  },
});
