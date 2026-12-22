import type { StructureResolver } from "sanity/structure";

/** Documents that exist once. They use fixed IDs because the website queries them by ID. */
const SINGLETONS = [
  { id: "siteSettings", title: "Site settings" },
  { id: "homePage", title: "Home page" },
  { id: "aboutPage", title: "About page" },
  { id: "contactPage", title: "Contact page" },
  { id: "careersPage", title: "Careers page" },
];
const SINGLETON_IDS = SINGLETONS.map((s) => s.id);

export const structure: StructureResolver = (S) =>
  S.list()
    .title("Content")
    .items([
      ...SINGLETONS.map((s) => S.listItem().title(s.title).id(s.id).child(S.document().schemaType(s.id).documentId(s.id).title(s.title))),
      S.divider(),
      ...S.documentTypeListItems().filter((item) => !SINGLETON_IDS.includes(item.getId() ?? "")),
    ]);
