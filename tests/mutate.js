// Mutation check: copies index.html into a scratch folder, applies one mutant from mutants.js at a time,
// and runs the Playwright suite against the copy (MIMI_APP_DIR, on its own port). The repo is never touched.
// Usage (from tests/): node mutate.js [--dry-run] [--only <regex>] [--scratch <dir>] [--port <n>] [--workers <n>]
//   --port     default: a free port picked at start
//   --dry-run  check every mutant applies exactly once, write nothing, run nothing
// Writes test-results/mutation.txt. Exits 0 when every non-equivalent mutant is killed, 1 when any survive,
// 2 when a mutant does not apply or the unmutated copy fails the suite.
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync, execFileSync } = require("child_process");

const arg = (name, dflt) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : dflt; };
const dryRun = process.argv.includes("--dry-run");
const only = arg("--only") ? new RegExp(arg("--only")) : null;
const scratch = path.resolve(arg("--scratch", path.join(os.tmpdir(), "mimi-mutants")));
// A free port unless one is given: a busy port would serve some other site to the suite
const freePort = () => execFileSync(process.execPath, ["-e",
  'const s=require("net").createServer().listen(0,"127.0.0.1",()=>{console.log(s.address().port);s.close()})'],
  { encoding: "utf8" }).trim();
const port = arg("--port") || freePort();
const workers = arg("--workers", "");

const repoRoot = path.join(__dirname, "..");
const original = fs.readFileSync(path.join(repoRoot, "index.html"), "utf8");
const all = require("./mutants.js");
const mutants = all.filter((m) => !only || only.test(m.id));

const count = (s, sub) => s.split(sub).length - 1;
let bad = 0;
for (const m of mutants) {
  const n = count(original, m.find);
  if (n !== 1) { console.error(`${m.id}: 'find' occurs ${n} times in index.html (needs exactly 1)`); bad++; }
}
const ids = new Set();
for (const m of all) { if (ids.has(m.id)) { console.error(`${m.id}: duplicate id`); bad++; } ids.add(m.id); }
if (bad) process.exit(2);
if (dryRun) {
  console.log(`${mutants.length} mutants apply cleanly (dry run: nothing written, nothing run)`);
  process.exit(0);
}
if (path.resolve(scratch) === path.resolve(repoRoot)) { console.error("--scratch must not be the repo"); process.exit(2); }
fs.mkdirSync(scratch, { recursive: true });

const cli = path.join(__dirname, "node_modules", "@playwright", "test", "cli.js");
function runSuite(html) {
  fs.writeFileSync(path.join(scratch, "index.html"), html);
  // One retry: a test that fails only under load is not a kill, and does not sink the baseline
  const args = [cli, "test", "--reporter=line", "-x", "--retries=1"];
  if (workers) args.push("--workers", workers);
  const env = { ...process.env, MIMI_APP_DIR: scratch, MIMI_PORT: port, NO_COLOR: "1" };
  delete env.MIMI_COVERAGE;
  delete env.FORCE_COLOR;
  const r = spawnSync(process.execPath, args, { cwd: __dirname, env, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  const out = (r.stdout || "") + (r.stderr || "");
  const failed = (out.match(/^\s+\d+\) \[chromium\] › (.*?)\s*─*\s*$/m) || [])[1] || "";
  const error = (out.match(/^\s+(Error:.*|TimeoutError:.*)$/m) || [])[1] || "";
  return { code: r.status, failed, error };
}

const t0 = Date.now();
const base = runSuite(original);
if (base.code !== 0) { console.error(`The unmutated copy fails the suite (${base.failed}: ${base.error}); fix that first`); process.exit(2); }

const lines = [];
let survived = 0;
for (const m of mutants) {
  const r = runSuite(original.replace(m.find, () => m.replace));
  const killed = r.code !== 0;
  if (!killed && !m.equivalent) survived++;
  const status = killed ? "killed" : m.equivalent ? "survived (equivalent)" : "SURVIVED";
  const line = `${status.padEnd(22)} ${m.id}${killed && r.failed ? `  <- ${r.failed}` : ""}${!killed && m.note ? `  (${m.note})` : ""}`;
  console.log(line);
  lines.push(line);
}
const killedCount = lines.filter((l) => l.startsWith("killed")).length;
const summary = `${killedCount}/${mutants.length} mutants killed, ${survived} survived that should not` +
  ` (${Math.round((Date.now() - t0) / 1000)} s)`;
console.log(summary);
const outDir = path.join(__dirname, "test-results");
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, "mutation.txt"), lines.concat(summary).join("\n") + "\n");
process.exit(survived ? 1 : 0);
