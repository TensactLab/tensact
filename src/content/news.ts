import type { NewsPost } from "@/lib/data/types";

/** Placeholder news. Replace text and banners (public/images/news, 16:9). */
export const NEWS_POSTS: NewsPost[] = [
  { slug: "research-programme-2027", title: "Tensact Labs opens its research programme for 2027", category: "Announcements", date: "2026-12-10", banner: "/images/news/research-programme-2027.svg",
    summary: "Our 2027 programme brings together software, cryptography, distributed systems, AI and infrastructure under a shared set of open questions.",
    body: ["Tensact Labs is opening its research programme for 2027. The programme brings our five focus areas together around a small number of shared, open questions, so that work in one area can inform the others.",
      "## What to expect", "Each question is owned by a small team, documented in the open and reviewed regularly. Results will be published as papers, technical notes and open source projects.",
      "## Get involved", "We welcome conversations with researchers and engineers who share our interest in how things work. Follow us on X, LinkedIn and YouTube for updates."] },
  { slug: "inside-meridian", title: "Inside Meridian: designing a leaderless replication engine", category: "Engineering", date: "2026-11-28", banner: "/images/news/inside-meridian.svg",
    summary: "How we think about staleness, quorums and anti-entropy in Meridian, and the trade-offs we have chosen to make explicit.",
    body: ["Meridian started from a simple question: what would it take for a leaderless store to tell a client how stale a read might be?",
      "## Staleness as a contract", "Instead of hiding staleness, Meridian lets each read state the bound it can tolerate. Replicas then either satisfy it or say they cannot.",
      "## What comes next", "We are building a deterministic simulator to test the protocol under partitions and slow replicas before moving to a small cluster."] },
  { slug: "verify-before-we-ship", title: "Why we verify before we ship", category: "Research notes", date: "2026-11-14", banner: "/images/news/verify-before-we-ship.svg",
    summary: "A short note on specification-first engineering and why we treat a disagreement between specification and code as a failing build.",
    body: ["Systems software fails in ways that are hard to see in review. A precise, executable specification gives everyone a shared reference.",
      "## The workflow", "We write the specification first, derive tests from it, prove the critical properties and check the code against it in continuous integration.",
      "## Is it worth it?", "It is slower at the start and faster afterwards. For the systems we care about, that is a trade we are happy to make."] },
  { slug: "bounded-staleness-note", title: "Research note: what a staleness bound buys you", category: "Research notes", date: "2026-10-22", banner: "/images/news/bounded-staleness-note.svg",
    summary: "A plain-language companion to our paper on bounded-staleness reads, aimed at engineers who build on replicated stores.",
    body: ["Our paper on bounded-staleness reads is written for researchers. This note explains the same idea for engineers who build applications on replicated stores.",
      "## The idea", "A read carries a budget: how old a result may be. If the system cannot meet it, it tells you, and you can decide what to do.",
      "## Read the paper", "The full paper is available from the Research papers page."] },
  { slug: "tensact-on-youtube", title: "Tensact Labs is on YouTube", category: "Community", date: "2026-10-05", banner: "/images/news/tensact-on-youtube.svg",
    summary: "Talks, walkthroughs and notes from the lab now live on our YouTube channel.",
    body: ["We have started sharing talks, walkthroughs and notes from the lab on YouTube. Subscribe to follow along.",
      "## Where to find us", "Search for @tensactlab on YouTube, or use the link in the site menu and footer."] },
];
