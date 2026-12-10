import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import robots from "@/app/robots";
import { projects } from "@/content/projects";
import { site } from "@/content/site";

describe("sitemap and robots", () => {
  it("lists every page and every case study on the site's own domain", () => {
    const urls = sitemap().map((u) => u.url);
    expect(urls).toContain(`${site.url}/`);
    expect(urls).toContain(`${site.url}/dive/`);
    for (const p of projects) expect(urls).toContain(`${site.url}/work/${p.slug}/`);
    expect(new Set(urls).size).toBe(urls.length);
  });
  it("points crawlers at the sitemap and away from the old redirect pages", () => {
    const r = robots();
    expect(r.sitemap).toBe(`${site.url}/sitemap.xml`);
    expect(JSON.stringify(r.rules)).toContain("/read/");
  });
});
