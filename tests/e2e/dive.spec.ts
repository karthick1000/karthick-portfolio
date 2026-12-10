import { expect, test } from "@playwright/test";
import { isPhone, skipLid, watch } from "./helpers";
import { depths, rooms } from "../../content/site";

// Smoke tests for the parts unit tests can't reach: the three.js dive, the laptop's screen games and the canvases.

test("the laptop starts shut; any key opens it and the dive begins", async ({ page }) => {
  const w = watch(page);
  await page.goto("/dive/");
  const dive = page.locator("#dive");
  if (await page.evaluate(() => matchMedia("(prefers-reduced-motion: reduce)").matches)) {
    // reduced motion skips the lid: a still render, straight in
    await expect(dive).toHaveAttribute("data-gate", "off");
    return w.check();
  }
  await expect(dive).toHaveAttribute("data-gate", "closed");
  await expect(page.locator(".lid-open")).toHaveAttribute("aria-label", /Click anywhere/, { timeout: 20_000 });
  await page.keyboard.press("Enter");
  await expect(dive).toHaveAttribute("data-gate", "off", { timeout: 15_000 });
  w.check();
});

test("the section rail jumps between layers", async ({ page }) => {
  test.skip(isPhone(page), "the rail is a desktop control");
  await skipLid(page);
  await page.goto("/dive/");
  const rail = page.getByRole("navigation", { name: "Sections" });
  await rail.getByRole("button", { name: depths[2].nav }).click();
  await expect(rail.getByRole("button", { name: depths[2].nav })).toHaveAttribute("aria-current", "step", { timeout: 10_000 });
  for (const r of rooms) await expect(rail.getByRole("link", { name: r.label })).toHaveAttribute("href", r.href);
});

test("a case study opened from the dive leads back to the same layer", async ({ page }) => {
  await skipLid(page);
  await page.goto("/dive/#d-03");
  const link = page.locator("#d-03 .hud-open");
  await link.scrollIntoViewIfNeeded();
  await link.click();
  await expect(page).toHaveURL(/\/work\//);
  const back = page.getByRole("link", { name: /Back to the dive/ }).first();
  await expect(back).toHaveAttribute("href", "/dive/#d-03");
});

test("phones: the terminal menu lists the sections and rooms", async ({ page }) => {
  test.skip(!isPhone(page), "phone layout only");
  await skipLid(page);
  await page.goto("/dive/");
  await page.getByRole("button", { name: "Menu" }).click();
  const menu = page.locator("#hud-menu");
  await expect(menu).toContainText("karthi@dive:~$ ls");
  for (const r of rooms) await expect(menu.getByRole("link", { name: r.label })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Menu" })).toHaveAttribute("aria-expanded", "false");
  await expect(page.getByRole("button", { name: "Menu" })).toBeFocused();
  await page.getByRole("button", { name: "Menu" }).click();
  await page.locator("#d-intro h1").click();
  await expect(menu).toBeHidden();
});

test("the laptop's games open from the keyboard and close with Escape", async ({ page }) => {
  test.skip(isPhone(page), "keyboard route");
  const w = watch(page);
  await skipLid(page);
  await page.goto("/dive/");
  await expect(page.locator("#dive")).toHaveAttribute("data-gate", "off");
  await page.getByRole("button", { name: "Play on the laptop" }).focus();
  await page.keyboard.press("Enter");
  const dive = page.locator("#dive");
  await expect(dive).toHaveAttribute("data-arcade", /open|playing/, { timeout: 15_000 });
  await page.keyboard.press("Enter"); // start the first game
  await page.waitForTimeout(600);
  // Esc backs out one level at a time: game → menu → closed
  await expect(async () => {
    await page.keyboard.press("Escape");
    await expect(dive).toHaveAttribute("data-arcade", "closed", { timeout: 1000 });
  }).toPass({ timeout: 15_000 });
  w.check();
});

for (const r of rooms) {
  test(`${r.label} loads and responds to the keyboard`, async ({ page }) => {
    const w = watch(page);
    await page.goto(r.href);
    await expect(page.getByText(`Side room · ${r.label}`)).toBeAttached();
    // keys only work once the page has hydrated: press until it answers (one step is enough to prove it)
    const moved = r.href.includes("darkroom")
      ? () => expect(page.locator(".cam-osd-top")).not.toContainText("01/", { timeout: 500 })
      : () => expect(page.getByRole("button", { name: /Slot 01/ })).not.toHaveAttribute("aria-current", "true", { timeout: 500 });
    await expect(async () => { await page.keyboard.press("ArrowRight"); await moved(); }).toPass({ timeout: 10_000 });
    w.check();
  });
}

test("every page loads without errors", async ({ page }) => {
  const w = watch(page);
  for (const path of ["/", "/dive/", "/work/citi-event-driven/", "/work/aegisml/", "/work/bottlemoodi/", "/darkroom/", "/game-room/", "/read/"]) {
    await page.goto(path);
    await expect(page.locator("main, #main").first()).toBeAttached();
  }
  w.check();
});

test("an unknown address shows the not-found page", async ({ page }) => {
  const res = await page.goto("/nope/");
  expect(res?.status()).toBe(404);
  await expect(page.getByRole("link").first()).toBeVisible();
});

test("on a slow machine the boot log runs, ends on ready, and hands over to the shut laptop", async ({ page, context }, info) => {
  test.skip(info.project.name === "reduced-motion", "reduced motion has no lid intro or loader");
  const cdp = await context.newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 6 });
  await page.goto("/dive/");
  const boot = page.locator(".boot");
  await expect(boot).toBeVisible({ timeout: 8000 });
  await expect(boot).toHaveAttribute("role", "status");
  await expect(page.locator(".boot-ready")).toBeVisible({ timeout: 12000 });
  await expect(boot).toBeHidden({ timeout: 4000 });
  await expect(page.locator(".lid-intro")).toHaveAttribute("data-ready", "true");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
