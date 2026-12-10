import { expect, type Page } from "@playwright/test";

// Collects console errors and failed requests for the page; call check() at the end of a test.
export function watch(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("console", (m) => { if (m.type() === "error" && !/favicon|WebGL|GPU stall|GroupMarkerNotSet/i.test(m.text())) errors.push(`console: ${m.text()}`); });
  page.on("requestfailed", (r) => { if (!/web3forms|\?ping=/.test(r.url()) && r.failure()?.errorText !== "net::ERR_ABORTED") errors.push(`failed: ${r.url()}`); });
  return { check: () => expect(errors, errors.join("\n")).toEqual([]) };
}

export const isPhone = (page: Page) => (page.viewportSize()?.width ?? 1000) < 760;

// The dive starts with the laptop shut. Mark it as already opened so a test can go straight in.
export async function skipLid(page: Page) {
  await page.addInitScript(() => sessionStorage.setItem("kp-open", String(Date.now())));
}
