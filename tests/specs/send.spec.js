// Regression tests for send-path findings (docs/overhaul-findings.md).
const { test } = require("@playwright/test");
const { openApp, addItem, expect } = require("./helpers");

test("P2-9: a second tap on Send while the share sheet is open starts no other send", async ({ page }) => {
  // Real browsers reject a second share() with InvalidStateError while one is pending.
  await openApp(page, { share: "pending", phone: "+15551234567" });
  await page.evaluate(() => {
    const first = navigator.share;
    let open = false;
    Object.defineProperty(navigator, "share", {
      configurable: true,
      value: (d) => {
        if (open) return Promise.reject(new DOMException("already sharing", "InvalidStateError"));
        open = true;
        return first(d);
      },
    });
  });
  await addItem(page, "Dragon", "Red");
  await page.locator("#sendBtn").dblclick();
  await page.waitForTimeout(200);
  const sent = await page.evaluate(() => window.__sent);
  expect(sent.share).toHaveLength(1);
  expect(sent.nav).toHaveLength(0);
  expect(sent.clipboard).toHaveLength(0);
  await expect(page.locator("#newOrderBtn")).toBeHidden();
});

test("P2-6: after a send, changing the list keeps the Start New Order offer", async ({ page }) => {
  await openApp(page);
  await addItem(page, "Dragon", "Red");
  await page.locator("#sendBtn").click();
  await expect(page.locator("#newOrderBtn")).toBeVisible();
  await addItem(page, "Robot", "Blue");
  await expect(page.locator("#newOrderBtn")).toBeVisible();
  // Emptying the list by hand means there is nothing left that was sent
  await page.getByRole("button", { name: "Remove Dragon (Red)" }).click();
  await page.waitForTimeout(500);
  await page.getByRole("button", { name: "Remove Robot (Blue)" }).click();
  await expect(page.locator("#newOrderBtn")).toBeHidden();
  await addItem(page, "Shark", "Green");
  await expect(page.locator("#newOrderBtn")).toBeHidden();
});

test("P2-9: Send works again after the share sheet is closed", async ({ page }) => {
  await openApp(page, { share: "abort" });
  await addItem(page, "Dragon", "Red");
  await page.locator("#sendBtn").click();
  await page.locator("#sendBtn").click();
  await expect.poll(() => page.evaluate(() => window.__sent.share.length)).toBe(2);
});
