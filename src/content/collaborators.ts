import type { Collaborator } from "@/lib/data/types";

/**
 * Placeholder collaborators, only shown until you add real ones in Sanity ("Collaborator" and "Collaborator category").
 * Without a logo the card shows the first letters of the name.
 */
export const COLLABORATORS: Collaborator[] = [
  { slug: "example-university-lab", name: "Example University Lab", description: "Joint research on distributed systems and verification.", category: "Research and academia", tags: ["Joint research"] },
  { slug: "example-institute", name: "Example Institute", description: "Shared work on applied cryptography.", category: "Research and academia" },
  { slug: "example-cloud", name: "Example Cloud", description: "Infrastructure partner for benchmarks and testing.", category: "Engineering and infrastructure", tags: ["Benchmarks", "Hosting"] },
  { slug: "example-open-source-group", name: "Example Open Source Group", description: "Maintainers we build and review code with.", category: "Engineering and infrastructure" },
  { slug: "example-community", name: "Example Community", description: "Developer community running our open source days.", category: "Community and education" },
];
