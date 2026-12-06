// Screenshots every screen of the app at phone, tablet and desktop widths, for UI review.
// Usage (from tests/): node screenshots.js [--out <dir>] [--port <n>] [--dry-run], or Take-Screenshots.ps1
// Serves the repo root (or $env:MIMI_APP_DIR) on 127.0.0.1 with python, like the test config, and writes
// <out>/<width>-<state>.png plus <out>/report.txt (horizontal overflow and console errors per shot).
// --dry-run lists the shots it would take and exits without starting a server or a browser.
const { chromium } = require("@playwright/test");
const { spawn } = require("child_process");
const fs = require("fs");
const net = require("net");
const path = require("path");

const VIEWPORTS = [
  { name: "phone-320", width: 320, height: 568, mobile: true },
  { name: "phone-375", width: 375, height: 812, mobile: true },
  { name: "tablet-768", width: 768, height: 1024, mobile: true },
  { name: "desktop-1280", width: 1280, height: 800, mobile: false },
];

// Each state starts from a fresh page. `share`/`clipboard` stub the send APIs like helpers.js does.
const STATES = [
  { name: "1-empty", full: true, run: async () => {} },
  { name: "2-picked", run: async (p) => {
    await p.getByRole("button", { name: "Red Dragon" }).click();
  } },
  { name: "3-added", run: async (p) => {
    await p.getByRole("button", { name: "Red Dragon" }).click();
    await p.locator(".item-card").first().getByRole("button", { name: /Add/ }).click();
  } },
  { name: "4-list", full: true, run: async (p) => {
    await add(p, "Dragon", "Red");
    await add(p, "T-Rex", "Glow-in-Dark");
    await add(p, "Long-Neck Dino", "White");
    await p.locator("#note").fill("Need it by Saturday please!");
    await p.locator("#note").scrollIntoViewIfNeeded();
  } },
  { name: "5-bottom", run: async (p) => {
    await add(p, "Dragon", "Red");
    await p.locator("#note").fill("Need it by Saturday please!");
    await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  } },
  { name: "6-sent", clipboard: "ok", run: async (p) => {
    await add(p, "Dragon", "Red");
    await p.locator("#sendBtn").click();
    await p.waitForTimeout(300);
  } },
  { name: "7-send-failed", clipboard: "fail", run: async (p) => {
    await add(p, "Dragon", "Red");
    await p.locator("#sendBtn").click();
    await p.waitForTimeout(300);
  } },
  { name: "9-confirm-new-order", clipboard: "ok", run: async (p) => {
    await add(p, "Dragon", "Red");
    await p.locator("#sendBtn").click();
    await p.locator("#newOrderBtn").click();
    await p.waitForTimeout(300);
  } },
  { name: "8-keyboard-focus", run: async (p) => {
    await p.keyboard.press("Tab");
    await p.keyboard.press("Tab");
  } },
];

async function add(p, item, color) {
  await p.getByRole("button", { name: `${color} ${item}`, exact: true }).click();
  const card = p.locator(".item-card", { has: p.locator(".item-name", { hasText: new RegExp(`^${item}$`) }) });
  await card.getByRole("button", { name: /Add to Print List/ }).click();
  await p.waitForTimeout(750); // let "Added!" reset
}

function arg(name, def) {
  const i = process.argv.indexOf(name);
  return i >= 0 ? process.argv[i + 1] : def;
}

function freePort() {
  return new Promise((res, rej) => {
    const s = net.createServer();
    s.listen(0, "127.0.0.1", () => { const { port } = s.address(); s.close(() => res(port)); });
    s.on("error", rej);
  });
}

async function waitForServer(url) {
  for (let i = 0; i < 100; i++) {
    try { if ((await fetch(url)).ok) return; } catch {}
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error(`server did not start: ${url}`);
}

async function main() {
  const out = path.resolve(arg("--out", path.join(__dirname, "test-results", "screenshots")));
  if (process.argv.includes("--dry-run")) {
    for (const v of VIEWPORTS) for (const s of STATES) console.log(path.join(out, `${v.name}-${s.name}.png`));
    return;
  }
  const port = Number(arg("--port", 0)) || await freePort();
  const appDir = path.resolve(__dirname, process.env.MIMI_APP_DIR || "..");
  const server = spawn("python", ["-m", "http.server", String(port), "--bind", "127.0.0.1", "--directory", appDir],
    { stdio: "ignore" });
  const url = `http://127.0.0.1:${port}/index.html`;
  const report = [];
  let browser;
  try {
    await waitForServer(url);
    fs.mkdirSync(out, { recursive: true });
    browser = await chromium.launch();
    for (const v of VIEWPORTS) {
      for (const s of STATES) {
        const ctx = await browser.newContext({
          viewport: { width: v.width, height: v.height }, isMobile: v.mobile, hasTouch: v.mobile,
          deviceScaleFactor: 1,
        });
        const p = await ctx.newPage();
        const errors = [];
        p.on("pageerror", (e) => errors.push(e.message));
        p.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
        await p.addInitScript((clip) => {
          Object.defineProperty(navigator, "share", { value: undefined, configurable: true });
          Object.defineProperty(navigator, "clipboard", { configurable: true, value: {
            writeText: () => clip === "fail" ? Promise.reject(new DOMException("stub", "NotAllowedError")) : Promise.resolve(),
          } });
        }, s.clipboard || "ok");
        await p.goto(url);
        await s.run(p);
        const file = path.join(out, `${v.name}-${s.name}.png`);
        await p.screenshot({ path: file, fullPage: !!s.full });
        const overflow = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        report.push(`${v.name}-${s.name}: overflow ${overflow}px${errors.length ? "; errors: " + errors.join(" | ") : ""}`);
        await ctx.close();
      }
    }
    fs.writeFileSync(path.join(out, "report.txt"), report.join("\n") + "\n");
    console.log(`${report.length} screenshots in ${out}`);
    const bad = report.filter((l) => !/overflow 0px$/.test(l));
    if (bad.length) { console.log(bad.join("\n")); process.exitCode = 1; }
  } finally {
    if (browser) await browser.close();
    server.kill();
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
