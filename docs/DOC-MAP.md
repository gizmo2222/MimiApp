# Doc map

One row per key symbol. Line ranges are checked by `$HOME\.claude\tools\Test-DocMap.ps1` (run with `-Fix`
after editing `index.html`). Everything lives in one file, so the Area column is the part of that file.

| Area | File | Symbol | Lines | What it is |
|---|---|---|---|---|
| style | index.html | `:root` | 9-19 | Colour palette and shadow as CSS custom properties |
| style | index.html | `.grid` | 57-69 | Catalog layout: one column on phones, auto-fill grid from 640px |
| style | index.html | `.item-card` | 70-96 | Catalog card, its emoji, name and blurb |
| style | index.html | `.swatch-btn` | 107-130 | 44px colour swatch button and its selected/pressed states |
| style | index.html | `.item-add-btn` | 131-154 | "Add to Print List" button, disabled and "added" states |
| style | index.html | `.cart` | 161-195 | Print list box, rows and remove button |
| style | index.html | `.send-bar` | 208-250 | Fixed bottom bar with "Start New Order" and "Send Order" buttons |
| style | index.html | `.toast` | 251-271 | Toast message at the top of the screen |
| markup | index.html | `<header>` | 276-279 | Title and tagline |
| markup | index.html | `<main>` | 281-292 | The three steps: grid, print list, note textarea |
| markup | index.html | `send-bar` | 294-299 | Send bar buttons and the toast element |
| config | index.html | `MIMI` | 303-303 | Recipient name, optional phone (SMS) and email fallbacks |
| config | index.html | `CATALOG` | 306-319 | Printable items: id, emoji, name, blurb |
| config | index.html | `COLORS` | 321-334 | Filament colours: id, name, hex |
| state | index.html | `cart` | 337-346 | In-memory cart, per-card colour pick, cached DOM elements |
| render | index.html | `renderGrid` | 351-409 | Builds every catalog card, swatches and add button; re-renders on each pick |
| render | index.html | `renderCart` | 405-433 | Builds the print list, remove buttons, enables/disables Send |
| order | index.html | `buildOrderText` | 471-479 | Plain-text order message, with the optional note |
| ui | index.html | `showToast` | 483-488 | Shows a toast for a while; one timer shared by all toasts |
| order | index.html | `sendOrder` | 492-525 | Guard against a second tap while a send is in flight, then run `trySendOrder` |
| order | index.html | `trySendOrder` | 502-535 | Share sheet, then SMS, then email, then clipboard, then a failure toast |
| order | index.html | `orderSent` | 508-511 | Success toast and reveals "Start New Order" |
| order | index.html | `startNewOrder` | 543-548 | Clears cart and note, scrolls to top |
| boot | index.html | `sendBtn.addEventListener` | 553-557 | Wires the two bar buttons and does the first render |
