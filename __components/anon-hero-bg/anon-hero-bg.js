/**
 * Cloned from https://anon.black/ hero background (.ghx-cv + .ghx-bg.gr).
 * Renders a 5-metaball + diagonal-wave glyph matrix (dot, square, X, circle, large square, solid square)
 * with a decaying pointer / autonomous Lissajous trail, diagonal mask, and SVG grain overlay.
 */
const THRESHOLDS = [0.3, 0.42, 0.54, 0.66, 0.78, 0.9];
const BASE_RGB = "240,84,44,"; // #F0542C
const TRAIL_RGB = "255,150,112,"; // #FF9670

export function initAnonHeroBg(container) {
  if (!container) return () => {};

  const canvas = container.querySelector(".anon-hero-bg-canvas");
  if (!canvas) return () => {};

  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};

  const reduced =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let rafId = 0;
  let isVisible = true;
  let width = 0;
  let height = 0;
  let cellSize = 13;
  let cols = 0;
  let rows = 0;
  let trail = new Float32Array(1);
  let lastX = -1;
  let lastY = -1;
  let lastPointerMs = -1e9;

  const resize = () => {
    const rect = container.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    width = Math.max(1, Math.round(rect.width));
    height = Math.max(1, Math.round(rect.height));
    cellSize = width < 700 ? 11 : 13;
    cols = Math.ceil(width / cellSize);
    rows = Math.ceil(height / cellSize);
    trail = new Float32Array(cols * rows);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const splat = (px, py, strength = 0.55) => {
    const gx = px / cellSize;
    const gy = py / cellSize;
    const yStart = Math.max(0, Math.floor(gy - 6));
    const yEnd = Math.min(rows - 1, Math.ceil(gy + 6));
    const xStart = Math.max(0, Math.floor(gx - 6));
    const xEnd = Math.min(cols - 1, Math.ceil(gx + 6));

    for (let y = yStart; y <= yEnd; y += 1) {
      for (let x = xStart; x <= xEnd; x += 1) {
        const dx = x + 0.5 - gx;
        const dy = y + 0.5 - gy;
        const idx = y * cols + x;
        const next = trail[idx] + strength * Math.exp(-(dx * dx + dy * dy) / 9);
        trail[idx] = next > 1 ? 1 : next;
      }
    }
  };

  const strokeTrailTo = (x, y) => {
    if (lastX < 0) {
      lastX = x;
      lastY = y;
    }
    const steps = Math.max(1, Math.ceil(Math.hypot(x - lastX, y - lastY) / (cellSize * 1.5)));
    for (let i = 1; i <= steps; i += 1) {
      splat(
        lastX + ((x - lastX) * i) / steps,
        lastY + ((y - lastY) * i) / steps,
        0.5 / Math.sqrt(steps),
      );
    }
    lastX = x;
    lastY = y;
  };

  const render = (nowMs) => {
    const t = nowMs / 1000;

    // Autonomous Lissajous sweep when pointer has been idle > 2.2s
    if (!reduced && nowMs - lastPointerMs > 2200) {
      strokeTrailTo(
        width * (0.62 + 0.3 * Math.sin(t * 0.37)),
        height * (0.32 + 0.24 * Math.sin(t * 0.53 + 1)),
      );
    }

    const maxDim = Math.max(width, height);
    const blobs = [];
    for (let i = 0; i < 5; i += 1) {
      blobs.push([
        width * (0.55 + 0.42 * Math.sin(t * 0.07 * (i + 1) + i * 1.7)),
        height * (0.45 + 0.45 * Math.cos(t * 0.06 * (i + 2) + i * 2.3)),
        (maxDim * (0.1 + (i % 3) * 0.035)) ** 2,
      ]);
    }

    const fillPaths = [];
    const strokePaths = [];
    for (let i = 0; i < 12; i += 1) {
      fillPaths.push(new Path2D());
      strokePaths.push(new Path2D());
    }

    const glyphSize = cellSize * 0.62;

    for (let r = 0; r < rows; r += 1) {
      const cy = r * cellSize + cellSize / 2;
      for (let c = 0; c < cols; c += 1) {
        const cx = c * cellSize + cellSize / 2;
        let field = 0;
        for (let b = 0; b < 5; b += 1) {
          const dx = cx - blobs[b][0];
          const dy = cy - blobs[b][1];
          const r2 = blobs[b][2];
          field += r2 / (dx * dx + dy * dy + r2);
        }

        const idx = r * cols + c;
        const g = trail[idx];
        if (!reduced) trail[idx] = g * 0.962;

        const val = field * 0.62 + 0.1 * Math.sin(cx * 0.018 + cy * 0.011 + t * 0.6) + g;
        let level = 0;
        while (level < 6 && val > THRESHOLDS[level]) level += 1;
        if (!level) continue;

        const bucket = (level - 1) * 2 + (g > 0.22 ? 1 : 0);

        if (level === 1) {
          fillPaths[bucket].rect(cx - 1, cy - 1, 2, 2);
        } else if (level === 2) {
          strokePaths[bucket].rect(
            cx - glyphSize * 0.25,
            cy - glyphSize * 0.25,
            glyphSize * 0.5,
            glyphSize * 0.5,
          );
        } else if (level === 3) {
          strokePaths[bucket].moveTo(cx - glyphSize * 0.32, cy - glyphSize * 0.32);
          strokePaths[bucket].lineTo(cx + glyphSize * 0.32, cy + glyphSize * 0.32);
          strokePaths[bucket].moveTo(cx + glyphSize * 0.32, cy - glyphSize * 0.32);
          strokePaths[bucket].lineTo(cx - glyphSize * 0.32, cy + glyphSize * 0.32);
        } else if (level === 4) {
          strokePaths[bucket].moveTo(cx + glyphSize * 0.4, cy);
          strokePaths[bucket].arc(cx, cy, glyphSize * 0.4, 0, Math.PI * 2);
        } else if (level === 5) {
          strokePaths[bucket].rect(
            cx - glyphSize * 0.45,
            cy - glyphSize * 0.45,
            glyphSize * 0.9,
            glyphSize * 0.9,
          );
        } else {
          fillPaths[bucket].rect(cx - glyphSize * 0.5, cy - glyphSize * 0.5, glyphSize, glyphSize);
        }
      }
    }

    ctx.clearRect(0, 0, width, height);
    ctx.lineWidth = 1.1;

    for (let i = 0; i < 12; i += 1) {
      const tier = (i >> 1) + 1;
      const isTrail = (i & 1) === 1;
      const rgb = isTrail ? TRAIL_RGB : BASE_RGB;
      const alpha = (isTrail ? 0.07 : 0.025) + tier * (isTrail ? 0.035 : 0.02);
      const color = `rgba(${rgb}${alpha.toFixed(3)})`;
      ctx.fillStyle = color;
      ctx.strokeStyle = color;
      ctx.fill(fillPaths[i]);
      ctx.stroke(strokePaths[i]);
    }
  };

  const loop = (nowMs) => {
    rafId = 0;
    if (!isVisible) return;
    render(nowMs);
    rafId = requestAnimationFrame(loop);
  };

  resize();
  render(6000);

  const onResize = () => {
    resize();
    render(performance.now());
  };
  window.addEventListener("resize", onResize, { passive: true });

  if (reduced) {
    return () => window.removeEventListener("resize", onResize);
  }

  const onPointerMove = (e) => {
    if (e.pointerType === "touch") return;
    const rect = container.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (y < -40 || y > rect.height + 40) return;
    if (performance.now() - lastPointerMs > 2200) {
      lastX = x;
      lastY = y;
    }
    lastPointerMs = performance.now();
    strokeTrailTo(x, y);
  };

  const io = new IntersectionObserver((entries) => {
    isVisible = entries[0]?.isIntersecting ?? true;
    if (isVisible && !rafId) rafId = requestAnimationFrame(loop);
  });
  io.observe(container);

  window.addEventListener("pointermove", onPointerMove, { passive: true });
  rafId = requestAnimationFrame(loop);

  return () => {
    io.disconnect();
    window.removeEventListener("resize", onResize);
    window.removeEventListener("pointermove", onPointerMove);
    if (rafId) cancelAnimationFrame(rafId);
  };
}
