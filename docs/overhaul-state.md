# Overhaul state

Round 1, branch prefix overhaul/ (branches are `overhaul/phase-N`, each cut from the previous phase's branch;
phase 1 was cut from `main` at 1252fcc). Findings: [overhaul-findings.md](overhaul-findings.md).

## Phases

| # | Phase | Status | Branch |
|---|---|---|---|
| 1 | Map | done | overhaul/phase-1 |
| 2 | Bug hunt | done | overhaul/phase-2 |
| 3 | Tests | todo | |
| 4 | Security | todo | |
| 5 | Clean-up | todo | |
| 6 | UI | todo | |
| 7 | Simulation or game balance | todo (does not apply: skip) | |
| 8 | Research | todo (not run in the overhaul: skip) | |
| 9 | Wrap-up | todo | |
| 10 | Land | todo | |

## Which phases apply

- Phase 6 (UI) applies: the whole app is a front end (`index.html`), phone-first, with a fixed bottom bar.
- Phase 7 (simulation or game balance) does not apply: a pretend shop with no rules, scoring, levels or
  simulation; there is nothing to balance. Skip it.
- Phase 8 (research) does not run in the overhaul; `/research` does it when Nick asks. Skip it.

## Environment

- Runtimes on this machine: Node 24.15, Python 3.14, Deno; Playwright MCP is available to sessions.
- Code: one file, `index.html` (CSS, markup, inline script, ~540 lines). The app has no package.json and no dependencies.
- Harness (built in phase 2): Playwright 1.65.2 in `tests/` (dev-only `package.json`, `node_modules` ignored;
  Chromium cached under `%LOCALAPPDATA%\ms-playwright`). Run `& .\tests\Run-Tests.ps1 -Quiet` from the repo
  root: it installs on first use, serves the app with `python -m http.server` on 127.0.0.1:8765 and prints
  "N passed" or the failures (full log in `tests\test-results\last-run.txt`). 16 tests, about 13 s.
- Specs: `tests/specs/smoke.spec.js` (every send path), `render.spec.js`, `send.spec.js` (phase 2 regressions).
  `helpers.js` `openApp(page, {share, clipboard, phone, email})` stubs `navigator.share`/`clipboard`, records
  sends in `window.__sent` and rewrites the served page to set `MIMI.phone`/`MIMI.email` and capture
  `location.href` navigations. Every area (render, order, state, ui) now has a harness; style has none beyond it.
- `$env:MIMI_APP_DIR` serves another copy of the app and `$env:MIMI_PORT` another port: phase 3's mutation
  runs should point these at a scratch copy (port 8766 was used in phase 2 to run the suite on pre-fix code).
- Coverage: none measured yet. Phase 3 can use Playwright's Chromium JS coverage (`page.coverage.startJSCoverage`)
  on the inline script. Mutation: no tool fits an inline script well; mutate a scratch copy of `index.html`
  by script (flip conditions, drop calls) and check the specs fail.
- Doc map: `docs/DOC-MAP.md`, checked with `& $HOME\.claude\tools\Test-DocMap.ps1 -Fix -Quiet`.
- Scratch output `.playwright-mcp/` is git-ignored. `.gitattributes` (LF; CRLF for .ps1/.cmd) was added
  in its own commit; renormalising changed no files.

## Choices made

- Phase 7 marked as not applying (see above) rather than run on a non-game.
- Doc map kept in `docs/DOC-MAP.md` with an Area column naming the part of `index.html`, since there is
  only one source file.
- The findings table starts empty: phase 1 maps, it does not hunt.

- Phase 2: P2-2 and P2-3 were fixed though a skeptic rated them minor, because one small change (a
  `justAdded` map the grid renders from) fixes both and P2-3 can add a duplicate.
- Phase 2: P2-1 uses a 400 ms guard on print-list removes (a double-tap is two clicks under
  `touch-action:manipulation`); two deliberate taps 600 ms apart still remove two rows.
- Phase 2: P2-6 keeps Start New Order shown after a send while any sent item is still listed; emptying the
  list by hand clears it. Focus fallbacks: next row's ✕, else the previous, else the empty-list hint
  (`#cartEmpty`, now `tabindex="-1"`); Start New Order focuses the first swatch.
- Phase 2: P2-8, P2-11, P2-12 declined as needs-nick (send-chain and re-send behaviour are product choices).

## Notes for later phases

- GitHub Pages serves the repo root, so `CLAUDE.md`, `docs/` and any `tests/` folder are public. Fine as
  long as nothing private goes in them. Adding a `tests/` folder does not change deployment config.
- Leads for phase 2 (unverified, not yet findings): the last-resort toast says "copy the list" but the page
  offers no way to copy it; `renderGrid`/`renderCart` build HTML with template strings from config values
  (not user input, so likely safe, but phase 4 should confirm the note never reaches `innerHTML`);
  the Add button's 700 ms timeout re-renders the whole grid, which may drop focus for keyboard users.

- Phase 6 (copy): the toast wording "copy the list" (P2-7) and "Order sent!" (P2-12) overclaim; the toast has
  no `role="status"`/`aria-live`; check the focus outline on `#cartEmpty` now that it can take focus.

## Phase log

### Phase 1 - Map (done)
Added `.gitattributes` and ignored `.playwright-mcp/` (separate commit), wrote `CLAUDE.md` and
`docs/DOC-MAP.md` (23 rows, check passes). No harness exists anywhere; phase 2 builds one first.
Phase 6 applies, 7 and 8 are skipped. No deploy steps.

### Phase 2 - Bug hunt (done)
Built the Playwright harness (`tests\Run-Tests.ps1`), then 14 findings from finders and skeptics: 7 fixed
(P2-1..6, P2-9: double-tap removes, lost colour/duplicate Add, dropped focus, Start New Order, double Send),
6 declined, 1 refuted; each fix has a test seen failing on the pre-fix code. Phase 3 measures coverage next.

## Deploy steps

None. Phase 2 fixes are all in `index.html` and go live when the branch reaches `main` (Pages).
