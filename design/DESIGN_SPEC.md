# Karthi — Portfolio Design Spec (v0.3, design phase)

Status: design only, nothing implemented.
Facts come from my own records; nothing here adds to them.

## 1. Decision: "Beneath", an immersive 3D portfolio
One continuous camera dive from a keycap you press, through switch → plate → PCB → silicon die. Each depth is a layer of your work, so the hardware theme carries your thesis ("I like knowing what's under the abstraction") and your direction (product → apps → distributed systems → AI infra → GPU).

v1 was deliberately safe and skim-first; you were right that it isn't top tier. v2 keeps v1's skimmability by putting all content in a DOM HUD over the scene and shipping v1's layout as READ MODE.

## 2. What the top-tier references actually do (checked 7 Dec 2026)
- **bricelab.dev** (Codrops write-up by the author): Blender + Cycles baked lighting; R3F; three.js WebGPU/TSL with WebGL2 fallback; projects as 120k-point particle shapes with morph/wave/burst transitions; mouse stirs an air-current field; 4 quality tiers from GPU name + auto-downgrade on stutter; shuffled point files so phones read a subset; initial download cut 8.8 MB → ~3 MB; Galaxy A54 at 50–60 fps.
- **cruce.info** (measured live): Vite + three.js; baked GLB assets + albedo/normal/ORM webp textures and layered ridge impostors (strong inference of a Blender bake workflow, not confirmed); project shown as a 1 MB particle form; mono HUD with project list, title card with leader line, cursor X/Y readout and local time; "hold to enter / keep space down"; ~3.8 MB total.
- **Warning:** the two loaders are near-identical (black grid, lime bar, giant % bottom-left). Use the recipe, not the skin.

## 3. World map
| Depth | Scene | Content (from KB) | Particle form |
|---|---|---|---|
| 00 Power on | Single keycap on black grid; boot log; voltage ramp 0 → 1.20 V | — | Keycap press |
| L1 Surface · Product | Moonlit keyboard landscape | Name/role; BottleMoodi (sole dev, live); Young Alumni Award portal (team of 4, adopted 2023) | Poster dissolving into dust |
| L2 Switch · Applications | Inside switch housing | Full-stack ownership at Citi; 2023 internship audit logging | Spring compressing |
| L3 Plate · Distributed systems | Steel plate as skyline | Event-driven Kafka integration (hours → seconds); Redis, read replicas, 10,000+ record migration | Streams between towers |
| L4 PCB · AI infrastructure | Copper traces at night | AegisML (4.95 → 5.29 req/s, local simulated); Samsung PRISM (97.82% acc / 95.31% F1, project dataset); Fall detection (team) | Requests routing, one gate trips the breaker |
| L5 Die · in progress | Macro die shot | GPU/CUDA learning; **Lab notebook** of papers you read + your notes; AWS MLE prep (not earned) | Transistor grid resolving |
| Side · Darkroom | Darkroom with safelight | Photography as a main passion: series, contact sheet, EXIF per frame, films (DaVinci Resolve). Your originals only | Aperture iris |
| Side · Save Points | Campfire at night | Story games: Ghost of Tsushima, Ghost of Yōtei, RDR2, GTA V, Elden Ring, The Witcher 3 | Embers rising |
| Side · Log + Contact | Trace drawing itself | Timeline, awards, contact | Trace |

HUD (always visible, real HTML): wordmark + role, depth list (current = ▪ + underline, not colour), title/lede/projects with status badges (solid = production, outlined = prototype, dashed = in progress), READ MODE, RESUME, TALK TO ME, depth readout, Chennai local time, quality tier.

## 4. Photography language (your addition)
Cursor = autofocus bracket that locks onto links/text ("AF-S · f/1.8 · OPEN"); depth of field racks focus as you descend; aperture-iris transitions; film grain + vignette; Darkroom room. Accessibility: cursor is decoration only, native focus rings kept.

## 4b. Darkroom (photography room)
- Views: **PRINT** (one large print on a paper border, ← → to advance, "FRAME 04 / 18"), **CONTACT SHEET** (grid of all frames), **FILMS** (your edited videos).
- Left: series list (your titles) + one or two lines in your words about what you look for.
- Right: EXIF readout per frame (camera, lens, aperture, shutter, ISO, optional place), read automatically from your files at build time; **GPS stripped before publishing**.
- Motion: each print "develops" in from blank paper over ~1.2 s. Safelight glow is atmosphere only; the current frame is marked by outline + number (not colour).
- Content rule: only your original photos; placeholders until you supply them. Export long edge ~2400 px, AVIF/WebP, lazy-loaded.

## 4c. Save Points (story games room)
- Six save slots in your order: Ghost of Tsushima, Ghost of Yōtei, Red Dead Redemption 2, Grand Theft Auto V, Elden Ring, The Witcher 3: Wild Hunt.
- Loading a slot shows: playtime, status, and "What stayed with me" — **your own words**, I won't write them.
- **Typography only:** no cover art, logos or screenshots (publisher IP). Optional later: your own photo-mode captures, your call on fair-use risk.
- Ambient form: embers rise from a campfire when a slot loads. ↑↓ / Enter / tap to pick.

## 4d. How games shape the whole site (not just one room)
- Depths are named as **chapters** (Chapter I · Surface …).
- **Continue:** returning visitors see "Continue from L3" on the loader (save state in localStorage); "New game" restarts the dive.
- **Photo mode** joins both passions: pause the world, free camera, set aperture/focus/grain, save a PNG frame. Desktop and phone.

## 5. Custom loader
Hold any key / click / touch to power on. The keycap physically depresses and its LED bar fills; progress shown as a voltage number (0.00 → 1.20 V) plus a real boot log of what's loading (GPU tier, die.glb, lightmaps, shaders, particles). Release at 1.20 V → camera dives through the keycap. "READ MODE" and "SOUND OFF" reachable during load. Returning visitors: skip with any key.

## 6. Every device
| Tier | Target | Settings |
|---|---|---|
| 4 | Desktop GPU | 120k particles, bloom, DOF, reflections, 60 fps |
| 3 | Laptop / new phone | 60k particles, reduced post, reflection baked once |
| 2 | Mid phone | 25k particles (prefix of shuffled file), no post, DPR cap ~1.5 |
| 1 | Weak / no WebGL | Pre-rendered video loops of the same scenes + same HUD |
| Read mode | Everyone, SEO, screen readers, no-JS | v1 editorial layout (appendix below) |

Input parity: scroll / swipe / ↑↓ / depth taps descend; mouse / finger / gyro stir particles; hold key / click / touch powers on. Respect prefers-reduced-motion (auto read mode or static frames).
Budgets: ≤ 3–4 MB before power-on; ≥ 50 fps on a mid-range Android; LCP of the HTML HUD < 2.5 s.

## 7. Pipeline and stack
- **Blender:** model keycap, switch, plate, PCB, die; Cycles light bake; export only camera-visible faces; glTF + Meshopt; KTX2 textures.
- **Particles:** sample project shapes into shuffled point files; GPU (GPGPU/TSL) morph between forms; cursor/touch/gyro force field.
- **Runtime:** Next.js App Router (read mode, case studies as MDX, OG images, SEO) + React Three Fiber + three.js WebGPU w/ WebGL2 fallback; GSAP or Theatre.js for camera choreography; detect-gpu for tiers; Howler for optional sound; Lenis only in read mode.
- **Effort (estimate):** 8–12 weeks part-time; the Blender learning curve is the main risk.

## 8. Build order (de-risked)
1. Read mode (v1 layout) + case studies — shippable in ~1–2 weeks.
2. Loader + L1 scene + HUD.
3. L2–L5 scenes and particle forms, one at a time.
4. Darkroom (when photos are ready), Save Points (when you write your lines), Lab notebook (when you list papers), Photo mode, sound, polish.

## 9. Open questions
0. Save Points: for each game, playtime, finished or not, and one line on what stayed with you. Photo series titles + 15–30 of your best frames.
1. Have you used Blender before? (Decides whether the 8–12 week estimate holds.)
2. Which papers go in the Lab notebook first (5–8)?
3. Photos/film for the Darkroom: ready now or later?
4. Citi case study: generalised diagram only — confirm what's public.
5. GenAI team metrics: leave out unless cleared.
6. TPM lens from v1: drop unless you add real program-ownership examples.

---

# Appendix: v1 "Keystroke" (superseded as the main experience, reused as READ MODE)

Status: design only, nothing implemented.
Facts come from my own records; nothing here adds to them.

---

## 1. Decision

**Build "Keystroke": a calm, editorial site whose one signature object is a mechanical keyboard.**
The keyboard is a shortcut layer and a story device, never a gate. Content is readable on first paint with zero interaction.

Narrative spine: **"Beneath the abstraction."** A keyboard is a stack (keycap → switch → plate → PCB → chip), and so is your direction (product → applications → distributed systems → AI infrastructure → GPU/hardware). The hardware theme becomes your thesis instead of decoration.

### Why not the original "monitor + keyboard, type to browse"
| Problem | Why it matters |
|---|---|
| Most-cloned 3D portfolio pattern | 3D desk → zoom into monitor → OS/terminal is a well-worn three.js tutorial genre (Henry Heffernan's and many clones). Reads as template, not you. |
| Recruiter skim | Screeners won't type. Name, role, proof must be visible without interaction. Typing-gated content is also invisible to search and link previews. |
| Mobile | No physical keyboard; LinkedIn/email links are often opened on phones → you'd build a second site. |
| Performance | Full desk scenes need multi-MB models and a loader before your name appears. |

Kept from it: the keyboard (hero), keyboard shortcuts, and one "monitor" moment (project card zooms into a bezel before opening the case study). A full desk scene can live later at `/playground` as a side project.

### Directions considered
- **A. Keystroke (chosen)** — editorial + 3D keyboard hero + lens keys + pinned horizontal project rail. ~3–4 weeks part-time (estimate).
- **B. Desk Setup** — your original idea, Bruno-Simon-level immersion. Biggest wow, worst skim/mobile/perf, ~6–10 weeks.
- **C. Signal Path** — whole site as one horizontal circuit board. Original and light (SVG), but whole-site sideways scroll is awkward on trackpads/phones. Its circuit-trace motif is reused as A's project-rail progress bar.

---

## 2. Reference takeaways (checked live, 7 Dec 2026)
- **harshagururaj.com** — Astro + Lenis; cream ground (#f7f3ec); Bricolage Grotesque / DM Sans with an *Instrument Serif italic* accent word; soft blurred colour fields; custom cursor using `mix-blend-mode: difference`. Calm comes from restraint.
- **Arnav Kumar (arnavkumardesign.vercel.app)** — Next.js, Inter on white, one personal metaphor ("Scroll to break" pool cue) where vertical scroll drives a sideways scene. One idea, executed fully.
- **Bruno Simon** — the portfolio *is* a game; works because craft is the product. Borrow playfulness in one corner, not the front door.

---

## 3. Information architecture

```
/                     Home (single page, sections below)
/work/[slug]          Case studies (MDX): citi-event-driven, aegisml, bottlemoodi, samsung-prism
/work/[slug] (short)  Short project pages: young-alumni-portal, fall-detection
/darkroom             Photography / film / sketches — only once you supply originals
/resume.pdf
/playground           (later, optional) experiments, maybe the full desk scene
```

Home sections, in order:
1. **Nav** — `karthi.` wordmark · Work `W` · Stack `S` · Log `L` · About `A` · Contact `C` · Resume `R`
2. **Hero** — eyebrow `SOFTWARE ENGINEER · CITI · CHENNAI`; H1 "I build software systems and explore the infrastructure *beneath* AI." (your alternative headline, one word changed to land the theme — revert if you prefer "behind"); lens-dependent sub-line; lens keys; CTAs "See selected work" + "Email me"; 3D keyboard right.
3. **Beneath the abstraction** (dark band) — pinned exploded-keyboard scroll moment, 5 labelled layers.
4. **Selected work** — pinned horizontal rail, 6 cards, order set by lens.
5. **Case study preview** — shows the template inside a monitor bezel.
6. **Log** — `git log --me` timeline, newest first; early robot + smart mirror as "initial commit".
7. **Recognition** — 6 award keycaps.
8. **Spec sheet (About)** + **Darkroom teaser** (hidden until content exists).
9. **Contact** — dark band, "Building something that has to stay up? Let's talk." Copy-email, LinkedIn, GitHub.

### Project priority (from your KB, §16)
| # | Project | Card metric (scope always shown) | Status badge | Page |
|---|---|---|---|---|
| 1 | Citi event-driven integration (Kafka) | Hours → seconds · workflow processing time | Production | Full case study (generalised, no internal names) |
| 2 | AegisML inference gateway | 4.95 → 5.29 req/s · adaptive routing, local simulated backends | Prototype | Full case study + interactive diagram |
| 3 | BottleMoodi | Live at bottlemoodi.com · sole developer | Production | Full case study |
| 4 | Samsung PRISM | 97.82% acc · 95.31% F1 · on project dataset | Prototype/R&D | Full case study (confirm details first) |
| 5 | Young Alumni Award portal | Adopted by PSG Tech, 2023 · team of 4, backend | Production | Short page |
| 6 | Real-time fall detection | Outstanding Presentation Award · team prototype | Prototype | Short page |

Not on the landing page: GenAI platform team metrics (needs disclosure check, team-level only), Devin/agentic SDLC (mention inside Citi case study as exploration, no numbers), Venmurasu & Memoria Tiles (Log only), BottleMoodi 10k+ users (unverified), AWS cert (in progress only).

### Lens keys (role-agnostic solution)
`ALL · SWE · FDE · ML · TPM` — sets `?lens=` in the URL so each application gets a tailored link from one site. Lens changes: hero sub-line, rail order, which case-study section is expanded first. It never hides projects.

| Lens | Sub-line (draft, from KB facts only) | Rail order |
|---|---|---|
| ALL | Software engineer at Citi. I design event-driven integrations, ship full-stack products, and I am building toward ML systems infrastructure. | Citi, Aegis, BottleMoodi, PRISM, YAM, Fall |
| SWE | Full-stack and distributed systems: Kafka integrations, Redis caching and read replicas, React and Spring Boot at Citi. | Citi, BottleMoodi, Aegis, YAM, PRISM, Fall |
| FDE | I turn an idea into a running product: sole developer of BottleMoodi, wired to payments, shipping and email providers. | BottleMoodi, Citi, YAM, Aegis, Fall, PRISM |
| ML | From benchmarking YOLO models at Samsung PRISM to AegisML, an inference gateway I built to learn how models are served. | Aegis, PRISM, Fall, Citi, BottleMoodi, YAM |
| TPM | I take work from problem to leadership demo: an event-driven rollout at Citi, a product launch, a four-person team build. | Citi, BottleMoodi, YAM, Aegis, PRISM, Fall |

Honest note: TPM has the thinnest evidence in your KB (no program/roadmap ownership listed). Keep the lens only if you can add real coordination examples; otherwise drop it and let FDE carry the "owns the whole problem" story.

### Case study template (9 sections, from KB §16)
Problem → Why it mattered → My role (solo vs team stated explicitly) → Architecture (interactive diagram) → Decisions → Trade-offs → Results (each metric with its test conditions) → What I learned → Next (labelled "not implemented").
AegisML results never merged across runs; the 38.17% failure-rate run is shown as a limitation/learning.

---

## 4. Interaction & motion spec
| Element | Desktop | Mobile / reduced motion |
|---|---|---|
| Cursor | 14px dot, `mix-blend-mode: difference`, lerp-follow; grows to ~84px behind headings/links, 64px with "Open" label on cards | Hidden on touch; native cursor if reduced motion |
| Smooth scroll | Lenis (lerp ~0.1) | Off on touch & reduced motion |
| 3D keyboard | R3F, ~61 instanced rounded-box keys (no GLB). Physical key → 3D key press (spring). Typing "hire", "resume", "ml" → small easter eggs. Idle: slow float. Loads after first paint / on idle. | Static render image, slight gyro tilt; no WebGL |
| Shortcuts | W S L A C R jump; `?` opens shortcut sheet; `←/→` move rail. Ignored while typing in inputs. | n/a |
| Stack explode | Section pinned ~300vh, ScrollTrigger scrub: keycap lifts, layers separate, labels fade in; label click → jumps to rail card | No pin; layers slide in on enter |
| Project rail | Pinned, vertical scroll → horizontal translate; circuit-trace progress bar with travelling pulse + "02 / 06" text counter | Native swipe, `scroll-snap-type: x mandatory`, no scroll-jacking |
| Card → case study | Card scales into a monitor bezel (~350ms), bezel expands to full page (~450ms) — View Transitions API / Motion `layoutId` | Slide-up sheet |
| Text reveal | Line-mask rise, 600ms, `expo.out`, 60ms stagger, once only | Fade only / none |
| Page transitions | Fade + 24px rise, 400–600ms | Instant |

Global: honour `prefers-reduced-motion` everywhere; no animation longer than ~800ms; nothing loops in peripheral vision except the keyboard's idle float.

---

## 5. Visual system
- **Ground** `#F3F2EE` warm off-white · **Ink** `#141518` · **Muted** `#5B5E66` (≈6:1 on ground) · **Accent** `#C2410C` burnt orange (text-safe on ground) / `#FF8A4C` on dark.
- **Type**: Space Grotesk (display/UI) · JetBrains Mono (labels, metrics, keycaps) · Instrument Serif italic for one accent word per heading, max.
- **Keycap component** = the design system's core shape: 1px border, 3–5px bottom border (unpressed); pressed = 1.5px bottom + 3px translateY + inverted fill + "ON" text.
- **Colour vision deficiency rule** (from your KB): no state or category is conveyed by colour alone. Production = solid badge; Prototype = outlined badge; In-progress = dashed outline + "IN PROGRESS"; selected = pressed shape + "ON" + `aria-pressed`.
- Avoid (from your KB): neon gradients, floating tech logos, glassmorphism, skill bars, fake testimonials, repetitive card grids.

---

## 6. Stack
**Next.js (App Router), statically exported, on Vercel.** Over plain React/Vite because you need real URLs per case study, OG images for LinkedIn previews, MDX content, `next/font`, image optimisation and SEO — all built in. You already ship Next.js (BottleMoodi, YAM portal).

| Concern | Choice |
|---|---|
| Scroll timelines, pinning, rail | GSAP + ScrollTrigger (free incl. plugins) via `@gsap/react` `useGSAP` |
| Smooth scroll | Lenis (synced to ScrollTrigger) |
| 3D keyboard | three + @react-three/fiber + @react-three/drei (`RoundedBox`, `Instances`), `next/dynamic` with `ssr:false` |
| Component motion / shared-element | Motion (`motion/react`) or View Transitions API |
| Styling | Tailwind CSS with tokens from §5 |
| Content | MDX case studies with frontmatter (title, status, role, metrics[{value, scope}], lensWeights) |
| Diagrams | Hand-built SVG/React components (interactive AegisML + generalised Kafka diagram) |
| Analytics | Vercel Analytics or Plausible (cookie-free) |

Performance budget: LCP < 2.5s on mid-range mobile; hero text is SSR HTML; initial JS for first paint kept small, 3D chunk lazy; no model files; Lighthouse a11y ≥ 95.

---

## 7. Open questions for you
1. Headline: keep "beneath AI" or your original "behind artificial intelligence"?
2. TPM lens: do you have real coordination/program examples, or drop it?
3. Citi case study: what can be shown publicly (generalised diagram only?) — confirm before writing.
4. GenAI team metrics: approved for public use? Default is to leave them out.
5. Photos/sketches for Darkroom — ready, or launch without it?
6. Domain: KarthickSubramanian.com (folder name) — confirmed?

## 8. Next step after you approve
Hi-fi visual pass on the hero, stack-explode and rail (the three moments that sell the site), then scaffold Next.js in this folder.
