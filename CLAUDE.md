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

`-Coverage` prints the line coverage and every line no test ran. `Run-Mutation.ps1` applies each mutant in
`tests/mutants.js` to a scratch copy, served on a free port, and expects the suite to fail on it; add a mutant there when you add
behaviour. On a busy machine pass `-Workers 2` or `4` so page loads stay inside the 30 s test timeout.

Specs are in `tests/specs/`; `helpers.js` stubs `navigator.share` and `navigator.clipboard`, and sets `MIMI.phone` /
`MIMI.email` by rewriting the served page, so every send path is testable. Set `$env:MIMI_APP_DIR` to serve another
copy of the app (a scratch or mutated `index.html`). The manual check is still worth a look on a phone: pick a
colour on two cards, add both, remove one, add a note, press Send, then Start New Order.

## Configure

The top of the `<script>` block: `MIMI` (recipient), `CATALOG` (items) and `COLORS` (filaments). See the
[README](README.md).

## Areas

Line ranges for every key symbol are in [docs/DOC-MAP.md](docs/DOC-MAP.md). After editing `index.html`,
refresh them:

```powershell
& $HOME\.claude\tools\Test-DocMap.ps1 -Fix -Quiet
```

| Area | Where in index.html | What |
|---|---|---|
| style | `<style>` | Palette, catalog grid, cards, swatches, print list, send bar, toast |
| markup | `<body>` | Header, the three numbered steps, send bar, toast element |
| config | top of `<script>` | `MIMI`, `CATALOG`, `COLORS` |
| state | `cart`, `cardColorSelection` | In-memory cart and the colour picked on each card |
| render | `renderGrid`, `renderCart` | Rebuild the catalog and the print list from state |
| order | `buildOrderText`, `sendOrder`, `orderSent`, `startNewOrder` | Make the message, send it, reset |
| ui | `showToast` | Toast messages |

## Overhaul

A multi-session quality pass is under way: `docs/overhaul-state.md` is its ledger and
`docs/overhaul-findings.md` its findings table.
