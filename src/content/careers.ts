import type { CareersPage } from "@/lib/data/types";

/** Placeholder roles: replace them in Sanity ("Careers page") or here. */
export const CAREERS: CareersPage = {
  title: "Join the lab",
  intro: "We are a small, independent team working on hard problems in software, cryptography, distributed systems and AI. If you like understanding how things work and making them work better, we would like to hear from you.",
  perksTitle: "How we work",
  perks: [
    { title: "Remote first", text: "Work from wherever you do your best thinking. We meet online and write things down." },
    { title: "Open by default", text: "Most of what we build is open source, and your work is credited publicly." },
    { title: "Time to think", text: "Research needs depth. We protect long stretches of focused time." },
    { title: "Small and direct", text: "A short path between an idea, a decision and a first prototype." },
  ],
  rolesTitle: "Open roles",
  roles: [
    { title: "Research Engineer, Distributed Systems", team: "Research", location: "Remote", type: "Full time", summary: "Design and test consensus, replication and networking ideas, and turn promising results into working prototypes." },
    { title: "Cryptography Researcher", team: "Research", location: "Remote", type: "Full time", summary: "Study protocols and proof systems, review designs, and write up findings for publication." },
    { title: "Software Engineer, Open Source", team: "Engineering", location: "Remote", type: "Contract", summary: "Build and maintain the tools and libraries we release, and help new contributors get started." },
  ],
  emptyNote: "There are no open roles right now.",
  openApplication: "Do not see a fit? Send us a short note about what you would like to work on.",
};
