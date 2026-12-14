const STATES = ["thread", "link", "booked"];
const STEP_DURATION_MS = 6538;
const THREAD_TICK_MS = 1400;

function drawPixelatedImage(canvas, src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      const ctx = canvas.getContext("2d");
      if (!ctx) return resolve();
      const targetW = canvas.width;
      const targetH = canvas.height;
      // Cover-crop at low resolution for pixelated halftone feel
      const pxScale = 6;
      const lowW = Math.max(1, Math.floor(targetW / pxScale));
      const lowH = Math.max(1, Math.floor(targetH / pxScale));

      const off = document.createElement("canvas");
      off.width = lowW;
      off.height = lowH;
      const offCtx = off.getContext("2d");
      if (!offCtx) return resolve();

      const srcRatio = img.naturalWidth / img.naturalHeight;
      const dstRatio = lowW / lowH;
      let sx = 0;
      let sy = 0;
      let sw = img.naturalWidth;
      let sh = img.naturalHeight;
      if (srcRatio > dstRatio) {
        sw = img.naturalHeight * dstRatio;
        sx = (img.naturalWidth - sw) / 2;
      } else {
        sh = img.naturalWidth / dstRatio;
        sy = (img.naturalHeight - sh) / 2;
      }

      offCtx.drawImage(img, sx, sy, sw, sh, 0, 0, lowW, lowH);
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, targetW, targetH);
      ctx.drawImage(off, 0, 0, lowW, lowH, 0, 0, targetW, targetH);
      resolve();
    };
    img.onerror = () => resolve();
    img.src = src;
  });
}

function updateRingGeometry(stepEl) {
  const wrap = stepEl.querySelector(".ol-ring-wrap");
  const svg = stepEl.querySelector(".ol-ring-svg");
  if (!wrap || !svg) return;

  const w = Math.round(stepEl.offsetWidth);
  const h = Math.round(stepEl.offsetHeight);
  if (w < 4 || h < 4) return;

  const cs = getComputedStyle(stepEl);
  const line = parseFloat(getComputedStyle(wrap).getPropertyValue("--line")) || 4;
  const r = Math.min(24, w / 2, h / 2);
  const half = line / 2;
  const midX = w / 2;
  const bottom = h - half;
  const right = w - half;

  const clipIdBase = stepEl.dataset.clipId || `ol-clip-${Math.random().toString(36).slice(2, 8)}`;
  stepEl.dataset.clipId = clipIdBase;

  const paths = svg.querySelectorAll("path.ol-ring-path");
  const rects = svg.querySelectorAll("clipPath rect");
  if (rects.length === 2) {
    rects[0].setAttribute("x", String(midX));
    rects[0].setAttribute("y", String(-line));
    rects[0].setAttribute("width", String(w - midX + line));
    rects[0].setAttribute("height", String(h + line * 2));
    rects[1].setAttribute("x", String(-line));
    rects[1].setAttribute("y", String(-line));
    rects[1].setAttribute("width", String(midX + line));
    rects[1].setAttribute("height", String(h + line * 2));
  }
  if (paths.length === 2) {
    paths[0].setAttribute(
      "d",
      `M${midX} ${half}H${right - r}A${r} ${r} 0 0 1 ${right} ${half + r}V${bottom - r}A${r} ${r} 0 0 1 ${right - r} ${bottom}H${midX}`
    );
    paths[1].setAttribute(
      "d",
      `M${midX} ${half}H${half + r}A${r} ${r} 0 0 0 ${half} ${half + r}V${bottom - r}A${r} ${r} 0 0 0 ${half + r} ${bottom}H${midX}`
    );
  }
  void cs;
}

export function initCalOneLink(section) {
  const root = section.querySelector(".ol-root");
  if (!root) return () => {};

  const steps = Array.from(root.querySelectorAll(".ol-step"));
  const buttons = Array.from(root.querySelectorAll(".ol-step-btn"));
  const card = root.querySelector(".ol-card");
  const faces = Array.from(root.querySelectorAll(".ol-face"));
  const mailItems = Array.from(root.querySelectorAll(".ol-mail"));
  const threadCanvas = root.querySelector(".ol-bg-canvas--thread");
  const calmCanvas = root.querySelector(".ol-bg-canvas--calm");

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let activeIndex = 0;
  let elapsed = 0;
  let lastTick = performance.now();
  let paused = false;
  let rafId = null;
  let threadTimer = null;
  let threadOffset = 0;

  if (threadCanvas?.dataset.src) drawPixelatedImage(threadCanvas, threadCanvas.dataset.src);
  if (calmCanvas?.dataset.src) drawPixelatedImage(calmCanvas, calmCanvas.dataset.src);

  function syncCardHeight() {
    if (!card) return;
    const state = STATES[activeIndex];
    const activeFace = faces.find((f) => f.dataset.face === state);
    if (!activeFace) return;
    card.style.height = `${Math.ceil(activeFace.scrollHeight)}px`;
  }

  function restartRing(stepEl) {
    const paths = stepEl.querySelectorAll(".ol-ring-path");
    paths.forEach((p) => {
      p.style.animation = "none";
      // Force reflow so the stroke animation restarts cleanly
      void p.getBoundingClientRect();
      p.style.animation = "";
      p.style.animationDuration = `${STEP_DURATION_MS}ms`;
      p.style.animationDelay = "0ms";
    });
  }

  function setActive(index) {
    activeIndex = (index + STATES.length) % STATES.length;
    elapsed = 0;
    lastTick = performance.now();
    root.dataset.state = STATES[activeIndex];
    steps.forEach((step, i) => {
      if (i === activeIndex) {
        step.setAttribute("aria-current", "step");
        requestAnimationFrame(() => {
          updateRingGeometry(step);
          restartRing(step);
        });
      } else {
        step.removeAttribute("aria-current");
      }
    });
    requestAnimationFrame(syncCardHeight);
  }

  function applyThreadPositions() {
    mailItems.forEach((li, i) => {
      const slot = i - threadOffset;
      li.style.setProperty("--slot", String(slot));
      li.dataset.exited = slot < 0 ? "true" : "false";
    });
  }

  function startThreadScroll() {
    clearInterval(threadTimer);
    if (prefersReduced) return;
    threadTimer = setInterval(() => {
      if (paused || STATES[activeIndex] !== "thread") return;
      threadOffset = (threadOffset + 1) % Math.max(1, mailItems.length - 4);
      applyThreadPositions();
    }, THREAD_TICK_MS);
  }

  function onEnter() {
    paused = true;
    root.dataset.paused = "true";
  }

  function onLeave() {
    paused = false;
    root.dataset.paused = "false";
    lastTick = performance.now();
  }

  const onStepClick = (e) => {
    const idx = buttons.indexOf(e.currentTarget);
    if (idx !== -1) {
      threadOffset = 0;
      applyThreadPositions();
      setActive(idx);
    }
  };

  buttons.forEach((btn) => btn.addEventListener("click", onStepClick));
  root.addEventListener("pointerenter", onEnter);
  root.addEventListener("pointerleave", onLeave);

  const ro = new ResizeObserver(() => {
    const activeStep = steps[activeIndex];
    if (activeStep) updateRingGeometry(activeStep);
    syncCardHeight();
  });
  ro.observe(root);

  function tick(now) {
    if (!paused && !prefersReduced) {
      elapsed += now - lastTick;
      if (elapsed >= STEP_DURATION_MS) {
        threadOffset = 0;
        applyThreadPositions();
        setActive(activeIndex + 1);
      }
    }
    lastTick = now;
    rafId = requestAnimationFrame(tick);
  }

  applyThreadPositions();
  setActive(0);
  startThreadScroll();
  if (!prefersReduced) {
    rafId = requestAnimationFrame(tick);
  }

  return () => {
    if (rafId !== null) cancelAnimationFrame(rafId);
    clearInterval(threadTimer);
    ro.disconnect();
    buttons.forEach((btn) => btn.removeEventListener("click", onStepClick));
    root.removeEventListener("pointerenter", onEnter);
    root.removeEventListener("pointerleave", onLeave);
  };
}
