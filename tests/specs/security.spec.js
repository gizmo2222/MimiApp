// Phase 4 (security) regressions.
const { test, openApp, cartRows, expect } = require("./helpers");

// An id Nick types by hand with a quote in it (P4-8) must not break a pick, keyboard focus or Add.
const edit = [['{ id: "dragon",', `{ id: 'dra"gon',`]];

test("P4-8: a quote in an item id keeps keyboard focus after a pick and lets Add finish", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await openApp(page, { edit });
  const red = page.getByRole("button", { name: "Red Dragon", exact: true });
  await red.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "Red Dragon", exact: true })).toBeFocused();

  const card = page.locator(".item-card").first();
  await card.getByRole("button", { name: "Add to Print List" }).focus();
  await page.keyboard.press("Enter");
  await expect(cartRows(page)).toHaveCount(1);
  await expect(card.locator(".item-add-btn")).toHaveText("Pick a color first", { timeout: 3000 });
  expect(errors).toEqual([]);
});

// P4-1: catalog and colour text is written as text, never parsed as markup.
const nasty = "<b>x</b> & <img src=x onerror=window.__pwned=1>";

test("P4-1: markup in a catalog name, blurb, emoji or colour name shows as plain text", async ({ page }) => {
  await openApp(page, { edit: [
    ['name: "Dragon",        blurb: "fierce & fiery"', `name: ${JSON.stringify("D" + nasty)}, blurb: ${JSON.stringify("B" + nasty)}`],
    ['emoji: "\u{1F409}"', `emoji: ${JSON.stringify("E" + nasty)}`],
    ['name: "Red"', `name: ${JSON.stringify("R" + nasty)}`],
  ] });
  const first = page.locator(".item-card").first();
  await expect(first.locator(".item-name")).toHaveText("D" + nasty);
  await expect(first.locator(".item-blurb")).toHaveText("B" + nasty);
  await expect(first.locator(".item-emoji")).toHaveText("E" + nasty);
  await first.locator(".swatch-btn").first().click();
  await first.locator(".item-add-btn").click();
  const row = cartRows(page).first();
  await expect(row.locator(".cart-text")).toHaveText(`D${nasty} — R${nasty}`);
  await expect(row.locator(".cart-emoji")).toHaveText("E" + nasty);
  const made = await page.evaluate(() => ({
    elements: document.querySelectorAll("#grid b, #grid img, #cart b, #cart img").length,
    pwned: window.__pwned,
  }));
  expect(made).toEqual({ elements: 0, pwned: undefined });
});

test("Add reads 'Pick a color first', then 'Add to Print List' once a colour is picked", async ({ page }) => {
  await openApp(page);
  const btn = page.locator(".item-card").first().locator(".item-add-btn");
  await expect(btn).toHaveText("Pick a color first");
  await expect(btn).toBeDisabled();
  await page.locator(".item-card").first().locator(".swatch-btn").first().click();
  await expect(btn).toHaveText("Add to Print List");
  await expect(btn).toBeEnabled();
  await btn.click();
  await expect(btn).toHaveText("Added! ✓");
});