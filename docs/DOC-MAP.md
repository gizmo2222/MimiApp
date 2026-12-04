# Doc map

One row per key symbol. Line ranges are checked by `$HOME\.claude\tools\Test-DocMap.ps1` (run with `-Fix`
after editing `index.html`). Everything lives in one file, so the Area column is the part of that file.

| Area | File | Symbol | Lines | What it is |
|---|---|---|---|---|
| style | index.html | `:root` | 9-19 | Colour palette and shadow as CSS custom properties |
| style | index.html | `.grid` | 58-70 | Catalog layout: one column on phones, auto-fill grid from 640px |
| style | index.html | `.item-card` | 71-97 | Catalog card, its emoji, name and blurb |
| style | index.html | `.swatch-btn` | 109-132 | 44px colour swatch button and its selected/pressed states |
| style | index.html | `.item-add-btn` | 133-156 | "Add to Print List" button, disabled and "added" states |
| style | index.html | `.cart` | 163-197 | Print list box, rows and remove button |
| style | index.html | `.send-bar` | 210-252 | Fixed bottom bar with "Start New Order" and "Send Order" buttons |
| style | index.html | `.toast` | 253-273 | Toast message at the top of the screen |
| markup | index.html | `<header>` | 278-281 | Title and tagline |
| markup | index.html | `<main>` | 283-294 | The three steps: grid, print list, note textarea |
| markup | index.html | `send-bar` | 296-301 | Send bar buttons and the toast element |
| config | index.html | `MIMI` | 305-305 | Recipient name, optional phone (SMS) and email fallbacks |
| config | index.html | `CATALOG` | 307-320 | Printable items: id, emoji, name, blurb |
| config | index.html | `COLORS` | 322-335 | Filament colours: id, name, hex |
| state | index.html | `cart` | 338-347 | In-memory cart, per-card colour pick, cached DOM elements |
| render | index.html | `renderGrid` | 352-410 | Builds every catalog card, swatches and add button; re-renders on each pick |
| render | index.html | `renderCart` | 406-434 | Builds the print list, remove buttons, enables/disables Send |
| order | index.html | `buildOrderText` | 472-480 | Plain-text order message, with the optional note |
| ui | index.html | `showToast` | 482-487 | Shows a toast for a while; one timer shared by all toasts |
| order | index.html | `sendOrder` | 491-524 | Guard against a second tap while a send is in flight, then run `trySendOrder` |
| order | index.html | `trySendOrder` | 501-534 | Share sheet, then SMS, then email, then clipboard, then a failure toast |
| order | index.html | `orderSent` | 507-510 | Success toast and reveals "Start New Order" |
| order | index.html | `startNewOrder` | 544-549 | Clears cart and note, scrolls to top |
| boot | index.html | `sendBtn.addEventListener` | 553-557 | Wires the two bar buttons and does the first render |
