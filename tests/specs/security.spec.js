// Phase 4 (security) regressions.
const { test, openApp, cartRows, expect } = require("./helpers");

// An id Nick types by hand with a quote in it (P4-8): the focus lookup after a re-render must not throw.
const edit = [['{ id: "dragon",', `{ id: 'dra"gon',`]];

test("P4-8: a quote in an item id keeps keyboard focus on a re-render and lets Add finish", async ({ page }) => {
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
  await expect(card.locator(".item-add-btn")).toHaveText("Add to Print List", { timeout: 3000 });
  expect(errors).toEqual([]);
});
