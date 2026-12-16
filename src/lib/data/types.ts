/** Content shapes. A CMS integration should return exactly these types. `date` is ISO (YYYY-MM-DD). */
export interface ResearchPaper {
  slug: string;
  title: string;
  /** Abstract shown on the card. */
  summary: string;
  area: string;
  date: string;
  authors: string;
  /** PDF opened when the card is clicked, e.g. /papers/my-paper.pdf (or any full URL). */
  pdf: string;
  /** Image of the paper's first page, e.g. /images/papers/my-paper.jpg. */
  preview: string;
}
export interface Project {
  slug: string;
  /** Project name. */
  title: string;
  summary: string;
  area: string;
  date: string;
  /** Logo image (svg/png), e.g. /images/projects/meridian.svg. */
  logo: string;
  /** Paragraphs for the project page. A line starting with "## " is a heading. */
  body: string[];
}
export interface NewsPost {
  slug: string;
  title: string;
  summary: string;
  category: string;
  date: string;
  /** Wide banner image (16:9), e.g. /images/news/my-post.svg. */
  banner: string;
  /** Paragraphs for the post page. A line starting with "## " is a heading. */
  body: string[];
}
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
