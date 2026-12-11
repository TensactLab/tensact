/** Content shapes. A CMS integration should return exactly these types. */
export interface ContentBase {
  slug: string;
  title: string;
  summary: string;
  /** Optional image path, e.g. /images/thumbnails/paper-1.jpg. A placeholder is shown without it. */
  thumbnail?: string;
  placeholder?: boolean;
}
/** `date` is ISO (YYYY-MM-DD). Projects use it for ordering only. */
export interface ResearchPaper extends ContentBase { area: string; date: string }
export interface Project extends ContentBase { area: string; date: string }
export interface NewsPost extends ContentBase { category: string; date: string }
export interface FocusArea { title: string; text: string }
export interface TeamMember { slug: string; name: string; role: string; photo: string; bio: string; x?: string; linkedin?: string }
export interface Partner {
  slug: string;
  name: string;
  /** Optional logo path, e.g. /images/partners/acme.svg. Without it the name is shown as a wordmark. */
  logo?: string;
  quote: string;
  author: string;
  role: string;
  placeholder?: boolean;
}
