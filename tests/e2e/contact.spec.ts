import { expect, test } from "@playwright/test";
import { skipLid, watch } from "./helpers";

// Web3Forms is mocked: no message is ever sent from the tests.
test.beforeEach(async ({ page }) => {
  await page.route("https://api.web3forms.com/**", (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ success: true }) }));
});

test("read mode: write a note, sign it, send it", async ({ page }) => {
  const w = watch(page);
  const sent = page.waitForRequest("https://api.web3forms.com/submit");
  await page.goto("/#contact");
  await page.getByRole("link", { name: "Email me" }).click();
  const note = page.getByRole("dialog", { name: /Dear/ });
  await expect(note).toBeVisible();
  await expect(note.getByLabel("Your message")).toBeFocused();
  await note.getByRole("button", { name: /Fold it/ }).click();
  await expect(note.getByText("Write a little more")).toBeVisible();
  await note.getByLabel("Your message").fill("Testing the contact note end to end.");
  await note.getByLabel("Signed,").fill("Test Visitor");
  await note.getByLabel("Write back to").fill("visitor@example.com");
  await note.getByRole("button", { name: /Fold it/ }).click();
  const body = (await sent).postData() ?? "";
  expect(body).toContain("visitor@example.com");
  await expect(page.getByRole("status").filter({ hasText: "visitor@example.com" })).toBeVisible({ timeout: 5000 });
  await page.getByRole("button", { name: "Back to the page" }).click();
  await expect(note).toBeHidden();
  w.check();
});

test("a failed send offers a direct email instead", async ({ page }) => {
  await page.route("https://api.web3forms.com/**", (r) => r.fulfill({ status: 500, body: "{}" }));
  await page.goto("/#contact");
  await page.getByRole("link", { name: "Email me" }).click();
  await expect(page.getByLabel("Your message")).toBeFocused();
  await page.getByLabel("Your message").fill("Testing the failure path, please ignore.");
  await page.getByLabel("Signed,").fill("Test Visitor");
  await page.getByLabel("Write back to").fill("visitor@example.com");
  await page.getByRole("button", { name: /Fold it/ }).click();
  await expect(page.locator(".cn-fail")).toContainText("That didn't send");
  await expect(page.getByRole("link", { name: "email it to me directly" })).toHaveAttribute("href", /^mailto:/);
});

test("in the dive the note is a tablet mail app", async ({ page }) => {
  await skipLid(page);
  await page.goto("/dive/");
  // any mail link opens it (on phones "Talk to me" sits in the menu, so click the first one directly)
  await page.locator('a[href^="mailto:"]').first().evaluate((a: HTMLElement) => a.click());
  const app = page.getByRole("dialog", { name: "New message" });
  await expect(app).toBeVisible();
  await expect(app.getByLabel("From")).toBeFocused();
  await app.getByLabel("From").fill("Test Visitor");
  await app.getByLabel("Reply to").fill("visitor@example.com");
  await app.getByLabel("Your message").fill("Hello from the dive, a whole sentence.");
  await app.getByRole("button", { name: /Send/ }).click();
  await expect(page.getByRole("heading", { name: "Sent" })).toBeVisible({ timeout: 5000 });
});
