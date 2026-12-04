// Merges the per-test Chromium coverage in test-results/coverage/ (written when MIMI_COVERAGE=1) into
// line coverage of index.html's inline script, and lists the lines no test ran.
// Usage (from tests/): node coverage-report.js [--min <percent>]
// Exits 1 when there is no coverage data, or when line coverage is below --min.
const fs = require("fs");
const path = require("path");

const dir = path.join(__dirname, "test-results", "coverage");
const appDir = process.env.MIMI_APP_DIR ? path.resolve(__dirname, process.env.MIMI_APP_DIR) : path.join(__dirname, "..");
const html = fs.readFileSync(path.join(appDir, "index.html"), "utf8").replace(/\r\n/g, "\n");
const minArg = process.argv.indexOf("--min");
const min = minArg > 0 ? Number(process.argv[minArg + 1]) : 0;

// index.html line (1-based) of the first line of the inline script's source
const scriptStart = html.slice(0, html.indexOf("<script>") + "<script>".length).split("\n").length;

const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith(".json")) : [];
if (files.length === 0) {
  console.error(`No coverage data in ${dir}; run Run-Tests.ps1 -Coverage`);
  process.exit(1);
}

// line index within the script -> Set of uncovered columns; a column stays uncovered only if no test ran it
let uncovered = null;
let lineTexts = null;
for (const f of files) {
  for (const entry of JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"))) {
    const src = entry.source;
    // Innermost range wins: V8 lists a function's ranges outer first, and nested functions after their parents
    const counts = new Array(src.length).fill(-1);
    const ranges = [];
    for (const fn of entry.functions) for (const r of fn.ranges) ranges.push(r);
    ranges.sort((a, b) => (b.endOffset - b.startOffset) - (a.endOffset - a.startOffset));
    for (const r of ranges) for (let i = r.startOffset; i < r.endOffset; i++) counts[i] = r.count;
    const lines = src.split("\n");
    const run = [];
    let off = 0;
    lines.forEach((text, li) => {
      const cols = new Set();
      for (let c = 0; c < text.length; c++) if (!/\s/.test(text[c]) && counts[off + c] === 0) cols.add(c);
      run.push(cols);
      off += text.length + 1;
    });
    if (!uncovered) { uncovered = run; lineTexts = lines; }
    else uncovered = uncovered.map((cols, li) => new Set([...cols].filter((c) => run[li] && run[li].has(c))));
  }
}

// Code lines: non-blank and not only a comment or bracket
const isCode = (t) => t.trim() !== "" && !/^\s*\/\//.test(t) && !/^\s*[\]})]+[;,)]*\s*$/.test(t);
const htmlLines = html.split("\n");
let code = 0, missed = 0;
const report = [];
lineTexts.forEach((text, li) => {
  if (!isCode(text)) return;
  code++;
  if (uncovered[li].size === 0) return;
  missed++;
  const n = scriptStart + li;
  const cols = [...uncovered[li]].sort((a, b) => a - b);
  const frag = text.slice(cols[0], cols[cols.length - 1] + 1).trim();
  const orig = (htmlLines[n - 1] || "").trim();
  report.push(`  index.html:${n}  ${frag.length < orig.length ? `[part] ${frag}` : orig}`.slice(0, 150));
});
const pct = ((code - missed) / code) * 100;
console.log(`Line coverage of the inline script: ${pct.toFixed(1)}% (${code - missed}/${code} code lines, ${files.length} tests)`);
if (report.length) console.log("Lines (or parts) no test ran:\n" + report.join("\n"));
if (pct < min) {
  console.error(`Below the minimum of ${min}%`);
  process.exit(1);
}
