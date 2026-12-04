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
| P3-1 | index.html:424-425 | `renderGrid` focus fallback `\|\| card.querySelector(".swatch-btn")` can never run: focus is only restored from an Add button that is disabled, and a disabled Add with no colour picked cannot hold focus, so `.swatch-btn.selected` always exists when it is reached (mutant `grid-focus-first-swatch` survived as equivalent) | fixed | |
| P4-1 | index.html:367-373,385,421,443-447 | Config strings (`CATALOG` emoji/name/blurb, `COLORS` name/hex) are interpolated into `innerHTML`, a `style` attribute and a `querySelector` string: not reachable by any untrusted input, but a catalog name with `<` or `&` (README tells Nick to edit it) renders as markup, and a `"` in an id makes the focus lookup throw | declined | low-value: no input other than Nick's own config reaches these sinks (cart entries are the CATALOG/COLORS objects); `&` and `<3` already render fine, only `<letter` would not, so a DOM rewrite costs more than it buys. The one real edge, a quote in an id, is P4-8 |
| P4-2 | index.html:474,518,524 | The child's note (the only free-text input) could reach HTML or a URL unescaped | refuted | |
| P4-3 | index.html:518,524 | `MIMI.phone` / `MIMI.email` go into the `sms:` / `mailto:` URL unencoded | declined | low-value: same as P2-14; the scheme is fixed (`sms:`/`mailto:`), so config cannot make it `javascript:` |
| P4-4 | index.html:1-7 | No Content-Security-Policy (GitHub Pages sends no security headers; only a `<meta>` CSP is possible) | declined | low-value: a hash breaks on every config edit and on the tests' page rewrite, `'unsafe-inline'` blocks nothing, there is no injection path (P4-1, P4-2) and `frame-ancestors` cannot be set from a meta tag |
| P4-5 | CLAUDE.md:25 | The documented local server `python -m http.server 8000` binds every interface, so the whole working tree (`.git`, untracked and ignored files) is readable from the LAN while it runs | fixed | |
| P4-6 | tests/Run-Tests.ps1:44 | First-use install runs `npm install`, which may re-resolve and rewrite `package-lock.json` instead of installing exactly the locked tree (`npm ci`) | fixed | |
| P4-7 | (repo) | Pages publishes the whole repo root (docs, tests, tools, CLAUDE.md): private data could be exposed | refuted | |
| P4-8 | index.html:420-422 | A `"` or backslash in a CATALOG or COLORS id makes the focus-restore selector throw inside the swatch and Add handlers: focus is lost and the Add timer never resets "Added!" (now `CSS.escape`; test in `security.spec.js`, mutant `grid-focus-key-unescaped`) | fixed | |
| P4-9 | index.html:303 | Any site can frame the app (Pages sends no X-Frame-Options and `frame-ancestors` cannot go in a meta tag) | declined | low-value: a framing site must itself grant share/clipboard to the frame, and an order only ever goes to the recipient Nick configured; a frame-buster adds code for no real gain |
| P5-1 | index.html:422-425 | P3-1's unreachable first-swatch fallback in the `renderGrid` focus restore: dropped, the comment says why a picked swatch always exists; the equivalent mutant became `grid-focus-no-fallback` (no fallback at all) | fixed | |
| P5-2 | index.html:9-18 | `--yellow` custom property defined but never used | fixed | |
| P5-3 | index.html:71-77 | `.item-card` `transition:border-color` never runs: every render builds new cards with the colour already set | fixed | |
| P5-4 | index.html:304,507,520 | The literal "3D Print Order" written twice (share title, email subject): now `ORDER_TITLE` | fixed | |
| P5-5 | index.html:517-525 | The `sms:` and `mailto:` branches repeated `orderSent(); location.href = ...; return;`: now one `link` chosen phone-first; mutants `send-link-not-sent`, `send-email-first`, `send-email-ignored` cover it, and `helpers.js` now records any `location.href` assignment, not only a template literal | fixed | |
| P5-6 | index.html:481-487 | The toast timer lived on the function object (`showToast._t`): now a plain `toastTimer` variable | fixed | |
| P5-7 | tests/specs/helpers.js:75-84 | The card locator was written three ways (grid.spec's exact `card()`, render.spec's `hasText ... .first()`, `addItem`'s substring `hasText`, which would match two cards if one name held another): one exact `card()` helper now | fixed | |
| P5-8 | tests/package.json:7 | `test:quiet` npm script unused (Run-Tests.ps1 calls npx directly) | fixed | |
| P5-9 | index.html:118-124,146-150,178-183,246-250 | Disabled-button styles (Add, Send) and the swatch-circle ring (card dot, print-list dot) are near-duplicates | declined | low-value: a shared selector would couple unrelated parts to save a few lines; phase 6 may restyle them anyway |
| P5-10 | index.html:230 | `.new-order-btn[hidden]{display:none}` is redundant today: the class sets no `display`, so the UA rule already hides it | declined | low-value: it guards the hide if a `display` is ever added to the button |
| P5-11 | index.html:351-428 | `renderGrid` rebuilds all twelve cards on every swatch pick and Add, which is why it needs the focus-key save and restore | deferred | risky-surface: updating one card in place would drop that code but rewrites the render path phase 2's fixes (P2-2..4, P4-8) and most specs rest on |
| P6-1 | index.html:20-21,252 | Send button: white label on #3ad685 to #3aa0ff is 1.9:1 to 2.7:1 (needs 4.5:1) | fixed | |
| P6-2 | index.html:18-19,149,167 | Add button: white on the pink-to-purple gradient is 2.9:1, and on the green "Added!" state under 2:1 | fixed | |
| P6-3 | index.html:17,105,173,201 | Item blurbs, print-list colour names and the empty-list hint (#8a7fa3, #a99bc7) are 3.7:1 and 2.6:1 on white | fixed | |
| P6-4 | index.html:108-114,301-309 | The three step titles are styled divs, not headings, and purple at 18.4px is 3.8:1 (normal-size text needs 4.5:1) | fixed | |
| P6-5 | index.html:160-165,264-268 | Disabled Add and Send labels are 1.5:1 on their grey fill: the main call to action is unreadable until something is added | fixed | |
| P6-6 | index.html:309 | The note textarea has no accessible name (its step title is not a label) | fixed | |
| P6-7 | index.html:318 | Toasts (sent, copied, failed) are not announced to screen readers: no `role="status"`/`aria-live` | fixed | |
| P6-8 | index.html:53-58,296 | `background-clip:text` on the whole h1 paints the title emoji as flat gradient silhouettes, and the heading's name reads the emoji aloud | fixed | |
| P6-9 | index.html:315,386,396-397,465-470 | Decorative item emoji, cart emoji, cart swatch and the rocket are read aloud; each card's twelve swatches are an unnamed run of buttons; Send and ✕ have no `type` | fixed | |
| P6-10 | index.html:39-40,132-139 | Keyboard focus is the thin default ring, square around round swatches; the empty-list hint (focused after the last remove) shows nothing | fixed | |
| P6-11 | index.html:137,197 | The white filament swatch is almost invisible on a white card: its ring (#e2d9f5) is 1.3:1 | fixed | |
| P6-12 | index.html:234-236 | At 320px with Start New Order shown, the Send label wraps to three lines and crowds the bar | fixed | |
| P6-13 | index.html:530 | After the share sheet closes the toast says "Order sent!" though only a target was picked (copy part of P2-12) | fixed | |
| P6-14 | index.html:554 | The last-resort toast says "copy the list and send it yourself" with nothing on the page to copy (copy part of P2-7) | fixed | |
| P6-15 | index.html:41-43,571-572 | `prefers-reduced-motion` is ignored: Start New Order always smooth-scrolls and swatches and toast animate | fixed | |
| P6-16 | index.html | Performance: one 19 KB file, system fonts, no images or requests; no layout overflow or console errors at 320, 375, 768 or 1280 px in any of 8 states | refuted | |
| P6-17 | index.html:315 | The Send button does not say how many prints are in the list | declined | needs-nick: changes the button copy children see; the list is on screen above it |
| P6-18 | index.html:160-165 | The disabled Add button could say "Pick a color first" instead of staying "Add to Print List" | declined | low-value: the disabled state is now legible (P6-5) and the label is what most specs and mutants key on |
