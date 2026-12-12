// Ported verbatim from bleibtgleich.dev (initPreloader + animateTextReveal + initLogoMorph + initElementsReveal)

const SVG_NS = "http://www.w3.org/2000/svg";

// CustomEase equivalents from bleibtgleich.dev:
// InOut = cubic-bezier(0.76, 0, 0.24, 1)
// Out   = cubic-bezier(0.25, 1, 0.5, 1)
// In    = cubic-bezier(0.5, 0, 0.75, 0)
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
  In: cubicBezier(0.5, 0, 0.75, 0),
  InOut: cubicBezier(0.76, 0, 0.24, 1),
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
  if (el._btgLines?.length) return el._btgLines;
  const lineEls = Array.from(el.querySelectorAll("[data-goo-line]"));
  if (lineEls.length) {
    el._btgLines = lineEls;
    return lineEls;
  }
  const inner = document.createElement("div");
  inner.dataset.gooLine = "";
  inner.style.cssText = "position:relative;display:block;text-align:start;";
  while (el.firstChild) inner.appendChild(el.firstChild);
  el.appendChild(inner);
  el._btgLines = [inner];
  return el._btgLines;
}

const matrixVal = (amp, off) => `1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 ${amp.toFixed(3)} ${off.toFixed(3)}`;

export function animateTextReveal(targets, mode, baseDelay = 0, cleanups = []) {
  const list = Array.isArray(targets) ? targets : targets instanceof NodeList ? [...targets] : [targets].filter(Boolean);
  if (!list.length) return;

  const STD_MAX = 50;
  const AMP_MAX = 20;
  const OFF_MIN = -8;
  const durS = 0.4;
  const durL = 1.2;
  const stagger = 0.1;
  const delayReveal = 0.2;

  list.forEach((el, idx) => {
    if (mode === "reveal" || mode === "initial") {
      el.style.display = "";
    }
    const lines = splitLines(el);
    lines.forEach(ensureLineFilter);
    const groupOffset = idx * stagger;

    if (mode === "initial") {
      lines.forEach((line) => {
        const fid = line.dataset.filterId;
        document.querySelector(`#${fid} feGaussianBlur`)?.setAttribute("stdDeviation", String(STD_MAX));
        document.querySelector(`#${fid} feColorMatrix`)?.setAttribute("values", matrixVal(AMP_MAX, OFF_MIN));
        line.style.filter = `url(#${fid})`;
      });
      return;
    }

    if (mode === "reveal") {
      el.style.visibility = "visible";
      el.style.opacity = "1";
      lines.forEach((line, lIdx) => {
        const fid = line.dataset.filterId;
        const blur = document.querySelector(`#${fid} feGaussianBlur`);
        const mat = document.querySelector(`#${fid} feColorMatrix`);
        if (!blur || !mat) return;

        blur.setAttribute("stdDeviation", String(STD_MAX));
        mat.setAttribute("values", matrixVal(AMP_MAX, OFF_MIN));
        line.style.filter = `url(#${fid})`;

        const d = (lIdx === 0 ? (baseDelay ?? delayReveal) + groupOffset : lIdx * stagger + groupOffset);
        // Blur tween: 50 -> 0 over durL (1.2s) Out
        cleanups.push(
          tween({
            duration: durL,
            delay: d,
            ease: "Out",
            onUpdate: (e) => {
              blur.setAttribute("stdDeviation", (STD_MAX * (1 - e)).toFixed(2));
            },
          })
        );
        // Alpha matrix un-threshold overlaps tail: starts at d + 0.65 * durL over 0.35 * durL
        cleanups.push(
          tween({
            duration: 0.35 * durL,
            delay: d + 0.65 * durL,
            ease: "none",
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
      return;
    }

    if (mode === "hide") {
      let finished = 0;
      lines.forEach((line, lIdx) => {
        const fid = line.dataset.filterId;
        const blur = document.querySelector(`#${fid} feGaussianBlur`);
        const mat = document.querySelector(`#${fid} feColorMatrix`);
        if (!blur || !mat) return;

        blur.setAttribute("stdDeviation", "0");
        mat.setAttribute("values", matrixVal(1, 0));
        line.style.filter = `url(#${fid})`;

        const d = (lIdx === 0 ? (baseDelay ?? 0) : lIdx * stagger * 0.5);
        cleanups.push(
          tween({
            duration: 0.3 * durS,
            delay: d,
            ease: "none",
            onUpdate: (e) => {
              const amp = 1 + (AMP_MAX - 1) * e;
              const off = 0 + (OFF_MIN - 0) * e;
              mat.setAttribute("values", matrixVal(amp, off));
            },
          })
        );
        cleanups.push(
          tween({
            duration: durS,
            delay: d,
            ease: "In",
            onUpdate: (e) => {
              blur.setAttribute("stdDeviation", (STD_MAX * e).toFixed(2));
            },
            onComplete: () => {
              finished += 1;
              if (finished === lines.length) {
                el.style.opacity = "0";
                el.style.visibility = "hidden";
                el.style.display = "none";
              }
            },
          })
        );
      });
    }
  });
}

function initLogoMorph(root, cleanups) {
  const pathEl = root.querySelector("[data-morph-final]");
  const iconWrap = root.querySelector(".btg-icon-wrap.is-logo");
  const eyesGroup = root.querySelector("[data-logo-eyes]");
  if (!pathEl || !iconWrap) return;

  const finalD = pathEl.dataset.morphFinal || pathEl.getAttribute("d");
  pathEl.dataset.morphFinal = finalD;

  // Sample closed silhouette outline and matching rectangle points for smooth morph
  const N = 84;
  const tmpSvg = document.createElementNS(SVG_NS, "svg");
  tmpSvg.style.cssText = "position:absolute;width:0;height:0;overflow:hidden;pointer-events:none;";
  const rectPath = document.createElementNS(SVG_NS, "path");
  rectPath.setAttribute("d", "M0 0 L95 0 L95 160 L0 160 Z");
  const headPath = document.createElementNS(SVG_NS, "path");
  headPath.setAttribute("d", finalD);
  tmpSvg.append(rectPath, headPath);
  document.body.appendChild(tmpSvg);

  const rLen = rectPath.getTotalLength();
  const hLen = headPath.getTotalLength();
  const fromPts = [];
  const toPts = [];
  for (let i = 0; i < N; i++) {
    const u = i / N;
    const rp = rectPath.getPointAtLength(u * rLen);
    const hp = headPath.getPointAtLength(u * hLen);
    fromPts.push([rp.x, rp.y]);
    toPts.push([hp.x, hp.y]);
  }
  tmpSvg.remove();

  pathEl.setAttribute("d", "M0 0 L95 0 L95 160 L0 160 Z");
  if (eyesGroup) eyesGroup.style.opacity = "0";
  iconWrap.style.visibility = "visible";
  iconWrap.style.clipPath = "inset(0% 0% 100% 0%)";

  // 1. Vertical clip-wipe reveal (0.8s Out)
  cleanups.push(
    tween({
      duration: 0.8,
      ease: "Out",
      onUpdate: (e) => {
        const topPct = (1 - e) * 100;
        iconWrap.style.clipPath = `inset(0% 0% ${topPct.toFixed(2)}% 0%)`;
      },
      onComplete: () => {
        iconWrap.style.clipPath = "inset(0% 0% 0% 0%)";
        // 2. Morph rectangle -> face silhouette (1.2s Out)
        cleanups.push(
          tween({
            duration: 1.2,
            ease: "Out",
            onUpdate: (e) => {
              let d = "";
              for (let i = 0; i < N; i++) {
                const x = fromPts[i][0] + (toPts[i][0] - fromPts[i][0]) * e;
                const y = fromPts[i][1] + (toPts[i][1] - fromPts[i][1]) * e;
                d += `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)} `;
              }
              pathEl.setAttribute("d", `${d}Z`);
              if (eyesGroup) {
                eyesGroup.style.opacity = String(Math.max(0, (e - 0.35) / 0.65).toFixed(3));
              }
            },
            onComplete: () => {
              pathEl.setAttribute("d", finalD);
              if (eyesGroup) eyesGroup.style.opacity = "1";
            },
          })
        );
      },
    })
  );
}

export function initBleibtgleichIntro(root = document) {
  const cleanups = [];
  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;

  const progressEl = root.querySelector('[data-preloader="progress"]');
  const countEl = root.querySelector('[data-preloader="count"]');
  const text1 = root.querySelector('[data-preloader="text-1"]');
  const text2s = [...root.querySelectorAll('[data-preloader="text-2"]')];
  const navGrid = root.querySelector('[data-nav="grid"]');
  const navBtn = root.querySelector('[data-nav="button"]');
  const stickyNames = [...root.querySelectorAll("[data-sticky-name]")];
  const stickyMetas = [...root.querySelectorAll('[data-sticky-meta="text"]')];
  const revealTexts = [...root.querySelectorAll('[data-reveal="text"]')];
  const pathEl = root.querySelector("[data-morph-final]");
  const iconWrap = root.querySelector(".btg-icon-wrap.is-logo");
  const eyesGroup = root.querySelector("[data-logo-eyes]");

  const stopAll = () => {
    while (cleanups.length) cleanups.pop()?.();
  };

  const resetInitial = () => {
    stopAll();
    document.querySelectorAll("svg#goo-defs filter").forEach((f) => f.remove());
    [countEl, text1, ...text2s, ...stickyNames, ...stickyMetas, ...revealTexts].forEach((el) => {
      if (!el) return;
      el.style.display = "";
      el.style.visibility = "hidden";
      el.style.opacity = "";
      (el._btgLines || []).forEach((l) => (l.style.filter = ""));
    });
    if (progressEl) {
      progressEl.style.visibility = "hidden";
      progressEl.style.height = "24px";
    }
    if (iconWrap) {
      iconWrap.style.visibility = "hidden";
      iconWrap.style.clipPath = "inset(0% 0% 100% 0%)";
    }
    if (pathEl && pathEl.dataset.morphFinal) {
      pathEl.setAttribute("d", pathEl.dataset.morphFinal);
    }
    if (eyesGroup) eyesGroup.style.opacity = "0";
  };

  const start = () => {
    resetInitial();

    if (reduced) {
      [text1, ...text2s, ...stickyNames, ...stickyMetas, ...revealTexts].forEach((el) => {
        if (!el) return;
        el.style.visibility = "visible";
        el.style.opacity = "1";
      });
      if (navGrid) {
        navGrid.style.visibility = "visible";
        navGrid.style.transform = "none";
      }
      if (navBtn) {
        navBtn.style.visibility = "visible";
        navBtn.style.transform = "none";
      }
      if (progressEl) {
        progressEl.style.visibility = "visible";
        progressEl.style.height = "100%";
      }
      if (iconWrap) {
        iconWrap.style.visibility = "visible";
        iconWrap.style.clipPath = "none";
      }
      if (eyesGroup) eyesGroup.style.opacity = "1";
      if (countEl) countEl.style.display = "none";
      return;
    }

    const offsetVw = window.matchMedia("(max-width: 991px)").matches ? 25 : 5;
    [countEl, text1, ...text2s].filter(Boolean).forEach((el) => {
      el.style.visibility = "visible";
      el.style.opacity = "1";
    });
    if (progressEl) progressEl.style.visibility = "visible";

    if (navGrid) {
      navGrid.style.visibility = "visible";
      navGrid.style.transform = `translate(-${offsetVw}vw, -${offsetVw}vw)`;
    }
    if (navBtn) {
      navBtn.style.visibility = "visible";
      navBtn.style.transform = `translate(${offsetVw}vw, -${offsetVw}vw)`;
    }

    // Prepare hero headlines behind initial blur filter
    revealTexts.forEach((el) => animateTextReveal(el, "initial", 0, cleanups));

    // Phase 1 (t=0): Reveal preloader count (0%), text-1 & text-2 meta
    if (countEl) {
      splitLines(countEl)[0].textContent = "0%";
      animateTextReveal(countEl, "reveal", 0, cleanups);
    }
    if (text1) animateTextReveal(text1, "reveal", 0, cleanups);
    if (text2s.length) animateTextReveal(text2s, "reveal", 0, cleanups);

    // Growing vertical line (duration: 4s, InOut)
    if (progressEl) {
      const startH = 24;
      const parentH = progressEl.parentElement?.clientHeight || window.innerHeight * 0.65;
      cleanups.push(
        tween({
          duration: 4.0,
          ease: "InOut",
          onUpdate: (e) => {
            const h = startH + (parentH - startH) * e;
            progressEl.style.height = `${h.toFixed(1)}px`;
          },
          onComplete: () => {
            progressEl.style.height = "100%";
          },
        })
      );
    }

    // Counter 0% -> 100% over 2.0s InOut -> then Phase 2 & Phase 3 reveals
    const countLine = countEl ? splitLines(countEl)[0] : null;
    cleanups.push(
      tween({
        duration: 2.0,
        ease: "InOut",
        onUpdate: (e) => {
          if (countLine) countLine.textContent = `${Math.round(e * 100)}%`;
        },
        onComplete: () => {
          // Dissolve counter out
          if (countEl) animateTextReveal(countEl, "hide", 0, cleanups);

          // Corner nav glides in (0.8s Out)
          if (navGrid) {
            cleanups.push(
              tween({
                duration: 0.8,
                ease: "Out",
                onUpdate: (e) => {
                  const v = offsetVw * (1 - e);
                  navGrid.style.transform = `translate(-${v.toFixed(2)}vw, -${v.toFixed(2)}vw)`;
                },
                onComplete: () => {
                  navGrid.style.transform = "translate(0, 0)";
                },
              })
            );
          }
          if (navBtn) {
            cleanups.push(
              tween({
                duration: 0.8,
                ease: "Out",
                onUpdate: (e) => {
                  const v = offsetVw * (1 - e);
                  navBtn.style.transform = `translate(${v.toFixed(2)}vw, -${v.toFixed(2)}vw)`;
                },
                onComplete: () => {
                  navBtn.style.transform = "translate(0, 0)";
                },
              })
            );
          }

          // Watermark 'bleibt / gleich' + bottom meta reveal
          if (stickyNames.length) animateTextReveal(stickyNames, "reveal", 0, cleanups);
          if (stickyMetas.length) animateTextReveal(stickyMetas, "reveal", 0.15, cleanups);

          // Delay 0.45s then run hero reveals + silhouette morph
          const revealTimer = window.setTimeout(() => {
            initLogoMorph(root, cleanups);
            revealTexts.forEach((el, i) => {
              animateTextReveal(el, "reveal", 0.08 * i, cleanups);
            });
          }, 450);
          cleanups.push(() => clearTimeout(revealTimer));
        },
      })
    );
  };

  start();

  return { replay: start, destroy: stopAll };
}
