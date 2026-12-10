// Keep it true: no metrics, awards, dates or links that didn't actually happen.
// Edit the data below; the site, the dive and the checks in content/validate.ts all read from it.

// The dive: each stop on the way from a laptop down to its transistors is a chapter of my work.
// status: built = solid badge, prototype = outlined, learning = dashed.
export type Status = "built" | "prototype" | "research" | "learning" | "team";
export const depths: {
  n: string; part: string; nav: string; field: string; title: string; lede: string; href: string | null;
  items: { name: string; scope: string; status: Status; href?: string }[];
}[] = [
  {
    n: "01", part: "Laptop", nav: "Products", field: "40 cm", title: "Things people use",
    lede: "The part people actually touch. I take ideas all the way to a live product, with real payments, shipping and users on the other side.",
    href: "/work/bottlemoodi/",
    items: [
      { name: "BottleMoodi", scope: "Sole developer · live e-commerce", status: "built", href: "/work/bottlemoodi/" },
      { name: "Young Alumni Award portal", scope: "Backend · team of four · PSG Tech", status: "built", href: "/work/young-alumni-portal/" },
      { name: "Memoria", scope: "Memory game · PSG Hospitals · team of three", status: "team", href: "/work/psg-memory-game/" },
    ],
  },
  {
    n: "02", part: "Processor", nav: "Full stack", field: "3 cm", title: "The full stack",
    lede: "Many blocks on one piece of silicon, each with a job. At Citi I work across React and Spring Boot, REST APIs and production support.",
    href: "/work/citi-event-driven/",
    items: [
      { name: "Full-stack work at Citi", scope: "React · Spring Boot · OpenShift", status: "built" },
      { name: "Audit logging for process models", scope: "Citi summer internship · 2023", status: "built" },
    ],
  },
  {
    n: "03", part: "Interconnect", nav: "Distributed systems", field: "5 mm", title: "Hours → seconds",
    lede: "Nothing works until data moves between blocks. I designed Kafka integrations that keep independent enterprise applications in sync.",
    href: "/work/citi-event-driven/",
    items: [
      { name: "Event-driven integration", scope: "Workflow processing: hours → seconds", status: "built", href: "/work/citi-event-driven/" },
      { name: "Performance engineering", scope: "Redis · read replicas · 10,000+ record migration", status: "built", href: "/work/citi-event-driven/" },
    ],
  },
  {
    n: "04", part: "Compute core", nav: "AI infrastructure", field: "1 mm", title: "Serving intelligence",
    lede: "Where the model actually runs. How models get served and how they fail, plus applied computer vision.",
    href: "/work/aegisml/",
    items: [
      { name: "AegisML gateway", scope: "4.95 → 5.29 req/s · local simulated backends", status: "prototype", href: "/work/aegisml/" },
      { name: "Samsung PRISM", scope: "97.82% acc · 95.31% F1 · project dataset", status: "research", href: "/work/samsung-prism/" },
      { name: "Real-time fall detection", scope: "Team project · presentation award", status: "prototype", href: "/work/fall-detection/" },
    ],
  },
  {
    n: "05", part: "Transistors", nav: "GPU & hardware", field: "100 nm", title: "Where I’m heading",
    lede: "The bottom of the stack. I’m learning GPU computing, CUDA and computer architecture, and I’m not an expert yet.",
    href: null,
    items: [
      { name: "GPU computing and CUDA", scope: "Learning now", status: "learning" },
      { name: "Hardware-software co-design", scope: "Long-term direction", status: "learning" },
    ],
  },
];

