// Regression tests for render and state findings (docs/overhaul-findings.md).
const { test } = require("@playwright/test");
const { openApp, addItem, cartRows, expect } = require("./helpers");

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
  await openApp(page);
  await addItem(page, "Dragon", "Red");
  await page.getByRole("button", { name: "Blue Dragon", exact: true }).click();
  await page.waitForTimeout(900);
  await expect(page.getByRole("button", { name: "Blue Dragon", exact: true })).toHaveAttribute("aria-pressed", "true");
  const card = page.locator(".item-card", { hasText: "Dragon" }).first();
  await expect(card.getByRole("button", { name: /Add to Print List/ })).toBeEnabled();
});

test("P2-3: picking on another card right after Add does not re-open Add for a duplicate", async ({ page }) => {
  await openApp(page);
  await addItem(page, "Dragon", "Red");
  await page.getByRole("button", { name: "Blue Shark", exact: true }).click();
  const dragon = page.locator(".item-card", { hasText: "Dragon" }).first();
  // Checked at once, not retried: the 700 ms reset would hide the bug
  expect(await dragon.locator(".item-add-btn").isDisabled()).toBe(true);
  expect(await dragon.locator(".item-add-btn").textContent()).toContain("Added!");
  await page.waitForTimeout(900);
  await expect(cartRows(page)).toHaveCount(1);
  await expect(dragon.locator(".item-add-btn")).toBeDisabled();
  await expect(dragon.locator(".item-add-btn")).toHaveText("Add to Print List");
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
  const dragon = page.locator(".item-card", { hasText: "Dragon" }).first();
  await dragon.locator(".item-add-btn").focus();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(900);
  const inDragonCard = await page.evaluate(() => {
    const card = document.activeElement && document.activeElement.closest(".item-card");
    return !!card && card.textContent.includes("Dragon");
  });
  expect(inDragonCard).toBe(true);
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
  expect(await page.evaluate(() => document.activeElement !== document.body)).toBe(true);
});
