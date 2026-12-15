// Vanilla JS port of React Bits Carousel (effect="scale", indicator="bars", loop, autoplay)
const STIFFNESS = 160;
const DAMPING = 24;
const GAP = 14;

const wrap = (value, count) => ((value % count) + count) % count;
const nearest = (offset, count) => wrap(offset + count / 2, count) - count / 2;

export function initServiceCarousel(root, options = {}) {
  if (!root) return () => {};

  const {
    maxWidth = 314,
    minWidth = 256,
    cardHeight = 408,
    autoplayDelay = 1800,
    loop = true,
    autoplay = true,
  } = options;

  const viewport = root.querySelector("[data-carousel-viewport]");
  const slides = Array.from(root.querySelectorAll(".carousel-slide"));
  const prevBtn = root.querySelector("[data-carousel-prev]");
  const nextBtn = root.querySelector("[data-carousel-next]");
  const bars = Array.from(root.querySelectorAll("[data-carousel-bar]"));
  const fills = Array.from(root.querySelectorAll(".carousel-bar-fill"));
  const count = slides.length;

  if (!viewport || count === 0) return () => {};

  const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  let slotW = maxWidth;
  let span = slotW + GAP;

  const syncSize = () => {
    const vw = window.innerWidth || maxWidth + 76;
    slotW = Math.min(maxWidth, Math.max(minWidth, Math.round(vw - 82)));
    span = slotW + GAP;
    root.style.setProperty("--carousel-width", `${slotW}px`);
    root.style.setProperty("--carousel-h", `${cardHeight}px`);
  };
  syncSize();

  let active = 0;
  let pos = 0;
  let target = 0;
  let vel = 0;
  let raf = 0;
  let last = 0;
  let progressStart = performance.now();
  let progressRaf = 0;
  let dragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let dragStartPos = 0;
  let dragAxis = null;
  let dragMoved = false;
  let dragLastX = 0;
  let dragLastT = 0;
  let dragVel = 0;
  let visible = true;
  let lastRenderedActive = -1;
  let lastRenderedFrac = -1;
  const lastSlideZ = new Array(count).fill(-1);
  const lastSlideVis = new Array(count).fill("");

  const DRAG_GAIN = 1;
  const INERTIA_PROJECTION = 0.15;
  const FLICK_VEL_THRESHOLD = 0.75;
  const FLICK_PX_THRESHOLD = 48;
  const MAX_RELEASE_VEL = 10;

  const renderSlides = () => {
    const activeChanged = active !== lastRenderedActive;
    lastRenderedActive = active;
    for (let i = 0; i < count; i++) {
      const offset = loop ? nearest(i - pos, count) : i - pos;
      const dist = Math.abs(offset);
      const near = Math.min(dist, 1);
      let x = offset * span;
      x -= Math.sign(offset) * near * slotW * 0.04;
      const scale = 1 - 0.08 * near;
      const opacity = 1 - 0.58 * near;
      const slide = slides[i];
      slide.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0) scale(${scale.toFixed(4)})`;
      slide.style.opacity = opacity.toFixed(3);
      const nextZ = 10 - Math.min(9, Math.round(dist * 2));
      if (nextZ !== lastSlideZ[i]) {
        lastSlideZ[i] = nextZ;
        slide.style.zIndex = String(nextZ);
      }
      const nextVis = dist > 1.8 ? "hidden" : "visible";
      if (nextVis !== lastSlideVis[i]) {
        lastSlideVis[i] = nextVis;
        slide.style.visibility = nextVis;
      }
      if (activeChanged) {
        slide.setAttribute("data-current", i === active ? "true" : "false");
      }
    }
  };

  const renderBars = (frac) => {
    const clamped = Math.max(0, Math.min(1, frac));
    if (Math.abs(clamped - lastRenderedFrac) < 0.002) return;
    lastRenderedFrac = clamped;
    for (let i = 0; i < fills.length; i++) {
      if (i < active) fills[i].style.transform = "scaleX(1)";
      else if (i === active) fills[i].style.transform = `scaleX(${clamped.toFixed(4)})`;
      else fills[i].style.transform = "scaleX(0)";
    }
  };

  const stepPhysics = (now) => {
    raf = 0;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    last = now;

    if (!dragging) {
      if (reduceMotion) {
        pos = target;
        vel = 0;
      } else {
        const accel = -STIFFNESS * (pos - target) - DAMPING * vel;
        vel += accel * dt;
        pos += vel * dt;
        if (Math.abs(pos - target) < 0.001 && Math.abs(vel) < 0.001) {
          pos = target;
          vel = 0;
        }
      }
    }

    renderSlides();
    if (!dragging && visible && (Math.abs(pos - target) >= 0.001 || Math.abs(vel) >= 0.001)) {
      raf = requestAnimationFrame(stepPhysics);
    } else {
      last = 0;
      viewport.removeAttribute("data-animating");
    }
  };

  const wake = () => {
    if (!raf && visible) {
      last = 0;
      viewport.setAttribute("data-animating", "true");
      raf = requestAnimationFrame(stepPhysics);
    }
  };

  const goTo = (nextIdx, fromStep = false) => {
    const resolved = loop ? wrap(nextIdx, count) : Math.max(0, Math.min(count - 1, nextIdx));
    if (loop && fromStep) {
      target += nextIdx - active;
    } else if (loop) {
      target = pos + nearest(resolved - pos, count);
    } else {
      target = resolved;
    }
    active = resolved;
    progressStart = performance.now();
    lastRenderedFrac = -1;
    renderBars(0);
    wake();
  };

  const tickAutoplay = (now) => {
    progressRaf = 0;
    if (!autoplay || reduceMotion || !visible || document.hidden || dragging) return;
    const elapsed = now - progressStart;
    const frac = elapsed / autoplayDelay;
    renderBars(frac);
    if (elapsed >= autoplayDelay) {
      goTo(active + 1, true);
    }
    progressRaf = requestAnimationFrame(tickAutoplay);
  };

  const startAutoplay = () => {
    if (!autoplay || reduceMotion || progressRaf || !visible || document.hidden) return;
    progressStart = performance.now();
    progressRaf = requestAnimationFrame(tickAutoplay);
  };

  const stopAutoplay = () => {
    if (progressRaf) {
      cancelAnimationFrame(progressRaf);
      progressRaf = 0;
    }
  };

  const onPrev = () => goTo(active - 1, true);
  const onNext = () => goTo(active + 1, true);

  const onBarClicks = bars.map((bar, i) => {
    const fn = () => goTo(i);
    bar.addEventListener("click", fn);
    return () => bar.removeEventListener("click", fn);
  });

  const onSlideClicks = slides.map((slide, i) => {
    const fn = () => {
      if (!dragMoved && i !== active) goTo(i);
    };
    slide.addEventListener("click", fn);
    return () => slide.removeEventListener("click", fn);
  });

  const LOCK_PX = 8;

  const onPointerDown = (e) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    dragging = true;
    dragMoved = false;
    dragAxis = null;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    dragStartPos = pos;
    dragLastX = e.clientX;
    dragLastT = performance.now();
    dragVel = 0;
    vel = 0;
  };

  const onPointerMove = (e) => {
    if (!dragging) return;
    const now = performance.now();
    const dx = e.clientX - dragStartX;
    const dy = e.clientY - dragStartY;

    if (dragAxis === null) {
      const adx = Math.abs(dx);
      const ady = Math.abs(dy);
      if (adx < LOCK_PX && ady < LOCK_PX) return;
      if (adx > ady * 1.25) {
        dragAxis = "x";
        viewport.setAttribute("data-dragging", "true");
        try {
          viewport.setPointerCapture(e.pointerId);
        } catch {}
        dragLastX = e.clientX;
        dragLastT = now;
        stopAutoplay();
      } else {
        dragAxis = "y";
        dragging = false;
        return;
      }
    }

    if (Math.abs(dx) > 4) dragMoved = true;

    const dt = (now - dragLastT) / 1000;
    if (dt > 0.002) {
      const stepDx = e.clientX - dragLastX;
      const instVel = (-stepDx * DRAG_GAIN) / (span * dt);
      dragVel = dragVel * 0.35 + instVel * 0.65;
      dragLastX = e.clientX;
      dragLastT = now;
    }

    pos = dragStartPos - (dx * DRAG_GAIN) / span;
    renderSlides();
  };

  const onPointerUp = (e) => {
    if (!dragging) return;
    const wasHorizontal = dragAxis === "x";
    dragging = false;
    dragAxis = null;
    if (!wasHorizontal) return;
    viewport.removeAttribute("data-dragging");

    const now = performance.now();
    const totalDx = (e?.clientX ?? dragLastX) - dragStartX;
    const releaseVel = now - dragLastT > 90 ? 0 : Math.max(-MAX_RELEASE_VEL, Math.min(MAX_RELEASE_VEL, dragVel));

    const startIdx = Math.round(dragStartPos);
    let snapped = Math.round(pos + releaseVel * INERTIA_PROJECTION);
    if (snapped === startIdx) {
      if (Math.abs(releaseVel) >= FLICK_VEL_THRESHOLD) {
        snapped = startIdx + Math.sign(releaseVel);
      } else if (Math.abs(totalDx) >= FLICK_PX_THRESHOLD) {
        snapped = startIdx - Math.sign(totalDx);
      }
    }
    snapped = Math.max(startIdx - 1, Math.min(startIdx + 1, snapped));

    target = loop ? snapped : Math.max(0, Math.min(count - 1, snapped));
    active = loop ? wrap(target, count) : target;
    vel = releaseVel * 0.85;
    dragVel = 0;
    progressStart = performance.now();
    renderBars(0);
    wake();
    startAutoplay();
  };

  const onKeyDown = (e) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      goTo(active - 1, true);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      goTo(active + 1, true);
    } else if (e.key === "Home") {
      e.preventDefault();
      goTo(0);
    } else if (e.key === "End") {
      e.preventDefault();
      goTo(count - 1);
    }
  };

  const onVisibility = () => {
    if (document.hidden) stopAutoplay();
    else startAutoplay();
  };

  const io =
    typeof IntersectionObserver !== "undefined"
      ? new IntersectionObserver((entries) => {
          visible = entries.some((entry) => entry.isIntersecting);
          if (visible) {
            startAutoplay();
          } else {
            stopAutoplay();
            if (raf) {
              cancelAnimationFrame(raf);
              raf = 0;
              last = 0;
              pos = target;
              vel = 0;
              viewport.removeAttribute("data-animating");
              renderSlides();
            }
          }
        })
      : null;
  io?.observe(root);

  let lastResizeWidth = window.innerWidth;
  const onResize = () => {
    const nextWidth = window.innerWidth;
    if (nextWidth === lastResizeWidth) return;
    lastResizeWidth = nextWidth;
    syncSize();
    renderSlides();
  };

  prevBtn?.addEventListener("click", onPrev);
  nextBtn?.addEventListener("click", onNext);
  viewport.addEventListener("pointerdown", onPointerDown);
  viewport.addEventListener("pointermove", onPointerMove);
  viewport.addEventListener("pointerup", onPointerUp);
  viewport.addEventListener("pointercancel", onPointerUp);
  root.addEventListener("keydown", onKeyDown);
  document.addEventListener("visibilitychange", onVisibility);
  window.addEventListener("resize", onResize, { passive: true });

  renderSlides();
  renderBars(0);
  startAutoplay();

  return () => {
    stopAutoplay();
    if (raf) cancelAnimationFrame(raf);
    io?.disconnect();
    prevBtn?.removeEventListener("click", onPrev);
    nextBtn?.removeEventListener("click", onNext);
    onBarClicks.forEach((fn) => fn());
    onSlideClicks.forEach((fn) => fn());
    viewport.removeEventListener("pointerdown", onPointerDown);
    viewport.removeEventListener("pointermove", onPointerMove);
    viewport.removeEventListener("pointerup", onPointerUp);
    viewport.removeEventListener("pointercancel", onPointerUp);
    root.removeEventListener("keydown", onKeyDown);
    document.removeEventListener("visibilitychange", onVisibility);
    window.removeEventListener("resize", onResize);
  };
}
