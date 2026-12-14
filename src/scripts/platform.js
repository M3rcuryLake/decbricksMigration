import { initHalftoneReveal } from "./halftone-reveal.js";
import { initGlareHover } from "./glare-hover.js";

const BAYER_4X4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const smooth = (a, b, v) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

function parseHexRgb(hex) {
  const clean = hex.trim().slice(1);
  const num = Number.parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function ditherPixels(data, width, levels, contrast, inkRgb, paperRgb) {
  const out = new Uint8ClampedArray(data.length);
  const maxIdx = Math.max(1, levels - 1);
  for (let i = 0; i < data.length; i += 4) {
    const px = i / 4;
    const threshold = BAYER_4X4[(Math.floor(px / width) % 4) * 4 + (px % width) % 4] ?? 0.5;
    for (let c = 0; c < 3; c++) {
      const normalized = clamp01(((data[i + c] ?? 0) / 255 - 0.5) * contrast + 0.5);
      const q = Math.min(maxIdx, Math.floor(normalized * maxIdx + threshold)) / maxIdx;
      const ink = inkRgb[c] ?? 0;
      const paper = paperRgb[c] ?? 255;
      out[i + c] = ink + (paper - ink) * q;
    }
    out[i + 3] = data[i + 3] ?? 255;
  }
  return out;
}

function initBayerFallback(canvas) {
  const src = canvas.dataset.src;
  const focusY = Number.parseFloat(canvas.dataset.focusY || "0.5");
  if (!src) return () => {};

  const img = new Image();
  let loaded = false;

  const draw = () => {
    if (!loaded || !img.naturalWidth || !canvas.clientWidth || !canvas.clientHeight) return;
    const w = Math.max(1, Math.ceil(canvas.clientWidth));
    const h = Math.max(1, Math.ceil(canvas.clientHeight));
    const off = document.createElement("canvas");
    off.width = w;
    off.height = h;
    const ctx = off.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
    const sw = w / scale;
    const sh = h / scale;
    const sx = (img.naturalWidth - sw) * 0.5;
    const sy = (img.naturalHeight - sh) * focusY;

    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);

    const cs = getComputedStyle(canvas);
    const inkRgb = parseHexRgb(cs.getPropertyValue("--color-hp-print-ink") || "#292929");
    const paperRgb = parseHexRgb(cs.getPropertyValue("--color-hp-paper") || "#e3dccd");

    const imgData = ctx.getImageData(0, 0, w, h);
    imgData.data.set(ditherPixels(imgData.data, w, 12, 1.025, inkRgb, paperRgb));
    ctx.putImageData(imgData, 0, 0);

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const outCtx = canvas.getContext("2d");
    if (outCtx) {
      outCtx.imageSmoothingEnabled = false;
      outCtx.drawImage(off, 0, 0, canvas.width, canvas.height);
    }
  };

  const ro = new ResizeObserver(draw);
  ro.observe(canvas);
  img.src = src;
  img.decode().then(() => {
    loaded = true;
    draw();
  }).catch(() => {});

  return () => ro.disconnect();
}

function initPrintCanvases(root) {
  if (window.matchMedia?.("(max-width: 809px)").matches) return () => {};
  const canvases = Array.from(root.querySelectorAll("canvas.platform-print"));
  const cleanups = [];

  for (const canvas of canvases) {
    const cs = getComputedStyle(canvas);
    const inkColor = (cs.getPropertyValue("--color-hp-print-ink") || "#292929").trim() || "#292929";
    const paperColor = (cs.getPropertyValue("--color-hp-paper") || "#e3dccd").trim() || "#e3dccd";

    const stopHalftone = initHalftoneReveal(canvas, {
      mode: "mono",
      shape: "dot",
      cellSize: 5.5,
      dotScale: 1.06,
      inkColor,
      paperColor,
      contrast: 1.14,
      roughness: 0.12,
      revealRadius: 155,
      softness: 0.68,
      linger: 1.35,
      clickBurst: true,
      intro: true,
    });

    if (stopHalftone) {
      cleanups.push(stopHalftone);
    } else {
      cleanups.push(initBayerFallback(canvas));
    }
  }

  return () => cleanups.forEach((fn) => fn());
}

function initChatOrbs(root) {
  const orbs = Array.from(root.querySelectorAll("canvas.platform-orb-canvas"));
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cleanups = [];

  for (const canvas of orbs) {
    const size = 18;
    const count = 34;
    const pts = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const theta = golden * i;
      pts.push({ x: Math.cos(theta) * r, y, z: Math.sin(theta) * r });
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) continue;

    let raf = 0;
    let angle = 0;
    let last = performance.now();
    let visible = false;
    let cachedColor = getComputedStyle(canvas).color || "#f2f2f2";
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(size * dpr);

    const frame = (now) => {
      raf = 0;
      if (!visible) return;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!reduced) angle += dt * 0.65;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);
      ctx.fillStyle = cachedColor;

      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const tiltC = 0.9393727;
      const tiltS = -0.3428978;
      const radius = size * 0.4;
      const center = size / 2;

      for (const p of pts) {
        const rx = p.x * cos + p.z * sin;
        const tmpZ = -p.x * sin + p.z * cos;
        const ry = p.y * tiltC - tmpZ * tiltS;
        const rz = p.y * tiltS + tmpZ * tiltC;
        const vis = smooth(-0.2, 0.25, rz);
        if (vis <= 0.01) continue;

        const persp = 1 / (1 - rz * 0.28);
        const cx = center + rx * radius * persp;
        const cy = center + ry * radius * persp;
        const dotR = Math.max(0.75, (0.65 + 0.55 * vis) * persp);

        ctx.globalAlpha = 0.72 * vis;
        ctx.beginPath();
        ctx.arc(cx, cy, dotR, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (!reduced) raf = requestAnimationFrame(frame);
    };

    const io = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? false;
      if (visible) {
        cachedColor = getComputedStyle(canvas).color || "#f2f2f2";
        last = performance.now();
        if (!raf) raf = requestAnimationFrame(frame);
      } else if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    });
    io.observe(canvas);
    cleanups.push(() => {
      io.disconnect();
      if (raf) cancelAnimationFrame(raf);
    });
  }

  return () => cleanups.forEach((fn) => fn());
}

export function initPlatform(section) {
  if (!section) return () => {};

  const root = section.querySelector(".platform-root");
  if (!root) return () => {};

  const card = root.querySelector(".platform-card");
  const linkPanel = root.querySelector('[data-panel="link"]');

  const stopPrint = initPrintCanvases(root);
  const stopOrbs = initChatOrbs(root);
  const stopGlare = card
    ? initGlareHover(card, {
        glareColor: "#ffffff",
        glareOpacity: 0.14,
        glareAngle: -42,
        glareSize: 34,
        softness: 0.65,
        variant: "streak",
        transitionDuration: 620,
      })
    : () => {};

  const syncCardHeight = () => {
    if (card && linkPanel) {
      card.style.height = `${linkPanel.offsetHeight}px`;
    }
  };

  syncCardHeight();
  const panelRO = new ResizeObserver(syncCardHeight);
  if (linkPanel) panelRO.observe(linkPanel);

  return () => {
    panelRO.disconnect();
    stopPrint();
    stopOrbs();
    stopGlare();
  };
}
