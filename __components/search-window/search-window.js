import { createGlowRenderer, getGlowCrop } from "./glow-renderer.js";

const SHADE_PRESETS = {
  compact: { darkness: 0.88, direction: "down", reach: 0.7 },
  regular: { darkness: 0.9, direction: "across", reach: 0.62 },
};

const LENS_CONFIG = { radius: 120, response: 9 };

function getCanvasFont(element) {
  const style = getComputedStyle(element);
  const fontSize = parseFloat(style.fontSize) || 40;
  const drawSize = Math.max(fontSize, 40);
  const letterSpacing = parseFloat(style.letterSpacing);
  return {
    color: style.color,
    drawSize,
    font: `${style.fontStyle} ${style.fontWeight} ${drawSize}px ${style.fontFamily}`,
    fontSize,
    letterSpacing: Number.isNaN(letterSpacing) ? 0 : (letterSpacing * drawSize) / fontSize,
  };
}

function getTextLines(element) {
  const range = document.createRange();
  range.selectNodeContents(element);
  const rects = Array.from(range.getClientRects());
  if (rects.length === 0) return [];
  const text = element.textContent || "";
  return [{ text, left: rects[0].left, top: rects[0].top }];
}

async function drawGlowText({ elements, glowCanvas, targetCanvas }) {
  await Promise.all(elements.map((el) => document.fonts.load(getCanvasFont(el).font)));
  const ctx = targetCanvas.getContext("2d");
  if (!ctx) return [];

  targetCanvas.width = glowCanvas.width;
  targetCanvas.height = glowCanvas.height;
  ctx.clearRect(0, 0, targetCanvas.width, targetCanvas.height);

  const glowRect = glowCanvas.getBoundingClientRect();
  const dprScale = glowCanvas.width / Math.max(glowCanvas.clientWidth, 1);
  const drawn = [];

  for (const el of elements) {
    const lines = getTextLines(el);
    const { color, drawSize, font, fontSize, letterSpacing } = getCanvasFont(el);
    const scale = (fontSize / drawSize) * dprScale;
    if (lines.length === 0 || glowRect.width === 0 || glowRect.height === 0) continue;

    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.font = font;
    ctx.letterSpacing = `${letterSpacing}px`;
    ctx.fillStyle = color;
    ctx.textBaseline = "alphabetic";

    for (const line of lines) {
      const { fontBoundingBoxAscent } = ctx.measureText(line.text);
      const x = ((line.left - glowRect.left) / glowRect.width) * (glowCanvas.width / scale);
      const y = ((line.top - glowRect.top) / glowRect.height) * (glowCanvas.height / scale);
      ctx.fillText(line.text, x, y + fontBoundingBoxAscent);
    }
    drawn.push(el);
  }

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  return drawn;
}

export function initSearchWindow(root, options = {}) {
  const {
    coverSrc = new URL("./assets/brandGlow.BNqsVr3i.webp", import.meta.url).href,
    onSubmit,
    onSavedClick,
  } = options;

  const canvas = root.querySelector(".csw-glow-canvas");
  const titleEl = root.querySelector(".csw-title");
  const dragHandle = root.querySelector(".csw-drag-handle");
  const form = root.querySelector(".csw-search-form");
  const input = root.querySelector(".csw-input");
  const savedBtn = root.querySelector(".csw-saved-btn");

  let disposed = false;
  let renderer = null;
  let rafId = 0;
  let lastFrame = null;
  let time = 0;
  let dpr = 1;
  let shade = SHADE_PRESETS.regular;

  const offscreenText = document.createElement("canvas");
  const currentLens = { strength: 0, x: 0, y: 0 };
  const targetLens = { strength: 0, x: 0, y: 0 };
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function moveLens(elapsed) {
    const t = 1 - Math.exp(-elapsed * LENS_CONFIG.response);
    if (currentLens.strength < 0.01) {
      currentLens.x = targetLens.x;
      currentLens.y = targetLens.y;
    } else {
      currentLens.x += (targetLens.x - currentLens.x) * t;
      currentLens.y += (targetLens.y - currentLens.y) * t;
    }
    currentLens.strength += (targetLens.strength - currentLens.strength) * t;
  }

  function renderFrame(now) {
    rafId = 0;
    if (!renderer || disposed) return;

    const elapsed = lastFrame === null ? 0 : (now - lastFrame) / 1000;
    time += elapsed;
    moveLens(elapsed);

    renderer.render({
      crop: getGlowCrop({
        focus: { x: 0.75, y: 0.25 },
        panelAspectRatio: canvas.width / Math.max(canvas.height, 1),
        zoom: 1.35,
      }),
      lens: { radius: LENS_CONFIG.radius * dpr, ...currentLens },
      ripples: [],
      shade,
      tiles: null,
      time,
      tone: "dark",
    });

    canvas.dataset.drawn = "";
    if (!reducedMotion) {
      lastFrame = now;
      rafId = requestAnimationFrame(renderFrame);
    }
  }

  function startLoop() {
    if (rafId === 0 && renderer && !disposed) {
      rafId = requestAnimationFrame(renderFrame);
    }
  }

  async function syncText() {
    if (!renderer || !titleEl) return;
    const drawn = await drawGlowText({
      elements: [titleEl],
      glowCanvas: canvas,
      targetCanvas: offscreenText,
    });
    if (disposed || !renderer) return;
    renderer.setText({ source: drawn.length > 0 ? offscreenText : null });
    for (const el of drawn) {
      el.dataset.glowDrawn = "";
    }
    startLoop();
  }

  function resizeCanvas() {
    if (!canvas) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(canvas.clientWidth * dpr));
    canvas.height = Math.max(1, Math.round(canvas.clientHeight * dpr));
    shade = window.matchMedia("(min-width: 768px)").matches
      ? SHADE_PRESETS.regular
      : SHADE_PRESETS.compact;
    syncText();
  }

  const cover = new Image();
  cover.crossOrigin = "anonymous";
  cover.decoding = "async";
  cover.addEventListener(
    "load",
    async () => {
      if (disposed || !canvas) return;
      renderer = await createGlowRenderer({ canvas, cover });
      if (disposed) {
        renderer?.dispose();
        return;
      }
      if (renderer) {
        resizeCanvas();
      }
    },
    { once: true }
  );
  cover.src = coverSrc;

  const ro = new ResizeObserver(resizeCanvas);
  if (canvas) ro.observe(canvas);

  const onPointerMove = (e) => {
    if (e.pointerType !== "mouse" || reducedMotion || !canvas) return;
    const rect = canvas.getBoundingClientRect();
    const rx = (e.clientX - rect.left) / rect.width;
    const ry = (e.clientY - rect.top) / rect.height;
    const inside = e.buttons === 0 && rx >= 0 && rx <= 1 && ry >= 0 && ry <= 1;
    targetLens.strength = inside ? 1 : 0;
    if (inside) {
      targetLens.x = rx * canvas.width;
      targetLens.y = ry * canvas.height;
    }
  };
  const onPointerLeave = () => {
    targetLens.strength = 0;
  };
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  document.documentElement.addEventListener("pointerleave", onPointerLeave);

  let posX = 0;
  let posY = 0;
  let dragStart = null;

  function applyTranslate() {
    root.style.translate = `${posX}px ${posY}px`;
  }

  function clampPosition(x, y) {
    const parent = root.parentElement;
    if (!parent) return { x, y };
    const maxH = Math.max(0, (parent.clientWidth - root.offsetWidth) / 2 - 8);
    const maxV = Math.max(0, parent.clientHeight - root.offsetTop - root.offsetHeight - 8);
    return {
      x: Math.min(Math.max(x, -maxH), maxH),
      y: Math.min(Math.max(y, 0), maxV),
    };
  }

  if (dragHandle) {
    dragHandle.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      dragHandle.setPointerCapture(e.pointerId);
      dragStart = { clientX: e.clientX, clientY: e.clientY, x: posX, y: posY };
      root.dataset.dragging = "";
    });

    dragHandle.addEventListener("pointermove", (e) => {
      if (!dragStart) return;
      const next = clampPosition(
        dragStart.x + (e.clientX - dragStart.clientX),
        dragStart.y + (e.clientY - dragStart.clientY)
      );
      posX = next.x;
      posY = next.y;
      applyTranslate();
    });

    const endDrag = () => {
      if (!dragStart) return;
      dragStart = null;
      delete root.dataset.dragging;
    };
    dragHandle.addEventListener("pointerup", endDrag);
    dragHandle.addEventListener("pointercancel", endDrag);
    dragHandle.addEventListener("lostpointercapture", endDrag);

    dragHandle.addEventListener("keydown", (e) => {
      const step = e.shiftKey ? 32 : 12;
      let dx = 0;
      let dy = 0;
      if (e.key === "ArrowLeft") dx = -step;
      else if (e.key === "ArrowRight") dx = step;
      else if (e.key === "ArrowUp") dy = -step;
      else if (e.key === "ArrowDown") dy = step;
      else if (e.key === "Home") {
        e.preventDefault();
        posX = 0;
        posY = 0;
        applyTranslate();
        return;
      } else {
        return;
      }
      e.preventDefault();
      const next = clampPosition(posX + dx, posY + dy);
      posX = next.x;
      posY = next.y;
      applyTranslate();
    });
  }

  if (form && input) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const query = input.value.trim();
      if (typeof onSubmit === "function") {
        onSubmit(query);
      }
    });
  }

  if (savedBtn && typeof onSavedClick === "function") {
    savedBtn.addEventListener("click", () => onSavedClick());
  }

  return () => {
    disposed = true;
    cancelAnimationFrame(rafId);
    ro.disconnect();
    window.removeEventListener("pointermove", onPointerMove);
    document.documentElement.removeEventListener("pointerleave", onPointerLeave);
    renderer?.dispose();
  };
}
