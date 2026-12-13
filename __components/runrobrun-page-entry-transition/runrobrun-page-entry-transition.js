// Run Rob Run page-entry transition: dual-layer split-word scroll roll (.page-entry-inner)
// + sticky pixel-block wipe (.page-entry-panel-secondary -> .page-entry-content).

const ABOUT_MOBILE_MAX = 800;

const clamp = (v, min, max) => Math.min(Math.max(v, min), max);

const easeExpoInOut = (t) => {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  return t < 0.5
    ? Math.pow(2, 20 * t - 10) / 2
    : (2 - Math.pow(2, -20 * t + 10)) / 2;
};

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
      cells.push({ row, col, threshold });
    }
  }
  return cells;
}

function splitHeadingWords(heading) {
  if (heading.dataset.splitReady === "true") return;
  const text = (heading.textContent || "").trim();
  heading.setAttribute("aria-label", text);

  const outer = document.createElement("span");
  outer.setAttribute("aria-hidden", "true");

  const words = text.split(/\s+/).filter(Boolean);
  words.forEach((word, i) => {
    const wrap = document.createElement("span");

    const wordEl = document.createElement("span");
    wordEl.className = "page-entry-heading-word";

    const hidden = document.createElement("span");
    hidden.className = "page-entry-heading-word-hidden";
    hidden.textContent = word;
    hidden.style.transform = "translate(0%, -100%)";

    const visible = document.createElement("span");
    visible.className = "page-entry-heading-word-visible";
    visible.textContent = word;
    visible.style.transform = "translate(0%, 0%)";

    wordEl.append(hidden, visible);
    wrap.appendChild(wordEl);

    if (i < words.length - 1) {
      const space = document.createElement("span");
      space.className = "page-entry-heading-space";
      space.setAttribute("aria-hidden", "true");
      space.innerHTML = "&nbsp;";
      wrap.appendChild(space);
    }

    outer.appendChild(wrap);
  });

  heading.textContent = "";
  heading.appendChild(outer);
  heading.dataset.splitReady = "true";
}

/**
 * Initialize Run Rob Run page-entry inter-section transition inside root.
 * Requires `.page-entry-inner` headings and `.page-entry-pixel-section`
 * containing `.page-entry-panel-secondary` and `.page-entry-content`.
 */
export function initRunRobRunPageEntryTransition(root = document) {
  const headings = [...root.querySelectorAll(".page-entry-heading")];
  const pixelSection = root.querySelector(".page-entry-pixel-section");
  const panel = root.querySelector(".page-entry-panel-secondary");
  const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

  headings.forEach(splitHeadingWords);
  const wordStates = [...root.querySelectorAll(".page-entry-heading-word")].map((el) => ({
    el,
    hidden: el.querySelector(".page-entry-heading-word-hidden"),
    visible: el.querySelector(".page-entry-heading-word-visible"),
    current: 0,
  }));

  let cells = [];
  let cellEls = [];
  let rafId = 0;

  const rebuildGrid = () => {
    if (!panel) return;
    const isMobile = window.innerWidth <= ABOUT_MOBILE_MAX;
    if (isMobile) {
      panel.innerHTML = "";
      cells = [];
      cellEls = [];
      return;
    }

    const { cols, rows } = computeGrid(window.innerWidth, window.innerHeight);
    panel.style.setProperty("--page-entry-panel-cols", String(cols));
    cells = buildPanelCells(cols, rows);
    panel.innerHTML = "";

    const frag = document.createDocumentFragment();
    cellEls = cells.map(() => {
      const cell = document.createElement("span");
      cell.className = "page-entry-panel-cell";
      cell.setAttribute("aria-hidden", "true");
      frag.appendChild(cell);
      return cell;
    });
    panel.appendChild(frag);
  };

  const update = () => {
    rafId = 0;
    const vh = window.innerHeight || 1;
    let needsMoreFrames = false;

    if (pixelSection) {
      const rect = pixelSection.getBoundingClientRect();
      const range = Math.max(pixelSection.offsetHeight - vh, 1);
      const raw = -rect.top / range;
      const progress = clamp(raw, 0, 1);
      const totalRange = range + 5 * vh;
      const longProgress = clamp(-rect.top / totalRange, 0, 1);
      const reveal = Math.pow(clamp((longProgress - 0.015) / 0.145, 0, 1), 1.15);
      const hide = clamp((raw - 0.9) / 0.25, 0, 1);
      const maskScale = 1 - clamp((longProgress - 0.048) / 0.056, 0, 1);

      pixelSection.style.setProperty("--page-entry-progress", progress.toString());
      pixelSection.style.setProperty("--image-mask-scale", maskScale.toString());

      const isMobile = window.innerWidth <= ABOUT_MOBILE_MAX;
      for (let i = 0; i < cellEls.length; i++) {
        const threshold = cells[i]?.threshold ?? 1;
        const opacity = !isMobile && reveal >= threshold && hide < threshold ? "1" : "0";
        if (cellEls[i].style.opacity !== opacity) {
          cellEls[i].style.opacity = opacity;
        }
      }
    }

    if (!reducedMotion) {
      // Mirrors ScrollTrigger start: "bottom 90%", end: "top 25%", scrub: 0.4, ease: "expo.inOut"
      const startY = vh * 0.9;
      const endY = vh * 0.25;
      for (const state of wordStates) {
        const rect = state.el.getBoundingClientRect();
        const total = Math.max(rect.height + (startY - endY), 1);
        const target = clamp((startY - rect.bottom) / total, 0, 1);
        const delta = target - state.current;
        if (Math.abs(delta) > 0.001) {
          state.current += delta * 0.22;
          needsMoreFrames = true;
        } else {
          state.current = target;
        }
        const y = easeExpoInOut(state.current) * 100;
        if (state.hidden) state.hidden.style.transform = `translate(0%, ${(-100 + y).toFixed(3)}%)`;
        if (state.visible) state.visible.style.transform = `translate(0%, ${y.toFixed(3)}%)`;
      }
    }

    if (needsMoreFrames) {
      rafId = window.requestAnimationFrame(update);
    }
  };

  const scheduleUpdate = () => {
    if (!rafId) rafId = window.requestAnimationFrame(update);
  };

  const handleResize = () => {
    rebuildGrid();
    scheduleUpdate();
  };

  rebuildGrid();
  update();
  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", handleResize, { passive: true });

  return () => {
    if (rafId) window.cancelAnimationFrame(rafId);
    window.removeEventListener("scroll", scheduleUpdate);
    window.removeEventListener("resize", handleResize);
  };
}
