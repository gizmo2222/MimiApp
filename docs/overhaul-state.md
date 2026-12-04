# Overhaul state

Round 1, branch prefix overhaul/ (branches are `overhaul/phase-N`, each cut from the previous phase's branch;
phase 1 was cut from `main` at 1252fcc). Findings: [overhaul-findings.md](overhaul-findings.md).

## Phases

| # | Phase | Status | Branch |
|---|---|---|---|
| 1 | Map | done | overhaul/phase-1 |
| 2 | Bug hunt | done | overhaul/phase-2 |
| 3 | Tests | done | overhaul/phase-3 |
| 4 | Security | done | overhaul/phase-4 |
| 5 | Clean-up | done | overhaul/phase-5 |
| 6 | UI | done | overhaul/phase-6 |
| 7 | Simulation or game balance | skipped (does not apply) | |
| 8 | Research | skipped (not run in the overhaul) | |
| 9 | Wrap-up | done | overhaul/phase-9 |
| 10 | Land | done | main |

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
  `location.href` navigations; `edit: [[find, replace]]` rewrites any other text in the served page (e.g. a
  CATALOG entry). `security.spec.js` holds the phase 4 regression. Every area (render, order, state, ui) now has a harness; style has none beyond it.
- `$env:MIMI_APP_DIR` serves another copy of the app and `$env:MIMI_PORT` another port: phase 3's mutation
  runs should point these at a scratch copy (port 8766 was used in phase 2 to run the suite on pre-fix code).
- Coverage (phase 3): `& .\tests\Run-Tests.ps1 -Quiet -Coverage` records Chromium JS coverage in every test
  (`helpers.js` fixture, `MIMI_COVERAGE=1`) and `tests\coverage-report.js` prints line coverage of the inline
  script plus every line no test ran; `-MinCoverage 95` makes it a gate. Now 100% (193/193), 43 tests (phase 6).
- Mutation (phase 3): `& .\tests\Run-Mutation.ps1 -Workers 4` applies each of the 82 hand-written mutants in
  `tests\mutants.js` to a scratch copy of `index.html` (default `$env:TEMP\mimi-mutants`, a free port), runs
  the suite with `-x --retries=1`, and writes `tests\test-results\mutation.txt`; `-WhatIf` only checks every
  mutant still applies exactly once. Add a mutant with each new behaviour. A full run takes 45-80 min here.
- The machine is often at 100% CPU from other sessions: pass `-Workers 4` (or 2) to both scripts, or page
  loads hit the 30 s timeout. The Playwright config no longer reuses a server already on the port.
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
- Phase 3: tests written in this session, not by workers: two new spec files for one small script, and the
  coverage report showed the gaps line by line. Mutants are literal find/replace pairs, not a mutation
  tool, since the code is an inline script; `mutate.js --dry-run` (`-WhatIf`) is its self-check.
- Phase 3: `reuseExistingServer` set to false after another project's server on 8766 silently stood in for
  the scratch copy; the mutation runner now picks a free port and retries a failing test once (load flakes).
- Phase 4: findings checked by one Opus skeptic; it declined the DOM/textContent rewrite of P4-1 (config only,
  low-value), so only its real edge, a quote in an id (P4-8), was fixed, with `CSS.escape`. No meta CSP (P4-4).
- Phase 5: done in this session, no workers: the script is ~250 lines and every change is a few lines. Mutation was run
  on the changed and focus mutants only (see the phase log), not the full 45-80 min run; phase 6 should run the full one.
- Phase 5: P5-11 (patch one card instead of rebuilding the grid) deferred as risky-surface rather than rewritten.
- Phase 4: Pages cannot send security headers and that is deploy config, so framing (P4-9) was declined, not
  worked around with a frame-buster.
- Phase 3: P3-1 (unreachable focus fallback) left in place and its mutant marked equivalent; removing code
  is phase 5's job.

- Phase 6: done in this session, no workers (one file, every fix a few lines). The baseline mutation run was stopped
  after 12 mutants (all killed): it runs the live specs, which this phase had to edit, so a full "before" run would
  have mixed old and new tests. The full run after the changes is the check that counts.
- Phase 6: button colours darkened (new `--btn-*` variables) rather than switching to dark label text, to keep the
  white-on-colour look; the decorative `--pink`/`--purple`/`--blue` stay for the title and accents.
- Phase 6: toast copy changed to "Order shared!" and "Couldn't send it from here. Show Mimi your print list
  instead!" (the copy parts of P2-12 and P2-7); the send chain itself is unchanged.
- Phase 6: `grid.spec.js` "Added!" and a browser-worker crash each failed once under `-Coverage` with the machine
  loaded, then passed in three full runs; the "Added!" label shows for 700 ms, so a slow page can miss it. Not quarantined.

- Phase 9: done in this session, no workers (docs only). `Test-DocMap.ps1` checks only each row's first line, so
  the 12 stale end lines it passed were corrected by hand; CLAUDE.md now says so.

## Notes for later phases

- GitHub Pages serves the repo root, so `CLAUDE.md`, `docs/` and any `tests/` folder are public. Fine as
  long as nothing private goes in them. Adding a `tests/` folder does not change deployment config.
- Leads for phase 2 (unverified, not yet findings): the last-resort toast says "copy the list" but the page
  offers no way to copy it; `renderGrid`/`renderCart` build HTML with template strings from config values
  (not user input, so likely safe, but phase 4 should confirm the note never reaches `innerHTML`);
  the Add button's 700 ms timeout re-renders the whole grid, which may drop focus for keyboard users.

- Phase 4/5: after any change to `index.html`, run `& .\tests\Run-Mutation.ps1 -WhatIf`; a mutant whose
  `find` text no longer matches must be updated in `tests\mutants.js`. (Phase 5 dropped P3-1's dead
  fallback; its equivalent mutant is gone, so every mutant must now be killed.)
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

### Phase 3 - Tests (done)
Added a coverage switch to `Run-Tests.ps1` and `Run-Mutation.ps1` (59 mutants on a scratch copy); 16 more
tests (`grid.spec.js`, `order.spec.js`, 33 in all) took line coverage from 97.4% to 99.5%. Mutation: 58/59
killed; the first pass left 2 survivors, now killed by new tests, and 1 is equivalent (P3-1). No app change.

### Phase 4 - Security (done)
9 findings, one Opus skeptic per pass: 3 fixed (P4-5 docs serve with `--bind 127.0.0.1`, P4-6 `npm ci` in
`Run-Tests.ps1`, P4-8 `CSS.escape` in the focus lookup, test seen failing on the pre-fix copy, mutant 60 killed),
2 refuted (the note never reaches HTML; nothing private in the repo or history), 4 declined. npm audit: 0. 34 tests.

### Phase 5 - Clean-up (done)
11 findings, worked in this session (one small file, no workers): 8 fixed (P5-1..8: P3-1's dead fallback, an unused
CSS variable, an inert transition, the duplicated title and sms/mailto branches, the toast timer, one exact `card()`
test helper, an unused npm script), 2 declined, 1 deferred (P5-11, grid rebuilt per pick). Deps current, audit 0.
Suite 34/34, line coverage 100%; targeted mutation run on the 12 changed and focus mutants: 12/12 killed.
Phase 6 (UI) should run the full mutation set once before and after its changes.

### Phase 6 - UI (done)
Screenshotted 8 states at 320/375/768/1280 px (`tests\Take-Screenshots.ps1`): 18 findings, 15 fixed (contrast of
buttons, muted and disabled text; real headings, a labelled note, a live toast, a 3px focus ring, reduced motion,
the title emoji, the 320 px bar, overclaiming toasts), 1 refuted (performance), 2 declined. New `tests/specs/ui.spec.js` (9 tests) and 22 `ui-*` mutants: 43 tests pass, coverage 100%, 82/82 mutants killed.

### Phase 9 - Wrap-up (done)
Refreshed `CLAUDE.md` (all state and order symbols, a boot row, "Behaviour the tests pin down", the script index) and
corrected 12 doc-map end lines; wrote `docs/overhaul-summary.md` (per-phase changes, what is left, top ten next).
Docs only: 43 tests pass, coverage 100%. For /land: nothing is pushed; the phase branches chain 1 -> 9, so merging `overhaul/phase-9` brings all of them.

### Phase 10 - Land (done)
Nick approved merge, push and deploy up front ("Complete all steps available without stopping, commit, push,
and deploy at the end"). `main` had not moved since phase 1 was cut (1252fcc), so no catch-up merge was needed.
Nothing was approved to fix in this phase, so no workers or workflow ran. Merged `overhaul/phase-9` into `main`
with `--no-ff` (8dcff05); 43 tests pass on `main`. The push to `origin` was blocked by the session's permission
classifier, so Nick pushed by hand (9d3ab28). Pages built 9d3ab28 (pages-build-deployment run succeeded,
2026-12-04) and https://gizmo2222.github.io/MimiApp/ serves the new `index.html` (checked: `ORDER_TITLE`,
`CSS.escape`, the `--btn-*` colours, the live-region toast, "Order shared"). The `overhaul/phase-*` branches
(local only, never pushed) were deleted after the push. No stray worktrees and no worker branches were found.

## Deferred

Left for `/backlog`. None of these blocks the deploy; the needs-Nick ones change what children see, so they were
deferred rather than decided in phase 10.

- P2-8 (needs-nick): the sms:/mailto: path counts the order as sent before the link opens and never tries the
  clipboard. Decide whether that path should also copy the order text. `sendOrder` in `index.html`.
- P2-11 (needs-nick): Send stays enabled after a send, so a second tap re-sends. Decide whether Send locks until
  Start New Order. Start New Order (P2-6) is the current safeguard.
- P2-12 (needs-nick): Start New Order clears the list and note without asking. Decide whether it confirms first.
  (The "Order sent!" copy part was fixed in phase 6.)
- P6-17 (needs-nick): show the count on Send ("Send 3 prints to Mimi"). Changes copy that specs and mutants key on.
- P5-11 (risky-surface): update the picked card in place instead of rebuilding all twelve in `renderGrid`;
  this would drop the focus-key save and restore. Rerun the full mutation set after (`Run-Mutation.ps1 -Workers 4`).
- CI: no GitHub Actions workflow runs `tests\Run-Tests.ps1 -Quiet` on push (CI config was off-limits to the overhaul).
- Flaky test: the `grid.spec.js` "Added!" check can miss the 700 ms label on a loaded machine. Wait on the label.
- `Test-DocMap.ps1` checks only each row's start line; teach it end lines.
- P4-1 / P6-18 if the catalog grows: build cards with `textContent`; "Pick a color first" on the disabled Add.
- Not yet checked: the real share sheet on a phone (manual check in `CLAUDE.md`) on the Pages URL after the push.
- Declined low-value (no action unless circumstances change): P2-7, P2-10, P2-14, P4-3, P4-4, P4-9, P5-9, P5-10.

## Deploy steps

Phase 10: push `main` to `origin` (GitHub Pages serves the repo root of `main`, so the push is the deploy),
then check the Pages URL loads the new build. Nothing else. None for phase 9 (docs only). Phase 6's UI fixes are all in `index.html` and go live with the merge to `main`; nothing else to deploy. None for phase 3 (tests and docs only). Phase 5's clean-up is in `index.html` and goes live with the merge; no behaviour change. Phase 4's P4-8 is in `index.html` and goes live with the merge to `main`. Phase 2 fixes are all in `index.html` and go live when the branch reaches `main` (Pages).
