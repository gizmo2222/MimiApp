# Overhaul findings

One row per finding. Status: fixed, refuted, deferred or declined. Reason (when deferred or declined):
needs-nick, risky-surface, off-limits, no-harness, too-large or low-value.

| id | file:line | what | status | reason |
|---|---|---|---|---|
| P2-1 | index.html:429-432 | Double-tap on a print-list ✕ removes two items: the rows are rebuilt after the first click and the second lands on the next row's ✕ (`touch-action:manipulation` makes a double-tap two clicks) | fixed | |
| P2-2 | index.html:379-401 | A colour picked on the same card within 700 ms of Add is wiped when the pending timer deletes the card's selection | fixed | |
| P2-3 | index.html:381,392-401 | Any grid re-render inside the 700 ms after Add rebuilds the card from state, so "Added!" turns back into an enabled Add and a second tap adds a duplicate | fixed | |
| P2-4 | index.html:350,381,400 | Keyboard focus falls to `<body>` on every grid re-render (swatch pick, and 700 ms after Add) | fixed | |
| P2-5 | index.html:410-431,500 | Keyboard focus falls to `<body>` after removing a print-list row and after Start New Order | fixed | |
| P2-6 | index.html:410,492-495 | After a send, changing the list hides Start New Order while the sent items stay in the cart, so the next send repeats them | fixed | |
| P2-7 | index.html:483-488 | When share and clipboard both fail (e.g. http over LAN, not a secure context) the toast says "copy the list" but the order text is nowhere to copy | declined | low-value: only off the HTTPS deploy, and the print list stays on screen as selectable text; the toast wording ("copy the list") is a phase 6 copy item |
| P2-8 | index.html:471-480 | sms:/mailto: path calls `orderSent()` before navigating; with no handler nothing happens, yet the order is treated as sent and the clipboard is never tried | declined | needs-nick: a page cannot tell whether an sms:/mailto: handler exists, and README sets the chain; also copying to the clipboard there is a feature choice |
| P2-9 | index.html:456-469,504 | Send is not guarded while a send is in flight; a second tap makes `navigator.share` reject with InvalidStateError, which falls through to sms/mailto/clipboard under the open sheet | fixed | |
| P2-10 | index.html:466 | AbortError is treated as user cancel only, but browsers also reject with AbortError when there are no share targets: the tap then does nothing at all | declined | low-value: platforms that ship share() always offer text targets, and the case cannot be told apart from a cancel |
| P2-11 | index.html:492-495 | Send stays enabled after a successful send, so tapping it again sends a duplicate (comment at 491 says the flow should prevent this) | declined | needs-nick: re-sending on purpose is reasonable since share() resolving does not prove delivery; the Start New Order offer (P2-6) is the safeguard |
| P2-12 | index.html:461-462,497-502 | `share()` resolving means a target was picked, not that a message went; toast says "Order sent!" and Start New Order clears cart and note without confirmation | declined | needs-nick: no API reports delivery; the "Order sent!" wording is a phase 6 copy item |
| P2-13 | index.html:467-484 | After a failed `share()`, the tap's user activation may be used up, so the clipboard fallback rejects | refuted | |
| P2-14 | index.html:471-479 | `MIMI.phone`/`MIMI.email` go into URLs untrimmed and unencoded: a whitespace phone is truthy, a `#` cuts off `&body=` | declined | low-value: config Nick sets in the file; README gives the format |
| P3-1 | index.html:424-425 | `renderGrid` focus fallback `\|\| card.querySelector(".swatch-btn")` can never run: focus is only restored from an Add button that is disabled, and a disabled Add with no colour picked cannot hold focus, so `.swatch-btn.selected` always exists when it is reached (mutant `grid-focus-first-swatch` survives as equivalent) | deferred | low-value: harmless dead branch; phase 5 can drop it |
