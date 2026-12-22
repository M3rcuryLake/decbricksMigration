const FLOYD_KERNEL = [
  [1, 0, 7 / 16],
  [-1, 1, 3 / 16],
  [0, 1, 5 / 16],
  [1, 1, 1 / 16]
];

const BAYER_8 = new Float32Array(64);
for (let y = 0; y < 8; y++) {
  for (let x = 0; x < 8; x++) {
    const v = x ^ y;
    const m =
      ((v & 1) << 5) |
      ((y & 1) << 4) |
      ((v & 2) << 2) |
      ((y & 2) << 1) |
      ((v & 4) >> 1) |
      ((y & 4) >> 2);
    BAYER_8[y * 8 + x] = (m + 0.5) / 64;
  }
}

const hexToRgb = (hex) => {
  let h = String(hex || '').replace('#', '');
  if (h.length === 3) h = h.replace(/./g, (c) => c + c);
  const n = parseInt(h.slice(0, 6), 16);
  return Number.isNaN(n) ? [0, 0, 0] : [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

const grade = (v, contrast = 1.15, brightness = 0) => {
  const c = Math.min(1, Math.max(0, (v - 0.5) * contrast + 0.5 + brightness));
  return Math.pow(c, 1.6);
};

function buildDitheredCanvas(img, cols, rows, inkRgb, paperRgb, contrast, brightness) {
  const sample = document.createElement('canvas');
  sample.width = cols;
  sample.height = rows;
  const sCtx = sample.getContext('2d', { willReadFrequently: true });
  sCtx.drawImage(img, 0, 0, cols, rows);
  const srcData = sCtx.getImageData(0, 0, cols, rows).data;

  const luma = new Float32Array(cols * rows);
  const alpha = new Uint8Array(cols * rows);
  for (let i = 0; i < cols * rows; i++) {
    alpha[i] = srcData[i * 4 + 3];
    const r = srcData[i * 4] / 255;
    const g = srcData[i * 4 + 1] / 255;
    const b = srcData[i * 4 + 2] / 255;
    luma[i] = grade(0.2126 * r + 0.7152 * g + 0.0722 * b, contrast, brightness);
  }

  const outData = sCtx.createImageData(cols, rows);
  const out = outData.data;

  for (let y = 0; y < rows; y++) {
    const dir = y & 1 ? -1 : 1;
    for (let i = 0; i < cols; i++) {
      const x = dir > 0 ? i : cols - 1 - i;
      const p = y * cols + x;
      const a = alpha[p];
      if (a < 128) {
        out[p * 4 + 3] = 0;
        continue;
      }
      const old = luma[p];
      const q = old >= 0.5 ? 1 : 0;
      const err = old - q;
      const col = q ? paperRgb : inkRgb;
      out[p * 4] = col[0];
      out[p * 4 + 1] = col[1];
      out[p * 4 + 2] = col[2];
      out[p * 4 + 3] = a;

      for (let k = 0; k < FLOYD_KERNEL.length; k++) {
        const nx = x + FLOYD_KERNEL[k][0] * dir;
        const ny = y + FLOYD_KERNEL[k][1];
        if (nx < 0 || nx >= cols || ny >= rows) continue;
        if (alpha[ny * cols + nx] < 128) continue;
        luma[ny * cols + nx] += err * FLOYD_KERNEL[k][2];
      }
    }
  }

  sCtx.putImageData(outData, 0, 0);
  return { canvas: sample, data: out, colorData: srcData };
}

export function initDitherVeil(img, opts = {}) {
  const paperColor = img.dataset.paperColor || opts.paperColor || '#f4f1ea';
  const inkColor = img.dataset.inkColor || opts.inkColor || '#120f17';
  const pixelSize = Number(img.dataset.pixelSize || opts.pixelSize || 2);
  const contrast = Number(img.dataset.contrast || opts.contrast || 1.15);
  const brightness = Number(img.dataset.brightness || opts.brightness || 0);
  const radiusCss = Number(img.dataset.revealRadius || opts.revealRadius || 200);
  const lingerSec = Number(img.dataset.linger || opts.linger || 1.0);
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const controller = new AbortController();
  let disposeSetup = null;
  let disposed = false;

  const setup = () => {
    if (disposed) return;
    const w = img.naturalWidth;
    const h = img.naturalHeight;
    if (!w || !h) return;

    const maxCols = Math.max(48, Math.round(Math.min(w, 320) / pixelSize));
    const cols = maxCols;
    const rows = Math.max(24, Math.round((maxCols * h) / w));

    const inkRgb = hexToRgb(inkColor);
    const paperRgb = hexToRgb(paperColor);
    const { data: ditherData, colorData } = buildDitheredCanvas(
      img,
      cols,
      rows,
      inkRgb,
      paperRgb,
      contrast,
      brightness
    );

    const canvas = document.createElement('canvas');
    canvas.width = cols;
    canvas.height = rows;
    canvas.className = img.className;
    if (img.dataset.sticker) canvas.dataset.sticker = img.dataset.sticker;
    canvas.style.imageRendering = 'pixelated';
    canvas.setAttribute('aria-hidden', 'true');

    const ctx = canvas.getContext('2d');
    const frameImg = ctx.createImageData(cols, rows);
    frameImg.data.set(ditherData);
    ctx.putImageData(frameImg, 0, 0);

    img.replaceWith(canvas);

    const mask = new Float32Array(cols * rows);
    let raf = 0;
    let lastTime = performance.now();
    let pointerActive = false;
    let px = -1;
    let py = -1;
    let dirty = false;

    const stamp = (cx, cy, rCols) => {
      const x0 = Math.max(0, Math.floor(cx - rCols));
      const x1 = Math.min(cols - 1, Math.ceil(cx + rCols));
      const y0 = Math.max(0, Math.floor(cy - rCols));
      const y1 = Math.min(rows - 1, Math.ceil(cy + rCols));
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const d = Math.hypot(x - cx, y - cy);
          if (d >= rCols) continue;
          const v = Math.min(1, (1 - d / rCols) * 1.45);
          const idx = y * cols + x;
          if (v > mask[idx]) mask[idx] = v;
        }
      }
      dirty = true;
    };

    const render = (now) => {
      raf = 0;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const fade = reducedMotion ? 1 : dt / Math.max(0.2, lingerSec);
      let anyActive = false;
      const out = frameImg.data;

      if (pointerActive && px >= 0 && py >= 0) {
        const rect = canvas.getBoundingClientRect();
        const rCols = Math.max(6, (radiusCss / Math.max(rect.width, 1)) * cols);
        stamp(px, py, rCols);
      }

      for (let y = 0; y < rows; y++) {
        const by = (y & 7);
        for (let x = 0; x < cols; x++) {
          const idx = y * cols + x;
          let m = mask[idx];
          if (m > 0) {
            m = Math.max(0, m - fade);
            mask[idx] = m;
            if (m > 0.001) anyActive = true;
          }
          const threshold = BAYER_8[(x & 7) * 8 + by];
          const src = m > threshold ? colorData : ditherData;
          const o = idx * 4;
          out[o] = src[o];
          out[o + 1] = src[o + 1];
          out[o + 2] = src[o + 2];
          out[o + 3] = ditherData[o + 3];
        }
      }

      ctx.putImageData(frameImg, 0, 0);
      dirty = false;

      if (anyActive || pointerActive || dirty) {
        raf = requestAnimationFrame(render);
      }
    };

    const wake = () => {
      if (!raf) {
        lastTime = performance.now();
        raf = requestAnimationFrame(render);
      }
    };

    const toCell = (e) => {
      const rect = canvas.getBoundingClientRect();
      return [
        ((e.clientX - rect.left) / Math.max(rect.width, 1)) * cols,
        ((e.clientY - rect.top) / Math.max(rect.height, 1)) * rows
      ];
    };

    const { signal } = controller;
    canvas.addEventListener('pointerenter', (e) => {
      pointerActive = true;
      [px, py] = toCell(e);
      wake();
    }, { signal });
    canvas.addEventListener('pointermove', (e) => {
      pointerActive = true;
      [px, py] = toCell(e);
      wake();
    }, { signal });
    canvas.addEventListener('pointerleave', () => {
      pointerActive = false;
      px = -1;
      py = -1;
      wake();
    }, { signal });
    canvas.addEventListener('click', (e) => {
      const [cx, cy] = toCell(e);
      stamp(cx, cy, Math.max(cols, rows) * 0.9);
      wake();
    }, { signal });

    disposeSetup = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      if (canvas.parentNode) canvas.replaceWith(img);
    };
  };

  if (img.complete && img.naturalWidth > 0) setup();
  else img.addEventListener('load', setup, { once: true, signal: controller.signal });

  return () => {
    disposed = true;
    controller.abort();
    disposeSetup?.();
    disposeSetup = null;
  };
}
