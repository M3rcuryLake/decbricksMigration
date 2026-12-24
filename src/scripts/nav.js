export function initNav(navBar) {
  const list = navBar.querySelector(".nav-list");
  const highlight = navBar.querySelector("[data-nav-highlight]");
  const triggers = Array.from(navBar.querySelectorAll("[data-nav-target]"));
  const dropdownTriggers = Array.from(navBar.querySelectorAll("[data-nav-dropdown-trigger]"));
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
    const firstReveal = highlight.dataset.visible !== "true";
    if (firstReveal) {
      highlight.style.transitionProperty = "none";
    }
    const x = Math.round(target.getBoundingClientRect().left - list.getBoundingClientRect().left);
    const w = Math.round(target.getBoundingClientRect().width);
    highlight.style.transform = `translateX(${x}px)`;
    highlight.style.width = `${w}px`;
    if (firstReveal) {
      highlight.getBoundingClientRect();
      highlight.style.transitionProperty = "";
    }
    highlight.dataset.visible = "true";
  }

  function hideHighlight() {
    if (!highlight) return;
    highlight.dataset.visible = "false";
  }

  function closeAllDropdowns(preserveHighlight = false) {
    activeTrigger = null;
    for (const btn of dropdownTriggers) {
      btn.setAttribute("aria-expanded", "false");
    }
    for (const panel of dropdownPanels) {
      panel.dataset.open = "false";
      panel.setAttribute("inert", "");
    }
    if (!preserveHighlight) {
      const hoveredTarget = triggers.find((t) => t.matches(":hover"));
      if (hoveredTarget) {
        moveHighlight(hoveredTarget);
      } else {
        hideHighlight();
      }
    }
  }

  function positionDropdown(btn, panel) {
    if (!btn || !panel) return;
    const barRect = navBar.getBoundingClientRect();
    const btnRect = btn.getBoundingClientRect();
    const desiredLeft = btnRect.left - barRect.left - navBar.clientLeft;
    const maxLeft = Math.max(0, navBar.clientWidth - panel.offsetWidth);
    const left = Math.max(0, Math.min(desiredLeft, maxLeft));
    panel.style.left = `${Math.round(left)}px`;
  }

  function openDropdown(btn) {
    clearTimeout(closeTimer);
    const key = btn.dataset.navValue;
    const panel = key ? getPanel(key) : null;
    if (!panel) return;
    positionDropdown(btn, panel);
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
      if (el.hasAttribute("data-nav-dropdown-trigger")) {
        lastPointerOpenAt = Date.now();
        openDropdown(el);
      } else {
        closeAllDropdowns(true);
      }
    });

    el.addEventListener("focus", () => {
      moveHighlight(el);
    });

    el.addEventListener("keydown", (e) => {
      const idx = triggers.indexOf(el);
      if (e.key === "ArrowRight") {
        e.preventDefault();
        const next = triggers[(idx + 1) % triggers.length];
        next?.focus();
        if (activeTrigger && next?.hasAttribute("data-nav-dropdown-trigger")) {
          openDropdown(next);
        }
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        const prev = triggers[(idx - 1 + triggers.length) % triggers.length];
        prev?.focus();
        if (activeTrigger && prev?.hasAttribute("data-nav-dropdown-trigger")) {
          openDropdown(prev);
        }
      } else if (e.key === "ArrowDown" && el.hasAttribute("data-nav-dropdown-trigger")) {
        e.preventDefault();
        openDropdown(el);
        const panel = getPanel(el.dataset.navValue);
        const firstLink = panel?.querySelector("a[href], button:not([disabled])");
        firstLink?.focus();
      }
    });

    if (el.hasAttribute("data-nav-dropdown-trigger")) {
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
    list.addEventListener("pointerleave", (e) => {
      const rect = list.getBoundingClientRect();
      if (
        e.clientX > rect.left &&
        e.clientX < rect.right &&
        e.clientY > rect.top &&
        e.clientY < rect.bottom
      ) {
        return;
      }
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

  navBar.addEventListener("focusout", (e) => {
    if (e.relatedTarget && !navBar.contains(e.relatedTarget)) {
      closeAllDropdowns();
    }
  });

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
        const size = choice.textContent?.trim() || "";
        const url = `https://cal.com/decbricks-team/meeting?notes=${encodeURIComponent(`Team size: ${size}`)}`;
        setSalesOpen(false);
        window.open(url, "_blank", "noopener,noreferrer");
      });
    }

    salesWrap.addEventListener("focusout", (e) => {
      if (e.relatedTarget && !salesWrap.contains(e.relatedTarget)) {
        setSalesOpen(false);
      }
    });
  }

  let sheetBackAction = null;

  function playSheetAnim(el, dir) {
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (const anim of el.getAnimations()) anim.cancel();
    const x = dir === "back" ? -16 : 16;
    el.animate(
      [
        { opacity: 0, transform: `translate3d(${x}px, 0, 0)` },
        { opacity: 1, transform: "translate3d(0, 0, 0)" },
      ],
      { duration: 220, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "none" },
    );
  }

  function showSheetRoot(animate = false) {
    if (!sheetRoot || !sheetDetail) return;
    sheetBackAction = null;
    sheetDetail.hidden = true;
    sheetRoot.hidden = false;
    if (animate) playSheetAnim(sheetRoot, "back");
    if (sheetScroll) sheetScroll.scrollTop = 0;
  }

  function openMobileUseCasesLevel2(panel, label, dir = "forward") {
    sheetBackAction = () => showSheetRoot(true);
    sheetDetailTitle.textContent = label || "Who it's for";
    const tabs = Array.from(panel.querySelectorAll(".nav-industry-tab"));

    const ul = document.createElement("ul");
    ul.className = "nav-sheet-drill-list";

    for (const tab of tabs) {
      const k = tab.dataset.industry || "";
      const title = tab.textContent?.trim() || "";
      const desc = tab.dataset.desc || "";

      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "nav-sheet-drill-row";
      btn.innerHTML = `
        <span class="nav-sheet-drill-copy">
          <span class="nav-row-title"></span>
          <span class="nav-row-desc"></span>
        </span>
        <svg class="nav-sheet-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="m9 18 6-6-6-6"></path>
        </svg>
      `;
      btn.querySelector(".nav-row-title").textContent = title;
      btn.querySelector(".nav-row-desc").textContent = desc;
      btn.addEventListener("click", () => {
        const list = panel.querySelector(`.nav-audiences-list[data-audiences="${k}"]`);
        if (!list) return;
        sheetBackAction = () => openMobileUseCasesLevel2(panel, label, "back");
        sheetDetailTitle.textContent = title;
        sheetDetailBody.innerHTML = `<ul class="nav-audiences-list">${list.innerHTML}</ul>`;
        playSheetAnim(sheetDetail, "forward");
        if (sheetScroll) sheetScroll.scrollTop = 0;
        sheetDetailTitle.focus({ preventScroll: true });
      });
      li.appendChild(btn);
      ul.appendChild(li);
    }

    sheetDetailBody.innerHTML = "";
    sheetDetailBody.appendChild(ul);
    sheetRoot.hidden = true;
    sheetDetail.hidden = false;
    playSheetAnim(sheetDetail, dir);
    if (sheetScroll) sheetScroll.scrollTop = 0;
    sheetDetailTitle.focus({ preventScroll: true });
  }

  function openMobileDrill(key, label) {
    if (!sheetRoot || !sheetDetail || !sheetDetailTitle || !sheetDetailBody) return;
    const panel = getPanel(key);
    if (!panel) return;

    if (key === "use-cases") {
      openMobileUseCasesLevel2(panel, label, "forward");
      return;
    }

    sheetBackAction = () => showSheetRoot(true);
    sheetDetailTitle.textContent = label || "";
    sheetDetailBody.innerHTML = panel.innerHTML;

    sheetRoot.hidden = true;
    sheetDetail.hidden = false;
    playSheetAnim(sheetDetail, "forward");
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
  sheetBack?.addEventListener("click", () => {
    if (sheetBackAction) {
      sheetBackAction();
    } else {
      showSheetRoot();
    }
  });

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

  const onResize = () => {
    if (!activeTrigger) return;
    const panel = getPanel(activeTrigger.dataset.navValue);
    positionDropdown(activeTrigger, panel);
  };

  document.addEventListener("keydown", onKeyDown);
  document.addEventListener("click", onDocClick);
  window.addEventListener("resize", onResize);

  return () => {
    clearTimeout(closeTimer);
    clearTimeout(salesTimer);
    clearTimeout(sheetCloseTimer);
    document.removeEventListener("keydown", onKeyDown);
    document.removeEventListener("click", onDocClick);
    window.removeEventListener("resize", onResize);
  };
}
