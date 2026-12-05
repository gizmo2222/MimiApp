# Backlog

Open work left after overhaul round 1, gathered from `docs/overhaul-state.md` (Deferred), the deferred and
needs-nick rows of `docs/overhaul-findings.md` and the top ten in `docs/overhaul-summary.md`. There is no
`docs/research.md` yet; `/research` would add feature rows here. Every session reads this file first and writes
it last. `/backlog` starts one session per batch; `/backlog work` does one batch.

Size: S under an hour, M a session, L several sessions. Value: 3 high, 1 low.

| id | item | source | size | value | status |
|---|---|---|---|---|---|
| B1 | Make the `grid.spec.js` "Added!" test wait on the label appearing instead of on timing (it missed the 700 ms label once on a loaded machine) | summary #8, state Deferred | S | 3 | todo |
| B2 | Add a GitHub Actions workflow that runs the Playwright suite on push and pull request | summary #5, state Deferred | S | 3 | todo |
| B3 | Manual phone check on the Pages URL: pick a colour on two cards, add both, remove one, add a note, Send, Start New Order. The real share sheet has never been tested | summary #2, state Deferred | S | 3 | needs-decision: Nick does this on a phone; no session can |
| B4 | Teach `$HOME\.claude\tools\Test-DocMap.ps1` to check each row's end line too (phase 9 found twelve stale end lines it passed) | summary #7, state Deferred | S | 2 | todo |
| B5 | P2-8: the sms:/mailto: path counts the order as sent and never tries the clipboard. Also copy the order text before opening the link? | P2-8 | S | 2 | needs-decision: recommend yes, copy first; it is harmless and covers a phone with no SMS or mail app |
| B6 | P6-17: show the count on Send ("Send 3 prints to Mimi") | P6-17 | S | 2 | needs-decision: recommend yes; specs and mutants keyed on the label get updated with it |
| B7 | P2-11: Send stays enabled after a send, so a second tap re-sends. Lock Send until the list changes or Start New Order? | P2-11 | S | 2 | needs-decision: recommend leave as is; share() resolving does not prove delivery, so re-sending on purpose is fair, and Start New Order is the safeguard |
| B8 | P2-12: Start New Order clears the list and note without asking. Confirm first? | P2-12 | S | 2 | needs-decision: recommend leave as is; it only shows after a send, and a confirm dialog is clumsy for a child |
| B9 | P5-11: update the picked card in place in `renderGrid` instead of rebuilding all twelve, dropping the focus-key save and restore; rerun the full mutation set after | P5-11 | M | 1 | todo |
| B10 | P4-1 / P6-18: build cards with `textContent` so catalog names can hold `<`, and say "Pick a color first" on the disabled Add | P4-1, P6-18, summary #9 | M | 1 | todo |

Not listed: the declined low-value findings (P2-7, P2-10, P2-14, P4-3, P4-4, P4-9, P5-9, P5-10); each has its
reason in `docs/overhaul-findings.md` and needs no action unless circumstances change. `/research` (summary #10)
is its own command, not a backlog row.

No L items, so nothing to split.
