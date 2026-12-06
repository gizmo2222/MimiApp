// Regression tests for send-path findings (docs/overhaul-findings.md).
const { test, openApp, addItem, confirmNewOrder, expect } = require("./helpers");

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

// B7 (P2-11): after a send, Send locks until the list changes or Start New Order, so a second tap can't re-send
const SEND_PATHS = [
  ["share sheet", { share: "resolve" }, (s) => s.share.length],
  ["sms link", { phone: "+15551234567" }, (s) => s.nav.length],
  ["clipboard", {}, (s) => s.clipboard.length],
];
for (const [label, opts, count] of SEND_PATHS) {
  test(`B7: a send by ${label} locks Send and says it went`, async ({ page }) => {
    await openApp(page, opts);
    await addItem(page, "Dragon", "Red");
    const send = page.locator("#sendBtn");
    await send.click();
    await expect(send).toBeDisabled();
    await expect(send).toHaveAccessibleName("Sent to Mimi! ✓");
    await send.click({ force: true });
    await page.waitForTimeout(200);
    expect(count(await page.evaluate(() => window.__sent))).toBe(1);
  });
}

test("B7: adding or removing a print unlocks Send; a note does not; Start New Order resets it", async ({ page }) => {
  await openApp(page);
  const send = page.locator("#sendBtn");
  await addItem(page, "Dragon", "Red");
  await send.click();
  await expect(send).toBeDisabled();
  await page.locator("#note").fill("please hurry");
  await expect(send).toBeDisabled();
  await addItem(page, "Shark", "Blue");
  await expect(send).toBeEnabled();
  await expect(send).toHaveAccessibleName("Send 2 prints to Mimi");
  await send.click();
  await expect(send).toHaveAccessibleName("Sent to Mimi! ✓");
  await page.getByRole("button", { name: "Remove Dragon (Red)" }).click();
  await expect(send).toBeEnabled();
  await expect(send).toHaveAccessibleName("Send 1 print to Mimi");
  await send.click();
  expect(await page.evaluate(() => window.__sent.clipboard.length)).toBe(3);
  await confirmNewOrder(page);
  await expect(send).toBeDisabled();
  await expect(send).toHaveAccessibleName("Send Order to Mimi");
  await addItem(page, "Robot", "Green");
  await expect(send).toBeEnabled();
});

test("B7: sending from the keyboard moves focus to Start New Order, not <body>", async ({ page }) => {
  await openApp(page);
  await addItem(page, "Dragon", "Red");
  await page.locator("#sendBtn").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#newOrderBtn")).toBeFocused();
});
