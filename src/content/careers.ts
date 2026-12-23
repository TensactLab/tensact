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
    {
      slug: "research-engineer-distributed-systems",
      title: "Research Engineer, Distributed Systems",
      team: "Research",
      location: "Remote",
      type: "Full time",
      summary: "Design and test consensus, replication and networking ideas, and turn promising results into working prototypes.",
      responsibilities: [
        "Design, simulate and benchmark distributed protocols, and report what the results mean.",
        "Turn promising research into prototypes that others can run and review.",
        "Review designs and code from other members of the lab.",
        "Write up findings for publication on the Research page.",
      ],
      profile: [
        "Strong background in distributed systems, networking or databases.",
        "Fluent in at least one systems language such as Rust, Go or C++.",
        "Comfortable reading papers and challenging their assumptions.",
        "Clear written communication in English.",
      ],
    },
    {
      slug: "cryptography-researcher",
      title: "Cryptography Researcher",
      team: "Research",
      location: "Remote",
      type: "Full time",
      summary: "Study protocols and proof systems, review designs, and write up findings for publication.",
      responsibilities: [
        "Analyse cryptographic protocols and proof systems for correctness and cost.",
        "Review the lab's designs and implementations from a security point of view.",
        "Prototype constructions and measure their performance.",
        "Publish clear technical write-ups.",
      ],
      profile: [
        "Graduate level training or equivalent experience in cryptography.",
        "Experience with at least one proof system or advanced protocol.",
        "Able to implement what you design.",
      ],
    },
    {
      slug: "software-engineer-open-source",
      title: "Software Engineer, Open Source",
      team: "Engineering",
      location: "Remote",
      type: "Contract",
      summary: "Build and maintain the tools and libraries we release, and help new contributors get started.",
      responsibilities: [
        "Build and maintain the open source tools and libraries we release.",
        "Review pull requests and help new contributors land their first change.",
        "Keep documentation, tests and releases in good shape.",
      ],
      profile: [
        "Several years of professional software engineering.",
        "A track record of open source work you can point us to.",
        "Patient, kind and precise in code review.",
      ],
    },
  ],
  emptyNote: "There are no open roles right now.",
  applyNote: "We keep your application for 12 months and read every one. People make every decision.",
  openApplication: "Do not see a fit? Send us a short note about what you would like to work on.",
};
