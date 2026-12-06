# Mimi's 3D Print Shop

A kid-friendly pretend 3D-print shop. A child picks an item (dragon, T-Rex, race car...), picks a filament
colour on that item's card, adds it to a print list, optionally writes a note, and sends the order to Mimi.
Sending uses the device share sheet, then an SMS or email link if `MIMI.phone` / `MIMI.email` is set, then
the clipboard.

- One file: [index.html](index.html) holds the CSS, markup and script. No build step, no dependencies.
- No backend, no accounts, no localStorage: the cart lives in memory and is gone on reload. Keep it that way
  unless Nick approves otherwise.
- Deployed by GitHub Pages from the repo root on `main`. Everything in the repo is public there, docs
  included, so never commit a real phone number, email or anything private.

## Run

Open the file directly:

```powershell
Start-Process .\index.html
```

Or serve it on localhost (the share sheet and clipboard need a secure context, and localhost counts):

```powershell
python -m http.server 8000 --bind 127.0.0.1
```

then open http://127.0.0.1:8000/. Keep the `--bind`: without it the server answers the whole LAN and serves
every file in the folder, `.git` included (and plain http over the LAN is not a secure context, so the share
sheet and clipboard would not work there anyway). On a desktop browser without `navigator.share` the order is copied to
the clipboard; to see the share sheet, open the Pages URL on a phone.

## Build

None. Edit `index.html`, commit, push to `main`; Pages updates in about a minute.

## Test

Playwright browser tests live in `tests/` (dev-only `package.json`; the app itself stays dependency-free). The
runner installs them on first use, serves the repo root on http://127.0.0.1:8765/ and runs every spec in Chromium
(it never reuses a server already on that port, so a busy port fails the run rather than testing another site):

```powershell
& .\tests\Run-Tests.ps1 -Quiet
```

Coverage and mutation (both for the inline script; neither touches `index.html`):

```powershell
& .\tests\Run-Tests.ps1 -Quiet -Coverage
```

```powershell
& .\tests\Run-Mutation.ps1 -Workers 4
```

Screenshots of every screen at phone, tablet and desktop widths, for a UI check (writes to `tests\test-results\screenshots` unless `-OutDir` says otherwise):

```powershell
& .\tests\Take-Screenshots.ps1
```

GitHub Actions runs the same suite on every push and pull request (`.github/workflows/tests.yml`;
`tests/specs/ci.spec.js` checks the workflow still installs the locked tree and runs from `tests/`).

`-Coverage` prints the line coverage and every line no test ran. `Run-Mutation.ps1` applies each mutant in
`tests/mutants.js` to a scratch copy, served on a free port, and expects the suite to fail on it; add a mutant there when you add
behaviour. On a busy machine pass `-Workers 2` or `4` so page loads stay inside the 30 s test timeout.

Specs are in `tests/specs/`; `helpers.js` stubs `navigator.share` and `navigator.clipboard`, and sets `MIMI.phone` /
`MIMI.email` by rewriting the served page, so every send path is testable. Set `$env:MIMI_APP_DIR` to serve another
copy of the app (a scratch or mutated `index.html`). The manual check is still worth a look on a phone: pick a
colour on two cards, add both, remove one, add a note, press Send, then Start New Order and Yes.

## Configure

The top of the `<script>` block: `MIMI` (recipient), `ORDER_TITLE` (share title and email subject), `CATALOG`
(items) and `COLORS` (filaments). See the [README](README.md). Ids are only used as object keys, so any id is
safe; names, blurbs and emoji are written with `textContent`, so `<` and `&` show as plain text.

## Areas

Line ranges for every key symbol are in [docs/DOC-MAP.md](docs/DOC-MAP.md). After editing `index.html`,
refresh them:

```powershell
& $HOME\.claude\tools\Test-DocMap.ps1 -Fix -Quiet
```

The check only looks at each row's first line: after a function grows or shrinks, correct its end line by hand.

| Area | Where in index.html | What |
|---|---|---|
| style | `<style>` | Palette, catalog grid, cards, swatches, print list, send bar, toast |
| markup | `<body>` | Header, the three numbered steps, send bar, the Start New Order confirm box, toast element |
| config | top of `<script>` | `MIMI`, `CATALOG`, `COLORS` |
| state | `cart`, `cardColorSelection`, `justAdded`, `orderWasSent`, `lastRemoveAt`, `sendLocked`, `cardEls` | In-memory cart, the colour picked on each card, the cards showing "Added!", whether the listed order went out, the last ✕ tap, whether Send is locked after a send, each card's elements |
| render | `renderGrid`, `updateCard`, `renderCart`, `renderSendBtn` | Build the catalog once and update one card per pick or Add; rebuild the print list from state |
| order | `buildOrderText`, `sendOrder`, `trySendOrder`, `orderSent`, `askNewOrder`, `startNewOrder` | Make the message, send it, ask, reset |
| ui | `showToast` | Toast messages (`#toast` is a polite live region) |
| boot | last lines of `<script>` | Wire the two bar buttons, first render |

## Behaviour the tests pin down

Read these before changing the render or send code; each came from a bug fixed in the overhaul.
- `renderGrid` builds the twelve cards once, at boot; a pick, Add or the 700 ms reset runs `updateCard` on that
  card only, so no button is replaced and focus stays put. When the focused Add turns disabled ("Added!"),
  focus moves to that card's picked swatch first.
- After Add, the card shows "Added!" for 700 ms from `justAdded`; a colour picked meanwhile is kept.
- A ✕ within 400 ms of the last one is ignored (a double-tap is two clicks); focus moves to the next row's ✕,
  else the previous one, else the empty-list hint.
- `sendOrder` ignores taps while a send is in flight. Share, then `sms:`, then `mailto:`, then the clipboard;
  closing the share sheet (AbortError) changes nothing.
- After a send, Start New Order stays shown while any sent item is still listed (`orderWasSent`).
- After a send, Send reads "Sent to Mimi! ✓" and stays disabled (`sendLocked`) until a print is added or removed
  or Start New Order; editing the note does not unlock it. A keyboard send moves focus to Start New Order.
- Start New Order opens the `#confirmNew` modal `<dialog>` on "No, keep it". Only "Yes, start fresh" runs
  `startNewOrder`; No, Esc or a tap on the dimmed page closes it and keeps the list and note.
- Colours meet WCAG AA: button gradients use the `--btn-*` variables and secondary text `--muted`; the
  brighter `--pink`/`--purple`/`--blue` are for the title and accents only.

## Scripts

Every script is listed in [tools/README.md](tools/README.md); register new ones there.

## Overhaul

Round 1 of a multi-session quality pass ran phases 1-6 and 9 (7 and 8 skipped): `docs/overhaul-state.md` is its
ledger, `docs/overhaul-findings.md` its findings table and `docs/overhaul-summary.md` what changed and what to do
next. Phase 10 (`/land`) merges it to `main`.
