// Dev-only Playwright config. Serves the repo root on localhost (a secure context, like Pages)
// and runs every spec in Chromium. Run from this folder: npx playwright test
const { defineConfig } = require("@playwright/test");

// MIMI_APP_DIR serves another copy of the app (e.g. a scratch or mutated index.html) instead of the repo root.
const PORT = Number(process.env.MIMI_PORT || 8765);
const APP_DIR = process.env.MIMI_APP_DIR || "..";

module.exports = defineConfig({
  testDir: "./specs",
  fullyParallel: true,
  reporter: [["list"]],
  use: {
    baseURL: `http://127.0.0.1:${PORT}/`,
  },
  projects: [{ name: "chromium", use: { browserName: "chromium" } }],
  webServer: {
    command: `python -m http.server ${PORT} --bind 127.0.0.1 --directory \"${APP_DIR}\"`,
    url: `http://127.0.0.1:${PORT}/index.html`,
    // Never reuse: another project's server on this port would be tested instead, silently
    reuseExistingServer: false,
    stdout: "ignore",
    stderr: "ignore",
  },
});
