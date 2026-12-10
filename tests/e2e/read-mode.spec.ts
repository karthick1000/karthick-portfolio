import { expect, test } from "@playwright/test";
import { isPhone, watch } from "./helpers";
import { hero, lenses, readNav, stack } from "../../content/site";
import { projects } from "../../content/projects";

test("home page renders the hero, every section and no errors", async ({ page }) => {
  const w = watch(page);
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(hero.lines[0]);
  for (const id of ["work", "projects", "log", "how", "recognition", "about", "contact"]) await expect(page.locator(`#${id}`)).toBeAttached();
  await page.locator("footer").scrollIntoViewIfNeeded();
  await expect(page.locator("footer canvas").first()).toBeAttached();
  w.check();
});

test("the lens re-orders the work and is kept in the URL", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("group", { name: "View my work as" }).getByRole("button", { name: "ML" }).click();
  await expect(page).toHaveURL(/\?lens=ml/);
  const ml = lenses.find((l) => l.id === "ml")!;
  await expect(page.locator("p.hero-line")).toHaveText(ml.line);
  const firstProject = projects.find((p) => p.slug === ml.order.find((s) => !["citi-event-driven", "ai-engineering-workflow", "samsung-prism"].includes(s)))!;
  await expect(page.locator("#projects .card h3").first()).toHaveText(firstProject.name);
  await page.reload();
  await expect(page.locator("p.hero-line")).toHaveText(ml.line);
});

test("a case study opens from a card and Back returns to read mode", async ({ page }) => {
  const w = watch(page);
  await page.goto("/");
  const card = page.locator("#work .card").first();
  await card.scrollIntoViewIfNeeded();
  const href = await card.getAttribute("href");
  await card.click();
  await expect(page).toHaveURL(new RegExp(href!.replace(/\//g, "\\/") + "$"));
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.getByRole("link", { name: /All work/ }).first().click();
  await expect(page).toHaveURL(/\/(#work)?$/);
  w.check();
});

test("my stack opens as a card without moving the page, and closes on Esc", async ({ page }) => {
  await page.goto("/#about");
  const stamp = page.getByRole("button", { name: /my stack/ });
  await stamp.scrollIntoViewIfNeeded();
  const before = await page.evaluate(() => document.documentElement.scrollHeight);
  await stamp.click();
  const sheet = page.getByRole("dialog", { name: "My stack" });
  await expect(sheet).toBeVisible();
  await expect(sheet.locator("li")).toHaveCount(stack.reduce((n, g) => n + g.items.length, 0));
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(before);
  if (isPhone(page)) {
    // a modal sheet: the dot cursor steps aside so the pointer is never hidden under it
    expect(await page.evaluate(() => !!document.querySelector("dialog:modal"))).toBe(true);
  }
  await page.keyboard.press("Escape");
  await expect(sheet).toBeHidden();
  await expect(stamp).toBeFocused();
});

test("phones get a menu with every section", async ({ page }) => {
  test.skip(!isPhone(page), "phone layout only");
  await page.goto("/");
  await page.getByRole("button", { name: "Menu" }).click();
  const menu = page.locator("#nav-menu");
  for (const n of readNav) await expect(menu.getByRole("link", { name: n.label })).toBeVisible();
  await menu.getByRole("link", { name: "About" }).click();
  await expect(menu).toHaveAttribute("data-open", "false");
  await expect(page).toHaveURL(/#about$/);
  await expect(page.locator("#about")).toBeInViewport();
});

test("the dot cursor hides whenever a modal popup is open", async ({ page }) => {
  test.skip(isPhone(page), "fine pointers only");
  await page.setViewportSize({ width: 700, height: 800 });
  await page.goto("/");
  const motion = await page.evaluate(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
  test.skip(motion, "reduced motion keeps the native cursor");
  await expect(page.locator("html")).toHaveClass(/dot-cursor/);
  await page.mouse.move(200, 200);
  const cursor = page.locator(".cursor i"); // the dot itself (its wrapper has no size)
  await expect(cursor).toBeVisible();
  await page.getByRole("button", { name: /my stack/ }).click();
  await expect(cursor).toBeHidden();
  await page.keyboard.press("Escape");
  await page.mouse.move(260, 240);
  await expect(cursor).toBeVisible();
});

test("clicking the laptop drawn in the footer opens a git log of public commits", async ({ page }) => {
  await page.goto("/");
  const btn = page.getByRole("button", { name: /git log/ });
  // the footer is revealed from under the page, so go right to the bottom
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  // click where the laptop is actually drawn (the left of the signal canvas), not just "the button"
  let laptop = { x: 0, y: 0 };
  await expect(async () => {
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    const cv = (await page.locator(".foot-signal").first().boundingBox())!;
    laptop = { x: cv.x + cv.height * 0.34, y: cv.y + cv.height * 0.5 };
    expect(await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.className, laptop)).toContain("foot-log-btn");
  }).toPass({ timeout: 8000 });
  await page.mouse.click(laptop.x, laptop.y);
  const term = page.getByRole("dialog", { name: /git log --oneline/ });
  await expect(term).toBeVisible();
  await expect(term.getByRole("link", { name: /github.com\/karthick1000/ })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(term).toBeHidden();
  await expect(btn).toBeFocused();
});

test("the layer-stack easter egg's link can be hovered and clicked, and goes to the dive", async ({ page }, info) => {
  test.skip(info.project.name === "phone", "the hero stack is a desktop toy");
  await page.goto("/");
  const stack = page.locator(".stack svg");
  test.skip(!(await stack.isVisible()), "stack hidden at this size");
  for (let i = 0; i < 5; i++) await stack.click();
  const link = page.locator(".egg-toast").getByRole("link", { name: "Take the dive →" });
  await link.hover();
  await page.waitForTimeout(7500); // longer than its lifetime: hovering holds it
  await expect(link).toBeVisible();
  await link.click();
  await expect(page).toHaveURL(/\/dive\/$/);
});

test("jumping to a section lands its heading just under the header, not below a gap", async ({ page }) => {
  await page.goto("/");
  await page.addStyleTag({ content: "html { scroll-behavior: auto !important; }" });
  for (const id of ["work", "projects", "log", "how", "recognition", "about", "contact"]) {
    await page.evaluate((id) => { location.hash = ""; location.hash = id; }, id);
    await expect(async () => {
      const top = await page.evaluate((id) => document.getElementById(id)!.firstElementChild!.getBoundingClientRect().top, id);
      expect(top, `#${id}`).toBeGreaterThanOrEqual(60);
      expect(top, `#${id}`).toBeLessThan(140);
    }).toPass({ timeout: 4000 });
  }
});
