// Cloned from https://pxpush.com/ (REA MCP evidence ev_670da9a18edea1bd1edd49b3ccc570e0137b2b1323ce3844920fbb1da0890e83)
// Gooey pixel-grid mouse trail using mix-blend-mode: difference + SVG #gooey filter.

const SVG_NS = "http://www.w3.org/2000/svg";
const DEFAULT_DISABLED_SELECTOR = ".cursor_disabled, .hover_effect, .button";

function isFirefox() {
  return typeof navigator !== "undefined" && /firefox/i.test(navigator.userAgent);
}

function ensureGooeyFilter() {
  if (document.getElementById("px-gooey")) return;
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("class", "px-cursor__defs");
  svg.setAttribute("aria-hidden", "true");
  svg.innerHTML =
    '<defs><filter id="px-gooey">' +
    '<feGaussianBlur in="SourceGraphic" result="blur" stdDeviation="3.2"></feGaussianBlur>' +
    '<feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -7" result="goo"></feColorMatrix>' +
    '<feComposite in="SourceGraphic" in2="goo" operator="atop"></feComposite>' +
    "</filter></defs>";
  document.body.prepend(svg);
}

export function initPxPushCursor(el, options = {}) {
  if (!el) return () => {};
  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  if (reduced) return () => {};

  const activeSelector = options.activeSelector ?? null;
  const disabledSelector = options.disabledSelector ?? DEFAULT_DISABLED_SELECTOR;
  const ttlMs = Math.max(40, Number(el.dataset.ttl ?? options.ttl ?? 0.2) * 1000);
  const customColorsRaw = el.dataset.customColors ?? options.customColors ?? "";
  const customColors = customColorsRaw
    ? customColorsRaw
        .split(",")
        .map((c) => c.trim())
        .filter(Boolean)
    : [];

  let inner = el.querySelector(".px-cursor__inner");
  if (!inner) {
    inner = document.createElement("div");
    inner.className = "px-cursor__inner";
    el.appendChild(inner);
  }

  ensureGooeyFilter();
  if (!isFirefox()) {
    inner.style.filter = "url(#px-gooey)";
  }

  let columns = 20;
  let cellSize = 0;
  let cellsTotal = 0;
  let cells = [];
  let cachedCell = null;
  let activeCount = 0;
  let lastWidth = window.innerWidth;
  const timers = new WeakMap();

  const layout = () => {
    const rawCols = parseFloat(getComputedStyle(el).getPropertyValue("--columns"));
    columns = Number.isFinite(rawCols) && rawCols > 0 ? Math.round(rawCols) : 20;
    cellSize = window.innerWidth / columns;
    const rows = Math.ceil(window.innerHeight / cellSize);
    cellsTotal = rows * columns;

    const frag = document.createDocumentFragment();
    for (let i = 0; i < cellsTotal; i++) {
      const box = document.createElement("div");
      box.className = "px-cursor__inner-box";
      if (customColors.length) {
        const scale = (0.5 + Math.random() * 1.5).toFixed(3);
        const color = customColors[Math.floor(Math.random() * customColors.length)];
        box.style.transform = `scale(${scale})`;
        box.style.background = color;
      }
      frag.appendChild(box);
    }

    inner.innerHTML = "";
    inner.appendChild(frag);
    cells = inner.children;
    cachedCell = null;
    activeCount = 0;
    delete el.dataset.active;
  };

  const onMove = (e) => {
    const target = e.target;
    if (activeSelector && !target?.closest?.(activeSelector)) {
      cachedCell = null;
      return;
    }
    if (target?.closest?.(disabledSelector)) {
      cachedCell = null;
      return;
    }
    if (!cellSize || !cellsTotal) return;
    const col = Math.floor(e.clientX / cellSize);
    const row = Math.floor(e.clientY / cellSize);
    const idx = row * columns + col;
    if (idx < 0 || idx >= cellsTotal) return;

    const cell = cells[idx];
    if (!cell || cell === cachedCell) return;
    cachedCell = cell;

    const prevTimer = timers.get(cell);
    if (prevTimer) {
      clearTimeout(prevTimer);
    } else {
      if (activeCount === 0) el.dataset.active = "true";
      activeCount++;
    }
    cell.style.opacity = "1";
    timers.set(
      cell,
      setTimeout(() => {
        cell.style.opacity = "0";
        timers.delete(cell);
        activeCount = Math.max(0, activeCount - 1);
        if (activeCount === 0) delete el.dataset.active;
      }, ttlMs)
    );
  };

  const onResize = () => {
    if (window.innerWidth !== lastWidth) {
      lastWidth = window.innerWidth;
      layout();
    }
  };

  layout();
  el.dataset.cursorReady = "true";
  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("resize", onResize, { passive: true });

  return () => {
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("resize", onResize);
    delete el.dataset.cursorReady;
  };
}
