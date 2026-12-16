import type { ResearchPaper } from "@/lib/data/types";

/** Placeholder papers. Replace the PDF in public/papers and the first-page image in public/images/papers. */
const AUTHORS = "Tensact Labs Research";
export const RESEARCH_PAPERS: ResearchPaper[] = [
  { slug: "bounded-staleness-reads", title: "Bounded-Staleness Reads for Leaderless Replication", area: "Distributed systems", date: "2026-12-08", authors: AUTHORS, pdf: "/papers/bounded-staleness-reads.pdf", preview: "/images/papers/bounded-staleness-reads.jpg",
    summary: "A lightweight mechanism that lets a client state how stale a read it will tolerate, and have replicas either meet that bound or say so, without a coordinator on the read path." },
  { slug: "batch-verification-aggregated-signatures", title: "Batch Verification of Aggregated Signatures over Pairing-Friendly Curves", area: "Cryptography", date: "2026-11-20", authors: AUTHORS, pdf: "/papers/batch-verification-aggregated-signatures.pdf", preview: "/images/papers/batch-verification-aggregated-signatures.jpg",
    summary: "A randomised check that combines many signature verification equations into one, with a discussion of soundness error, subgroup checks and constant-time implementation." },
  { slug: "sparse-attention-schedules", title: "Sparse Attention Schedules for Long-Context Inference on Commodity GPUs", area: "Artificial intelligence", date: "2026-10-30", authors: AUTHORS, pdf: "/papers/sparse-attention-schedules.pdf", preview: "/images/papers/sparse-attention-schedules.jpg",
    summary: "Fixed sparse attention schedules chosen with the memory system in mind, and how they can be fused into a single kernel to cut memory traffic on long inputs." },
  { slug: "specification-first-verified-systems", title: "A Specification-First Workflow for Verified Systems Software", area: "Software", date: "2026-09-18", authors: AUTHORS, pdf: "/papers/specification-first-verified-systems.pdf", preview: "/images/papers/specification-first-verified-systems.jpg",
    summary: "Start from an executable specification, derive tests and proofs from it, and keep it in the repository so that disagreement with the code becomes a build failure." },
  { slug: "fault-domains-small-gpu-clusters", title: "Fault Domains and Placement in Small GPU Clusters", area: "Computational infrastructure", date: "2026-08-27", authors: AUTHORS, pdf: "/papers/fault-domains-small-gpu-clusters.pdf", preview: "/images/papers/fault-domains-small-gpu-clusters.jpg",
    summary: "A simple tree model of shared power, network and cooling components, and how scheduling and checkpoint placement can use it to reduce lost work." },
  { slug: "noise-aware-quantum-compilation", title: "Noise-Aware Compilation of Shallow Quantum Circuits", area: "Emerging technologies", date: "2026-07-15", authors: AUTHORS, pdf: "/papers/noise-aware-quantum-compilation.pdf", preview: "/images/papers/noise-aware-quantum-compilation.jpg",
    summary: "Using device calibration data to choose qubit placement and routing, so that identical circuits give better results on today's noisy hardware." },
];
