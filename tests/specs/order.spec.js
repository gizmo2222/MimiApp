// The order area: the message text and every step of the send chain (share, sms, email, clipboard,
// failure), plus Start New Order. Phase 3 coverage tests (docs/overhaul-state.md).
const { test, openApp, addItem, cartRows, confirmNewOrder, expect } = require("./helpers");

const HEAD = "Hi Mimi! Here's my 3D print order:\n\n";

test("order text lists every item in order with its colour, and a blank note adds no Note line", async ({ page }) => {
  await openApp(page);
  await addItem(page, "Dragon", "Red");
  await addItem(page, "Dragon", "Blue");
  await addItem(page, "Shark", "Glow-in-Dark");
  await page.locator("#note").fill("   \n  ");
  await page.locator("#sendBtn").click();
  await expect(page.locator("#toast")).toContainText("Copied!");
  const text = (await page.evaluate(() => window.__sent.clipboard))[0];
  expect(text).toBe(HEAD + "• Dragon (Red)\n• Dragon (Blue)\n• Shark (Glow-in-Dark)");
});

test("the share sheet gets the order text with the title '3D Print Order'", async ({ page }) => {
  await openApp(page, { share: "resolve" });
  await addItem(page, "Robot", "Silver");
  await page.locator("#note").fill("for school");
  await page.locator("#sendBtn").click();
  await expect(page.locator("#toast")).toContainText("Order shared!");
  const data = (await page.evaluate(() => window.__sent.shareData))[0];
  expect(data).toEqual({ title: "3D Print Order", text: HEAD + "• Robot (Silver)\n\nNote: for school" });
  const sent = await page.evaluate(() => window.__sent);
  expect(sent.clipboard).toHaveLength(0);
  expect(sent.nav).toHaveLength(0);
});

test("a share that fails (not a cancel) falls through to sms when a phone is set", async ({ page }) => {
  await openApp(page, { share: "fail", phone: "+15551234567" });
  await addItem(page, "Castle", "Gold");
  await page.locator("#sendBtn").click();
  await expect.poll(() => page.evaluate(() => window.__sent.nav.length)).toBe(1);
  const sent = await page.evaluate(() => window.__sent);
  expect(sent.share).toHaveLength(1);
  expect(sent.nav[0]).toMatch(/^sms:/);
  expect(sent.clipboard).toEqual([HEAD + "• Castle (Gold)"]);
  await expect(page.locator("#newOrderBtn")).toBeVisible();
});

test("a share that fails with no phone or email falls back to the clipboard", async ({ page }) => {
  await openApp(page, { share: "fail" });
  await addItem(page, "Castle", "Gold");
  await page.locator("#sendBtn").click();
  await expect(page.locator("#toast")).toContainText("Copied! Paste it into a text or email to Mimi.");
  const sent = await page.evaluate(() => window.__sent);
  expect(sent.share).toHaveLength(1);
  expect(sent.clipboard).toEqual([HEAD + "• Castle (Gold)"]);
  await expect(page.locator("#newOrderBtn")).toBeVisible();
});

test("InvalidStateError from share (a sheet already open) is treated like a cancel", async ({ page }) => {
  await openApp(page, { share: "busy", phone: "+15551234567", email: "mimi@example.com" });
  await addItem(page, "Castle", "Gold");
  await page.locator("#sendBtn").click();
  await expect.poll(() => page.evaluate(() => window.__sent.share.length)).toBe(1);
  await page.waitForTimeout(200);
  const sent = await page.evaluate(() => window.__sent);
  expect(sent.nav).toHaveLength(0);
  expect(sent.clipboard).toHaveLength(0);
  await expect(page.locator("#newOrderBtn")).toBeHidden();
  await expect(page.locator("#toast")).not.toHaveClass(/show/);
  await expect(cartRows(page)).toHaveCount(1);
});

test("a second tap on Send while a slow clipboard write is still running copies only once", async ({ page }) => {
  await openApp(page);
  // A clipboard permission prompt can hold writeText open; the send guard must cover that wait too
  await page.evaluate(() => {
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: {
      writeText: (t) => { window.__sent.clipboard.push(t); return new Promise((res) => setTimeout(res, 400)); },
    } });
  });
  await addItem(page, "Castle", "Gold");
  await page.locator("#sendBtn").dblclick();
  await expect(page.locator("#toast")).toContainText("Copied!");
  await page.waitForTimeout(600);
  expect(await page.evaluate(() => window.__sent.clipboard.length)).toBe(1);
  // Once the write is done the order counts as sent (B7 locks Send); a changed list goes out again
  await addItem(page, "Robot", "Blue");
  await page.locator("#sendBtn").click();
  await expect.poll(() => page.evaluate(() => window.__sent.clipboard.length)).toBe(2);
});

test("with both a phone and an email set, sms wins and carries the full order text", async ({ page }) => {
  await openApp(page, { phone: "+15551234567", email: "mimi@example.com" });
  await addItem(page, "Rocket Ship", "Purple");
  await page.locator("#note").fill("need it by Saturday! & thanks #1");
  await page.locator("#sendBtn").click();
  const nav = await page.evaluate(() => window.__sent.nav);
  expect(nav).toHaveLength(1);
  const m = nav[0].match(/^sms:\+15551234567\?&body=(.*)$/);
  expect(m).not.toBeNull();
  expect(decodeURIComponent(m[1])).toBe(HEAD + "• Rocket Ship (Purple)\n\nNote: need it by Saturday! & thanks #1");
  expect(await page.evaluate(() => window.__sent.clipboard)).toEqual([HEAD + "• Rocket Ship (Purple)\n\nNote: need it by Saturday! & thanks #1"]);
  await expect(page.locator("#newOrderBtn")).toBeVisible();
});

// B5 (P2-8): the sms:/mailto: link may open nothing, so the order is copied as well
for (const via of ["phone", "email"]) {
  test(`B5: the ${via === "phone" ? "sms" : "email"} link also copies the order and says so`, async ({ page }) => {
    await openApp(page, via === "phone" ? { phone: "+15551234567" } : { email: "mimi@example.com" });
    await addItem(page, "Dragon", "Red");
    await page.locator("#sendBtn").click();
    await expect(page.locator("#toast")).toHaveText("I copied your order too, just in case! 📋");
    const sent = await page.evaluate(() => window.__sent);
    expect(sent.nav).toHaveLength(1);
    expect(sent.clipboard).toEqual([HEAD + "• Dragon (Red)"]);
  });
}

for (const clipboard of ["fail", "none"]) {
  test(`B5: with the clipboard ${clipboard === "fail" ? "refusing" : "missing"}, the link still opens, counts as sent, and no copy toast shows`, async ({ page }) => {
    await openApp(page, { phone: "+15551234567", clipboard });
    await addItem(page, "Dragon", "Red");
    await page.locator("#sendBtn").click();
    await expect.poll(() => page.evaluate(() => window.__sent.nav.length)).toBe(1);
    await expect(page.locator("#newOrderBtn")).toBeVisible();
    await page.waitForTimeout(200);
    // Read it once: a retrying not.toHaveClass would pass as soon as a wrong toast timed out
    expect(await page.locator("#toast").getAttribute("class")).not.toMatch(/show/);
  });
}

test("B5: a slow clipboard does not hold up the link, and the copy toast waits for the copy", async ({ page }) => {
  await openApp(page, { email: "mimi@example.com" });
  await page.evaluate(() => {
    window.__finishCopy = null;
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: {
      writeText: (t) => { window.__sent.clipboard.push(t); return new Promise((res) => { window.__finishCopy = res; }); },
    } });
  });
  await addItem(page, "Dragon", "Red");
  await page.locator("#sendBtn").click();
  await expect.poll(() => page.evaluate(() => window.__sent.nav.length)).toBe(1);
  await expect(page.locator("#toast")).not.toHaveClass(/show/);
  await page.evaluate(() => window.__finishCopy());
  await expect(page.locator("#toast")).toHaveText("I copied your order too, just in case! 📋");
});

test("the email link carries the subject and the full order text", async ({ page }) => {
  await openApp(page, { email: "mimi@example.com" });
  await addItem(page, "Octopus", "Pink");
  await addItem(page, "Chess Piece", "White");
  await page.locator("#sendBtn").click();
  const nav = await page.evaluate(() => window.__sent.nav);
  expect(nav).toHaveLength(1);
  const url = new URL(nav[0]);
  expect(url.protocol).toBe("mailto:");
  expect(url.pathname).toBe("mimi@example.com");
  expect(url.searchParams.get("subject")).toBe("3D Print Order");
  expect(url.searchParams.get("body")).toBe(HEAD + "• Octopus (Pink)\n• Chess Piece (White)");
  await expect(page.locator("#newOrderBtn")).toBeVisible();
});

for (const clipboard of ["fail", "none"]) {
  test(`with no share sheet and the clipboard ${clipboard === "fail" ? "refusing" : "missing"}, a toast says to send it yourself`, async ({ page }) => {
    await openApp(page, { clipboard });
    await addItem(page, "Unicorn", "Pink");
    await page.locator("#sendBtn").click();
    await expect(page.locator("#toast")).toHaveText("Couldn't send it from here. Show Mimi your print list instead!");
    await expect(page.locator("#toast")).toHaveClass(/show/);
    // Nothing went out, so nothing to start over from; the list stays for a retry
    await expect(page.locator("#newOrderBtn")).toBeHidden();
    await expect(cartRows(page)).toHaveCount(1);
    await expect(page.locator("#sendBtn")).toBeEnabled();
  });
}

test("Start New Order (after Yes) clears list and note, hides itself and focuses the first swatch", async ({ page }) => {
  await openApp(page);
  await addItem(page, "Dragon", "Red");
  await addItem(page, "Shark", "Blue");
  await page.locator("#note").fill("hello");
  await page.locator("#sendBtn").click();
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  await confirmNewOrder(page);
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await expect(cartRows(page)).toHaveCount(0);
  await expect(page.locator("#note")).toHaveValue("");
  await expect(page.locator("#newOrderBtn")).toBeHidden();
  await expect(page.locator("#sendBtn")).toBeDisabled();
  await expect(page.getByRole("button", { name: "Red Dragon", exact: true })).toBeFocused();
  // The next order starts clean: only what is added now goes out
  await addItem(page, "Robot", "Green");
  await page.locator("#sendBtn").click();
  const sent = await page.evaluate(() => window.__sent.clipboard);
  expect(sent[1]).toBe(HEAD + "• Robot (Green)");
});

// B8 (P2-12): Start New Order asks before it clears the list and note
async function sentOrderWithNote(page) {
  await openApp(page);
  await addItem(page, "Dragon", "Red");
  await addItem(page, "Shark", "Blue");
  await page.locator("#note").fill("hello");
  await page.locator("#sendBtn").click();
  await page.getByRole("button", { name: "Start New Order" }).click();
}

test("B8: Start New Order opens a confirm box on 'No, keep it', and No keeps everything", async ({ page }) => {
  await sentOrderWithNote(page);
  const box = page.getByRole("dialog", { name: "Start a new order?" });
  await expect(box).toBeVisible();
  await expect(box).toContainText("This clears your print list and your note.");
  await expect(page.getByRole("button", { name: "No, keep it" })).toBeFocused();
  // Modal: the page behind can't be used while it is open
  expect(await page.evaluate(() => document.getElementById("confirmNew").matches(":modal"))).toBe(true);
  await expect(cartRows(page)).toHaveCount(2);
  await page.getByRole("button", { name: "No, keep it" }).click();
  await expect(box).toBeHidden();
  await expect(cartRows(page)).toHaveCount(2);
  await expect(page.locator("#note")).toHaveValue("hello");
  await expect(page.locator("#newOrderBtn")).toBeVisible();
  await expect(page.locator("#newOrderBtn")).toBeFocused();
});

test("B8: Esc or a tap on the dimmed page closes the box and keeps the list; a tap on its text does not", async ({ page }) => {
  await sentOrderWithNote(page);
  const box = page.getByRole("dialog");
  await page.keyboard.press("Escape");
  await expect(box).toBeHidden();
  await expect(cartRows(page)).toHaveCount(2);

  await page.getByRole("button", { name: "Start New Order" }).click();
  await box.locator(".confirm-text").click();
  await expect(box).toBeVisible();
  await page.mouse.click(5, 5);
  await expect(box).toBeHidden();
  await expect(cartRows(page)).toHaveCount(2);
  await expect(page.locator("#note")).toHaveValue("hello");
});
