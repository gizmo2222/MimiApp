// Shared helpers for the specs. `stubSend` replaces the browser's share and clipboard APIs
// before the page script runs, and records what the page tried to do in window.__sent.
const fs = require("fs");
const path = require("path");
const base = require("@playwright/test");
const { expect } = base;

// With MIMI_COVERAGE=1 (Run-Tests.ps1 -Coverage) every test records Chromium's block coverage of the
// page script into test-results/coverage/; tests/coverage-report.js merges it into uncovered lines.
const COVERAGE_DIR = path.join(__dirname, "..", "test-results", "coverage");
const test = base.test.extend({
  page: async ({ page }, use, testInfo) => {
    const on = process.env.MIMI_COVERAGE === "1";
    if (on) await page.coverage.startJSCoverage({ resetOnNavigation: false });
    await use(page);
    if (!on) return;
    const entries = (await page.coverage.stopJSCoverage()).filter((e) => /index\.html$/.test(e.url));
    fs.mkdirSync(COVERAGE_DIR, { recursive: true });
    fs.writeFileSync(path.join(COVERAGE_DIR, `${testInfo.testId}.json`), JSON.stringify(entries));
  },
});

/**
 * @param {import('@playwright/test').Page} page
 * @param {{ share?: 'resolve'|'abort'|'busy'|'fail'|'pending'|'none', clipboard?: 'ok'|'fail'|'none',
 *           phone?: string, email?: string, edit?: [string, string][] }} opts
 * `edit` is a list of [find, replace] pairs applied to the served page, e.g. to change a CATALOG entry.
 */
async function openApp(page, opts = {}) {
  const o = { share: "none", clipboard: "ok", phone: "", email: "", ...opts };
  await page.addInitScript((o) => {
    window.__sent = { share: [], shareData: [], clipboard: [], nav: [] };
    const nav = window.navigator;
    if (o.share === "none") {
      Object.defineProperty(nav, "share", { value: undefined, configurable: true });
    } else {
      Object.defineProperty(nav, "share", {
        configurable: true,
        value: (data) => {
          window.__sent.share.push(data.text);
          window.__sent.shareData.push(data);
          if (o.share === "resolve") return Promise.resolve();
          if (o.share === "pending") return new Promise(() => {});
          const name = o.share === "abort" ? "AbortError" : o.share === "busy" ? "InvalidStateError" : "NotAllowedError";
          return Promise.reject(new DOMException("stub", name));
        },
      });
    }
    const clip = o.clipboard === "none" ? undefined : {
      writeText: (t) => {
        window.__sent.clipboard.push(t);
        return o.clipboard === "ok" ? Promise.resolve() : Promise.reject(new DOMException("stub", "NotAllowedError"));
      },
    };
    Object.defineProperty(nav, "clipboard", { value: clip, configurable: true });
  }, o);
  // MIMI is a const in the page, so set phone/email by rewriting the served file (the app stays as is),
  // and record sms:/mailto: hand-offs instead of following them.
  await page.route("**/index.html", async (route) => {
    const res = await route.fetch();
    let html = await res.text();
    html = html.replace(/const MIMI = \{[^}]*\};/,
      `const MIMI = { name: "Mimi", phone: ${JSON.stringify(o.phone)}, email: ${JSON.stringify(o.email)} };`);
    for (const [find, replace] of o.edit || []) {
      if (!html.includes(find)) throw new Error(`openApp edit: ${find} not in page`);
      html = html.split(find).join(replace);
    }
    html = html.replace(/window\.location\.href = ([^;]+);/g, "window.__sent.nav.push($1);");
    await route.fulfill({ response: res, body: html });
  });
  await page.goto("index.html");
}

/** The catalog card whose item name is exactly `name`. */
function card(page, name) {
  return page.locator(".item-card", { has: page.locator(".item-name", { hasText: new RegExp(`^${name}$`) }) });
}

/** Pick a colour on a card and press Add. */
async function addItem(page, itemName, colorName) {
  await page.getByRole("button", { name: `${colorName} ${itemName}`, exact: true }).click();
  await card(page, itemName).getByRole("button", { name: "Add to Print List" }).click();
}

/**
 * Open the app with Playwright's fake clock, then pause it, so the 700 ms "Added!" reset and the toast
 * timers fire only on page.clock.runFor(ms). Tests that check a short-lived state use this instead of
 * racing the real timer, which a loaded machine can lose.
 */
async function openAppPaused(page, opts) {
  const t0 = Date.UTC(2026, 0, 1);
  await page.clock.install({ time: t0 });
  await openApp(page, opts);
  await page.clock.pauseAt(t0 + 60000);
}

/** Click in the page: a paused clock also stops requestAnimationFrame, which Playwright's click waits on. */
function tap(page, selector) {
  return page.evaluate((s) => document.querySelector(s).click(), selector);
}

/** Press a card's Add in the page (for a paused clock). */
function tapAdd(page, itemName) {
  return page.evaluate((item) => {
    const cards = [...document.querySelectorAll(".item-card")];
    cards.find((c) => c.querySelector(".item-name").textContent === item).querySelector(".item-add-btn").click();
  }, itemName);
}

/** addItem for a paused clock: pick the colour and press that card's Add, both in the page. */
async function tapAddItem(page, itemName, colorName) {
  await tap(page, `[aria-label="${colorName} ${itemName}"]`);
  await tapAdd(page, itemName);
}

/** Press Start New Order and answer "Yes, start fresh" in the confirm box (B8). */
async function confirmNewOrder(page) {
  await page.getByRole("button", { name: "Start New Order" }).click();
  await page.getByRole("button", { name: "Yes, start fresh" }).click();
}

function cartRows(page) {
  return page.locator("#cart .cart-row");
}

module.exports = { test, openApp, openAppPaused, tap, tapAdd, tapAddItem, card, addItem, cartRows, confirmNewOrder, expect };
