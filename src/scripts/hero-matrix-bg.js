/**
 * Hero glyph matrix background — blue flank-framed clouds with click ripple.
 * Locked 60fps pipeline:
 * - Pre-rendered offscreen Canvas2D sprite atlas (all 12 glyph/color variants) -> GPU drawImage blits
 * - Zero vector stroke/arc tessellation or heap allocations per frame
 * - One-time baked grain bitmap (no live SVG feTurbulence / mix-blend-mode)
 * - Trig identity replaces per-cell Math.sin(); squared AABB ripple culling
 * - Pauses offscreen via IntersectionObserver and respects reduced-motion
 */
const THRESHOLDS = [0.3, 0.42, 0.54, 0.66, 0.78, 0.9];
const BASE_RGB = "56,104,168,";
const TRAIL_RGB = "112,162,224,";
const RIPPLE_DURATION_MS = 1100;
const RIPPLE_SPEED_PX_PER_S = 420;
const RIPPLE_WIDTH_PX = 44;
const RIPPLE_INV_2W2 = 1 / (2 * RIPPLE_WIDTH_PX * RIPPLE_WIDTH_PX);
const RIPPLE_PAD = RIPPLE_WIDTH_PX * 3;
const MAX_RIPPLES = 8;
const BUCKET_COUNT = 12;

const BUCKET_COLORS = Array.from({ length: BUCKET_COUNT }, (_, i) => {
  const tier = (i >> 1) + 1;
  const isTrail = (i & 1) === 1;
  const alpha = (isTrail ? 0.07 : 0.03) + tier * (isTrail ? 0.035 : 0.022);
  return `rgba(${isTrail ? TRAIL_RGB : BASE_RGB}${alpha.toFixed(3)})`;
});

let cachedGrainUrl = "";
function getGrainDataUrl() {
  if (cachedGrainUrl) return cachedGrainUrl;
  const c = document.createElement("canvas");
  c.width = 160;
  c.height = 160;
  const gctx = c.getContext("2d");
  if (!gctx) return "";
  const img = gctx.createImageData(160, 160);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const v = (Math.random() * 255) | 0;
    d[i] = v;
    d[i + 1] = v;
    d[i + 2] = v;
    d[i + 3] = 95;
  }
  gctx.putImageData(img, 0, 0);
  cachedGrainUrl = c.toDataURL("image/png");
  return cachedGrainUrl;
}

function buildGlyphAtlas(size, dpr) {
  const pxSize = Math.round(size * dpr);
  const atlas = document.createElement("canvas");
  atlas.width = pxSize * BUCKET_COUNT;
  atlas.height = pxSize;
  const actx = atlas.getContext("2d");
  if (!actx) return atlas;

  actx.scale(dpr, dpr);
  const half = size * 0.5;
  const glyphSize = size * 0.58;
  actx.lineWidth = 1.1;

  for (let b = 0; b < BUCKET_COUNT; b += 1) {
    const tier = (b >> 1) + 1;
    const cx = b * size + half;
    const cy = half;
    const color = BUCKET_COLORS[b];
    actx.fillStyle = color;
    actx.strokeStyle = color;

    if (tier === 1) {
      actx.fillRect(cx - 1, cy - 1, 2, 2);
    } else if (tier === 2) {
      actx.strokeRect(
        cx - glyphSize * 0.25,
        cy - glyphSize * 0.25,
        glyphSize * 0.5,
        glyphSize * 0.5,
      );
    } else if (tier === 3) {
      actx.beginPath();
      actx.moveTo(cx - glyphSize * 0.32, cy - glyphSize * 0.32);
      actx.lineTo(cx + glyphSize * 0.32, cy + glyphSize * 0.32);
      actx.moveTo(cx + glyphSize * 0.32, cy - glyphSize * 0.32);
      actx.lineTo(cx - glyphSize * 0.32, cy + glyphSize * 0.32);
      actx.stroke();
    } else if (tier === 4) {
      actx.beginPath();
      actx.arc(cx, cy, glyphSize * 0.4, 0, Math.PI * 2);
      actx.stroke();
    } else if (tier === 5) {
      actx.strokeRect(
        cx - glyphSize * 0.45,
        cy - glyphSize * 0.45,
        glyphSize * 0.9,
        glyphSize * 0.9,
      );
    } else {
      actx.fillRect(cx - glyphSize * 0.5, cy - glyphSize * 0.5, glyphSize, glyphSize);
    }
  }
  return atlas;
}

export function initHeroMatrixBg(container) {
  if (!container) return () => {};

  const canvas = container.querySelector(".hero-matrix-bg-canvas");
  if (!canvas) return () => {};

  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return () => {};

  const grainEl = container.querySelector(".hero-matrix-bg-grain");
  if (grainEl) {
    const url = getGrainDataUrl();
    if (url) grainEl.style.backgroundImage = `url("${url}")`;
  }

  const reduced =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let rafId = 0;
  let isVisible = true;
  let width = 0;
  let height = 0;
  let cellSize = 14;
  let cols = 0;
  let rows = 0;
  let totalCells = 0;
  let atlas = null;
  let atlasSize = 0;
  let atlasDpr = 1;

  let trail = new Float32Array(0);
  let cellX = new Float32Array(0);
  let cellY = new Float32Array(0);
  let cellLeft = new Float32Array(0);
  let cellTop = new Float32Array(0);
  let edgeMaskArr = new Float32Array(0);
  let sinPhase = new Float32Array(0);
  let cosPhase = new Float32Array(0);
  let activeIndices = new Int32Array(0);
  let activeCount = 0;

  const blobX = new Float32Array(5);
  const blobY = new Float32Array(5);
  const blobR2 = new Float32Array(5);
  const ripples = [];

  let lastX = -1;
  let lastY = -1;
  let lastPointerMs = -1e9;
  let cachedRect = null;

  const updateRect = () => {
    cachedRect = container.getBoundingClientRect();
  };

  const resize = () => {
    updateRect();
    const rawW = Math.max(1, Math.round(cachedRect.width));
    const dpr = rawW < 700 ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    width = rawW;
    height = Math.max(1, Math.round(cachedRect.height));
    cellSize = width < 700 ? 12 : 14;
    if (!atlas || atlasSize !== cellSize || atlasDpr !== dpr) {
      atlasSize = cellSize;
      atlasDpr = dpr;
      atlas = buildGlyphAtlas(cellSize, dpr);
    }

    cols = Math.ceil(width / cellSize);
    rows = Math.ceil(height / cellSize);
    totalCells = cols * rows;

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    trail = new Float32Array(totalCells);
    cellX = new Float32Array(totalCells);
    cellY = new Float32Array(totalCells);
    cellLeft = new Float32Array(totalCells);
    cellTop = new Float32Array(totalCells);
    edgeMaskArr = new Float32Array(totalCells);
    sinPhase = new Float32Array(totalCells);
    cosPhase = new Float32Array(totalCells);
    activeIndices = new Int32Array(totalCells);
    activeCount = 0;

    const centerX = width * 0.5;
    const centerY = height * 0.53;
    const exclRx = Math.max(150, Math.min(width * 0.34, 440));
    const exclRy = Math.max(130, height * 0.29);
    const invRx = 1 / exclRx;
    const invRy = 1 / exclRy;
    const halfCell = cellSize * 0.5;

    let idx = 0;
    for (let r = 0; r < rows; r += 1) {
      const top = r * cellSize;
      const cy = top + halfCell;
      const eny = (cy - centerY) * invRy;
      const eny2 = eny * eny;
      for (let c = 0; c < cols; c += 1) {
        const left = c * cellSize;
        const cx = left + halfCell;
        cellLeft[idx] = left;
        cellTop[idx] = top;
        cellX[idx] = cx;
        cellY[idx] = cy;

        const enx = (cx - centerX) * invRx;
        const normDist = Math.sqrt(enx * enx + eny2);
        const u = normDist <= 0.68 ? 0 : normDist >= 1.4 ? 1 : (normDist - 0.68) / 0.72;
        const mask = u * u * (3 - 2 * u);
        edgeMaskArr[idx] = mask;

        const phase = cx * 0.018 + cy * 0.011;
        sinPhase[idx] = Math.sin(phase);
        cosPhase[idx] = Math.cos(phase);

        if (mask > 0.01) {
          activeIndices[activeCount] = idx;
          activeCount += 1;
        }
        idx += 1;
      }
    }
  };

  const splat = (px, py, strength = 0.55) => {
    const gx = px / cellSize;
    const gy = py / cellSize;
    const yStart = Math.max(0, Math.floor(gy - 5));
    const yEnd = Math.min(rows - 1, Math.ceil(gy + 5));
    const xStart = Math.max(0, Math.floor(gx - 5));
    const xEnd = Math.min(cols - 1, Math.ceil(gx + 5));

    for (let y = yStart; y <= yEnd; y += 1) {
      const dy = y + 0.5 - gy;
      const dy2 = dy * dy;
      const rowBase = y * cols;
      for (let x = xStart; x <= xEnd; x += 1) {
        const dx = x + 0.5 - gx;
        const idx = rowBase + x;
        const next = trail[idx] + strength * Math.exp(-(dx * dx + dy2) / 7.5);
        trail[idx] = next > 1 ? 1 : next;
      }
    }
  };

  const strokeTrailTo = (x, y) => {
    if (lastX < 0) {
      lastX = x;
      lastY = y;
    }
    const dist = Math.hypot(x - lastX, y - lastY);
    const steps = Math.max(1, Math.ceil(dist / (cellSize * 1.5)));
    const amp = 0.5 / Math.sqrt(steps);
    const invSteps = 1 / steps;
    for (let i = 1; i <= steps; i += 1) {
      const f = i * invSteps;
      splat(lastX + (x - lastX) * f, lastY + (y - lastY) * f, amp);
    }
    lastX = x;
    lastY = y;
  };

  const render = (nowMs) => {
    const t = nowMs * 0.001;

    if (!reduced && nowMs - lastPointerMs > 2200) {
      const side = Math.sin(t * 0.21) >= 0 ? 1 : -1;
      strokeTrailTo(
        width * (0.5 + side * (0.34 + 0.1 * Math.sin(t * 0.32))),
        height * (0.24 + 0.22 * Math.sin(t * 0.46 + 1)),
      );
    }

    const maxDim = width > height ? width : height;
    for (let i = 0; i < 5; i += 1) {
      const side = (i & 1) === 0 ? 1 : -1;
      blobX[i] = width * (0.5 + side * (0.32 + 0.14 * Math.sin(t * 0.06 * (i + 1) + i * 1.7)));
      blobY[i] = height * (0.4 + 0.38 * Math.cos(t * 0.05 * (i + 2) + i * 2.3));
      const radius = maxDim * (0.095 + (i % 3) * 0.03);
      blobR2[i] = radius * radius;
    }

    let rLen = 0;
    for (let i = 0; i < ripples.length; i += 1) {
      const rp = ripples[i];
      const elapsed = nowMs - rp.startMs;
      if (elapsed < RIPPLE_DURATION_MS) {
        const life = 1 - elapsed / RIPPLE_DURATION_MS;
        rp.radius = elapsed * 0.001 * RIPPLE_SPEED_PX_PER_S;
        rp.amp = life * life * 0.72;
        const inner = rp.radius - RIPPLE_PAD;
        const outer = rp.radius + RIPPLE_PAD;
        rp.outer2 = outer * outer;
        rp.inner2 = inner > 0 ? inner * inner : 0;
        ripples[rLen] = rp;
        rLen += 1;
      }
    }
    ripples.length = rLen;

    ctx.clearRect(0, 0, width, height);

    const cosT = Math.cos(t * 0.55);
    const sinT = Math.sin(t * 0.55);
    const hasRipples = rLen > 0;
    const decay = reduced ? 1 : 0.955;
    const s = cellSize;
    const spx = Math.round(s * atlasDpr);

    const evalLoopCount = hasRipples ? totalCells : activeCount;
    for (let k = 0; k < evalLoopCount; k += 1) {
      const idx = hasRipples ? k : activeIndices[k];
      const mask = edgeMaskArr[idx];
      const cx = cellX[idx];
      const cy = cellY[idx];

      let g = trail[idx];
      if (!reduced) {
        g *= decay;
        trail[idx] = g;
      }

      let rippleBoost = 0;
      if (hasRipples) {
        for (let r = 0; r < rLen; r += 1) {
          const rp = ripples[r];
          const dx = cx - rp.x;
          const dy = cy - rp.y;
          const d2 = dx * dx + dy * dy;
          if (d2 > rp.outer2 || d2 < rp.inner2) continue;
          const d = Math.sqrt(d2) - rp.radius;
          rippleBoost += rp.amp * Math.exp(-d * d * RIPPLE_INV_2W2);
        }
        if (mask <= 0.01 && rippleBoost < 0.08) continue;
      }

      let val = 0;
      if (mask > 0.01) {
        const dx0 = cx - blobX[0];
        const dy0 = cy - blobY[0];
        const dx1 = cx - blobX[1];
        const dy1 = cy - blobY[1];
        const dx2 = cx - blobX[2];
        const dy2 = cy - blobY[2];
        const dx3 = cx - blobX[3];
        const dy3 = cy - blobY[3];
        const dx4 = cx - blobX[4];
        const dy4 = cy - blobY[4];
        const field =
          blobR2[0] / (dx0 * dx0 + dy0 * dy0 + blobR2[0]) +
          blobR2[1] / (dx1 * dx1 + dy1 * dy1 + blobR2[1]) +
          blobR2[2] / (dx2 * dx2 + dy2 * dy2 + blobR2[2]) +
          blobR2[3] / (dx3 * dx3 + dy3 * dy3 + blobR2[3]) +
          blobR2[4] / (dx4 * dx4 + dy4 * dy4 + blobR2[4]);
        const wave = sinPhase[idx] * cosT + cosPhase[idx] * sinT;
        val = (field * 0.65 + 0.11 * wave + g) * mask;
      }

      if (rippleBoost > 0) {
        val += rippleBoost * (0.55 + 0.45 * mask);
      }

      if (val <= THRESHOLDS[0]) continue;
      let level = 1;
      if (val > THRESHOLDS[1]) level = 2;
      if (val > THRESHOLDS[2]) level = 3;
      if (val > THRESHOLDS[3]) level = 4;
      if (val > THRESHOLDS[4]) level = 5;
      if (val > THRESHOLDS[5]) level = 6;

      const bucket = (level - 1) * 2 + (g > 0.16 || rippleBoost > 0.2 ? 1 : 0);
      ctx.drawImage(atlas, bucket * spx, 0, spx, spx, cellLeft[idx], cellTop[idx], s, s);
    }
  };

  let lastRenderMs = -1e9;
  const loop = (nowMs) => {
    rafId = 0;
    if (!isVisible) return;
    if (width >= 700 || nowMs - lastRenderMs >= 32) {
      lastRenderMs = nowMs;
      render(nowMs);
    }
    rafId = requestAnimationFrame(loop);
  };

  resize();
  render(6000);

  let lastWidth = window.innerWidth;
  const onResize = () => {
    const nextWidth = window.innerWidth;
    if (nextWidth === lastWidth) return;
    lastWidth = nextWidth;
    resize();
    render(performance.now());
  };
  const onScroll = () => {
    cachedRect = null;
  };

  window.addEventListener("resize", onResize, { passive: true });
  window.addEventListener("scroll", onScroll, { passive: true });

  if (reduced) {
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
    };
  }

  const onPointerMove = (e) => {
    if (e.pointerType === "touch") return;
    if (!cachedRect) updateRect();
    const x = e.clientX - cachedRect.left;
    const y = e.clientY - cachedRect.top;
    if (y < -40 || y > cachedRect.height + 40) return;
    const now = performance.now();
    if (now - lastPointerMs > 2200) {
      lastX = x;
      lastY = y;
    }
    lastPointerMs = now;
    strokeTrailTo(x, y);
  };

  const onPointerDown = (e) => {
    if (!cachedRect) updateRect();
    const x = e.clientX - cachedRect.left;
    const y = e.clientY - cachedRect.top;
    if (x < 0 || x > cachedRect.width || y < -40 || y > cachedRect.height + 40) return;
    const now = performance.now();
    ripples.push({
      x,
      y,
      startMs: now,
      radius: 0,
      amp: 0.72,
      outer2: RIPPLE_PAD * RIPPLE_PAD,
      inner2: 0,
    });
    if (ripples.length > MAX_RIPPLES) ripples.shift();
    lastPointerMs = now;
    if (isVisible && !rafId) rafId = requestAnimationFrame(loop);
  };

  const io = new IntersectionObserver((entries) => {
    isVisible = entries[0]?.isIntersecting ?? true;
    if (isVisible) {
      updateRect();
      if (!rafId) rafId = requestAnimationFrame(loop);
    }
  });
  io.observe(container);

  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("pointerdown", onPointerDown, { passive: true });
  rafId = requestAnimationFrame(loop);

  return () => {
    io.disconnect();
    window.removeEventListener("resize", onResize);
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerdown", onPointerDown);
    if (rafId) cancelAnimationFrame(rafId);
  };
}
