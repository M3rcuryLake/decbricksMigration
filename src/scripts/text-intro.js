const SVG_NS = "http://www.w3.org/2000/svg";

function cubicBezier(p1x, p1y, p2x, p2y) {
  return (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 6; i++) {
      const mt = 1 - t;
      const cx = 3 * mt * mt * t * p1x + 3 * mt * t * t * p2x + t * t * t - x;
      const dx = 3 * mt * mt * p1x + 6 * mt * t * (p2x - p1x) + 3 * t * t * (1 - p2x);
      if (Math.abs(dx) < 1e-6) break;
      t = Math.min(1, Math.max(0, t - cx / dx));
    }
    const mt = 1 - t;
    return 3 * mt * mt * t * p1y + 3 * mt * t * t * p2y + t * t * t;
  };
}

const EASES = {
  none: (t) => t,
  Out: cubicBezier(0.25, 1, 0.5, 1),
};

function tween({ duration, delay = 0, ease = "Out", onUpdate, onComplete }) {
  const easeFn = typeof ease === "function" ? ease : EASES[ease] || EASES.Out;
  const durMs = Math.max(1, duration * 1000);
  const startAt = performance.now() + delay * 1000;
  let rafId = 0;
  let cancelled = false;
  let completed = false;

  const tick = (now) => {
    if (cancelled) return;
    if (now < startAt) {
      rafId = requestAnimationFrame(tick);
      return;
    }
    const raw = Math.min(1, Math.max(0, (now - startAt) / durMs));
    onUpdate?.(easeFn(raw), raw);
    if (raw < 1) {
      rafId = requestAnimationFrame(tick);
    } else if (!completed) {
      completed = true;
      onComplete?.();
    }
  };

  rafId = requestAnimationFrame(tick);
  return () => {
    cancelled = true;
    if (rafId) cancelAnimationFrame(rafId);
  };
}

function getGooDefs() {
  let svg = document.querySelector("svg#goo-defs");
  if (!svg) {
    svg = document.createElementNS(SVG_NS, "svg");
    svg.id = "goo-defs";
    svg.setAttribute("aria-hidden", "true");
    svg.style.cssText = "position:absolute;width:0;height:0;overflow:hidden;pointer-events:none;";
    document.body.prepend(svg);
  }
  return svg;
}

function ensureLineFilter(line) {
  if (line.dataset.filterId) return line.dataset.filterId;
  const id = `goo-${Math.random().toString(36).slice(2, 11)}`;
  line.dataset.filterId = id;
  const filter = document.createElementNS(SVG_NS, "filter");
  filter.id = id;
  filter.setAttribute("x", "-25%");
  filter.setAttribute("y", "-25%");
  filter.setAttribute("width", "150%");
  filter.setAttribute("height", "150%");
  filter.setAttribute("color-interpolation-filters", "sRGB");
  filter.innerHTML =
    `<feGaussianBlur in="SourceGraphic" stdDeviation="50" result="blur"></feGaussianBlur>` +
    `<feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -8" result="goo"></feColorMatrix>`;
  getGooDefs().appendChild(filter);
  return id;
}

function splitLines(el) {
  if (el._gooLines?.length) return el._gooLines;
  const lineEls = Array.from(el.querySelectorAll("[data-goo-line]"));
  if (lineEls.length) {
    el._gooLines = lineEls;
    return lineEls;
  }
  const inner = document.createElement("div");
  inner.dataset.gooLine = "";
  inner.style.cssText = "position:relative;display:block;text-align:inherit;";
  while (el.firstChild) inner.appendChild(el.firstChild);
  el.appendChild(inner);
  el._gooLines = [inner];
  return el._gooLines;
}

const matrixVal = (amp, off) =>
  `1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 ${amp.toFixed(3)} ${off.toFixed(3)}`;

// Split-line goo reveal.
export function initTextIntro(el, baseDelay = 0.2) {
  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;
  if (!el) return () => {};
  const cleanups = [];

  if (reduced) {
    el.style.visibility = "visible";
    return () => {};
  }

  const lines = splitLines(el);
  const fid = ensureLineFilter(lines[0]);
  const blur = document.querySelector(`#${fid} feGaussianBlur`);
  const mat = document.querySelector(`#${fid} feColorMatrix`);
  if (!blur || !mat) return () => {};

  const STD_MAX = 50;
  const AMP_MAX = 20;
  const OFF_MIN = -8;
  const durL = 1.2;

  el.style.visibility = "visible";
  el.style.opacity = "1";
  blur.setAttribute("stdDeviation", String(STD_MAX));
  mat.setAttribute("values", matrixVal(AMP_MAX, OFF_MIN));
  for (const line of lines) line.style.filter = `url(#${fid})`;

  cleanups.push(
    tween({
      duration: durL,
      delay: baseDelay,
      ease: "Out",
      onUpdate: (e) => {
        blur.setAttribute("stdDeviation", (STD_MAX * (1 - e)).toFixed(2));
      },
    })
  );
  cleanups.push(
    tween({
      duration: 0.35 * durL,
      delay: baseDelay + 0.65 * durL,
      ease: "none",
      onUpdate: (e) => {
        const amp = AMP_MAX + (1 - AMP_MAX) * e;
        const off = OFF_MIN + (0 - OFF_MIN) * e;
        mat.setAttribute("values", matrixVal(amp, off));
      },
      onComplete: () => {
        mat.setAttribute("values", matrixVal(1, 0));
        for (const line of lines) line.style.filter = "";
      },
    })
  );

  return () => {
    while (cleanups.length) cleanups.pop()?.();
    for (const line of lines) line.style.filter = "";
  };
}
