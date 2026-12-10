// Case studies. Every metric keeps its original scope; team vs solo vs prototype is explicit.

export type Status = "production" | "prototype" | "research" | "team";

export type Metric = { value: string; label: string; scope: string };

export type Project = {
  slug: string;
  name: string; // short name for cards
  problem: string; // one line, problem first
  tags: string[];
  title: string;
  kicker: string;
  summary: string;
  status: Status;
  ownership: string; // "Solo", "Team of 4, backend", ...
  period?: string;
  stack: string[];
  metric?: Metric;
  outcome?: Metric; // a plain-words result for cards with no number to show
  link?: { href: string; label: string };
  diagram?: "kafka" | "aegis";
  depth: "full" | "short";
  sections: { heading: string; body: string[] }[];
  results?: Metric[];
  next?: string[];
};

export const statusLabel: Record<Status, string> = {
  production: "Production",
  prototype: "Prototype",
  research: "R&D",
  team: "Team work",
};

export const projects: Project[] = [
  {
    slug: "citi-event-driven",
    name: "Event-driven integration",
    problem: "Enterprise apps waited on each other, so one workflow could take hours. I let them talk through events instead.",
    tags: ["Distributed systems", "Kafka", "Shipped at Citi"],
    title: "Event-driven integration across enterprise applications",
    kicker: "Citi · Distributed systems",
    summary:
      "I designed and built Kafka-based integrations so independent enterprise applications could stay in sync without waiting on each other.",
    status: "production",
    ownership: "My design and implementation, within the product team",
    period: "2024 – now",
    stack: ["Apache Kafka", "Java", "Spring Boot", "Event-driven architecture"],
    metric: { value: "Hours → seconds", label: "workflow creation and processing time", scope: "After the integration went end to end" },
    diagram: "kafka",
    depth: "full",
    sections: [
      {
        heading: "The problem",
        body: [
          "Several enterprise applications had to exchange information and stay synchronised. The existing workflows depended on each other directly, so work moved slowly and one slow system held up the rest. Creating or processing a workflow could take hours.",
        ],
      },
      {
        heading: "My role",
        body: [
          "I designed and implemented the Kafka integrations, handled the synchronisation edge cases between applications, and took it end to end rather than stopping at a proof of concept. I then demonstrated the result and its business impact to leadership.",
        ],
      },
      {
        heading: "Architecture",
        body: [
          "Applications publish events when something changes and consume the events they care about, instead of calling each other and waiting. The diagram is generalised on purpose: it shows the pattern, not Citi's internal systems.",
        ],
      },
      {
        heading: "Decisions and trade-offs",
        body: [
          "Asynchronous messaging removes the waiting, but it moves the hard part elsewhere. Each application now sees changes slightly later, messages can arrive more than once or out of order, and a consumer can be down while others carry on. Most of the work was making the whole system behave correctly under those conditions, not publishing and consuming messages.",
          "I treated failures and consistency across application boundaries as part of the design from the start, rather than as clean-up afterwards.",
        ],
      },
      {
        heading: "What I learned",
        body: [
          "This was my move from implementing features to thinking about architecture. A distributed system is only as reliable as its behaviour when the independent parts disagree, fall behind or fail.",
        ],
      },
      {
        heading: "Around it",
        body: [
          "The same product work includes performance engineering: I introduced Redis caching, used database read replicas to take load off the primary, optimised queries and pagination, and worked on migrating more than 10,000 process-model records. I also work across React and Spring Boot, an Angular-to-React migration, micro-frontends, OpenShift deployments and SonarQube/SAST fixes.",
          "I contributed to the early development of an enterprise GenAI engineering platform for AI-assisted software engineering, as part of a team. Separately, I explored agentic SDLC workflows with Devin, proposing a skill-based orchestration of development, testing, review and security-scan roles.",
        ],
      },
    ],
    results: [
      { value: "Hours → seconds", label: "Workflow creation / processing time", scope: "Production, after the integration" },
      { value: "10,000+", label: "Process-model records migrated", scope: "Migration I worked on" },
    ],
  },
  {
    slug: "ai-engineering-workflow",
    name: "AI in the engineering workflow",
    problem: "Most AI coding help stops at autocomplete. We set out to bring it into how a whole team builds, tests and reviews software.",
    tags: ["GenAI", "Agentic workflows", "Team at Citi"],
    title: "Bringing AI into how a team ships software",
    kicker: "Citi · GenAI platform",
    summary:
      "I was part of the team that built an enterprise GenAI engineering platform in its early days, and I proposed and built an agent workflow that splits the software lifecycle into specialised roles.",
    status: "team",
    ownership: "Team effort · early contributor; I proposed and built the agent workflow",
    outcome: { value: "Agents with job titles", label: "an agent workflow I proposed and built", scope: "Team platform" },
    stack: ["Generative AI", "Agentic workflows", "SonarQube", "SAST"],
    depth: "short",
    sections: [
      {
        heading: "The problem",
        body: [
          "Engineers already used AI to write snippets of code. The bigger opportunity was everything around the code: tests, quality fixes, security findings and review. Those steps take real time on every change, and nobody had joined them up.",
        ],
      },
      {
        heading: "What the team built",
        body: [
          "An enterprise platform that puts generative AI into software engineering workflows. I contributed during its early development, as one engineer on a collaborative team. The platform is the team's work, not mine alone.",
        ],
      },
      {
        heading: "My piece: agents with job titles",
        body: [
          "Working with a commercial AI coding agent, I proposed and built a skill-based orchestration approach within the capabilities our organisation had. Instead of one agent doing everything, each one has a role: development, test generation and execution, code efficiency review, static security testing, SonarQube remediation and quality assurance, with feedback passing back and forth between the developer and tester roles.",
        ],
      },
      {
        heading: "What I learned",
        body: [
          "Agents get more useful when they're given a narrow job and a handoff, the same way people do. I'm interested in where that goes next: coordinated engineering workflows rather than faster typing.",
        ],
      },
    ],
  },
  {
    slug: "aegisml",
    name: "AegisML",
    problem: "When a model server slows down or fails, the request still shouldn’t. A gateway that routes around trouble.",
    tags: ["AI infrastructure", "Reliability", "Solo prototype"],
    title: "AegisML, a fault-tolerant inference gateway",
    kicker: "Independent prototype · AI infrastructure",
    summary:
      "A gateway that routes model requests across several inference backends and keeps serving when one of them slows down or fails. Not a chatbot: the infrastructure underneath one.",
    status: "prototype",
    ownership: "Solo, independent prototype (private repository)",
    stack: ["Python", "FastAPI", "Ollama", "Llama 3.2 1B", "Prometheus", "k6"],
    metric: { value: "4.95 → 5.29 req/s", label: "successful throughput with adaptive routing", scope: "Local experiment, simulated backends" },
    diagram: "aegis",
    depth: "full",
    sections: [
      {
        heading: "The problem",
        body: [
          "Serving a model is a systems problem. Backends differ in speed, fill up, and fail. I wanted to understand what it takes to keep requests succeeding when the backends underneath misbehave.",
        ],
      },
      {
        heading: "My role",
        body: ["Everything: design, implementation, benchmarking. It's a learning prototype, and the repository is private."],
      },
      {
        heading: "Architecture",
        body: [
          "Client requests go to a FastAPI gateway, through a routing and reliability layer, to inference backends: Ollama running Llama 3.2 1B, plus a simulated backend I can make slow or faulty. Try the diagram: trip a backend and watch the breaker route around it.",
        ],
      },
      {
        heading: "Decisions",
        body: [
          "I started with round-robin routing, then built adaptive routing that picks a backend from its observed latency, recent failures and availability.",
          "A circuit breaker stops sending traffic to a failing backend, then probes it so it can recover. Concurrency limits and request timeouts keep one slow backend from dragging the gateway down. Prometheus metrics and k6 load tests let me measure instead of guess.",
        ],
      },
      {
        heading: "Trade-offs and limits",
        body: [
          "Latency and throughput pull against each other, and CPU versus GPU execution, VRAM and KV-cache limits shape what a backend can take. My fault-injection run makes the limits plain: under injected faults, 92 of 241 requests failed. That run is a record of where the design breaks, and it's why better scheduling is next on the list.",
        ],
      },
      {
        heading: "What I learned",
        body: [
          "Model-serving architecture, backend health management, reliability under failure, and how to benchmark honestly: each result below comes from a different test, and they shouldn't be compared with each other.",
        ],
      },
    ],
    results: [
      { value: "4.95 → 5.29 req/s", label: "Successful throughput, round-robin → adaptive", scope: "Local experiment, simulated backends" },
      { value: "72 / 72 · 188 ms p95", label: "Requests completed at 4 req/s, Llama 3.2 1B", scope: "Direct Ollama benchmark, RTX 4070 Ti, 48-token cap" },
      { value: "38.17% failed", label: "92 of 241 requests; successful p50 ≈ 231 ms, p95 ≈ 736 ms", scope: "Separate fault-injection load test" },
    ],
    next: ["Dynamic batching", "Smarter scheduling", "GPU-aware resource management", "vLLM integration", "Kubernetes orchestration", "Distributed inference", "More rigorous benchmarks"],
  },
  {
    slug: "bottlemoodi",
    name: "BottleMoodi",
    problem: "An idea for original posters needed a real store. I built all of it, from the catalogue to the doorstep.",
    tags: ["0 to 1", "E-commerce", "Solo developer"],
    title: "BottleMoodi, from idea to running store",
    kicker: "Product · Full stack",
    summary:
      "An online store for original posters aimed at a younger audience. I'm its technical owner and only developer, working with a design partner.",
    status: "production",
    ownership: "Sole developer and technical owner, with a design partner",
    stack: ["Next.js", "Supabase", "Clerk", "Razorpay", "Resend", "Delhivery", "Vercel"],
    metric: { value: "Live", label: "at bottlemoodi.com", scope: "Built and maintained solo" },
    link: { href: "https://bottlemoodi.com", label: "bottlemoodi.com" },
    depth: "full",
    sections: [
      {
        heading: "The problem",
        body: ["Turn a product idea into a working business: a catalogue people can browse, a checkout that takes real payments, and orders that actually ship."],
      },
      {
        heading: "My role",
        body: [
          "All of the software. Architecture, authentication, database design, the product catalogue, shopping and checkout, payments, shipping, transactional email, deployment and ongoing maintenance.",
        ],
      },
      {
        heading: "Architecture",
        body: [
          "A Next.js app on Vercel, with Supabase for data and Clerk for sign-in. Razorpay handles payments, Delhivery handles shipping, and Resend sends order emails. Product images are served from a CDN cache.",
        ],
      },
      {
        heading: "Decisions and trade-offs",
        body: [
          "I chose managed services for auth, payments, shipping and email so one developer could run the whole thing, and spent my own time on the parts that are specific to the store. The cost is more integration boundaries, so checkout has retry handling for when a third party hiccups.",
          "Performance work went into CDN-cached images and database query optimisation.",
        ],
      },
      {
        heading: "What I learned",
        body: ["Technical decisions look different when they're tied to real orders and real customers. I also use AI-assisted development workflows to move faster as a team of one."],
      },
    ],
  },
  {
    slug: "samsung-prism",
    name: "Score detection",
    problem: "To read a score off a sports frame, a model first has to know where to look. I built the dataset and compared the detectors.",
    tags: ["Computer vision", "Dataset building", "R&D"],
    title: "Sports score detection with YOLO",
    kicker: "Samsung PRISM · Computer vision",
    summary:
      "Finding regions of interest and reading scores in sports imagery. I built much of the dataset and benchmarked three YOLO generations.",
    status: "research",
    ownership: "R&D intern, project contributor with Samsung R&D mentors",
    period: "Oct 2022 – May 2023",
    stack: ["Python", "PyTorch", "YOLOv5", "YOLOv6", "YOLOv8"],
    metric: { value: "97.82% · 95.31% F1", label: "accuracy and F1", scope: "On the project's own dataset" },
    depth: "full",
    sections: [
      {
        heading: "The problem",
        body: ["Detect where the score sits in a sports image and read it, across many sources and visual styles."],
      },
      {
        heading: "My role",
        body: [
          "I collected sports imagery from multiple sources, annotated more than 15,000 images, and grew the dataset past 25,000 records through augmentation. I trained and benchmarked YOLOv5, v6 and v8 on accuracy, F1 and inference performance, in regular reviews with Samsung R&D mentors.",
        ],
      },
      {
        heading: "What I learned",
        body: ["Much of the work was practical: preparing a dataset from messy real-world sources, then evaluating models against it carefully. These results are specific to that dataset, not general claims about the models."],
      },
    ],
    results: [
      { value: "97.82%", label: "Accuracy", scope: "Project-specific result, on the project dataset" },
      { value: "95.31%", label: "F1 score", scope: "Project-specific result, on the project dataset" },
      { value: "15,000+", label: "Images I annotated", scope: "Dataset of 25,000+ records after augmentation" },
    ],
  },
  {
    slug: "young-alumni-portal",
    name: "Young Alumni Award portal",
    problem: "PSG Tech needed one place to collect and judge alumni nominations. Our team of four built it, and I wrote the backend.",
    tags: ["Institutional product", "Backend", "Team of 4"],
    title: "Young Alumni Award portal",
    kicker: "PSG College of Technology · Production",
    summary:
      "A platform for PSG Tech's Young Alumni Awards that collects nominations and achievements and supports evaluation. I built the backend in a team of four.",
    status: "production",
    ownership: "Team of 4 · I built the backend",
    stack: ["Next.js"],
    metric: { value: "Adopted 2023", label: "by PSG College of Technology", scope: "Team project" },
    link: { href: "https://yamaward.psgtech.ac.in", label: "yamaward.psgtech.ac.in" },
    depth: "short",
    sections: [
      {
        heading: "What it is",
        body: [
          "The institution uses it to collect alumni information and achievements, process submissions and support the award evaluation. I worked on the backend in Next.js as one of four developers. It was my first software built for real institutional use rather than a classroom demo.",
        ],
      },
    ],
  },
  {
    slug: "psg-memory-game",
    name: "Memoria",
    problem: "Doctors at PSG Hospitals needed a simple way to check the memory of patients being treated for schizophrenia. We built them a game for it.",
    tags: ["Healthcare", "Unity · C#", "Team of 3"],
    title: "Memoria: a memory assessment game for PSG Hospitals",
    kicker: "PSG Hospitals · Second year of college",
    summary:
      "Memoria is a tile-matching memory game that doctors at PSG Hospitals asked for, to check the memory of patients being treated for schizophrenia. Our team of three classmates built it in Unity, it was used with patients, and we shipped the changes the doctors asked for.",
    status: "team",
    ownership: "Team of 3 classmates · built in Unity with C#",
    outcome: { value: "Used with patients", label: "at PSG Hospitals, then updated for the doctors", scope: "Team of 3 · second year of college" },
    stack: ["Unity", "C#"],
    depth: "short",
    sections: [
      {
        heading: "The problem",
        body: [
          "The doctors wanted a short, repeatable way to check a patient's memory, something a patient could sit down with rather than a form to fill in. They described the game they had in mind, and we built it to their brief.",
        ],
      },
      {
        heading: "How it works",
        body: [
          "Nine tiles sit in a 3 × 3 grid. During a timed round the tiles flip one at a time in a random order, each revealing a shape. When the timer runs out, the game shows a shape and the patient picks the tile it was hiding behind.",
        ],
      },
      {
        heading: "What happened next",
        body: [
          "The game was used with patients. After seeing it in use, the doctors asked for changes, and we made them and handed back an updated version.",
          "It was my first time building for someone whose problem was real rather than a class assignment. Listening to the doctors, and then changing what we had built once they had used it, is how I still like to work.",
        ],
      },
    ],
  },
  {
    slug: "fall-detection",
    name: "Fall detection",
    problem: "A fall at home shouldn’t go unnoticed. A small camera model that spots one and texts a caregiver.",
    tags: ["Edge AI", "Human-centred", "Team prototype"],
    title: "Real-time fall detection",
    kicker: "Final year project · Edge AI",
    summary:
      "A team prototype that spots falls indoors from a camera and texts a caregiver. We made the model smaller on purpose.",
    status: "prototype",
    ownership: "Team project · prototype",
    stack: ["YOLO nano", "Python", "Twilio"],
    metric: { value: "Outstanding Presentation", label: "award, final year project", scope: "Team prototype, not clinically validated" },
    depth: "short",
    sections: [
      {
        heading: "What I did",
        body: [
          "I benchmarked lightweight YOLO nano models and helped remove the highest-resolution prediction branch, which cut computation for our close-range indoor use case. I worked on confidence thresholds and frame-based verification to avoid false alarms, integrated Twilio SMS alerts, and designed parts of the camera-to-caregiver pipeline for an embedded prototype.",
          "The lesson: the best model is the one that fits the deployment. It's a prototype, not a medical device.",
        ],
      },
    ],
  },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
