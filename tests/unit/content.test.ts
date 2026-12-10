import { describe, expect, it, vi } from "vitest";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

describe("content", () => {
  it("is valid as committed", async () => {
    const { validateContent } = await import("@/content/validate");
    expect(validateContent()).toEqual([]);
  });

  it("assertContent passes quietly when valid and throws a readable list when not", async () => {
    const { assertContent } = await import("@/content/validate");
    expect(() => assertContent()).not.toThrow();
    const empty = mkdtempSync(join(tmpdir(), "pub-"));
    expect(() => assertContent(empty)).toThrow(/Content check failed:[\s\S]*employer\.logo: file public\/media\/citi\.svg is missing/);
  });

  it("isWork splits industry work from projects", async () => {
    const { isWork, workSlugs } = await import("@/content/site");
    expect(isWork(workSlugs[0])).toBe(true);
    expect(isWork("bottlemoodi")).toBe(false);
  });

  it("getProject finds by slug", async () => {
    const { getProject, projects } = await import("@/content/projects");
    expect(getProject(projects[0].slug)).toBe(projects[0]);
    expect(getProject("nope")).toBeUndefined();
  });
});

// Each mistake someone could make while editing is caught with a message that says where.
describe("validateContent catches mistakes", () => {
  async function withBroken(mutate: (m: Record<string, any>) => void) {
    vi.resetModules();
    const site = await import("@/content/site");
    const projects = await import("@/content/projects");
    const darkroom = await import("@/content/darkroom");
    const snapshot = JSON.parse(JSON.stringify({ site: site.site, hero: site.hero, about: site.about, howIWork: site.howIWork, stack: site.stack, timeline: site.timeline, awards: site.awards, lenses: site.lenses, depths: site.depths, readNav: site.readNav, rooms: site.rooms, projects: projects.projects, frames: darkroom.frames, workSlugs: site.workSlugs }));
    mutate({ ...site, projects: projects.projects, frames: darkroom.frames });
    const { validateContent } = await import("@/content/validate");
    const pub = mkdtempSync(join(tmpdir(), "pub-"));
    mkdirSync(join(pub, "media")); writeFileSync(join(pub, "media", "citi.svg"), "<svg/>");
    const errors = validateContent(pub);
    // put everything back for the next case
    Object.assign(site.site, snapshot.site); Object.assign(site.hero, snapshot.hero); Object.assign(site.about, snapshot.about);
    for (const k of ["howIWork", "stack", "timeline", "awards", "lenses", "depths", "readNav", "rooms", "workSlugs"] as const) (site as any)[k].splice(0, Infinity, ...snapshot[k]);
    projects.projects.splice(0, Infinity, ...snapshot.projects); darkroom.frames.splice(0, Infinity, ...snapshot.frames);
    vi.resetModules();
    return errors.join("\n");
  }

  const cases: [string, (m: Record<string, any>) => void, RegExp][] = [
    ["empty name", (m) => { m.site.name = " "; }, /site\.name is empty/],
    ["http url", (m) => { m.site.url = "http://x.com"; }, /site\.url must start with https/],
    ["bad email", (m) => { m.site.email = "nope"; }, /not an email/],
    ["bad social", (m) => { m.site.links = { ...m.site.links, github: "github.com/x" }; }, /links\.github must be an https/],
    ["no employer since", (m) => { m.site.employer = { ...m.site.employer, since: "" }; }, /employer needs a name/],
    ["logo not a path", (m) => { m.site.employer = { ...m.site.employer, logo: "logo.svg" }; }, /logo must be a path/],
    ["logo size", (m) => { m.site.employer = { ...m.site.employer, logoWidth: 0 }; }, /logo size must be positive/],
    ["hero lines", (m) => { m.hero.lines = []; }, /hero\.lines/],
    ["hero words", (m) => { m.hero.words = []; }, /hero\.words needs/],
    ["hero duplicate", (m) => { m.hero.words = ["a", "a"]; }, /duplicate/],
    ["about name", (m) => { m.about.name = ""; }, /about needs a name/],
    ["about paragraph", (m) => { m.about.paragraphs = [{ lead: "", body: "x" }]; }, /about paragraph/],
    ["about fact", (m) => { m.about.facts = [{ label: "x", value: "" }]; }, /about fact/],
    ["two current hobbies", (m) => { m.about.hobbies = [{ label: "a", icon: "car", current: true }, { label: "b", icon: "car", current: true }]; }, /at most one hobby/],
    ["habit", (m) => { m.howIWork.push({ title: "", body: "", art: "sticky" }); }, /howIWork/],
    ["empty stack", (m) => { m.stack.splice(0); }, /stack is empty/],
    ["stack group", (m) => { m.stack.push({ area: "X", items: [] }); }, /group "X"/],
    ["timeline", (m) => { m.timeline.push({ when: "", title: "T", body: "b", tag: "t" }); }, /timeline entry "T"/],
    ["award", (m) => { m.awards.push({ title: "A", from: "", note: "" }); }, /award "A"/],
    ["duplicate slug", (m) => { m.projects.push({ ...m.projects[0] }); }, /share a slug/],
    ["slug shape", (m) => { m.projects.push({ ...m.projects[0], slug: "Bad Slug" }); }, /must be lowercase/],
    ["project field", (m) => { m.projects[0].summary = ""; }, /summary is empty/],
    ["project tags", (m) => { m.projects[0].tags = []; }, /needs tags/],
    ["project sections", (m) => { m.projects[0].sections = []; }, /needs sections/],
    ["project link", (m) => { m.projects[0].link = { href: "x", label: "" }; }, /link must be an https/],
    ["work slug", (m) => { m.workSlugs.push("ghost"); }, /workSlugs names "ghost"/],
    ["no all lens", (m) => { m.lenses.splice(0, Infinity, ...m.lenses.filter((l: any) => l.id !== "all")); }, /"all" lens is required/],
    ["lens label", (m) => { m.lenses[0].label = ""; }, /needs a label and a line/],
    ["lens missing", (m) => { m.lenses[0].order = m.lenses[0].order.slice(1); }, /is missing/],
    ["lens unknown", (m) => { m.lenses[0].order = [...m.lenses[0].order, "ghost"]; }, /unknown projects ghost/],
    ["lens twice", (m) => { m.lenses[0].order = [...m.lenses[0].order, m.lenses[0].order[0]]; }, /twice/],
    ["layer", (m) => { m.depths[0].title = ""; }, /layer 01 needs/],
    ["layer link", (m) => { m.depths[0].href = "/work/ghost/"; }, /layer 01 links to \/work\/ghost\//],
    ["item link", (m) => { m.depths[0].items[0].href = "/work/ghost/"; }, /links to \/work\/ghost\/, which isn't a case study/],
    ["nav", (m) => { m.readNav.push({ label: "X", href: "x" }); }, /navigation\.ts: "X"/],
    ["frame title", (m) => { m.frames.push({ src: null, title: "" }); }, /every frame needs a title/],
    ["frame src", (m) => { m.frames.push({ src: "photo.jpg", title: "P" }); }, /"P" src must be a path[\s\S]*"P": file publicphoto\.jpg is missing/],
  ];
  it.each(cases)("%s", async (_name, mutate, msg) => {
    expect(await withBroken(mutate)).toMatch(msg);
  });
});
