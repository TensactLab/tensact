/** Content shapes. A CMS integration should return exactly these types. */
export interface ContentBase {
  slug: string;
  title: string;
  summary: string;
  placeholder?: boolean;
}
export interface ResearchPaper extends ContentBase { area: string; year: string }
export interface Project extends ContentBase { area: string; year: string }
export interface NewsPost extends ContentBase { category: string; date?: string }
export interface FocusArea { title: string; text: string }
export interface Founder { name: string; role: string; photo: string; bio: string; x?: string; linkedin?: string }
