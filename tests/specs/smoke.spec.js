// The manual check from CLAUDE.md, automated: pick a colour on two cards, add both, remove one,
// add a note, send, then start a new order. Plus each send path once.
const { test } = require("@playwright/test");
const { openApp, addItem, cartRows, expect } = require("./helpers");

test("add two, remove one, note, send by clipboard, start new order", async ({ page }) => {
  await openApp(page);
  await expect(page.locator("#sendBtn")).toBeDisabled();

  await addItem(page, "Dragon", "Red");
  await addItem(page, "Shark", "Blue");
  await expect(cartRows(page)).toHaveCount(2);

  await page.getByRole("button", { name: "Remove Dragon (Red)" }).click();
  await expect(cartRows(page)).toHaveCount(1);
  await expect(cartRows(page).first()).toContainText("Shark");

  await page.locator("#note").fill("  need it by Saturday!  ");
  await page.locator("#sendBtn").click();
  await expect(page.locator("#toast")).toContainText("Copied!");

  const text = (await page.evaluate(() => window.__sent.clipboard))[0];
  expect(text).toBe("Hi Mimi! Here's my 3D print order:\n\n• Shark (Blue)\n\nNote: need it by Saturday!");

  await page.getByRole("button", { name: "Start New Order" }).click();
  await expect(cartRows(page)).toHaveCount(0);
  await expect(page.locator("#cartEmpty")).toBeVisible();
  await expect(page.locator("#note")).toHaveValue("");
  await expect(page.locator("#sendBtn")).toBeDisabled();
});

test("share sheet path: success shows toast and Start New Order", async ({ page }) => {
  await openApp(page, { share: "resolve" });
  await addItem(page, "Robot", "Silver");
  await page.locator("#sendBtn").click();
  await expect(page.locator("#toast")).toContainText("Order sent!");
  await expect(page.getByRole("button", { name: "Start New Order" })).toBeVisible();
  expect(await page.evaluate(() => window.__sent.share.length)).toBe(1);
});

test("share sheet cancel keeps everything and sends nothing else", async ({ page }) => {
  await openApp(page, { share: "abort", phone: "+15551234567" });
  await addItem(page, "Robot", "Silver");
  await page.locator("#sendBtn").click();
  await expect(page.locator("#newOrderBtn")).toBeHidden();
  const sent = await page.evaluate(() => window.__sent);
  expect(sent.nav).toHaveLength(0);
  expect(sent.clipboard).toHaveLength(0);
  await expect(cartRows(page)).toHaveCount(1);
});

test("sms path is used when a phone is set", async ({ page }) => {
  await openApp(page, { phone: "+15551234567" });
  await addItem(page, "Castle", "Gold");
  await page.locator("#sendBtn").click();
  const nav = await page.evaluate(() => window.__sent.nav);
  expect(nav).toHaveLength(1);
  expect(nav[0]).toMatch(/^sms:\+15551234567\?&body=Hi%20Mimi/);
});

test("mailto path is used when only an email is set", async ({ page }) => {
  await openApp(page, { email: "mimi@example.com" });
  await addItem(page, "Castle", "Gold");
  await page.locator("#sendBtn").click();
  const nav = await page.evaluate(() => window.__sent.nav);
  expect(nav).toHaveLength(1);
  expect(nav[0]).toMatch(/^mailto:mimi@example\.com\?subject=3D%20Print%20Order&body=/);
});
