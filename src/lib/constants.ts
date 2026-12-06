export const SITE = {
  name: "Tensact Labs",
  title: "Tensact Labs — Research and Technology",
  description:
    "Tensact Labs explores and develops technologies across software, distributed systems, cryptography, and emerging computational systems.",
};

export const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Research papers", href: "/research" },
  { label: "Project showcase", href: "/projects" },
  { label: "About", href: "/about" },
  { label: "Blog", href: "/blog" },
] as const;

export const FOUNDER = {
  name: "Absalem Aroon",
  role: "CEO",
  photo: "/images/team/absalem-aroon.jpg",
  bio: "Absalem Aroon is the founder and CEO of Tensact Labs, with a strong focus on distributed systems, blockchain technology, and cybersecurity research.",
  x: "https://x.com/absalemaroon",
  linkedin: "https://linkedin.com/in/absalemaroon",
};

export const AREAS = [
  { title: "Software", text: "Investigating how systems are designed, specified, built, and verified." },
  { title: "Cryptography", text: "Studying the primitives and protocols that make secure systems possible." },
  { title: "Distributed systems", text: "Exploring coordination, consensus, and resilience across independent machines." },
  { title: "Artificial intelligence", text: "Examining how intelligent systems learn and reason, and how to engineer them reliably." },
  { title: "Computational infrastructure", text: "Building the compute, networking, and tooling that research depends on." },
  { title: "Emerging technologies", text: "Following new ideas early and testing them through experiments." },
] as const;

export const PRINCIPLES = [
  "Intellectual curiosity",
  "Independent research",
  "Engineering discipline",
  "Interconnected systems",
  "Extending capabilities",
] as const;
