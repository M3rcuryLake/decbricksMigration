// Inverted (white-on-black) SVG gooey text reveal (feGaussianBlur + feColorMatrix).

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

const easeOut = cubicBezier(0.25, 1, 0.5, 1);

function tween({ duration, delay = 0, ease = easeOut, onUpdate, onComplete }) {
  const durMs = Math.max(1, duration * 1000);
  const startAt = performance.now() + delay * 1000;
  let rafId = 0;
  let cancelled = false;
  let done = false;

  const tick = (now) => {
    if (cancelled) return;
    if (now < startAt) {
      rafId = requestAnimationFrame(tick);
      return;
    }
    const raw = Math.min(1, Math.max(0, (now - startAt) / durMs));
    onUpdate?.(ease(raw), raw);
    if (raw < 1) {
      rafId = requestAnimationFrame(tick);
    } else if (!done) {
      done = true;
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
  let svg = document.querySelector("svg#text-reveal-goo-defs");
  if (!svg) {
    svg = document.createElementNS(SVG_NS, "svg");
    svg.id = "text-reveal-goo-defs";
    svg.setAttribute("aria-hidden", "true");
    svg.style.cssText = "position:absolute;width:0;height:0;overflow:hidden;pointer-events:none;";
    document.body.prepend(svg);
  }
  return svg;
}

function attachGooFilter(lineEl) {
  if (lineEl.dataset.filterId) return lineEl.dataset.filterId;
  const id = `text-reveal-goo-${Math.random().toString(36).slice(2, 10)}`;
  lineEl.dataset.filterId = id;
  const filter = document.createElementNS(SVG_NS, "filter");
  filter.id = id;
  filter.setAttribute("x", "-35%");
  filter.setAttribute("y", "-120%");
  filter.setAttribute("width", "170%");
  filter.setAttribute("height", "340%");
  filter.setAttribute("color-interpolation-filters", "sRGB");
  filter.innerHTML =
    `<feGaussianBlur in="SourceGraphic" stdDeviation="46" result="blur"></feGaussianBlur>` +
    `<feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7" result="goo"></feColorMatrix>`;
  getGooDefs().appendChild(filter);
  return id;
}

const matrixVal = (amp, off) =>
  `1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 ${amp.toFixed(3)} ${off.toFixed(3)}`;

// Split element into visual lines while preserving inline styled spans like <span class="italic-text">
function splitVisualLines(el) {
  if (el._textRevealLines?.length) return el._textRevealLines;

  // Tokenize text nodes paired with their inline wrapper className (if any)
  const tokens = [];
  const walk = (node, wrapClass = "") => {
    if (node.nodeType === Node.TEXT_NODE) {
      const parts = node.textContent.split(/(\s+)/);
      for (const p of parts) {
        if (!p || /^\s+$/.test(p)) continue;
        tokens.push({ word: p, wrapClass });
      }
      return;
    }
    if (node.nodeType === Node.ELEMENT_NODE) {
      const cls = node.classList.contains("block")
        ? wrapClass
        : [wrapClass, node.getAttribute("class") || ""].filter(Boolean).join(" ").trim();
      const forceBreakBefore = node.classList.contains("block") && tokens.length > 0;
      if (forceBreakBefore) tokens.push({ br: true });
      node.childNodes.forEach((child) => walk(child, cls));
    }
  };
  walk(el);

  if (!tokens.length) return [];

  el.innerHTML = "";
  const probes = [];
  let explicitLineIdx = 0;

  tokens.forEach((tok, idx) => {
    if (tok.br) {
      explicitLineIdx += 1;
      el.appendChild(document.createElement("br"));
      return;
    }
    const probe = document.createElement("span");
    probe.style.display = "inline-block";
    if (tok.wrapClass) probe.className = tok.wrapClass;
    probe.textContent = tok.word;
    el.appendChild(probe);
    if (idx < tokens.length - 1 && !tokens[idx + 1]?.br) {
      el.appendChild(document.createTextNode(" "));
    }
    probes.push({ node: probe, blockGroup: explicitLineIdx });
  });

  const lineGroups = [];
  let prevTop = null;
  let prevGroup = null;
  let bucket = [];

  for (const p of probes) {
    const top = Math.round(p.node.getBoundingClientRect().top);
    const newLine =
      prevTop === null
        ? false
        : p.blockGroup !== prevGroup || Math.abs(top - prevTop) > 8;
    if (newLine && bucket.length) {
      lineGroups.push(bucket);
      bucket = [];
    }
    prevTop = top;
    prevGroup = p.blockGroup;
    bucket.push(p.node.cloneNode(true));
  }
  if (bucket.length) lineGroups.push(bucket);

  el.innerHTML = "";
  const lines = lineGroups.map((nodes) => {
    const lineDiv = document.createElement("span");
    lineDiv.dataset.gooLine = "";
    nodes.forEach((n, i) => {
      // Unwrap inline-block so ligatures/kerning stay natural once wrapped in line span
      n.style.display = "";
      lineDiv.appendChild(n);
      if (i < nodes.length - 1) lineDiv.appendChild(document.createTextNode(" "));
    });
    el.appendChild(lineDiv);
    return lineDiv;
  });

  el._textRevealLines = lines;
  return lines;
}

function revealElement(el, cleanups) {
  if (el.dataset.textRevealShown === "true") return;
  el.dataset.textRevealShown = "true";

  const lines = splitVisualLines(el);
  if (!lines.length) return;

  const STD_MAX = 46;
  const AMP_MAX = 18;
  const OFF_MIN = -7;
  const durL = 1.15;
  const stagger = 0.1;

  lines.forEach((line, idx) => {
    const fid = attachGooFilter(line);
    const blur = document.querySelector(`#${fid} feGaussianBlur`);
    const mat = document.querySelector(`#${fid} feColorMatrix`);
    if (!blur || !mat) return;

    line.style.opacity = "0";
    line.style.filter = `url(#${fid})`;
    blur.setAttribute("stdDeviation", String(STD_MAX));
    mat.setAttribute("values", matrixVal(AMP_MAX, OFF_MIN));

    const delay = idx * stagger;

    // Gentle fade-in over first 0.2s so metaball glow emerges smoothly out of dark ground
    cleanups.push(
      tween({
        duration: 0.22,
        delay,
        ease: (t) => t,
        onUpdate: (e) => {
          line.style.opacity = e.toFixed(3);
        },
        onComplete: () => {
          line.style.opacity = "1";
        },
      })
    );

    cleanups.push(
      tween({
        duration: durL,
        delay,
        ease: easeOut,
        onUpdate: (e) => {
          blur.setAttribute("stdDeviation", (STD_MAX * (1 - e)).toFixed(2));
        },
      })
    );

    cleanups.push(
      tween({
        duration: 0.35 * durL,
        delay: delay + 0.65 * durL,
        ease: (t) => t,
        onUpdate: (e) => {
          const amp = AMP_MAX + (1 - AMP_MAX) * e;
          const off = OFF_MIN + (0 - OFF_MIN) * e;
          mat.setAttribute("values", matrixVal(amp, off));
        },
        onComplete: () => {
          mat.setAttribute("values", matrixVal(1, 0));
          line.style.filter = "";
        },
      })
    );
  });
}

export function initTextReveal(root = document) {
  const targets = Array.from(root.querySelectorAll("[data-text-reveal]"));
  if (!targets.length) return () => {};

  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;
  const cleanups = [];

  if (reduced || !("IntersectionObserver" in window)) {
    targets.forEach((el) => {
      el.dataset.textRevealShown = "true";
      el.dataset.textRevealReady = "true";
    });
    return () => {};
  }

  const setup = () => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          revealElement(entry.target, cleanups);
          io.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 }
    );

    targets.forEach((el) => {
      splitVisualLines(el);
      el.dataset.textRevealReady = "true";
      io.observe(el);
    });

    cleanups.push(() => io.disconnect());
  };

  if (document.fonts?.ready) {
    document.fonts.ready.then(setup);
  } else {
    setup();
  }

  return () => {
    while (cleanups.length) cleanups.pop()?.();
  };
}
