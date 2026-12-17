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

export function initServiceCommandPalette(dialog) {
  const input = dialog.querySelector("[data-cmd-input]");
  const listEl = dialog.querySelector("[data-cmd-list]");
  const clearBtn = dialog.querySelector("[data-cmd-clear]");
  const closeBtn = dialog.querySelector("[data-cmd-close]");
  const countEl = dialog.querySelector("[data-cmd-count]");
  const indexScript = dialog.querySelector("[data-cmd-index]");
  const previewCode = dialog.querySelector("[data-cmd-preview-code]");
  const previewTitle = dialog.querySelector("[data-cmd-preview-title]");
  const previewSub = dialog.querySelector("[data-cmd-preview-sub]");
  const previewTags = dialog.querySelector("[data-cmd-preview-tags]");
  const previewFooter = dialog.querySelector("[data-cmd-preview-footer]");
  const previewCat = dialog.querySelector("[data-cmd-preview-cat]");
  const previewMeta = dialog.querySelector("[data-cmd-preview-meta]");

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

  function updatePreview(item) {
    if (!item) {
      if (previewCode) previewCode.textContent = "";
      if (previewTitle) previewTitle.textContent = "No matching service";
      if (previewSub) previewSub.textContent = "Try searching by capability such as Astro, Swift, RAG, SEO, or MVP";
      if (previewTags instanceof HTMLElement) {
        previewTags.textContent = "";
        previewTags.hidden = true;
      }
      if (previewFooter instanceof HTMLElement) previewFooter.hidden = true;
      if (previewCat) previewCat.textContent = "";
      if (previewMeta) previewMeta.textContent = "";
      return;
    }

    if (previewCode) previewCode.textContent = item.code;
    if (previewTitle) previewTitle.textContent = item.title;
    if (previewSub) previewSub.textContent = item.subtitle;

    if (previewTags instanceof HTMLElement) {
      previewTags.textContent = "";
      const highlights = Array.isArray(item.highlights) ? item.highlights : [];
      highlights.forEach((tag) => {
        const li = document.createElement("li");
        li.className = "svc-cmd-preview-tag";
        li.textContent = tag;
        previewTags.appendChild(li);
      });
      previewTags.hidden = highlights.length === 0;
    }

    if (previewFooter instanceof HTMLElement) previewFooter.hidden = false;
    if (previewCat) previewCat.textContent = item.categoryTitle;
    if (previewMeta) previewMeta.textContent = item.meta;
  }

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
      updatePreview(null);
      return;
    }

    const categories = filtered.filter((item) => item.type === "category");
    const services = filtered.filter((item) => item.type === "service");
    const ordered = [...categories, ...services];
    filtered = ordered;
    selectedIndex = Math.min(Math.max(selectedIndex, 0), ordered.length - 1);

    let runningIdx = 0;
    const appendGroup = (label, groupItems) => {
      if (!groupItems.length) return;
      const heading = document.createElement("div");
      heading.className = "svc-cmd-group-label";
      heading.setAttribute("role", "presentation");
      heading.textContent = label;
      listEl.appendChild(heading);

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

        const titleSpan = document.createElement("span");
        titleSpan.className = "svc-cmd-item__title";
        appendHighlighted(titleSpan, item.title, activeTokens);

        const codeSpan = document.createElement("span");
        codeSpan.className = "svc-mono svc-cmd-item__code";
        codeSpan.textContent = item.code;

        link.append(titleSpan, codeSpan);
        link.addEventListener("mouseenter", () => setSelected(idx, { scroll: false }));
        listEl.appendChild(link);
      }
    };

    appendGroup("Practices", categories);
    appendGroup("Services", services);

    input.setAttribute("aria-activedescendant", `svc-cmd-opt-${selectedIndex}`);
    if (countEl) countEl.textContent = formatCount(ordered.length);
    updatePreview(ordered[selectedIndex]);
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
    updatePreview(filtered[selectedIndex]);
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
