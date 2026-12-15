// Run Rob Run pixel-block wipe ([effect__overlayIn]) + sticky .topOverlay__section

const clamp = (v, min, max) => Math.min(Math.max(v, min), max);

function isMobileViewport() {
  return window.innerWidth <= 768;
}

function computeGrid(width, height) {
  const targetCellSize =
    width >= 1440 ? 120 : width >= 1024 ? 140 : width >= 768 ? 160 : 180;
  const safeW = Math.max(width, 1);
  const safeH = Math.max(height, 1);
  const cols = Math.max(6, Math.ceil(safeW / targetCellSize));
  const rows = Math.max(4, Math.ceil(safeH / (safeW / cols)));
  return { cols, rows };
}

function buildPanelCells(cols, rows) {
  const cells = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const seed = ((row + 1) * 23 + (col + 1) * 17) % 100;
      const cluster =
        ((Math.floor(row / 1.5) + 1) * 29 + (Math.floor(col / 1.5) + 1) * 31) % 100;
      const threshold = Math.min(
        1,
        (1 - (row + 0.5) / rows) * 0.68 + (cluster / 100) * 0.14 + (seed / 100) * 0.08
      );
      cells.push({ threshold });
    }
  }
  return cells;
}

function populateOverlayCells(overlayEl) {
  const { cols, rows } = computeGrid(window.innerWidth, window.innerHeight);
  overlayEl.style.setProperty("--page-entry-panel-cols", String(cols));

  const cells = buildPanelCells(cols, rows);
  const frag = document.createDocumentFragment();
  const cellEls = cells.map(() => {
    const cell = document.createElement("span");
    cell.className = "page-entry-panel-cell";
    cell.setAttribute("aria-hidden", "true");
    frag.appendChild(cell);
    return cell;
  });

  overlayEl.innerHTML = "";
  overlayEl.appendChild(frag);
  overlayEl.dataset.overlayReady = "true";
  return { cells, cellEls };
}

export function initSectionTransition(root = document) {
  const overlays = [...root.querySelectorAll("[data-effect-overlay-in], [effect__overlayIn]")];
  const topOverlays = [...root.querySelectorAll(".topOverlay__section")];

  const overlayStates = overlays.map((el) => ({
    el,
    visible: true,
    prevReveal: -1,
    ...populateOverlayCells(el),
  }));

  const io =
    typeof IntersectionObserver !== "undefined"
      ? new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              const st = overlayStates.find((o) => o.el === entry.target);
              if (st) {
                st.visible = entry.isIntersecting;
                if (st.visible) scheduleUpdate();
              }
            }
          },
          { rootMargin: "100% 0px" }
        )
      : null;
  for (const st of overlayStates) io?.observe(st.el);

  const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  let rafId = 0;

  const update = () => {
    rafId = 0;
    const vh = window.innerHeight || 1;

    const topThreshold = isMobileViewport() ? vh * 0.3 : vh * 0.05;
    for (const el of topOverlays) {
      const section = el.closest("section") || el.parentElement;
      if (!section) continue;
      const rect = section.getBoundingClientRect();
      const visible = rect.top <= topThreshold && rect.bottom >= vh * 0.2;
      el.classList.toggle("is-visible", visible);
    }

    if (reducedMotion) return;

    for (const state of overlayStates) {
      if (!state.visible) continue;
      const rect = state.el.getBoundingClientRect();
      const totalDist = vh * 0.55;
      const raw = clamp((vh * 1.05 - rect.bottom) / totalDist, 0, 1);
      const reveal = Math.pow(raw, 1.15);
      if (Math.abs(reveal - state.prevReveal) < 0.002) continue;
      state.prevReveal = reveal;

      const { cells, cellEls } = state;
      for (let i = 0; i < cellEls.length; i++) {
        const opacity = reveal >= (cells[i]?.threshold ?? 1) ? "1" : "0";
        if (cellEls[i].style.opacity !== opacity) {
          cellEls[i].style.opacity = opacity;
        }
      }
    }
  };

  const scheduleUpdate = () => {
    if (!rafId) rafId = window.requestAnimationFrame(update);
  };

  let lastWidth = window.innerWidth;
  const handleResize = () => {
    const nextWidth = window.innerWidth;
    if (nextWidth === lastWidth) return;
    lastWidth = nextWidth;
    for (const state of overlayStates) {
      delete state.el.dataset.overlayReady;
      const next = populateOverlayCells(state.el);
      state.cells = next.cells;
      state.cellEls = next.cellEls;
      state.prevReveal = -1;
    }
    scheduleUpdate();
  };

  update();
  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", handleResize, { passive: true });

  return () => {
    if (rafId) window.cancelAnimationFrame(rafId);
    io?.disconnect();
    window.removeEventListener("scroll", scheduleUpdate);
    window.removeEventListener("resize", handleResize);
  };
}
