# Backlog

Open work left after overhaul round 1, gathered from `docs/overhaul-state.md` (Deferred), the deferred and
needs-nick rows of `docs/overhaul-findings.md` and the top ten in `docs/overhaul-summary.md`. There is no
`docs/research.md` yet; `/research` would add feature rows here. Every session reads this file first and writes
it last. `/backlog` starts one session per batch; `/backlog work` does one batch.

Size: S under an hour, M a session, L several sessions. Value: 3 high, 1 low.

| id | item | source | size | value | status |
|---|---|---|---|---|---|
| B1 | Make the `grid.spec.js` "Added!" test wait on the label appearing instead of on timing (it missed the 700 ms label once on a loaded machine) | summary #8, state Deferred | S | 3 | done 2026-12-05 (B1 notes below) |
| B2 | Add a GitHub Actions workflow that runs the Playwright suite on push and pull request | summary #5, state Deferred | S | 3 | done 2026-12-05 (B2 notes below) |
| B3 | Manual phone check on the Pages URL: pick a colour on two cards, add both, remove one, add a note, Send, Start New Order. The real share sheet has never been tested | summary #2, state Deferred | S | 3 | needs-decision: Nick does this on a phone; no session can |
| B4 | Teach `$HOME\.claude\tools\Test-DocMap.ps1` to check each row's end line too (phase 9 found twelve stale end lines it passed) | summary #7, state Deferred | S | 2 | done 2026-12-07 (B4 notes below) |
| B5 | P2-8: the sms:/mailto: path counts the order as sent and never tries the clipboard. Also copy the order text before opening the link? | P2-8 | S | 2 | done 2026-12-05 (B5 notes below) |
| B6 | P6-17: show the count on Send ("Send 3 prints to Mimi") | P6-17 | S | 2 | done 2026-12-05 (B6 notes below) |
| B7 | P2-11: Send stays enabled after a send, so a second tap re-sends. Lock Send until the list changes or Start New Order? | P2-11 | S | 2 | done 2026-12-06 (B7 notes below) |
| B8 | P2-12: Start New Order clears the list and note without asking. Confirm first? | P2-12 | S | 2 | done 2026-12-06 (B8 notes below) |
| B9 | P5-11: update the picked card in place in `renderGrid` instead of rebuilding all twelve, dropping the focus-key save and restore; rerun the full mutation set after | P5-11 | M | 1 | done 2026-12-06 (B9 notes below) |
| B10 | P4-1 / P6-18: build cards with `textContent` so catalog names can hold `<`, and say "Pick a color first" on the disabled Add | P4-1, P6-18, summary #9 | M | 1 | done 2026-12-06 (B10 notes below) |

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
Unblocked 2026-12-07: the other session's work landed as tools commit 03b048a and both files are clean, so apply the
patch on top of it (it may need rebasing onto the new declaration check).

**B4, done 2026-12-07.** Tools commit 63e2f5e (on 03b048a, in `C:\Users\User1\.claude\tools`, not pushed: that repo's `main`
was already three commits ahead of origin). An end inside the declared block, or past it but not on a boundary, is
drift and `-Fix` moves it to the block end; `-StartOnly` keeps the first-line check. `Test-TestDocMap.ps1` passes
with a new case 10; case 9's wide range now ends on a boundary (3-11). MimiApp: 30 rows, 0 drifted. warcardgame's
four stale ends will now show as drift there.
**This batch also:** the Chromium build Playwright 1.65.2 needs (headless shell v1255) was missing from
`F:\tools\ms-playwright`, so every test failed to launch. `npx playwright install chromium` (in `tests\`)
fixed it. `Run-Tests.ps1` only installs browsers when `node_modules` is missing. B2 was not started (the
context budget ran out) and is next.

**B2, done 2026-12-05.** `.github/workflows/tests.yml` runs `npm ci`, `npx playwright install --with-deps
chromium` and the suite from `tests/` on every push and pull request (read-only token, results uploaded on
failure). `tests/specs/ci.spec.js` checks the workflow keeps doing that. The first runs on GitHub passed in about 40 s.

**B5, done 2026-12-05.** On the sms:/mailto: path the order is now copied too: the copy starts before the link
opens (not awaited, so the tap still counts for the link) and a toast says "I copied your order too" once it lands.
A new `copyText` backs both this and the clipboard fallback. The order still counts as sent. Four new mutants;
all 19 send mutants killed.

**B6, done 2026-12-05.** Send reads "Send 3 prints to Mimi" (singular for one, `MIMI.name` for the name) and
"Send Order to Mimi" when the list is empty; the label is `#sendLabel` inside `#sendBtn`, set in `renderCart`.
Fits at 320 px (wraps to two lines next to Start New Order). For B7 and B8: the B6 test in `ui.spec.js` presses
Send then Start New Order, so B8's confirm step must update it. Suite 53 passed on `main`; pushed.

**B7, done 2026-12-06.** After a send (share, sms/email link or clipboard) Send reads "Sent to Mimi! ✓" and is
disabled (`sendLocked`, drawn by the new `renderSendBtn`) until a print is added or removed or Start New Order.
Editing the note does not unlock it, as Nick's wording said; unlocking on a note edit is a one-line change if he wants it.
A keyboard send moves focus to Start New Order. Cancel and failure still leave Send enabled. 6 tests, 7 mutants, all killed.

**B8, done 2026-12-06.** Start New Order opens a modal `<dialog id="confirmNew">`: "Start a new order? 🧹 This clears
your print list and your note." Focus starts on "No, keep it"; "Yes, start fresh" runs `startNewOrder`. No, Esc or a tap on the
dimmed page keeps everything. `helpers.js` gains `confirmNewOrder`; the screenshot script gains `9-confirm-new-order`. 9
mutants: 8 killed, and `confirm-no-autofocus` is marked equivalent (Chromium focuses the first button anyway). Suite 61 passed.

**This batch also:** B9 was not started. It is an M row and ends with a full mutation rerun, and on this machine (other
sessions running) each mutant takes 1-4 min, so the full set of about 100 takes hours. Run it in the background and wait.
Possible follow-up for Nick (not a row yet): `.new-order-btn` uses `--purple` text on white, about 4.4:1, just under AA. The
new confirm box uses `--btn-purple` instead.

**B9, done 2026-12-06.** `renderGrid` builds the twelve cards once at boot. `cardEls` (itemId -> card, swatches,
Add) and the new `updateCard(item)` refresh only the card that changed, on a pick, an Add and the 700 ms reset.
`focusKey`, `data-focus-key` and the CSS.escape lookup are gone: the nodes persist, so focus stays put. The one kept
case: a focused Add that is about to be disabled hands focus to the picked swatch first. Two tests (nodes are the
same objects after a pick, an Add and the reset; keyboard Add moves focus to the swatch); 21 grid mutants, all killed.

**B10, done 2026-12-06.** Cards and print-list rows are built with `createElement` and `textContent`, and colour hexes
go through `element.style.background`, so a catalog or colour name with `<` or `&` shows as text (P4-1 and P6-18 are
now "fixed (backlog B10)"; CLAUDE.md Configure says so). The disabled Add reads "Pick a color first" until a colour is
picked, and again after the reset. A security test puts markup in every config string; a test covers the three labels.

**This batch also:** the full mutation run after B9 and B10 on `main` (116 mutants, 55 min at `-Workers 4`) killed 114.
`grid-dot-colour` survived because no test checked the swatch dots' colour; a new `ui.spec.js` test now compares
each dot with `COLORS` and kills it. `confirm-no-autofocus` stays marked equivalent. Suite 66 passed on `main`.
No todo rows are left: B3 waits on Nick's phone check (B4 has since been done, 2026-12-07).
