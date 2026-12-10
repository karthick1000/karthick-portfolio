// Keep it true: no metrics, awards, dates or links that didn't actually happen.
// Edit the data below; the site, the dive and the checks in content/validate.ts all read from it.

// Who I am, where I work now and how to reach me.
export const site = {
  name: "Karthick Subramanian",
  short: "Karthi",
  title: "Karthick Subramanian",
  tagline: "Building products people rely on",
  role: "Software Engineer",
  // Where I work now. The only place the site names my employer is the "Currently shipping at" strip
  // under the hero; change jobs by changing this one entry (and dropping the new logo in public/media).
  employer: {
    name: "Citi",
    logo: "/media/citi.svg", // unaltered, from Wikimedia Commons File:Citi.svg
    logoWidth: 300,
    logoHeight: 195,
    since: "Jul 2024",
  },
  city: "India",
  url: "https://karthicksubramanian.com",
  description:
    "Karthi is a software engineer from India. He designs event-driven integrations, ships full-stack products, and is building toward ML systems infrastructure.",
  email: "karthicksubramanian2003@gmail.com" as string | null,
  links: {
    github: "https://github.com/karthick1000",
    linkedin: "https://www.linkedin.com/in/karthick-subramanian-/",
    x: "https://x.com/kart_hick22",
  },
};

// The hero headline. The last word turns through these, starting with the first one; the page and screen readers
// show only the first. Each must read naturally after "keep it".
export const hero = {
  lines: ["I build what", "people need,", "and the systems that", "keep it"],
  words: ["running", "reliable", "scalable", "fast", "secure", "simple"],
};

// The About section and its index card.
export const about = {
  name: "Karthi",
  tagline: "I build things end to end, and keep a notebook for everything else.",
  // each paragraph opens with a bold lead sentence
  paragraphs: [
    { lead: "I like knowing how things work, all the way down.", body: "That’s how I went from React screens to Kafka topics to reading about GPUs after work. I learn best by building something small and breaking it on purpose, which is how AegisML started." },
    { lead: "I care about who’s on the other side.", body: "A store only counts when the order reaches someone’s door. A workflow that runs in seconds instead of hours means a person somewhere waits less. That’s the part I keep in mind while I build." },
    { lead: "And I write things down.", body: "I keep a journal, sketch in pencil, and shoot photos and short films that I cut in DaVinci Resolve. Telling a story in frames turns out to be good practice for explaining a system." },
  ],
  openToRoles: true,
  facts: [
    { label: "Based in", value: "India" },
    { label: "Learning now", value: "CUDA and computer architecture" },
    { label: "Off the clock", value: "Photography, short films, pencil sketches, travel and following Formula 1" },
  ],
  // the polaroids pinned up under "Off-hours". icon: one of the ink doodles in components/Beyond.tsx.
  // current: true adds an "on it right now" note (use it for one at most).
  hobbies: [
    { label: "Journaling", icon: "journal" },
    { label: "Cinematography", icon: "film" },
    { label: "CUDA & GPUs", icon: "chip", current: true },
    { label: "Pencil sketching", icon: "pencil" },
    { label: "Badminton", icon: "shuttle" },
    { label: "Formula 1", icon: "car" },
  ] as { label: string; icon: HobbyIcon; current?: boolean }[],
  contactLine: "I’m open to software, product, forward-deployed and ML engineering roles, and to conversations about systems and the infrastructure behind AI.",
};

// "How I work": four habits, each with a margin doodle (art: one of the drawings in components/Beyond.tsx).
export const howIWork: { title: string; body: string; art: HabitArt }[] = [
  { title: "Understanding people", body: "Before I write code, I want to know who is waiting on it and why. The best brief is usually a conversation, not a document.", art: "sticky" },
  { title: "Building what matters", body: "I don't call something done until it works in someone's hands. A demo is the start. The unglamorous last mile is where it becomes real.", art: "label" },
  { title: "Bringing clarity to complexity", body: "If I can't draw it, I don't understand it yet. I explain systems with pictures and plain words, so anyone in the room can push back.", art: "board" },
  { title: "Learning & exploring", body: "I like being a beginner. I learn fastest by building something small, breaking it on purpose and working out why it broke.", art: "doodle" },
];
export type HabitArt = "sticky" | "label" | "board" | "doodle";

export type HobbyIcon = "journal" | "film" | "chip" | "pencil" | "shuttle" | "car";

// The game room's shelf and the dive's easter eggs.
export const offClock = {
  intro:
    "Outside work I think in light and framing. I shoot photographs, cut short films in DaVinci Resolve, sketch in pencil, travel, and play badminton.",
  games: ["Ghost of Tsushima", "Ghost of Yōtei", "Red Dead Redemption 2", "Grand Theft Auto V", "Elden Ring", "The Witcher 3: Wild Hunt"],
};
