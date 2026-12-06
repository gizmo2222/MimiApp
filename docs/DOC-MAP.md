# Doc map

One row per key symbol. Line ranges are checked by `$HOME\.claude\tools\Test-DocMap.ps1` (run with `-Fix`
after editing `index.html`). Everything lives in one file, so the Area column is the part of that file.

| Area | File | Symbol | Lines | What it is |
|---|---|---|---|---|
| style | index.html | `:root` | 9-23 | Colour palette and shadow as CSS custom properties |
| style | index.html | `.grid` | 69-81 | Catalog layout: one column on phones, auto-fill grid from 640px |
| style | index.html | `.item-card` | 82-107 | Catalog card, its emoji, name and blurb |
| style | index.html | `.swatch-btn` | 120-144 | 44px colour swatch button and its selected/pressed states |
| style | index.html | `.item-add-btn` | 145-170 | "Add to Print List" button, disabled and "added" states |
| style | index.html | `.cart` | 177-211 | Print list box, rows and remove button |
| style | index.html | `.send-bar` | 224-269 | Fixed bottom bar with "Start New Order" and "Send Order" buttons |
| style | index.html | `.confirm` | 270-294 | Start New Order confirm box, its backdrop and its two buttons |
| style | index.html | `.toast` | 295-315 | Toast message at the top of the screen |
| markup | index.html | `<header>` | 320-323 | Title and tagline |
| markup | index.html | `<main>` | 325-336 | The three steps: grid, print list, note textarea |
| markup | index.html | `send-bar` | 338-341 | Send bar buttons |
| markup | index.html | `<dialog` | 343-354 | Confirm box ("Start a new order?", No, keep it / Yes, start fresh), then the toast element |
| config | index.html | `MIMI` | 358-358 | Recipient name, optional phone (SMS) and email fallbacks |
| config | index.html | `CATALOG` | 361-374 | Printable items: id, emoji, name, blurb |
| config | index.html | `COLORS` | 376-389 | Filament colours: id, name, hex |
| state | index.html | `cart` | 392-407 | In-memory cart, per-card colour pick, cached DOM elements |
| render | index.html | `renderGrid` | 409-489 | Builds every catalog card, swatches and add button; re-renders on each pick |
| render | index.html | `renderCart` | 491-532 | Builds the print list and remove buttons, then calls `renderSendBtn` |
| render | index.html | `renderSendBtn` | 535-540 | Send's label ("Send 3 prints to Mimi", or "Sent to Mimi! ✓" while locked) and whether it is enabled |
| order | index.html | `buildOrderText` | 542-550 | Plain-text order message, with the optional note |
| ui | index.html | `showToast` | 554-559 | Shows a toast for a while; one timer shared by all toasts |
| order | index.html | `sendOrder` | 563-571 | Guard against a second tap while a send is in flight, then run `trySendOrder` |
| order | index.html | `trySendOrder` | 573-608 | Share sheet, then SMS or email (copying the order too), then clipboard, then a failure toast |
| order | index.html | `copyText` | 611-618 | Puts text on the clipboard; true on success, false if missing or refused |
| order | index.html | `orderSent` | 621-630 | Success toast, reveals "Start New Order" and locks Send (focus moves to Start New Order) |
| order | index.html | `askNewOrder` | 633-635 | Opens the confirm box (Start New Order) |
| order | index.html | `startNewOrder` | 637-646 | Yes in the confirm box: closes it, clears cart and note, scrolls to top |
| boot | index.html | `sendBtn.addEventListener` | 648-656 | Wires the bar and confirm-box buttons and does the first render |
