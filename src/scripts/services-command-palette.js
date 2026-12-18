/**
 * Command palette service finder.
 * Native <dialog> + ARIA combobox/activedescendant + Lenis lock + full cleanup.
 */

function appendHighlighted(container, text, tokens) {
  if (!tokens.length) {
    container.textContent = text;
    return;
  }

  const lower = text.toLowerCase();
  let cursor = 0;

  while (cursor < text.length) {
    let bestStart = -1;
    let bestLen = 0;

    for (const token of tokens) {
      if (!token) continue;
      const idx = lower.indexOf(token, cursor);
      if (idx !== -1 && (bestStart === -1 || idx < bestStart || (idx === bestStart && token.length > bestLen))) {
        bestStart = idx;
        bestLen = token.length;
      }
    }

    if (bestStart === -1) {
      container.appendChild(document.createTextNode(text.slice(cursor)));
      break;
    }

    if (bestStart > cursor) {
      container.appendChild(document.createTextNode(text.slice(cursor, bestStart)));
    }

    const mark = document.createElement("mark");
    mark.className = "svc-cmd-highlight";
    mark.textContent = text.slice(bestStart, bestStart + bestLen);
    container.appendChild(mark);
    cursor = bestStart + bestLen;
  }
}

function createIconSvg(type) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("width", "14");
  svg.setAttribute("height", "14");
  svg.setAttribute("viewBox", "0 0 20 20");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "1.5");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");

  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute(
    "d",
    type === "category"
      ? "M3 5.5A1.5 1.5 0 0 1 4.5 4h4l1.5 2h5.5A1.5 1.5 0 0 1 17 7.5v7A1.5 1.5 0 0 1 15.5 16h-11A1.5 1.5 0 0 1 3 14.5v-9Z"
      : "M8 4 6 16M14 4l-2 12M4 8h13M3 13h13",
  );
  svg.appendChild(path);
  return svg;
}

function createChevronSvg() {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", "svc-cmd-item__chevron");
  svg.setAttribute("width", "14");
  svg.setAttribute("height", "14");
  svg.setAttribute("viewBox", "0 0 20 20");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "1.6");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");

  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", "m7.5 5 5 5-5 5");
  svg.appendChild(path);
  return svg;
}

export function initServiceCommandPalette(dialog) {
  const input = dialog.querySelector("[data-cmd-input]");
  const listEl = dialog.querySelector("[data-cmd-list]");
  const clearBtn = dialog.querySelector("[data-cmd-clear]");
  const closeBtn = dialog.querySelector("[data-cmd-close]");
  const countEl = dialog.querySelector("[data-cmd-count]");
  const indexScript = dialog.querySelector("[data-cmd-index]");

  if (!(input instanceof HTMLInputElement) || !(listEl instanceof HTMLElement)) {
    return () => {};
  }

  let items = [];
  try {
    items = JSON.parse(indexScript?.textContent || "[]");
  } catch {
    items = [];
  }

  let filtered = items;
  let activeTokens = [];
  let selectedIndex = 0;
  let didStopLenis = false;

  const formatCount = (n) => (n === 1 ? "1 result" : `${n} results`);

  const syncClearButton = () => {
    if (clearBtn instanceof HTMLElement) {
      clearBtn.hidden = input.value.length === 0;
    }
  };

  function resetSearch() {
    input.value = "";
    activeTokens = [];
    filtered = items;
    selectedIndex = 0;
    syncClearButton();
    renderList();
    input.focus();
  }

  function renderList() {
    listEl.textContent = "";

    if (!filtered.length) {
      input.setAttribute("aria-activedescendant", "");
      const emptyWrap = document.createElement("div");
      emptyWrap.className = "svc-cmd-empty";

      const emptyText = document.createElement("p");
      emptyText.className = "svc-cmd-empty-text";
      emptyText.textContent = "No matching services found";

      const resetBtn = document.createElement("button");
      resetBtn.type = "button";
      resetBtn.className = "svc-cmd-empty-reset";
      resetBtn.textContent = "Clear search";
      resetBtn.addEventListener("click", resetSearch);

      emptyWrap.append(emptyText, resetBtn);
      listEl.appendChild(emptyWrap);

      if (countEl) countEl.textContent = formatCount(0);
      return;
    }

    const groups = new Map();
    for (const item of filtered) {
      const groupName = item.categoryTitle || "Services";
      if (!groups.has(groupName)) groups.set(groupName, []);
      groups.get(groupName).push(item);
    }

    const ordered = [];
    for (const groupItems of groups.values()) {
      groupItems.sort((a, b) => (a.type === b.type ? 0 : a.type === "category" ? -1 : 1));
      ordered.push(...groupItems);
    }
    filtered = ordered;
    selectedIndex = Math.min(Math.max(selectedIndex, 0), ordered.length - 1);

    let runningIdx = 0;
    for (const [label, groupItems] of groups.entries()) {
      const groupWrap = document.createElement("div");
      groupWrap.className = "svc-cmd-group";

      const heading = document.createElement("div");
      heading.className = "svc-cmd-group-label";
      heading.setAttribute("role", "presentation");
      heading.textContent = label;

      const itemsWrap = document.createElement("div");
      itemsWrap.className = "svc-cmd-group-items";

      for (const item of groupItems) {
        const idx = runningIdx++;
        const link = document.createElement("a");
        link.id = `svc-cmd-opt-${idx}`;
        link.className = "svc-cmd-item";
        link.href = item.href;
        link.tabIndex = -1;
        link.setAttribute("role", "option");
        link.setAttribute("aria-selected", idx === selectedIndex ? "true" : "false");
        link.dataset.idx = String(idx);

        const iconBox = document.createElement("span");
        iconBox.className = "svc-cmd-item__icon";
        iconBox.appendChild(createIconSvg(item.type));

        const titleSpan = document.createElement("span");
        titleSpan.className = "svc-cmd-item__title";
        appendHighlighted(titleSpan, item.title, activeTokens);

        link.append(iconBox, titleSpan, createChevronSvg());
        link.addEventListener("mouseenter", () => setSelected(idx, { scroll: false }));
        itemsWrap.appendChild(link);
      }

      groupWrap.append(heading, itemsWrap);
      listEl.appendChild(groupWrap);
    }

    input.setAttribute("aria-activedescendant", `svc-cmd-opt-${selectedIndex}`);
    if (countEl) countEl.textContent = formatCount(ordered.length);
  }

  function setSelected(nextIndex, { scroll = false } = {}) {
    if (!filtered.length) return;
    selectedIndex = (nextIndex + filtered.length) % filtered.length;
    const options = listEl.querySelectorAll('[role="option"]');
    options.forEach((opt, idx) => {
      const active = idx === selectedIndex;
      opt.setAttribute("aria-selected", active ? "true" : "false");
      if (active) {
        input.setAttribute("aria-activedescendant", opt.id);
        if (scroll) {
          opt.scrollIntoView({ block: "nearest" });
        }
      }
    });
  }

  function openDialog() {
    if (dialog.open) return;
    input.value = "";
    activeTokens = [];
    filtered = items;
    selectedIndex = 0;
    syncClearButton();
    renderList();
    listEl.scrollTop = 0;
    dialog.showModal();
    if (window.__lenis && !didStopLenis) {
      window.__lenis.stop?.();
      didStopLenis = true;
    }
    input.focus();
  }

  function closeDialog() {
    if (dialog.open) dialog.close();
  }

  const onDialogClose = () => {
    if (didStopLenis) {
      window.__lenis?.start?.();
      didStopLenis = false;
    }
  };

  const onInput = () => {
    const q = input.value.trim().toLowerCase();
    activeTokens = q ? q.split(/\s+/).filter(Boolean) : [];
    filtered = activeTokens.length
      ? items.filter((item) => activeTokens.every((tok) => item.keywords.includes(tok)))
      : items;
    selectedIndex = 0;
    syncClearButton();
    renderList();
    listEl.scrollTop = 0;
  };

  const onKeyDown = (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      if (dialog.open) closeDialog();
      else openDialog();
      return;
    }
    if (!dialog.open) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setSelected(selectedIndex + 1, { scroll: true });
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setSelected(selectedIndex - 1, { scroll: true });
    } else if (event.key === "Home" && event.target === input) {
      event.preventDefault();
      setSelected(0, { scroll: true });
    } else if (event.key === "End" && event.target === input) {
      event.preventDefault();
      setSelected(filtered.length - 1, { scroll: true });
    } else if (event.key === "Enter" && filtered[selectedIndex]) {
      const target = event.target;
      if (target instanceof HTMLButtonElement) return;
      event.preventDefault();
      window.location.href = filtered[selectedIndex].href;
    }
  };

  const onDialogClick = (event) => {
    if (event.target === dialog) closeDialog();
  };

  const triggers = Array.from(document.querySelectorAll("[data-open-service-finder]"));
  triggers.forEach((btn) => btn.addEventListener("click", openDialog));

  input.addEventListener("input", onInput);
  window.addEventListener("keydown", onKeyDown);
  dialog.addEventListener("click", onDialogClick);
  dialog.addEventListener("close", onDialogClose);
  closeBtn?.addEventListener("click", closeDialog);
  clearBtn?.addEventListener("click", resetSearch);

  return () => {
    if (didStopLenis) {
      window.__lenis?.start?.();
      didStopLenis = false;
    }
    triggers.forEach((btn) => btn.removeEventListener("click", openDialog));
    input.removeEventListener("input", onInput);
    window.removeEventListener("keydown", onKeyDown);
    dialog.removeEventListener("click", onDialogClick);
    dialog.removeEventListener("close", onDialogClose);
    closeBtn?.removeEventListener("click", closeDialog);
    clearBtn?.removeEventListener("click", resetSearch);
  };
}
