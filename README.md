# karthi.

Hey, I'm Karthick, a software engineer from India. This is the code behind my portfolio, **[karthicksubramanian.com](https://karthicksubramanian.com)**.

By day I build event-driven integrations and full-stack apps at Citi. Outside work I like taking systems apart to see how they really work, which is how this site ended up with two ways in:

- **Read mode** (`/`): the quick version. My work, projects, experience and a way to say hi.
- **The dive** (`/dive/`): the fun version. Open a laptop and scroll down through it, from the apps people use to the processor, the interconnect, the compute cores and finally the transistors. Every layer is a chapter of my work.

There are also a couple of rooms to wander into (a darkroom for my photos and a game room) and a few easter eggs if you like poking around. Hint: try the Konami code.

If something here makes you want to talk, the contact form on the site reaches me, or find me on [LinkedIn](https://www.linkedin.com/in/karthick-subramanian-/).

## Built with

Next.js (static export), React, TypeScript, plain CSS and a hand-built three.js scene. No templates and no UI kit. Everything you see is drawn in code, so the whole site is a few MB and loads fast on a phone.

## Running it

```
npm install
npm run dev     # http://localhost:3000
npm run build   # static site in out/
```

The contact form needs a Web3Forms key in `.env.local` (see `.env.example`). Without one, the form simply offers my email instead.

## Changing things

All the words, links and lists live in `content/`, so updating the site rarely means touching a component. If I get something wrong, the build stops and says which file and field to fix.

| To change | Edit | Notes |
|---|---|---|
| Name, role, location, bio line, email, LinkedIn / GitHub / X | `content/profile.ts` → `site` | `email: null` hides every email link. Links must be `https://`. |
| Current job (the "Currently shipping at" strip) | `content/profile.ts` → `site.employer` | Put the new logo in `public/media/` and set `logo`, `logoWidth`, `logoHeight`, `since`. The build checks the file exists. |
| The hero headline and its rotating last word | `content/profile.ts` → `hero` | `words[0]` is what screen readers and reduced motion see. |
| About: facts, paragraphs, hobbies, "Open to new roles" | `content/profile.ts` → `about` | Hobby `icon` is one of the drawn doodles: journal, film, chip, pencil, shuttle, car. Mark at most one `current: true`. |
| How I work | `content/profile.ts` → `howIWork` | `art`: sticky, label, board or doodle. |
| My stack card | `content/stack.ts` | Add `note: "learning"` for a small tag. |
| Experience timeline and awards | `content/experience.ts` | Newest first. |
| Case studies (cards and `/work/<slug>/` pages) | `content/projects.ts` | Add an object to `projects` (template below). Then add its `slug` to every lens in `content/lenses.ts` (the build tells you if you forget), and to `workSlugs` if it was a job rather than a personal or college project. |
| "Viewing as" lenses | `content/lenses.ts` | Each lens lists every project once, in the order it should appear. |
| The dive's five layers | `content/dive.ts` | Item links must point at an existing case study (`/work/<slug>/`). |
| Menus and footers | `content/navigation.ts` | |
| Darkroom photos | `content/darkroom.ts` | Put the file in `public/darkroom/` and set `src`. See "Photos" below. |
| Resume | drop `public/resume.pdf` | Resume links appear only when the file exists. |

Adding a project is one object in `content/projects.ts`; its page, card and sitemap entry come from it:

```ts
{
  slug: "my-project",                 // the URL: /work/my-project/
  name: "My project",                 // short name on cards
  problem: "One line: the problem, then what I did about it.",
  tags: ["Full stack", "Solo"],
  title: "My project, in a headline",
  kicker: "Product · Full stack",
  summary: "Two sentences for the top of the case study.",
  status: "prototype",                // production | prototype | research | team (badge, never colour alone)
  ownership: "Solo",                  // or "Team of 4, backend"
  period: "2026",
  stack: ["Next.js", "Postgres"],
  metric: { value: "120 ms", label: "p95 latency", scope: "Local test, simulated load" }, // optional; keep the real scope
  link: { href: "https://example.com", label: "example.com" },                         // optional
  depth: "short",                     // "full" adds the results and next-steps blocks
  sections: [{ heading: "What I did", body: ["A paragraph."] }],
}
```

## Tests

```
npm test                 # unit tests (Vitest)
npm run test:coverage    # with coverage
npm run build && npm run test:e2e   # browser tests (Playwright, desktop + phone + reduced motion)
npm run check            # all of it
```

## Deploying

It's a static site, so it deploys to Vercel as is: import the repo, add `NEXT_PUBLIC_WEB3FORMS_KEY` (and optionally `GITHUB_TOKEN`, used for the commit log in the footer), and point the domain at it.

## A note on honesty

Every number on the site keeps the conditions it was measured under, and team work, solo work and prototypes are labelled as what they are. Status never relies on colour alone.
