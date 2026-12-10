// Keep it true: no metrics, awards, dates or links that didn't actually happen.
// Edit the data below; the site, the dive and the checks in content/validate.ts all read from it.

// What I work with. Shown on the "my stack" index card on the About card. note: a small tag, e.g. "learning".
export const stack: { area: string; items: { name: string; note?: string }[] }[] = [
  { area: "Frontend", items: [{ name: "React" }, { name: "Angular" }, { name: "TypeScript" }] },
  { area: "Backend & data", items: [{ name: "Spring Boot" }, { name: "Kafka" }, { name: "GraphQL" }, { name: "Redis" }] },
  // AWS: studied for the ML Engineer Associate exam, with hands-on S3 labs; not yet used in production work
  { area: "Cloud", items: [{ name: "AWS", note: "learning" }] },
  { area: "Languages", items: [{ name: "Java" }, { name: "Python" }, { name: "C" }, { name: "Rust", note: "learning" }] },
];

