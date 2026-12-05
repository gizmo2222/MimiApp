// B2: the GitHub Actions workflow must keep running this suite the way Run-Tests.ps1 does.
// A static check of .github/workflows/tests.yml; no browser needed.
const { test, expect } = require("@playwright/test");
const fs = require("fs");
const path = require("path");

const workflow = fs.readFileSync(path.join(__dirname, "..", "..", ".github", "workflows", "tests.yml"), "utf8");
const pkg = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "package.json"), "utf8"));

test("B2: CI runs on every push and pull request", () => {
  expect(workflow).toMatch(/^on:\s*\n\s+push:\s*\n\s+pull_request:/m);
});

test("B2: CI installs the locked tree and Chromium, then runs the suite from tests/", () => {
  expect(workflow).toMatch(/working-directory:\s*tests\b/);
  expect(workflow).toContain("cache-dependency-path: tests/package-lock.json");
  expect(workflow).toContain("npm ci");
  expect(workflow).toContain("npx playwright install --with-deps chromium");
  expect(workflow).toContain("npx playwright test");
  expect(pkg.devDependencies["@playwright/test"]).toBeTruthy();
});

test("B2: CI can only read the repo", () => {
  expect(workflow).toMatch(/^permissions:\s*\n\s+contents:\s*read\s*$/m);
});
