// PX PUSH in-page section transition: staggered strip wipe ([effect__overlayIn]) + sticky .topOverlay__section

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const easePower4Out = (t) => 1 - Math.pow(1 - t, 4);

function isMobileViewport() {
  return window.innerWidth <= 768;
}

function populateOverlayStrips(overlayEl) {
  if (overlayEl.dataset.overlayReady === "true") return;
  const rows = isMobileViewport() ? 15 : 10;
  overlayEl.style.setProperty("--columns", "1");
  overlayEl.innerHTML = "";
  for (let i = 0; i < rows; i++) {
    overlayEl.appendChild(document.createElement("div"));
  }
  overlayEl.dataset.overlayReady = "true";
}

/**
 * Initialize PX PUSH in-page section transitions on a root element (defaults to document).
 * Mirrors:
 * - `.topOverlay__section`: `.is-visible` when parent section spans `top 5%`..`bottom 20%`
 * - `[effect__overlayIn]`: scrubbed `scaleY(0 -> 1.01)` from bottom strip up (`from: "end"`, `each: 0.04`, `power4.out`)
 *   between `start: "top 0%"` and `end: "top -80%"`
 */
export function initPxSectionTransition(root = document) {
  const overlays = [...root.querySelectorAll("[effect__overlayIn]")];
  const topOverlays = [...root.querySelectorAll(".topOverlay__section")];

  overlays.forEach(populateOverlayStrips);

  const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  let rafId = 0;

  const update = () => {
    rafId = 0;
    const vh = window.innerHeight || 1;

    // 1. Sticky topOverlay__section visibility (start: "top 5%", end: "bottom 20%")
    for (const el of topOverlays) {
      const section = el.closest("section") || el.parentElement;
      if (!section) continue;
      const rect = section.getBoundingClientRect();
      const visible = rect.top <= vh * 0.05 && rect.bottom >= vh * 0.2;
      el.classList.toggle("is-visible", visible);
    }

    if (reducedMotion) return;

    // 2. Staggered overlay wipe (start: "top 0%", end: "top -80%", scrub: true)
    for (const overlay of overlays) {
      const rect = overlay.getBoundingClientRect();
      const totalDist = vh * 0.8;
      const progress = clamp01(-rect.top / totalDist);

      const strips = overlay.children;
      const count = strips.length;
      if (!count) continue;

      const each = 0.04;
      const totalStagger = each * (count - 1);
      const tweenDur = 1;
      const totalTimeline = tweenDur + totalStagger;

      for (let i = 0; i < count; i++) {
        // Stagger from "end" (bottom strip index count - 1 starts at t=0)
        const orderFromEnd = count - 1 - i;
        const startTime = orderFromEnd * each;
        const localT = clamp01((progress * totalTimeline - startTime) / tweenDur);
        const eased = easePower4Out(localT);
        strips[i].style.transform = `scaleY(${(eased * 1.01).toFixed(4)})`;
      }
    }
  };

  const scheduleUpdate = () => {
    if (!rafId) rafId = window.requestAnimationFrame(update);
  };

  const handleResize = () => {
    overlays.forEach((el) => {
      delete el.dataset.overlayReady;
      populateOverlayStrips(el);
    });
    scheduleUpdate();
  };

  update();
  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", handleResize, { passive: true });

  return () => {
    if (rafId) window.cancelAnimationFrame(rafId);
    window.removeEventListener("scroll", scheduleUpdate);
    window.removeEventListener("resize", handleResize);
  };
}
