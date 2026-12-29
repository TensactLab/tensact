import type { FocusArea, HomePage } from "@/lib/data/types";

/** Defaults for the home page text. In Sanity: "Home page". Anything set there replaces these. */
export const HOME: HomePage = {
  hero: {
    title: "Research from the first principles of",
    accent: "technology.",
    text: "Tensact Labs is an independent technology research and development organization exploring the foundations of emerging technologies and complex computational systems.",
    ctaLabel: "Contact us", ctaHref: "/contact",
    secondaryLabel: "Read our research", secondaryHref: "/research",
    partnersLabel: "Partners and collaborators",
  },
  intro: { title: "Research you can read,", accent: "systems you can explore.", text: "Our papers are open, we build in public wherever we can, and every figure below updates from our own content and GitHub." },
  statement: "Tensact Labs is an independent research lab working across the whole technology stack. We investigate problems, challenge conventional approaches, and engineer systems, so that understanding how things work becomes the foundation for building what comes next.",
  projects: { title: "Latest", accent: "projects.", text: "Systems and experiments we are building and testing in the open." },
  focus: { title: "Six focus areas,", accent: "from day one.", text: "We investigate problems and engineer technologies across these areas." },
  research: { title: "Latest", accent: "research.", text: "Papers, notes, and technical reports. Select an article to read it in full." },
  insights: { title: "Insights", accent: "and notes.", text: "Announcements, research notes, and engineering updates." },
  mission: { title: "An independent lab,", accent: "built for curiosity.", text: "We do not see technology as a collection of isolated products. We see it as an interconnected field of ideas, systems, and possibilities that can be explored, developed, and advanced.", ctaLabel: "About Tensact Labs", ctaHref: "/about" },
  event: { label: "Events", title: "Join our next open research session", text: "A short public session where the team presents work in progress and takes questions. Places are limited.", date: "March 2027", format: "Online, invite only", ctaLabel: "See events", ctaHref: "/events" },
  globe: { title: "A lab without borders,", accent: "working worldwide.", text: "Drag the globe to explore." },
  contributors: { title: "Built in the open, with the people", accent: "who build it.", text: "Tensact Labs projects welcome contributions. Every commit, fix and idea from the community is recorded on GitHub and credited here.", steps: ["Pick a project", "Open a pull request", "Get listed here automatically"], ctaLabel: "Become a contributor", browseLabel: "Find a project to contribute to" },
  work: {
    title: "How we work", accent: "with you.", text: "A small team that starts with the question you are trying to answer.",
    cards: [
      { title: "You bring the question", text: "Tell us what you are building or trying to understand. A member of our team replies within two business days.", ctaLabel: "Contact us", href: "/contact" },
      { title: "We investigate together", text: "We study the problem, publish what we learn, and build tools that you and others can use. Where we can, we release them as open source.", ctaLabel: "Read our research", href: "/research" },
    ],
  },
  newsletter: { title: "Get the monthly", accent: "note.", text: "Research and updates from Tensact Labs, direct to your inbox.", placeholder: "Your email", button: "Subscribe", note: "Once a month, no more. Unsubscribe at any time." },
  faq: { title: "The work is", accent: "open to all.", text: "", ctaLabel: "Contact us", ctaHref: "/contact" },
};

export const FOCUS_AREAS: FocusArea[] = [
  { title: "Software", text: "Investigating how systems are designed, specified, built, and verified." },
  { title: "Cryptography", text: "Studying the primitives and protocols that make secure systems possible." },
  { title: "Distributed systems", text: "Exploring coordination, consensus, and resilience across independent machines." },
  { title: "Artificial intelligence", text: "Examining how intelligent systems learn and reason, and how to engineer them reliably." },
  { title: "Computational infrastructure", text: "Building the compute, networking, and tooling that research depends on." },
  { title: "Emerging technologies", text: "Following new ideas early and testing them through experiments." },
];

export const PRINCIPLES = [
  "Intellectual curiosity",
  "Independent research",
  "Engineering discipline",
  "Interconnected systems",
  "Extending capabilities",
];
