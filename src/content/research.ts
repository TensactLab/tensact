import type { ResearchPaper } from "@/lib/data/types";

/** Placeholder research articles. Replace text and covers (public/images/research, 16:9). "## " starts a heading. */
const AUTHORS = "Tensact Labs Research";
const cover = (slug: string) => `/images/research/${slug}.svg`;

export const RESEARCH_PAPERS: ResearchPaper[] = [
  {
    slug: "bounded-staleness-reads", title: "Bounded-Staleness Reads for Leaderless Replication", area: "Distributed systems", date: "2026-12-08", authors: AUTHORS, cover: cover("bounded-staleness-reads"),
    summary: "A lightweight mechanism that lets a client state how stale a read it will tolerate, and have replicas either meet that bound or say so, without a coordinator on the read path.",
    body: [
      "## Abstract", "Leaderless stores stay available because any replica can answer, but a client cannot tell how old an answer is. We describe a small extension in which each read carries a staleness bound, and replicas either return a value that meets it or report that they cannot.",
      "## Background", "In a leaderless design, writes reach replicas at different times and anti-entropy repairs the differences later. Applications usually want something between “any answer” and “the latest answer”, and today they have to guess.",
      "## Approach", "Each replica tracks a compact summary of what it has seen from every peer. A read states a bound in time or in versions. The replica compares the bound with its summary and answers, forwards the read to a fresher peer, or declines.",
      "## Results", "In a deterministic simulator, the mechanism met its bound in every run where a quorum of peers was reachable, and added one round trip only for the reads that needed a fresher peer.",
      "## Conclusion", "Explicit bounds let application developers reason about what a read means without giving up the availability of leaderless replication. The protocol specification and the simulator are open source.",
    ],
  },
  {
    slug: "batch-verification-aggregated-signatures", title: "Batch Verification of Aggregated Signatures over Pairing-Friendly Curves", area: "Cryptography", date: "2026-11-20", authors: AUTHORS, cover: cover("batch-verification-aggregated-signatures"),
    summary: "A randomised check that combines many signature verification equations into one, with a discussion of soundness error, subgroup checks and constant-time implementation.",
    body: [
      "## Abstract", "Verifying thousands of signatures one at a time is slow. We describe a randomised batch check that folds many verification equations into a single one and analyse the chance that a bad signature slips through.",
      "## Background", "Pairing-based signatures can be aggregated, but verification still needs several pairings. Batching amortises that cost, and the main risk is choosing the random weights carelessly.",
      "## Approach", "We draw independent random weights for each equation, combine the equations in the group, and check the result with one multi-pairing. We state the soundness error as a function of the weight size.",
      "## Results", "With 128-bit weights, the soundness error is negligible, and the batch check was several times faster than individual checks for batches above a few hundred signatures in our reference implementation.",
      "## Conclusion", "Batch verification is safe when the weights are fresh and inputs are checked for subgroup membership. We include notes on constant-time code and a test vector set.",
    ],
  },
  {
    slug: "sparse-attention-schedules", title: "Sparse Attention Schedules for Long-Context Inference on Commodity GPUs", area: "Artificial intelligence", date: "2026-10-30", authors: AUTHORS, cover: cover("sparse-attention-schedules"),
    summary: "Fixed sparse attention schedules chosen with the memory system in mind, and how they can be fused into a single kernel to cut memory traffic on long inputs.",
    body: [
      "## Abstract", "Long inputs make attention expensive mainly because of memory traffic. We study fixed sparse schedules that match how GPUs read memory, and show how to fuse them into one kernel.",
      "## Background", "Dense attention reads every key and value for every query. Sparse patterns reduce the arithmetic but often scatter memory reads, so the saving on real hardware is smaller than expected.",
      "## Approach", "We pick block-aligned schedules (a local window plus a strided set of global blocks) and fuse scoring, softmax and the weighted sum, so each block is read once.",
      "## Results", "On a single consumer GPU, the fused schedule handled inputs several times longer than the dense baseline within the same memory budget, with a small, measured change in output quality.",
      "## Conclusion", "Choosing the schedule for the memory system, not only for the arithmetic, is what turns a sparse pattern into a real speed-up. Kernels and benchmarks are available in the project repository.",
    ],
  },
  {
    slug: "specification-first-verified-systems", title: "A Specification-First Workflow for Verified Systems Software", area: "Software", date: "2026-09-18", authors: AUTHORS, cover: cover("specification-first-verified-systems"),
    summary: "Start from an executable specification, derive tests and proofs from it, and keep it in the repository so that disagreement with the code becomes a build failure.",
    body: [
      "## Abstract", "We describe a workflow in which an executable specification is the first artifact of a systems project, and tests, simulations and proofs are derived from it.",
      "## Background", "Specifications written as documents drift away from code. Specifications that run can be checked on every commit.",
      "## Approach", "The specification is a small reference implementation. The real implementation is tested against it with generated inputs, and key properties are proved against the specification instead of the optimised code.",
      "## Results", "On two internal projects, the workflow found design errors before implementation began and turned several late-stage bugs into failures in continuous integration.",
      "## Conclusion", "A specification that runs is cheap to keep honest. We list the tools and conventions we use so other teams can try the same approach.",
    ],
  },
  {
    slug: "fault-domains-small-gpu-clusters", title: "Fault Domains and Placement in Small GPU Clusters", area: "Computational infrastructure", date: "2026-08-27", authors: AUTHORS, cover: cover("fault-domains-small-gpu-clusters"),
    summary: "A simple tree model of shared power, network and cooling components, and how scheduling and checkpoint placement can use it to reduce lost work.",
    body: [
      "## Abstract", "Small clusters share more than they seem to: power strips, switches and cooling zones. We model these as a tree of fault domains and use it for placement.",
      "## Background", "Large providers publish detailed failure models. Small labs rarely do, and lose training runs to failures that were predictable from the wiring.",
      "## Approach", "We describe each machine by the shared components above it, then place replicas and checkpoints so that no single component failure removes every copy.",
      "## Results", "In replayed failure logs from a small cluster, domain-aware placement reduced lost work compared with random placement, at no extra hardware cost.",
      "## Conclusion", "Writing the tree down is most of the work. The scheduler changes are small, and we publish them with a template for describing a cluster.",
    ],
  },
  {
    slug: "noise-aware-quantum-compilation", title: "Noise-Aware Compilation of Shallow Quantum Circuits", area: "Emerging technologies", date: "2026-07-15", authors: AUTHORS, cover: cover("noise-aware-quantum-compilation"),
    summary: "Using device calibration data to choose qubit placement and routing, so that identical circuits give better results on today's noisy hardware.",
    body: [
      "## Abstract", "Quantum devices report calibration data that compilers often ignore. We use it to choose where a circuit runs and how it is routed.",
      "## Background", "Two qubits that look identical on a diagram can differ a lot in error rate on a real device, and the difference changes from day to day.",
      "## Approach", "We score candidate placements by the expected error of the gates they require, using the latest calibration, and pick routes that avoid the noisiest links.",
      "## Results", "On shallow circuits, noise-aware placement gave measurably better output distributions than default placement on the same device and day.",
      "## Conclusion", "Using the data the device already publishes is a cheap improvement for shallow circuits. We describe where the approach stops helping as depth grows.",
    ],
  },
];
