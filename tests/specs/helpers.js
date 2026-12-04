// Shared helpers for the specs. `stubSend` replaces the browser's share and clipboard APIs
// before the page script runs, and records what the page tried to do in window.__sent.
const { expect } = require("@playwright/test");

/**
 * @param {import('@playwright/test').Page} page
 * @param {{ share?: 'resolve'|'abort'|'fail'|'pending'|'none', clipboard?: 'ok'|'fail'|'none',
 *           phone?: string, email?: string }} opts
 */
async function openApp(page, opts = {}) {
  const o = { share: "none", clipboard: "ok", phone: "", email: "", ...opts };
  await page.addInitScript((o) => {
    window.__sent = { share: [], clipboard: [], nav: [] };
    const nav = window.navigator;
    if (o.share === "none") {
      Object.defineProperty(nav, "share", { value: undefined, configurable: true });
    } else {
      Object.defineProperty(nav, "share", {
        configurable: true,
        value: (data) => {
          window.__sent.share.push(data.text);
          if (o.share === "resolve") return Promise.resolve();
          if (o.share === "pending") return new Promise(() => {});
          const name = o.share === "abort" ? "AbortError" : "NotAllowedError";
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
    html = html.replace(/window\.location\.href = /g, "window.__sent.nav.push(");
    html = html.replace(/(window\.__sent\.nav\.push\(`[^`]*`)/g, "$1)");
    await route.fulfill({ response: res, body: html });
  });
  await page.goto("index.html");
}

/** Pick a colour on a card and press Add. */
async function addItem(page, itemName, colorName) {
  await page.getByRole("button", { name: `${colorName} ${itemName}`, exact: true }).click();
  const card = page.locator(".item-card", { hasText: itemName });
  await card.getByRole("button", { name: "Add to Print List" }).click();
}

function cartRows(page) {
  return page.locator("#cart .cart-row");
}

module.exports = { openApp, addItem, cartRows, expect };
