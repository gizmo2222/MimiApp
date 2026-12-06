// Accessibility and polish from overhaul phase 6 (docs/overhaul-findings.md, P6 rows): headings, names,
// live toast, contrast, focus ring, the title emoji and reduced motion.
const { test, openApp, openAppPaused, tap, tapAdd, tapAddItem, addItem, card, cartRows, confirmNewOrder, expect } = require("./helpers");

// WCAG contrast ratio of two "rgb(r, g, b)" strings.
function contrast(a, b) {
  const lum = (c) => {
    const [r, g, bl] = c.match(/\d+(\.\d+)?/g).slice(0, 3).map(Number).map((v) => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const style = (loc, props) => loc.evaluate((el, ps) => {
  const cs = getComputedStyle(el);
  return Object.fromEntries(ps.map((p) => [p, cs.getPropertyValue(p)]));
}, props);

// The colour stops of a linear-gradient background.
const stops = (bg) => bg.match(/rgba?\([^)]*\)/g) || [];

test("the three steps are headings, and the note box is named by its step", async ({ page }) => {
  await openApp(page);
  await expect(page.getByRole("heading", { level: 2 })).toHaveText([
    "1. Choose your prints", "2. Your print list", "3. Add a note (optional)",
  ]);
  await expect(page.getByRole("textbox", { name: "3. Add a note (optional)" })).toBeVisible();
});

test("the title's name has no emoji, and the emoji sit outside the gradient text", async ({ page }) => {
  await openApp(page);
  await expect(page.getByRole("heading", { level: 1, name: "Mimi's 3D Print Shop", exact: true })).toBeVisible();
  await expect(page.locator("h1 .title-text")).toHaveText("Mimi's 3D Print Shop");
});

test("each card's swatches are a named group, and decorative emoji are hidden from screen readers", async ({ page }) => {
  await openApp(page);
  await expect(page.getByRole("group", { name: "Colors for Dragon" })).toBeVisible();
  await expect(card(page, "Dragon").locator(".item-emoji")).toHaveAttribute("aria-hidden", "true");
  await addItem(page, "Dragon", "Red");
  const row = cartRows(page).first();
  await expect(row.locator(".cart-emoji")).toHaveAttribute("aria-hidden", "true");
  await expect(row.locator(".cart-swatch")).toHaveAttribute("aria-hidden", "true");
  await expect(page.getByRole("button", { name: "Send 1 print to Mimi", exact: true })).toBeEnabled();
});

test("the toast is a polite live region", async ({ page }) => {
  await openApp(page);
  const toast = page.getByRole("status");
  await expect(toast).toHaveAttribute("aria-live", "polite");
  await addItem(page, "Dragon", "Red");
  await page.locator("#sendBtn").click();
  await expect(toast).toContainText("Copied!");
});

test("secondary text and button labels meet 4.5:1 contrast, section titles are large text", async ({ page }) => {
  // Paused clock: the "Added!" check below must not race the 700 ms reset
  await openAppPaused(page);
  for (const sel of [".item-blurb", ".empty-hint"]) {
    const s = await style(page.locator(sel).first(), ["color"]);
    expect(contrast(s.color, "rgb(255, 255, 255)"), sel).toBeGreaterThanOrEqual(4.5);
  }
  const title = await style(page.locator(".section-title").first(), ["font-size", "font-weight"]);
  expect(parseFloat(title["font-size"])).toBeGreaterThanOrEqual(18.66);
  expect(Number(title["font-weight"])).toBeGreaterThanOrEqual(700);

  // Disabled buttons: grey label on grey fill
  for (const sel of ["#sendBtn", ".item-add-btn"]) {
    const s = await style(page.locator(sel).first(), ["color", "background-color"]);
    expect(contrast(s.color, s["background-color"]), sel + " disabled").toBeGreaterThanOrEqual(4.5);
  }

  await tapAddItem(page, "Dragon", "Red");
  const name = await style(page.locator(".cart-color-name").first(), ["color"]);
  expect(contrast(name.color, "rgb(255, 255, 255)"), ".cart-color-name").toBeGreaterThanOrEqual(4.5);

  // Enabled buttons: white label on every gradient stop (Add, Added!, Send)
  await tap(page, '[aria-label="Red T-Rex"]');
  const addBtn = card(page, "T-Rex").locator(".item-add-btn");
  const checks = [[addBtn, "Add"], [page.locator("#sendBtn"), "Send"]];
  for (const [loc, label] of checks) {
    const s = await style(loc, ["color", "background-image"]);
    expect(stops(s["background-image"]).length, label).toBeGreaterThanOrEqual(2);
    for (const stop of stops(s["background-image"])) {
      expect(contrast(s.color, stop), `${label} on ${stop}`).toBeGreaterThanOrEqual(4.5);
    }
  }
  await tapAdd(page, "T-Rex");
  await expect(addBtn).toHaveClass(/added/);
  const added = await style(addBtn, ["color", "background-image"]);
  for (const stop of stops(added["background-image"])) {
    expect(contrast(added.color, stop), `Added! on ${stop}`).toBeGreaterThanOrEqual(4.5);
  }
});

test("B8: the confirm box's buttons meet 4.5:1 and are at least 44px tall", async ({ page }) => {
  await openApp(page);
  await addItem(page, "Dragon", "Red");
  await page.locator("#sendBtn").click();
  await page.locator("#newOrderBtn").click();
  const keep = await style(page.locator("#keepBtn"), ["color", "background-color"]);
  expect(contrast(keep.color, keep["background-color"]), "No, keep it").toBeGreaterThanOrEqual(4.5);
  const yes = await style(page.locator("#clearBtn"), ["color", "background-image"]);
  expect(stops(yes["background-image"]).length).toBeGreaterThanOrEqual(2);
  for (const stop of stops(yes["background-image"])) {
    expect(contrast(yes.color, stop), `Yes on ${stop}`).toBeGreaterThanOrEqual(4.5);
  }
  for (const sel of ["#keepBtn", "#clearBtn"]) {
    expect((await page.locator(sel).boundingBox()).height, sel).toBeGreaterThanOrEqual(44);
  }
});

test("a white swatch has a ring that shows on the white card", async ({ page }) => {
  await openApp(page);
  const dot = card(page, "Dragon").getByRole("button", { name: "White Dragon" }).locator(".dot");
  // A white border sits inside the dot; the box-shadow ring around it is what shows on the card
  const s = await style(dot, ["box-shadow"]);
  const ring = stops(s["box-shadow"])[0];
  expect(contrast(ring, "rgb(255, 255, 255)")).toBeGreaterThanOrEqual(3);
});

test("each swatch's dot is painted in its filament colour", async ({ page }) => {
  await openApp(page);
  // Compare against COLORS itself, normalised by the browser, so a config edit needs no test edit
  const pairs = await page.evaluate(() => COLORS.map((c) => {
    const probe = document.createElement("span");
    probe.style.background = c.hex;
    document.body.appendChild(probe);
    const want = getComputedStyle(probe).backgroundColor;
    probe.remove();
    const btn = [...document.querySelectorAll(".item-card")][0]
      .querySelector(`.swatch-btn[aria-label^="${c.name} "]`);
    return { name: c.name, want, got: getComputedStyle(btn.querySelector(".dot")).backgroundColor };
  }));
  expect(pairs.length).toBeGreaterThan(1);
  for (const p of pairs) expect(p.got, p.name).toBe(p.want);
});

test("keyboard focus shows a 3px ring on buttons", async ({ page }) => {
  await openApp(page);
  await page.keyboard.press("Tab");
  const focused = page.locator("button:focus-visible");
  await expect(focused).toHaveCount(1);
  const s = await style(focused, ["outline-style", "outline-width"]);
  expect(s["outline-style"]).toBe("solid");
  expect(s["outline-width"]).toBe("3px");
});

// Clicks Start New Order from the bottom of the page and reads scrollY in the same task: an instant
// scroll is already at 0, a smooth one has not moved yet.
async function scrollAfterNewOrder(page) {
  await addItem(page, "Dragon", "Red");
  await page.locator("#sendBtn").click();
  await expect(page.locator("#newOrderBtn")).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  await page.locator("#newOrderBtn").click();
  return page.evaluate(() => { document.getElementById("clearBtn").click(); return window.scrollY; });
}

test("with reduced motion, Start New Order jumps to the top and nothing animates", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openApp(page);
  for (const sel of [".swatch-btn .dot", "#toast"]) {
    const s = await style(page.locator(sel).first(), ["transition-duration"]);
    expect(s["transition-duration"].split(",").every((d) => parseFloat(d) === 0), sel).toBe(true);
  }
  expect(await scrollAfterNewOrder(page)).toBe(0);
});

test("without reduced motion, Start New Order scrolls smoothly", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await openApp(page);
  expect(await scrollAfterNewOrder(page)).toBeGreaterThan(0);
});

// B6 (P6-17): Send says how many prints are going out
test("B6: Send shows the print count, singular and plural, and goes back to 'Send Order' when the list empties", async ({ page }) => {
  await openApp(page);
  const send = page.locator("#sendBtn");
  await expect(send).toHaveAccessibleName("Send Order to Mimi");
  await expect(send).toBeDisabled();
  await addItem(page, "Dragon", "Red");
  await expect(send).toHaveAccessibleName("Send 1 print to Mimi");
  await addItem(page, "Dragon", "Blue");
  await addItem(page, "Robot", "Silver");
  await expect(send).toHaveAccessibleName("Send 3 prints to Mimi");
  await expect(send.locator("#sendLabel")).toHaveText("Send 3 prints to Mimi");
  await page.getByRole("button", { name: "Remove Dragon (Blue)" }).click();
  await expect(send).toHaveAccessibleName("Send 2 prints to Mimi");
  await send.click();
  await confirmNewOrder(page);
  await expect(send).toHaveAccessibleName("Send Order to Mimi");
});

test("B6: the Send label uses the recipient's name from MIMI", async ({ page }) => {
  await openApp(page, { edit: [['const MIMI = { name: "Mimi"', 'const MIMI = { name: "Nana"']] });
  await expect(page.locator("#sendBtn")).toHaveAccessibleName("Send Order to Nana");
  await addItem(page, "Shark", "Green");
  await expect(page.locator("#sendBtn")).toHaveAccessibleName("Send 1 print to Nana");
});
