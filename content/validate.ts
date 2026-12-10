// Checks the content files before the site is built, so a typo shows up as a clear message instead of a
// broken page. app/layout.tsx calls assertContent(), which fails the build (and dev) when anything is off.
import { existsSync } from "node:fs";
import { join } from "node:path";
import { about, awards, depths, hero, howIWork, lenses, readNav, rooms, site, stack, timeline, workSlugs } from "./site";
import { projects } from "./projects";
import { frames } from "./darkroom";

const filled = (v: unknown) => typeof v === "string" && v.trim().length > 0;
const isUrl = (v: string) => /^https:\/\/[^\s]+$/.test(v);
const isPath = (v: string) => /^\/[^\s]*$/.test(v);

/** Returns a list of problems, or [] when everything is fine. publicDir lets tests point at a fixture folder. */
export function validateContent(publicDir = join(process.cwd(), "public")): string[] {
  const errors: string[] = [];
  const need = (ok: boolean, msg: string) => { if (!ok) errors.push(msg); };
  const asset = (src: string, where: string) => need(existsSync(join(publicDir, src)), `${where}: file public${src} is missing`);

  // profile
  for (const k of ["name", "role", "city", "description", "url"] as const) need(filled(site[k]), `profile.ts: site.${k} is empty`);
  need(isUrl(site.url), "profile.ts: site.url must start with https://");
  need(site.email === null || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(site.email), "profile.ts: site.email is not an email address");
  for (const [k, v] of Object.entries(site.links)) need(isUrl(v), `profile.ts: site.links.${k} must be an https:// link`);
  need(filled(site.employer.name) && filled(site.employer.since), "profile.ts: site.employer needs a name and a since date");
  need(isPath(site.employer.logo), "profile.ts: site.employer.logo must be a path like /media/logo.svg");
  asset(site.employer.logo, "profile.ts: site.employer.logo");
  need(site.employer.logoWidth > 0 && site.employer.logoHeight > 0, "profile.ts: site.employer logo size must be positive");

  need(hero.lines.length > 0 && hero.lines.every(filled), "profile.ts: hero.lines must be non-empty text");
  need(hero.words.length > 0 && hero.words.every(filled), "profile.ts: hero.words needs at least one word");
  need(new Set(hero.words).size === hero.words.length, "profile.ts: hero.words has a duplicate");

  need(filled(about.name) && filled(about.tagline), "profile.ts: about needs a name and a tagline");
  need(about.paragraphs.every((p) => filled(p.lead) && filled(p.body)), "profile.ts: every about paragraph needs a lead and a body");
  need(about.facts.every((f) => filled(f.label) && filled(f.value)), "profile.ts: every about fact needs a label and a value");
  need(about.hobbies.filter((h) => h.current).length <= 1, "profile.ts: mark at most one hobby as current");
  need(howIWork.every((w) => filled(w.title) && filled(w.body)), "profile.ts: every howIWork entry needs a title and a body");

  // stack, experience, awards
  need(stack.length > 0, "stack.ts: the stack is empty");
  for (const g of stack) need(filled(g.area) && g.items.length > 0 && g.items.every((i) => filled(i.name)), `stack.ts: group "${g.area}" needs a name and at least one item`);
  for (const t of timeline) need(filled(t.when) && filled(t.title) && filled(t.body) && filled(t.tag), `experience.ts: timeline entry "${t.title}" has an empty field`);
  for (const a of awards) need(filled(a.title) && filled(a.from), `experience.ts: award "${a.title}" needs a title and who gave it`);

  // projects
  const slugs = projects.map((p) => p.slug);
  need(new Set(slugs).size === slugs.length, "projects.ts: two projects share a slug");
  for (const p of projects) {
    need(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.slug), `projects.ts: slug "${p.slug}" must be lowercase words joined by hyphens`);
    for (const k of ["name", "problem", "title", "kicker", "summary", "ownership"] as const) need(filled(p[k]), `projects.ts: ${p.slug}.${k} is empty`);
    need(p.tags.length > 0 && p.stack.length > 0, `projects.ts: ${p.slug} needs tags and a stack`);
    need(p.sections.length > 0 && p.sections.every((s) => filled(s.heading) && s.body.length > 0), `projects.ts: ${p.slug} needs sections with a heading and body`);
    if (p.link) need(isUrl(p.link.href) && filled(p.link.label), `projects.ts: ${p.slug}.link must be an https:// link with a label`);
  }
  for (const s of workSlugs) need(slugs.includes(s), `lenses.ts: workSlugs names "${s}", which isn't in projects.ts`);

  // lenses: each lists every project exactly once
  need(lenses.some((l) => l.id === "all"), 'lenses.ts: an "all" lens is required');
  for (const l of lenses) {
    need(filled(l.label) && filled(l.line), `lenses.ts: lens "${l.id}" needs a label and a line`);
    const missing = slugs.filter((s) => !l.order.includes(s));
    const unknown = l.order.filter((s) => !slugs.includes(s));
    need(missing.length === 0, `lenses.ts: lens "${l.id}" is missing ${missing.join(", ")}`);
    need(unknown.length === 0, `lenses.ts: lens "${l.id}" names unknown projects ${unknown.join(", ")}`);
    need(new Set(l.order).size === l.order.length, `lenses.ts: lens "${l.id}" lists a project twice`);
  }

  // the dive: links into case studies must exist
  const caseLink = (href: string) => slugs.includes(href.replace(/^\/work\/|\/$/g, ""));
  for (const d of depths) {
    need(filled(d.title) && filled(d.lede) && d.items.length > 0, `dive.ts: layer ${d.n} needs a title, lede and items`);
    if (d.href) need(caseLink(d.href), `dive.ts: layer ${d.n} links to ${d.href}, which isn't a case study`);
    for (const i of d.items) if (i.href) need(caseLink(i.href), `dive.ts: "${i.name}" links to ${i.href}, which isn't a case study`);
  }

  // navigation
  for (const n of [...readNav, ...rooms]) need(filled(n.label) && isPath(n.href), `navigation.ts: "${n.label}" needs a label and a site path`);

  // darkroom photos
  for (const f of frames) {
    need(filled(f.title), "darkroom.ts: every frame needs a title");
    if (f.src) { need(isPath(f.src), `darkroom.ts: "${f.title}" src must be a path like /darkroom/photo.jpg`); asset(f.src, `darkroom.ts: "${f.title}"`); }
  }
  return errors;
}

export function assertContent(publicDir?: string) {
  const errors = validateContent(publicDir);
  if (errors.length) throw new Error(`Content check failed:\n  - ${errors.join("\n  - ")}`);
}
