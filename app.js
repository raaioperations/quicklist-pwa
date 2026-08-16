(function () {
  "use strict";

  const STORAGE_KEY = "quicklist-items";
  const form = document.querySelector("#item-form");
  const input = document.querySelector("#item-input");
  const list = document.querySelector("#checklist");
  const emptyState = document.querySelector("#empty-state");
  const count = document.querySelector("#remaining-count");
  const clearButton = document.querySelector("#clear-completed");
  let items = loadItems();

  function loadItems() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(item => item && typeof item.id === "string" && typeof item.text === "string" && typeof item.completed === "boolean");
    } catch (_) { return []; }
  }

  function saveItems() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); } catch (_) { /* App remains usable for this session. */ }
  }

  function render() {
    list.replaceChildren();
    items.forEach(item => {
      const row = document.createElement("li");
      row.className = item.completed ? "completed" : "";
      const toggle = document.createElement("input");
      toggle.type = "checkbox"; toggle.className = "toggle"; toggle.checked = item.completed;
      toggle.setAttribute("aria-label", `Mark ${item.text} ${item.completed ? "incomplete" : "complete"}`);
      toggle.addEventListener("change", () => { item.completed = toggle.checked; saveItems(); render(); });
      const text = document.createElement("span"); text.className = "item-text"; text.textContent = item.text;
      const remove = document.createElement("button"); remove.type = "button"; remove.className = "delete-button"; remove.textContent = "Delete"; remove.setAttribute("aria-label", `Delete ${item.text}`);
      remove.addEventListener("click", () => { items = items.filter(candidate => candidate.id !== item.id); saveItems(); render(); });
      row.append(toggle, text, remove); list.append(row);
    });
    const remaining = items.filter(item => !item.completed).length;
    count.textContent = `${remaining} ${remaining === 1 ? "item" : "items"} remaining`;
    emptyState.hidden = items.length !== 0;
    clearButton.disabled = !items.some(item => item.completed);
  }

  form.addEventListener("submit", event => {
    event.preventDefault();
    const text = input.value.trim();
    if (!text) { input.focus(); return; }
    items.push({ id: `${Date.now()}-${Math.random().toString(36).slice(2)}`, text, completed: false, createdAt: new Date().toISOString() });
    saveItems(); render(); input.value = ""; input.focus();
  });
  clearButton.addEventListener("click", () => { items = items.filter(item => !item.completed); saveItems(); render(); input.focus(); });
  render();
})();
