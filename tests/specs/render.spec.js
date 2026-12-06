// Regression tests for render and state findings (docs/overhaul-findings.md).
const { test, openApp, openAppPaused, tap, tapAddItem, card, addItem, cartRows, expect } = require("./helpers");

test("P2-1: a double-tap on a print-list ✕ removes only that item", async ({ page }) => {
  await openApp(page);
  await addItem(page, "Dragon", "Red");
  await addItem(page, "T-Rex", "Blue");
  await addItem(page, "Shark", "Green");
  await expect(cartRows(page)).toHaveCount(3);
  await page.getByRole("button", { name: "Remove Dragon (Red)" }).dblclick();
  await expect(cartRows(page)).toHaveCount(2);
  await expect(cartRows(page).first()).toContainText("T-Rex");
});

test("P2-1: two deliberate taps a moment apart still remove two items", async ({ page }) => {
  await openApp(page);
  await addItem(page, "Dragon", "Red");
  await addItem(page, "T-Rex", "Blue");
  await page.getByRole("button", { name: "Remove Dragon (Red)" }).click();
  await page.waitForTimeout(600);
  await page.getByRole("button", { name: "Remove T-Rex (Blue)" }).click();
  await expect(cartRows(page)).toHaveCount(0);
});

test("P2-2: a colour picked on the same card right after Add is kept", async ({ page }) => {
  await openAppPaused(page);
  await tapAddItem(page, "Dragon", "Red");
  await tap(page, '[aria-label="Blue Dragon"]'); // inside the 700 ms, since the clock is paused
  await expect(card(page, "Dragon").locator(".item-add-btn")).toHaveText("Added! ✓");
  await page.clock.runFor(700);
  await expect(page.getByRole("button", { name: "Blue Dragon", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(card(page, "Dragon").getByRole("button", { name: /Add to Print List/ })).toBeEnabled();
});

test("P2-3: picking on another card right after Add does not re-open Add for a duplicate", async ({ page }) => {
  await openAppPaused(page);
  await tapAddItem(page, "Dragon", "Red");
  await tap(page, '[aria-label="Blue Shark"]');
  const dragon = card(page, "Dragon");
  // The clock is paused, so the 700 ms reset cannot hide the bug before these checks
  await expect(dragon.locator(".item-add-btn")).toHaveText("Added! ✓");
  await expect(dragon.locator(".item-add-btn")).toBeDisabled();
  await page.clock.runFor(700);
  await expect(cartRows(page)).toHaveCount(1);
  await expect(dragon.locator(".item-add-btn")).toBeDisabled();
  await expect(dragon.locator(".item-add-btn")).toHaveText("Pick a color first");
});

test("P2-4: keyboard focus stays on the swatch after picking it", async ({ page }) => {
  await openApp(page);
  const red = page.getByRole("button", { name: "Red Dragon", exact: true });
  await red.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "Red Dragon", exact: true })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Orange Dragon", exact: true })).toBeFocused();
});

test("P2-4: focus stays on the card after Add resets", async ({ page }) => {
  await openApp(page);
  await page.getByRole("button", { name: "Red Dragon", exact: true }).click();
  const dragon = card(page, "Dragon");
  await dragon.locator(".item-add-btn").focus();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(900);
  const inDragonCard = await page.evaluate(() => {
    const card = document.activeElement && document.activeElement.closest(".item-card");
    return !!card && card.textContent.includes("Dragon");
  });
  expect(inDragonCard).toBe(true);
});

test("B9: a pick or Add updates its card in place; no card or button in the grid is replaced", async ({ page }) => {
  await openAppPaused(page);
  // Keep the boot-time nodes; a rebuilt grid would hand back new objects
  await page.evaluate(() => { window.__gridNodes = Array.from(document.querySelectorAll("#grid .item-card, #grid button")); });
  const sameNodes = () => page.evaluate(() => {
    const now = Array.from(document.querySelectorAll("#grid .item-card, #grid button"));
    return now.length === window.__gridNodes.length && now.every((n, i) => n === window.__gridNodes[i]);
  });
  await tap(page, '[aria-label="Blue Shark"]');
  await expect(page.getByRole("button", { name: "Blue Shark", exact: true })).toHaveAttribute("aria-pressed", "true");
  expect(await sameNodes()).toBe(true);
  await tapAddItem(page, "Dragon", "Red");
  await expect(card(page, "Dragon").locator(".item-add-btn")).toHaveText("Added! ✓");
  expect(await sameNodes()).toBe(true);
  await page.clock.runFor(700);
  await expect(card(page, "Dragon").locator(".item-add-btn")).toHaveText("Pick a color first");
  expect(await sameNodes()).toBe(true);
  // The other card's pick is untouched by the Dragon's Add and reset
  await expect(page.getByRole("button", { name: "Blue Shark", exact: true })).toHaveAttribute("aria-pressed", "true");
});

test("B9: Add from the keyboard moves focus to the picked swatch, which keeps it after the reset", async ({ page }) => {
  await openAppPaused(page);
  const blue = page.getByRole("button", { name: "Blue Dragon", exact: true }); // not the first swatch
  await blue.focus();
  await page.keyboard.press("Enter");
  await expect(blue).toBeFocused();
  const add = card(page, "Dragon").locator(".item-add-btn");
  await add.focus();
  await page.keyboard.press("Enter");
  await expect(add).toBeDisabled();
  await expect(blue).toBeFocused();
  await page.clock.runFor(700);
  await expect(blue).toHaveAttribute("aria-pressed", "false");
  await expect(blue).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Purple Dragon", exact: true })).toBeFocused();
});

test("P2-5: removing a row by keyboard moves focus to the next row's ✕", async ({ page }) => {
  await openApp(page);
  await addItem(page, "Dragon", "Red");
  await addItem(page, "Shark", "Green");
  await page.getByRole("button", { name: "Remove Dragon (Red)" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "Remove Shark (Green)" })).toBeFocused();
});

test("P2-5: removing the last row and Start New Order keep focus on the page, not <body>", async ({ page }) => {
  await openApp(page);
  await addItem(page, "Dragon", "Red");
  await page.getByRole("button", { name: "Remove Dragon (Red)" }).focus();
  await page.keyboard.press("Enter");
  expect(await page.evaluate(() => document.activeElement !== document.body)).toBe(true);

  await addItem(page, "Shark", "Green");
  await page.locator("#sendBtn").click();
  await page.getByRole("button", { name: "Start New Order" }).focus();
  await page.keyboard.press("Enter");
  // B8: the confirm box opens on "No, keep it"; Tab to "Yes, start fresh" and press it
  await expect(page.getByRole("button", { name: "No, keep it" })).toBeFocused();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog")).toBeHidden();
  expect(await page.evaluate(() => document.activeElement !== document.body)).toBe(true);
});
