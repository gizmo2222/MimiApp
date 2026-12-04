# Overhaul state

Round 1, branch prefix overhaul/ (branches are `overhaul/phase-N`, each cut from the previous phase's branch;
phase 1 was cut from `main` at 1252fcc). Findings: [overhaul-findings.md](overhaul-findings.md).

## Phases

| # | Phase | Status | Branch |
|---|---|---|---|
| 1 | Map | done | overhaul/phase-1 |
| 2 | Bug hunt | todo | |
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
- Code: one file, `index.html` (CSS, markup, inline script, ~510 lines). No package.json, no dependencies.
- How each area is tested today: nothing is. There is no harness, no test, no CI, no coverage tool and no
  mutation tool. Every area (render, order, state, ui, style) has no harness.
- Phase 2 must build the smallest harness before it fixes anything. Suggested: a `tests/` folder with a
  `package.json` holding only devDependencies (`@playwright/test`), a Playwright config that serves the repo
  root on localhost (e.g. `python -m http.server`) or loads `file:///.../index.html`, and specs that stub
  `navigator.share` / `navigator.clipboard` / `location.href` to test each send path. Keep `node_modules`
  ignored and keep the shipped app dependency-free. Run with `npx playwright test` from `tests\`.
- Coverage: none yet. Phase 3 can use Playwright's Chromium JS coverage (`page.coverage.startJSCoverage`)
  on the inline script. Mutation: no tool fits an inline script well; phase 3 should mutate a scratch copy
  of `index.html` by script (flip conditions, drop calls) and check the specs fail.
- Doc map: `docs/DOC-MAP.md`, checked with `& $HOME\.claude\tools\Test-DocMap.ps1 -Fix -Quiet`.
- Scratch output `.playwright-mcp/` is git-ignored. `.gitattributes` (LF; CRLF for .ps1/.cmd) was added
  in its own commit; renormalising changed no files.

## Choices made

- Phase 7 marked as not applying (see above) rather than run on a non-game.
- Doc map kept in `docs/DOC-MAP.md` with an Area column naming the part of `index.html`, since there is
  only one source file.
- The findings table starts empty: phase 1 maps, it does not hunt.

## Notes for later phases

- GitHub Pages serves the repo root, so `CLAUDE.md`, `docs/` and any `tests/` folder are public. Fine as
  long as nothing private goes in them. Adding a `tests/` folder does not change deployment config.
- Leads for phase 2 (unverified, not yet findings): the last-resort toast says "copy the list" but the page
  offers no way to copy it; `renderGrid`/`renderCart` build HTML with template strings from config values
  (not user input, so likely safe, but phase 4 should confirm the note never reaches `innerHTML`);
  the Add button's 700 ms timeout re-renders the whole grid, which may drop focus for keyboard users.

## Phase log

### Phase 1 - Map (done)
Added `.gitattributes` and ignored `.playwright-mcp/` (separate commit), wrote `CLAUDE.md` and
`docs/DOC-MAP.md` (23 rows, check passes). No harness exists anywhere; phase 2 builds one first.
Phase 6 applies, 7 and 8 are skipped. No deploy steps.

## Deploy steps

None yet.
