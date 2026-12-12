export function initCalNav(navBar) {
  const list = navBar.querySelector(".cal-nav-list");
  const highlight = navBar.querySelector("[data-nav-highlight]");
  const triggers = Array.from(navBar.querySelectorAll("[data-nav-target]"));
  const dropdownTriggers = Array.from(navBar.querySelectorAll("[data-base-ui-navigation-menu-trigger]"));
  const salesWrap = navBar.querySelector(".cal-nav-sales-wrap");
  const salesTrigger = navBar.querySelector('[data-tracking-id="nav-link-sales"]');
  const salesDialog = navBar.querySelector(".cal-nav-sales-dialog");
  const mobileBtn = navBar.querySelector("[data-nav-sheet-toggle]");
  const mobileSheet = document.querySelector("[data-cal-nav-mobile-sheet]");
  const mobileClose = mobileSheet?.querySelector("[data-cal-nav-mobile-close]");

  // Use cases industry switcher
  const industryTabs = Array.from(navBar.querySelectorAll(".cal-nav-industry-tab"));
  const audienceLists = Array.from(navBar.querySelectorAll(".cal-nav-audiences-list"));
  const industryPhotos = Array.from(navBar.querySelectorAll(".cal-nav-industry-photo img"));

  let closeTimer = null;
  let lastPointerOpenAt = 0;

  function moveHighlight(target) {
    if (!highlight || !list || !target) return;
    const listRect = list.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();
    highlight.style.transform = `translateX(${Math.round(targetRect.left - listRect.left)}px)`;
    highlight.style.width = `${Math.round(targetRect.width)}px`;
    highlight.dataset.visible = "true";
  }

  function hideHighlight() {
    if (!highlight) return;
    highlight.dataset.visible = "false";
  }

  function closeAllDropdowns() {
    for (const btn of dropdownTriggers) {
      btn.setAttribute("aria-expanded", "false");
      const panel = btn.parentElement?.querySelector(".cal-nav-dropdown");
      if (panel) panel.dataset.open = "false";
    }
  }

  function openDropdown(btn) {
    clearTimeout(closeTimer);
    closeAllDropdowns();
    const panel = btn.parentElement?.querySelector(".cal-nav-dropdown");
    if (!panel) return;
    btn.setAttribute("aria-expanded", "true");
    panel.dataset.open = "true";
  }

  for (const el of triggers) {
    el.addEventListener("pointerenter", () => {
      moveHighlight(el);
      if (el.hasAttribute("data-base-ui-navigation-menu-trigger")) {
        lastPointerOpenAt = Date.now();
        openDropdown(el);
      } else {
        closeAllDropdowns();
      }
    });

    el.addEventListener("focus", () => {
      moveHighlight(el);
    });

    if (el.hasAttribute("data-base-ui-navigation-menu-trigger")) {
      el.addEventListener("click", () => {
        if (Date.now() - lastPointerOpenAt < 350) {
          openDropdown(el);
          return;
        }
        const isExpanded = el.getAttribute("aria-expanded") === "true";
        if (isExpanded) {
          closeAllDropdowns();
        } else {
          openDropdown(el);
        }
      });
    }
  }

  if (list) {
    list.addEventListener("pointerleave", () => {
      hideHighlight();
      closeTimer = setTimeout(closeAllDropdowns, 140);
    });
    list.addEventListener("pointerenter", () => {
      clearTimeout(closeTimer);
    });
  }

  // Use cases industry hover/focus switcher
  function selectIndustry(key) {
    for (const tab of industryTabs) {
      const active = tab.dataset.industry === key;
      tab.setAttribute("aria-current", active ? "true" : "false");
    }
    for (const ul of audienceLists) {
      ul.hidden = ul.dataset.audiences !== key;
    }
    for (const img of industryPhotos) {
      img.dataset.current = img.dataset.industry === key ? "true" : "false";
    }
  }

  for (const tab of industryTabs) {
    const activate = () => selectIndustry(tab.dataset.industry);
    tab.addEventListener("pointerenter", activate);
    tab.addEventListener("focus", activate);
  }

  // Talk to sales popover
  if (salesWrap && salesTrigger && salesDialog) {
    let salesTimer = null;

    const setSalesOpen = (open) => {
      salesTrigger.setAttribute("aria-expanded", String(open));
      salesDialog.dataset.open = String(open);
      salesDialog.setAttribute("aria-hidden", String(!open));
      if (open) {
        salesDialog.removeAttribute("inert");
      } else {
        salesDialog.setAttribute("inert", "");
      }
    };

    salesWrap.addEventListener("pointerenter", () => {
      clearTimeout(salesTimer);
      setSalesOpen(true);
    });

    salesWrap.addEventListener("pointerleave", () => {
      salesTimer = setTimeout(() => setSalesOpen(false), 150);
    });

    salesTrigger.addEventListener("click", (e) => {
      e.preventDefault();
      const isOpen = salesDialog.dataset.open === "true";
      setSalesOpen(!isOpen);
    });

    const choices = Array.from(salesDialog.querySelectorAll("button.cal-nav-sales-choice"));
    for (const choice of choices) {
      choice.addEventListener("click", () => {
        for (const c of choices) c.setAttribute("aria-pressed", "false");
        choice.setAttribute("aria-pressed", "true");
      });
    }
  }

  if (mobileBtn && mobileSheet) {
    mobileBtn.addEventListener("click", () => {
      const next = mobileSheet.hidden;
      mobileSheet.hidden = !next;
      mobileBtn.setAttribute("aria-expanded", String(next));
    });
  }
  if (mobileClose && mobileSheet) {
    mobileClose.addEventListener("click", () => {
      mobileSheet.hidden = true;
      mobileBtn?.setAttribute("aria-expanded", "false");
    });
  }

  const onKeyDown = (e) => {
    if (e.key === "Escape") {
      closeAllDropdowns();
      if (salesDialog) {
        salesDialog.dataset.open = "false";
        salesDialog.setAttribute("aria-hidden", "true");
        salesDialog.setAttribute("inert", "");
        salesTrigger?.setAttribute("aria-expanded", "false");
      }
      if (mobileSheet && !mobileSheet.hidden) {
        mobileSheet.hidden = true;
        mobileBtn?.setAttribute("aria-expanded", "false");
      }
    }
  };

  const onDocClick = (e) => {
    if (!navBar.contains(e.target)) {
      closeAllDropdowns();
    }
  };

  document.addEventListener("keydown", onKeyDown);
  document.addEventListener("click", onDocClick);

  return () => {
    clearTimeout(closeTimer);
    document.removeEventListener("keydown", onKeyDown);
    document.removeEventListener("click", onDocClick);
  };
}
