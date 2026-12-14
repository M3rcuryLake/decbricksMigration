export function initNav(navBar) {
  const list = navBar.querySelector(".nav-list");
  const highlight = navBar.querySelector("[data-nav-highlight]");
  const triggers = Array.from(navBar.querySelectorAll("[data-nav-target]"));
  const dropdownTriggers = Array.from(navBar.querySelectorAll("[data-base-ui-navigation-menu-trigger]"));
  const dropdownPanels = Array.from(navBar.querySelectorAll("[data-nav-panel]"));
  const salesWrap = navBar.querySelector(".nav-sales-wrap");
  const salesTrigger = navBar.querySelector('[data-tracking-id="nav-link-sales"]');
  const salesDialog = navBar.querySelector(".nav-sales-dialog");
  const mobileBtn = navBar.querySelector("[data-nav-sheet-toggle]");
  const mobileSheet = document.querySelector("[data-nav-mobile-sheet]");
  const mobileClose = mobileSheet?.querySelector("[data-nav-mobile-close]");
  const sheetScroll = mobileSheet?.querySelector(".nav-sheet-scroll");
  const sheetRoot = mobileSheet?.querySelector('[data-sheet-level="root"]');
  const sheetDetail = mobileSheet?.querySelector('[data-sheet-level="detail"]');
  const sheetDetailTitle = mobileSheet?.querySelector("[data-sheet-detail-title]");
  const sheetDetailBody = mobileSheet?.querySelector("[data-sheet-detail-body]");
  const sheetBack = mobileSheet?.querySelector("[data-sheet-back]");
  const drillBtns = mobileSheet ? Array.from(mobileSheet.querySelectorAll("[data-drill]")) : [];

  // Use cases industry switcher
  const industryTabs = Array.from(navBar.querySelectorAll(".nav-industry-tab"));
  const audienceLists = Array.from(navBar.querySelectorAll(".nav-audiences-list"));
  const industryPhotos = Array.from(navBar.querySelectorAll("[data-industry-photo]"));

  let closeTimer = null;
  let salesTimer = null;
  let sheetCloseTimer = null;
  let lastPointerOpenAt = 0;
  let activeTrigger = null;

  const getPanel = (key) => navBar.querySelector(`[data-nav-panel="${key}"]`);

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
    activeTrigger = null;
    for (const btn of dropdownTriggers) {
      btn.setAttribute("aria-expanded", "false");
    }
    for (const panel of dropdownPanels) {
      panel.dataset.open = "false";
      panel.setAttribute("inert", "");
    }
    if (!list?.matches(":hover")) {
      hideHighlight();
    }
  }

  function openDropdown(btn) {
    clearTimeout(closeTimer);
    const key = btn.dataset.navValue;
    const panel = key ? getPanel(key) : null;
    if (!panel) return;
    for (const otherBtn of dropdownTriggers) {
      otherBtn.setAttribute("aria-expanded", otherBtn === btn ? "true" : "false");
    }
    for (const otherPanel of dropdownPanels) {
      const isTarget = otherPanel === panel;
      otherPanel.dataset.open = String(isTarget);
      if (isTarget) {
        otherPanel.removeAttribute("inert");
      } else {
        otherPanel.setAttribute("inert", "");
      }
    }
    activeTrigger = btn;
    moveHighlight(btn);
  }

  const scheduleClose = () => {
    clearTimeout(closeTimer);
    closeTimer = setTimeout(closeAllDropdowns, 140);
  };

  for (const el of triggers) {
    el.addEventListener("pointerenter", () => {
      clearTimeout(closeTimer);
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
      if (activeTrigger) {
        moveHighlight(activeTrigger);
      } else {
        hideHighlight();
      }
      scheduleClose();
    });
    list.addEventListener("pointerenter", () => {
      clearTimeout(closeTimer);
    });
  }

  for (const panel of dropdownPanels) {
    panel.addEventListener("pointerenter", () => {
      clearTimeout(closeTimer);
      if (activeTrigger) moveHighlight(activeTrigger);
    });
    panel.addEventListener("pointerleave", scheduleClose);
  }

  // Use cases industry hover/focus switcher
  function selectIndustry(key) {
    for (const tab of industryTabs) {
      tab.setAttribute("aria-current", String(tab.dataset.industry === key));
    }
    for (const ul of audienceLists) {
      ul.hidden = ul.dataset.audiences !== key;
    }
    for (const img of industryPhotos) {
      img.dataset.current = String(img.dataset.industryPhoto === key);
    }
  }

  for (const tab of industryTabs) {
    const activate = () => selectIndustry(tab.dataset.industry);
    tab.addEventListener("pointerenter", activate);
    tab.addEventListener("focus", activate);
  }

  // Talk to sales popover
  if (salesWrap && salesTrigger && salesDialog) {
    let lastSalesPointerOpenAt = 0;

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
      if (salesDialog.dataset.open !== "true") {
        lastSalesPointerOpenAt = Date.now();
      }
      setSalesOpen(true);
    });

    salesWrap.addEventListener("pointerleave", () => {
      salesTimer = setTimeout(() => setSalesOpen(false), 150);
    });

    salesTrigger.addEventListener("click", (e) => {
      e.preventDefault();
      if (Date.now() - lastSalesPointerOpenAt < 350) {
        setSalesOpen(true);
        return;
      }
      const isOpen = salesDialog.dataset.open === "true";
      setSalesOpen(!isOpen);
    });

    const choices = Array.from(salesDialog.querySelectorAll("button.nav-sales-choice"));
    for (const choice of choices) {
      choice.addEventListener("click", () => {
        for (const c of choices) c.setAttribute("aria-pressed", "false");
        choice.setAttribute("aria-pressed", "true");
      });
    }
  }

  function showSheetRoot() {
    if (!sheetRoot || !sheetDetail) return;
    sheetDetail.hidden = true;
    sheetRoot.hidden = false;
    if (sheetScroll) sheetScroll.scrollTop = 0;
  }

  function openMobileDrill(key, label) {
    if (!sheetRoot || !sheetDetail || !sheetDetailTitle || !sheetDetailBody) return;
    const panel = getPanel(key);
    if (!panel) return;

    sheetDetailTitle.textContent = label || "";
    sheetDetailBody.innerHTML = panel.innerHTML;

    // Wire industry pill switcher inside cloned "Who it's for" panel
    const tabs = Array.from(sheetDetailBody.querySelectorAll(".nav-industry-tab"));
    const lists = Array.from(sheetDetailBody.querySelectorAll(".nav-audiences-list"));
    for (const tab of tabs) {
      tab.addEventListener("click", (e) => {
        e.preventDefault();
        const k = tab.dataset.industry;
        for (const t of tabs) t.setAttribute("aria-current", String(t.dataset.industry === k));
        for (const ul of lists) ul.hidden = ul.dataset.audiences !== k;
      });
    }

    sheetRoot.hidden = true;
    sheetDetail.hidden = false;
    if (sheetScroll) sheetScroll.scrollTop = 0;
    sheetDetailTitle.focus({ preventScroll: true });
  }

  function openMobileSheet() {
    if (!mobileSheet) return;
    clearTimeout(sheetCloseTimer);
    showSheetRoot();
    mobileSheet.hidden = false;
    document.body.classList.add("nav-mobile-open");
    window.__lenis?.stop?.();
    mobileBtn?.setAttribute("aria-expanded", "true");
    requestAnimationFrame(() => {
      mobileSheet.dataset.open = "true";
      mobileClose?.focus({ preventScroll: true });
    });
  }

  function closeMobileSheet() {
    if (!mobileSheet || mobileSheet.hidden) return;
    mobileSheet.dataset.open = "false";
    mobileBtn?.setAttribute("aria-expanded", "false");
    document.body.classList.remove("nav-mobile-open");
    window.__lenis?.start?.();
    sheetCloseTimer = setTimeout(() => {
      if (mobileSheet.dataset.open === "false") {
        mobileSheet.hidden = true;
        showSheetRoot();
      }
    }, 200);
  }

  if (mobileBtn && mobileSheet) {
    mobileBtn.addEventListener("click", () => {
      if (mobileSheet.hidden) {
        openMobileSheet();
      } else {
        closeMobileSheet();
      }
    });
  }
  if (mobileClose && mobileSheet) {
    mobileClose.addEventListener("click", closeMobileSheet);
  }
  for (const btn of drillBtns) {
    btn.addEventListener("click", () => {
      openMobileDrill(btn.dataset.drill, btn.textContent?.trim());
    });
  }
  sheetBack?.addEventListener("click", showSheetRoot);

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
        closeMobileSheet();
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
    clearTimeout(salesTimer);
    clearTimeout(sheetCloseTimer);
    document.removeEventListener("keydown", onKeyDown);
    document.removeEventListener("click", onDocClick);
  };
}
