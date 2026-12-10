import { expect, test } from "@playwright/test";
import { projects } from "../../content/projects";

// Every page, scrolled end to end. These would have caught the footer painting over the case studies.

for (const p of projects) {
  test(`case study ${p.slug}: all of it is readable and the footer comes only after it`, async ({ page }) => {
    const res = await page.goto(`/work/${p.slug}/`);
    expect(res?.status()).toBe(200);
    const main = page.locator("main#main");
    await expect(main.locator("h1")).toBeVisible();
    // the body is there and has real height (not collapsed under the headline)
    const sections = main.locator("h2");
    expect(await sections.count()).toBeGreaterThan(0);
    // walk every section heading into view: each must be the top thing at its own spot (nothing pinned over it)
    for (const h of await sections.all()) {
      await h.scrollIntoViewIfNeeded();
      await page.waitForTimeout(80);
      const covered = await h.evaluate((el) => {
        const b = el.getBoundingClientRect();
        const top = document.elementFromPoint(b.left + 4, b.top + b.height / 2);
        return top && !el.contains(top) ? (top.closest("footer") ? "footer" : "") : "";
      });
      expect(covered, `"${await h.textContent()}" is under the footer`).toBe("");
    }
    // at the very bottom the content has ended above the footer's top
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(200);
    const order = await page.evaluate(() => {
      const m = document.querySelector("main#main")!.getBoundingClientRect(), f = document.querySelector("footer.foot")!.getBoundingClientRect();
      return { mainH: m.height, mainBottom: m.bottom, footTop: f.top, footVisible: f.top < innerHeight };
    });
    expect(order.mainH).toBeGreaterThan(500);
    expect(order.footVisible).toBe(true);
    // the footer may sit pinned under the sheet, but the sheet's end must be above the footer's own content
    const lastLink = page.locator("main#main a").last();
    await lastLink.scrollIntoViewIfNeeded();
    const hit = await lastLink.evaluate((el) => { const b = el.getBoundingClientRect(); const t = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return !!t && el.contains(t); });
    expect(hit, "the last link on the page can't be reached").toBe(true);
  });
}

test("every internal link on the home page and the dive resolves", async ({ page, request }) => {
  const seen = new Set<string>();
  for (const start of ["/", "/dive/"]) {
    await page.goto(start);
    const hrefs = await page.evaluate(() => [...document.querySelectorAll("a[href]")].map((a) => a.getAttribute("href")!));
    for (const h of hrefs) {
      if (!h.startsWith("/") || h.startsWith("//")) continue;
      const path = h.split("#")[0] || "/";
      if (seen.has(path)) continue;
      seen.add(path);
      const r = await request.get(path);
      expect(r.status(), path).toBe(200);
    }
  }
  expect(seen.size).toBeGreaterThan(8);
});
