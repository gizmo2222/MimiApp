# Overhaul summary (round 1)

A seven-session quality pass on `index.html`, phases on branches `overhaul/phase-1` to `overhaul/phase-9`, each
cut from the one before (phase 1 from `main` at 1252fcc). Nothing is merged or pushed yet: phase 10 (`/land`)
does that. Ledger: [overhaul-state.md](overhaul-state.md). Every finding by id: [overhaul-findings.md](overhaul-findings.md).

At the end: 43 Playwright tests pass, line coverage of the inline script is 100%, 82 of 82 mutants are killed,
`npm audit` reports 0. The app is still one dependency-free file; the tests live in a dev-only `tests/` folder.

## What changed, per phase

| Phase | What changed |
|---|---|
| 1 Map | `CLAUDE.md` and `docs/DOC-MAP.md` written; `.gitattributes` added (LF, CRLF for `.ps1`); `.playwright-mcp/` ignored. No test harness existed. Phase 7 marked as not applying. |
| 2 Bug hunt | Built the Playwright harness (`tests\Run-Tests.ps1`, `helpers.js` stubs share/clipboard and sets phone/email by rewriting the page). 14 findings: 7 fixed, each with a test seen failing first: double-tap removing two rows (P2-1), a colour pick lost and a duplicate Add in the 700 ms after Add (P2-2, P2-3), focus dropped on re-render and on remove (P2-4, P2-5), Start New Order hidden too early (P2-6), a second Send tap while the share sheet is open (P2-9). 6 declined, 1 refuted. |
| 3 Tests | `-Coverage` switch and `tests\coverage-report.js`; `Run-Mutation.ps1` with hand-written find/replace mutants on a scratch copy. New `grid.spec.js` and `order.spec.js` (33 tests in all); coverage 97.4% to 99.5%, then 100% after phase 5 removed dead code. |
| 4 Security | 9 findings: 3 fixed (local server docs now `--bind 127.0.0.1`, `npm ci` in the runner, `CSS.escape` on ids in the focus lookup), 2 refuted (the child's note never reaches HTML or a URL; nothing private in the repo or its history), 4 declined (no CSP or anti-framing possible on Pages that would block anything real). |
| 5 Clean-up | 11 findings: 8 fixed (dead fallback, unused CSS, `ORDER_TITLE`, one link branch for sms/mailto, a plain toast timer, one card locator in tests, an unused npm script), 2 declined, 1 deferred (P5-11). No behaviour change. |
| 6 UI | `tests\Take-Screenshots.ps1` (8 states at 320/375/768/1280 px). 18 findings: 15 fixed: WCAG AA contrast for buttons, muted and disabled text; real `h2` headings; a labelled note; a live-region toast; a 3 px focus ring; reduced motion; decorative emoji hidden from screen readers; the 320 px bar; toast copy that no longer overclaims ("Order shared!", "Show Mimi your print list instead!"). 1 refuted, 2 declined. `ui.spec.js` and 22 `ui-*` mutants. |
| 7 Simulation | Skipped: not a game or simulation. |
| 8 Research | Skipped: `/research` runs it when Nick asks. |
| 9 Wrap-up | `CLAUDE.md` refreshed (state and order symbols, the behaviour the tests pin down, the script index), doc-map end lines corrected (the checker only checks start lines), this summary. |

## What was left

Deferred: P5-11 (rebuild one card instead of the whole grid; risky-surface).

Declined, needs Nick: P2-8 (sms/mailto counted as sent before the link opens), P2-11 (Send stays enabled after a
send), P2-12 (Start New Order clears without asking), P6-17 (count on the Send button).

Declined, low-value: P2-7, P2-10, P2-14, P4-1, P4-3, P4-4, P4-9, P5-9, P5-10, P6-18. Reasons are in the findings table.

Not checked by any phase: the share sheet on a real phone (the tests stub `navigator.share`), and that Pages
serves the merged branch.

## Top ten things to do next

1. Run `/land` to merge the phases to `main`; Pages then deploys every fix above. No other deploy step.
2. Do the manual phone check from `CLAUDE.md` on the Pages URL: pick a colour on two cards, add both, remove one,
   add a note, Send, then Start New Order. The real share sheet has never been tested.
3. Decide the send-chain questions (P2-8, P2-11, P2-12): whether sms/mailto should also copy to the clipboard,
   whether Send should lock after a send, and whether Start New Order should ask first.
4. Decide P6-17: show the number of prints on the Send button ("Send 3 prints to Mimi").
5. Add a GitHub Actions workflow that runs `tests\Run-Tests.ps1 -Quiet` on push (deployment and CI config were
   off-limits to the overhaul, so there is no CI yet).
6. P5-11: update the picked card in place instead of rebuilding all twelve; it would remove the focus save and
   restore, but rerun the full mutation set after.
7. Teach `$HOME\.claude\tools\Test-DocMap.ps1` to check end lines too: in phase 9 twelve rows had stale end
   lines that it passed.
8. The `grid.spec.js` "Added!" test can miss the 700 ms label on a loaded machine (phase 6 saw it fail once);
   wait on the label appearing rather than on timing, or quarantine it if it fails again.
9. P4-1 / P6-18 if the catalog grows: build cards with `textContent` so names can hold `<`, and say "Pick a color
   first" on the disabled Add.
10. Run `/research` when Nick wants new features (more items, a "surprise me" pick, order history would need
    Nick's approval since the app keeps no storage).
