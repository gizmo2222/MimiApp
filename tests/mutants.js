// Hand-written mutants of index.html for tests/mutate.js. Each `find` must occur exactly once in index.html;
// the mutant is index.html with that text replaced. A good suite fails on every mutant ("killed").
// `equivalent: true` marks a mutant no test can tell apart from the real code; it may survive.
module.exports = [
  // render: catalog cards and colour picks
  { id: "grid-border", find: 'card.style.borderColor = selectedColor ? selectedColor.hex : "transparent";', replace: 'card.style.borderColor = "transparent";' },
  { id: "grid-selected-class", find: '(selectedColorId === color.id ? " selected" : "")', replace: '""' },
  { id: "grid-aria-pressed", find: 'selectedColorId === color.id ? "true" : "false"', replace: '"false"' },
  { id: "grid-pick-ignored", find: "cardColorSelection[item.id] = color.id;", replace: "" },
  { id: "grid-add-not-locked", find: "addBtn.disabled = added || !selectedColor;", replace: "addBtn.disabled = !selectedColor;" },
  { id: "grid-add-without-colour", find: "addBtn.disabled = added || !selectedColor;", replace: "addBtn.disabled = added;" },
  { id: "grid-added-text", find: 'added ? "Added! ✓" : "Add to Print List"', replace: '"Add to Print List"' },
  { id: "grid-reset-drops-new-pick", find: "if (cardColorSelection[item.id] === justAdded[item.id]) delete", replace: "delete" },
  { id: "grid-reset-keeps-pick", find: "if (cardColorSelection[item.id] === justAdded[item.id]) delete cardColorSelection[item.id];", replace: "" },
  { id: "grid-reset-keeps-added", find: "delete justAdded[item.id];", replace: "" },
  { id: "grid-reset-never", find: "}, 700);", replace: "}, 70000);" },
  { id: "grid-justadded-unset", find: "justAdded[item.id] = selectedColor.id;", replace: "" },
  { id: "grid-add-wrong-colour", find: "cart.push({ item, color: selectedColor });", replace: "cart.push({ item, color: COLORS[0] });" },
  { id: "grid-add-no-cart-render", find: "renderCart();\n        renderGrid();", replace: "renderGrid();" },
  { id: "grid-focus-key-lost", find: "active && gridEl.contains(active) ? active.dataset.focusKey : null", replace: "null" },
  { id: "grid-focus-key-unescaped", find: "${CSS.escape(focusKey)}", replace: "${focusKey}" },
  { id: "grid-focus-not-restored", find: "if (target) target.focus({ preventScroll: true });", replace: "" },
  { id: "grid-focus-disabled-btn", find: "const target = el && !el.disabled ? el", replace: "const target = el ? el" },
  { id: "grid-focus-first-swatch", find: 'card.querySelector(".swatch-btn.selected") || card.querySelector(".swatch-btn")', replace: 'card.querySelector(".swatch-btn.selected")',
    equivalent: true, note: "the first-swatch fallback is unreachable: a disabled Add with no colour picked can never hold focus (P3-1)" },

  // render: print list
  { id: "cart-sent-flag-kept", find: "if (cart.length === 0) orderWasSent = false;", replace: "" },
  { id: "cart-new-order-hidden", find: "newOrderBtn.hidden = !orderWasSent;", replace: "newOrderBtn.hidden = true;" },
  { id: "cart-empty-send-enabled", find: "sendBtn.disabled = true;", replace: "sendBtn.disabled = false;" },
  { id: "cart-full-send-disabled", find: "sendBtn.disabled = false;", replace: "sendBtn.disabled = true;" },
  { id: "cart-no-double-tap-guard", find: "if (now - lastRemoveAt < 400) return;", replace: "" },
  { id: "cart-guard-too-long", find: "if (now - lastRemoveAt < 400) return;", replace: "if (now - lastRemoveAt < 4000) return;" },
  { id: "cart-remove-first", find: "cart.splice(idx, 1);", replace: "cart.splice(0, 1);" },
  { id: "cart-focus-no-prev", find: "(buttons[idx] || buttons[idx - 1] || cartEmpty).focus();", replace: "(buttons[idx] || cartEmpty).focus();" },
  { id: "cart-focus-prev-first", find: "(buttons[idx] || buttons[idx - 1] || cartEmpty).focus();", replace: "(buttons[idx - 1] || buttons[idx] || cartEmpty).focus();" },
  { id: "cart-focus-none", find: "if (hadFocus){", replace: "if (false){" },
  { id: "cart-colour-name", find: "— ${entry.color.name}</span>", replace: "—</span>" },
  { id: "cart-swatch-colour", find: 'class="cart-swatch" style="background:${entry.color.hex}"', replace: 'class="cart-swatch"' },
  { id: "cart-remove-label", find: "`Remove ${entry.item.name} (${entry.color.name})`", replace: "`Remove ${entry.item.name}`" },

  // order: message text
  { id: "text-no-trim", find: "const note = noteEl.value.trim();", replace: "const note = noteEl.value;" },
  { id: "text-note-always", find: "if (note){", replace: "if (true){" },
  { id: "text-join", find: 'lines.join("\\n")', replace: 'lines.join(", ")' },
  { id: "text-greeting", find: "Hi ${MIMI.name}!", replace: "Hi there!" },
  { id: "text-colour", find: "`• ${e.item.name} (${e.color.name})`", replace: "`• ${e.item.name}`" },

  // ui: toast
  { id: "toast-no-clear", find: "clearTimeout(showToast._t);", replace: "" },
  { id: "toast-fixed-time", find: 'toastEl.classList.remove("show"), duration);', replace: 'toastEl.classList.remove("show"), 2200);' },
  { id: "toast-never-hides", find: 'toastEl.classList.remove("show"), duration);', replace: 'toastEl.classList.remove("show"), 1e9);' },

  // order: send chain
  { id: "send-no-guard", find: "if (sending) return;", replace: "" },
  { id: "send-guard-stuck", find: "finally {\n      sending = false;", replace: "finally {" },
  { id: "send-abort-falls-through", find: 'if (err.name === "AbortError" || err.name === "InvalidStateError") return;', replace: 'if (err.name === "InvalidStateError") return;' },
  { id: "send-busy-falls-through", find: 'if (err.name === "AbortError" || err.name === "InvalidStateError") return;', replace: 'if (err.name === "AbortError") return;' },
  { id: "send-share-no-return", find: 'orderSent("Order sent! 🎉");\n        return;', replace: 'orderSent("Order sent! 🎉");' },
  { id: "send-share-no-title", find: 'title: "3D Print Order", ', replace: "" },
  { id: "send-share-not-sent", find: 'orderSent("Order sent! 🎉");', replace: 'showToast("Order sent! 🎉");' },
  { id: "send-sms-not-sent", find: "if (MIMI.phone){\n      orderSent();", replace: "if (MIMI.phone){" },
  { id: "send-email-first", find: "if (MIMI.phone){", replace: "if (MIMI.phone && !MIMI.email){" },
  { id: "send-sms-unencoded", find: "?&body=${encodeURIComponent(text)}", replace: "?&body=${text}" },
  { id: "send-mail-subject", find: 'subject=${encodeURIComponent("3D Print Order")}', replace: "subject=Order" },
  { id: "send-mail-not-sent", find: "if (MIMI.email){\n      orderSent();", replace: "if (MIMI.email){" },
  { id: "send-clip-not-sent", find: 'orderSent("Copied! Paste it into a text or email to " + MIMI.name + ".", 3500);', replace: 'showToast("Copied! Paste it into a text or email to " + MIMI.name + ".", 3500);' },
  { id: "send-fail-as-sent", find: "showToast(\"Couldn't share automatically", replace: "orderSent(\"Couldn't share automatically" },
  { id: "send-flag-unset", find: "orderWasSent = true;", replace: "" },

  // order: start new order and boot
  { id: "new-keeps-note", find: 'noteEl.value = "";', replace: "" },
  { id: "new-keeps-cart", find: "    cart = [];\n    noteEl.value", replace: "    noteEl.value" },
  { id: "new-no-focus", find: 'gridEl.querySelector(".swatch-btn").focus({ preventScroll: true });', replace: "" },
  { id: "new-not-wired", find: 'newOrderBtn.addEventListener("click", startNewOrder);', replace: "" },
  { id: "new-no-scroll", find: 'window.scrollTo({ top: 0, behavior: "smooth" });', replace: "" },
];
