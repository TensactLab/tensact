import { blockContent } from "./blockContent";
import { collaborator, collaboratorCategory, event, faq, legalPage, focusArea, newsPost, partner, project, researchPaper, teamMember } from "./documents";
import { aboutPage, careersPage, contactPage, homePage, siteSettings } from "./singletons";

export const schemaTypes = [siteSettings, homePage, aboutPage, careersPage, contactPage, researchPaper, project, newsPost, event, focusArea, teamMember, partner, collaboratorCategory, collaborator, faq, legalPage, blockContent];
