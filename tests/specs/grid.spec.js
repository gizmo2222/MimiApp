// The render, state and ui areas: catalog cards, colour picks, the Add button's "Added!" moment, the
// print list and the toast's timing. Phase 3 coverage tests (docs/overhaul-state.md).
const { test, openApp, openAppPaused, tap, tapAddItem, card, addItem, cartRows, expect } = require("./helpers");

const ITEMS = ["Dragon", "T-Rex", "Race Car", "Castle", "Robot", "Unicorn", "Rocket Ship", "Shark",
  "Mini Guitar", "Long-Neck Dino", "Octopus", "Chess Piece"];

test("the catalog shows every item, in order, with all twelve colours and nothing picked", async ({ page }) => {
  await openApp(page);
  await expect(page.locator(".item-card .item-name")).toHaveText(ITEMS);
  await expect(card(page, "Dragon")).toContainText("🐉");
  await expect(card(page, "Dragon")).toContainText("fierce & fiery");
  for (const name of ITEMS) {
    await expect(card(page, name).locator(".swatch-btn")).toHaveCount(12);
    await expect(card(page, name).locator('.swatch-btn[aria-pressed="true"]')).toHaveCount(0);
    await expect(card(page, name).locator(".item-add-btn")).toBeDisabled();
  }
  await expect(page.getByRole("button", { name: "Glow-in-Dark Chess Piece", exact: true })).toBeVisible();
});

test("picking a colour selects it on that card only, and a second pick replaces the first", async ({ page }) => {
  await openApp(page);
  const dragon = card(page, "Dragon");
  await page.getByRole("button", { name: "Red Dragon", exact: true }).click();
  await expect(page.getByRole("button", { name: "Red Dragon", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(dragon.locator(".swatch-btn.selected")).toHaveCount(1);
  await expect(dragon).toHaveCSS("border-top-color", "rgb(239, 68, 68)");
  await expect(dragon.locator(".item-add-btn")).toBeEnabled();

  await page.getByRole("button", { name: "Blue Dragon", exact: true }).click();
  await expect(page.getByRole("button", { name: "Red Dragon", exact: true })).toHaveAttribute("aria-pressed", "false");
  await expect(page.getByRole("button", { name: "Blue Dragon", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(dragon).toHaveCSS("border-top-color", "rgb(59, 130, 246)");

  const shark = card(page, "Shark");
  await expect(shark.locator('.swatch-btn[aria-pressed="true"]')).toHaveCount(0);
  await expect(shark.locator(".item-add-btn")).toBeDisabled();
  await expect(shark).toHaveCSS("border-top-color", "rgba(0, 0, 0, 0)");
});

test("Add shows 'Added!' for 700 ms, then the card resets with no colour picked", async ({ page }) => {
  await openAppPaused(page);
  const dragon = card(page, "Dragon");
  await tapAddItem(page, "Dragon", "Red");
  // The clock is paused, so the label cannot reset before these checks however slow the machine is
  await expect(dragon.locator(".item-add-btn")).toHaveText("Added! ✓");
  await expect(dragon.locator(".item-add-btn")).toHaveClass(/added/);
  await expect(dragon.locator(".item-add-btn")).toBeDisabled();
  await page.clock.runFor(650);
  await expect(dragon.locator(".item-add-btn")).toHaveText("Added! ✓");
  await page.clock.runFor(100);
  await expect(dragon.locator(".item-add-btn")).toHaveText("Pick a color first");
  await expect(dragon.locator(".item-add-btn")).not.toHaveClass(/added/);
  await expect(dragon.locator(".item-add-btn")).toBeDisabled();
  await expect(dragon.locator('.swatch-btn[aria-pressed="true"]')).toHaveCount(0);
  await expect(dragon).toHaveCSS("border-top-color", "rgba(0, 0, 0, 0)");
  await expect(cartRows(page)).toHaveCount(1);
});

test("a print-list row shows the item, its colour name and swatch; Send follows the list", async ({ page }) => {
  await openApp(page);
  await expect(page.locator("#cartEmpty")).toBeVisible();
  await expect(page.locator("#sendBtn")).toBeDisabled();
  await addItem(page, "Unicorn", "Purple");
  const row = cartRows(page).first();
  await expect(row).toContainText("🦄");
  await expect(row.locator(".cart-text")).toHaveText("Unicorn — Purple");
  await expect(row.locator(".cart-swatch")).toHaveCSS("background-color", "rgb(168, 85, 247)");
  await expect(page.locator("#cartEmpty")).toHaveCount(0);
  await expect(page.locator("#sendBtn")).toBeEnabled();
  await page.getByRole("button", { name: "Remove Unicorn (Purple)" }).click();
  await expect(page.locator("#cartEmpty")).toBeVisible();
  await expect(page.locator("#sendBtn")).toBeDisabled();
});

test("removing a middle row keeps the rest in order; keyboard focus goes to the previous ✕, then the empty hint", async ({ page }) => {
  await openApp(page);
  await addItem(page, "Dragon", "Red");
  await addItem(page, "T-Rex", "Blue");
  await addItem(page, "Shark", "Green");
  await page.getByRole("button", { name: "Remove T-Rex (Blue)" }).focus();
  await page.keyboard.press("Enter");
  await expect(cartRows(page).locator(".cart-text")).toHaveText(["Dragon — Red", "Shark — Green"]);
  // A middle row: focus moves on to the next row's ✕, not back to the previous one
  await expect(page.getByRole("button", { name: "Remove Shark (Green)" })).toBeFocused();

  await page.waitForTimeout(500); // past the double-tap guard
  await page.getByRole("button", { name: "Remove Shark (Green)" }).focus();
  await page.keyboard.press("Enter");
  await expect(cartRows(page)).toHaveCount(1);
  await expect(page.getByRole("button", { name: "Remove Dragon (Red)" })).toBeFocused();

  await page.waitForTimeout(500);
  await page.keyboard.press("Enter");
  await expect(cartRows(page)).toHaveCount(0);
  await expect(page.locator("#cartEmpty")).toBeFocused();
});

test("a toast stays for its own time, and a newer toast restarts the clock", async ({ page }) => {
  await openAppPaused(page);
  const toast = page.locator("#toast");
  await tapAddItem(page, "Dragon", "Red");
  await expect(cartRows(page)).toHaveCount(1);
  await tap(page, "#sendBtn");
  await expect(toast).toHaveClass(/show/);
  await expect(toast).toHaveText("Copied! Paste it into a text or email to Mimi.");
  await page.clock.runFor(3400);
  await expect(toast).toHaveClass(/show/);

  await tapAddItem(page, "Shark", "Blue"); // a sent list locks Send (B7) until it changes
  await tap(page, "#sendBtn");
  await expect.poll(() => page.evaluate(() => window.__sent.clipboard.length)).toBe(2);
  await page.clock.runFor(200); // the first toast's 3.5 s are up, but the second one's are not
  await expect(toast).toHaveClass(/show/);
  await page.clock.runFor(3400);
  await expect(toast).not.toHaveClass(/show/);
});
