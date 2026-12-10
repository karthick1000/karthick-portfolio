// Keep it true: no metrics, awards, dates or links that didn't actually happen.
// Edit the data below; the site, the dive and the checks in content/validate.ts all read from it.

// "How I got here": newest first. tag is a one-word label on the right.
export const timeline: { when: string; title: string; body: string; tag: string }[] = [
  { when: "Now", title: "Exploring ML infrastructure and GPU computing", body: "Learning CUDA and computer architecture, and preparing for the AWS Certified Machine Learning Engineer – Associate exam (not yet taken).", tag: "Learning" },
  { when: "Ongoing", title: "Independent products", body: "Built BottleMoodi end to end as its sole developer, and AegisML as a prototype to learn model serving.", tag: "Building" },
  { when: "Jul 2024 – now", title: "Software Engineer, Citi", body: "Official title Technology Analyst. Full-stack work on enterprise workflow products, event-driven Kafka integrations, performance work, and early contributions to an enterprise GenAI engineering platform.", tag: "Work" },
  { when: "May – Jul 2023", title: "Summer Analyst Intern, Citi", body: "Built audit logging for enterprise process models: who changed what, and when.", tag: "Work" },
  { when: "Oct 2022 – May 2023", title: "Samsung PRISM", body: "Computer vision R&D: built a sports-imagery dataset and benchmarked YOLOv5, v6 and v8 with Samsung R&D mentors.", tag: "Research" },
  { when: "2020 – 2024", title: "B.Tech Information Technology, PSG College of Technology", body: "CGPA 8.98 / 10, First Class with Distinction. Admitted on merit, with government scholarship support.", tag: "Study" },
  { when: "Before college", title: "Initial commit", body: "A line-following robot and a Raspberry Pi smart mirror. Hardware first, then software.", tag: "Tinkering" },
];


// "Noticed along the way". note is optional (use "" for none).
export const awards: { title: string; from: string; note: string }[] = [
  { title: "Aspiring Innovator Award", from: "Citi", note: "" },
  { title: "Citi Performer Award", from: "Citi", note: "Two-time recipient" },
  { title: "Outstanding Performance Award", from: "Samsung PRISM", note: "" },
  { title: "Outstanding Presentation Award", from: "PSG Tech", note: "Final year project, team" },
  { title: "Runner-up", from: "Venmurasu Programming Project", note: "2022, team" },
  { title: "First Class with Distinction", from: "PSG Tech", note: "B.Tech IT" },
];

