// Keep it true: no metrics, awards, dates or links that didn't actually happen.
// Edit the data below; the site, the dive and the checks in content/validate.ts all read from it.

export type Lens = "product" | "all" | "swe" | "fde" | "ml";

// Read mode splits the case studies: industry work first, then things I built myself or at college.
export const workSlugs = ["citi-event-driven", "ai-engineering-workflow", "samsung-prism"];
export const isWork = (slug: string) => workSlugs.includes(slug);

export const lenses: { id: Lens; label: string; line: string; order: string[] }[] = [
  {
    id: "all",
    label: "All",
    line: "Software engineer from India. I design event-driven integrations, ship full-stack products, and I'm building toward ML systems infrastructure.",
    order: ["citi-event-driven", "ai-engineering-workflow", "aegisml", "bottlemoodi", "samsung-prism", "young-alumni-portal", "psg-memory-game", "fall-detection"],
  },
  {
    id: "product",
    label: "Product",
    line: "An engineer who ships products. I took BottleMoodi from an idea to a live store, and at Citi I work on making enterprise workflows faster for the people who use them.",
    order: ["bottlemoodi", "citi-event-driven", "ai-engineering-workflow", "young-alumni-portal", "psg-memory-game", "fall-detection", "aegisml", "samsung-prism"],
  },
  {
    id: "swe",
    label: "SWE",
    line: "Full-stack and distributed systems: Kafka integrations, Redis caching and read replicas, React and Spring Boot at Citi.",
    order: ["citi-event-driven", "bottlemoodi", "ai-engineering-workflow", "aegisml", "young-alumni-portal", "psg-memory-game", "samsung-prism", "fall-detection"],
  },
  {
    id: "fde",
    label: "FDE",
    line: "I turn an idea into a running product: sole developer of BottleMoodi, wired to payments, shipping and email providers.",
    order: ["bottlemoodi", "citi-event-driven", "ai-engineering-workflow", "young-alumni-portal", "psg-memory-game", "aegisml", "fall-detection", "samsung-prism"],
  },
  {
    id: "ml",
    label: "ML",
    line: "From benchmarking YOLO models at Samsung PRISM to AegisML, an inference gateway I built to learn how models are served.",
    order: ["aegisml", "ai-engineering-workflow", "samsung-prism", "fall-detection", "citi-event-driven", "bottlemoodi", "young-alumni-portal", "psg-memory-game"],
  },
];

