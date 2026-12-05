# Backlog

Open work left after overhaul round 1, gathered from `docs/overhaul-state.md` (Deferred), the deferred and
needs-nick rows of `docs/overhaul-findings.md` and the top ten in `docs/overhaul-summary.md`. There is no
`docs/research.md` yet; `/research` would add feature rows here. Every session reads this file first and writes
it last. `/backlog` starts one session per batch; `/backlog work` does one batch.

Size: S under an hour, M a session, L several sessions. Value: 3 high, 1 low.

| id | item | source | size | value | status |
|---|---|---|---|---|---|
| B1 | Make the `grid.spec.js` "Added!" test wait on the label appearing instead of on timing (it missed the 700 ms label once on a loaded machine) | summary #8, state Deferred | S | 3 | done 2026-12-05 (B1 notes below) |
| B2 | Add a GitHub Actions workflow that runs the Playwright suite on push and pull request | summary #5, state Deferred | S | 3 | todo |
| B3 | Manual phone check on the Pages URL: pick a colour on two cards, add both, remove one, add a note, Send, Start New Order. The real share sheet has never been tested | summary #2, state Deferred | S | 3 | needs-decision: Nick does this on a phone; no session can |
| B4 | Teach `$HOME\.claude\tools\Test-DocMap.ps1` to check each row's end line too (phase 9 found twelve stale end lines it passed) | summary #7, state Deferred | S | 2 | blocked 2026-12-05 (B4 notes below) |
| B5 | P2-8: the sms:/mailto: path counts the order as sent and never tries the clipboard. Also copy the order text before opening the link? | P2-8 | S | 2 | todo (Nick, 2026-12-05: build it) |
| B6 | P6-17: show the count on Send ("Send 3 prints to Mimi") | P6-17 | S | 2 | todo (Nick, 2026-12-05: build it; update the specs and mutants keyed on the label) |
| B7 | P2-11: Send stays enabled after a send, so a second tap re-sends. Lock Send until the list changes or Start New Order? | P2-11 | S | 2 | todo (Nick, 2026-12-05: build it; Send locks after a send until the list changes or Start New Order) |
| B8 | P2-12: Start New Order clears the list and note without asking. Confirm first? | P2-12 | S | 2 | todo (Nick, 2026-12-05: build it; ask before clearing, in a child-friendly way) |
| B9 | P5-11: update the picked card in place in `renderGrid` instead of rebuilding all twelve, dropping the focus-key save and restore; rerun the full mutation set after | P5-11 | M | 1 | todo |
| B10 | P4-1 / P6-18: build cards with `textContent` so catalog names can hold `<`, and say "Pick a color first" on the disabled Add | P4-1, P6-18, summary #9 | M | 1 | todo |

Not listed: the declined low-value findings (P2-7, P2-10, P2-14, P4-3, P4-4, P4-9, P5-9, P5-10); each has its
reason in `docs/overhaul-findings.md` and needs no action unless circumstances change. `/research` (summary #10)
is its own command, not a backlog row.

No L items, so nothing to split. Nick reviewed the list on 2026-12-05: build all four kid-facing changes (B5-B8), strike nothing, work in the order listed.

## Batch notes

**B1, done 2026-12-05.** The "Added!" test in `grid.spec.js` now runs on Playwright's fake clock, paused after
load, and moves time with `page.clock.runFor`. The 700 ms label can no longer reset before it is checked. P2-2 and
P2-3 (`render.spec.js`) and the "Added!" contrast check (`ui.spec.js`) had the same race and got the same fix.
`helpers.js` gains `openAppPaused`, `tap`, `tapAdd` and `tapAddItem`. A paused clock also stops
requestAnimationFrame, so tests on it click inside the page, not with Playwright's click. Suite 43 passed.
Grid mutants 19/19 killed. The five changed tests passed 8 runs each.

**B4, blocked 2026-12-05.** `$HOME\.claude\tools` is a git repo, and another session had uncommitted work in
`Test-DocMap.ps1` and `Test-TestDocMap.ps1` (a declaration check, a new case 9). This batch left both files as it
found them. The finished change (an end inside the block is drift; an end past it passes only on a boundary;
`-StartOnly` keeps the old check) is saved with a hand-over note in the side-session notes folder
`local_65351ebc-89f9-4e89-9e88-18d217cbc5d7` (`B4-handover.md`, `B4-Test-DocMap-end-check.patch`). Apply it once
that work is committed. That session's case 9 needs one fixture changed, as the note says. Read-only survey:
MimiApp and letter-tracer pass, and warcardgame has four genuinely stale ends.

**This batch also:** the Chromium build Playwright 1.65.2 needs (headless shell v1255) was missing from
`F:\tools\ms-playwright`, so every test failed to launch. `npx playwright install chromium` (in `tests\`)
fixed it. `Run-Tests.ps1` only installs browsers when `node_modules` is missing. B2 was not started (the
context budget ran out) and is next.
