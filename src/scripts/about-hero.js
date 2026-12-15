/**
 * Auto-crossfades stacked Polar 3:2 team images every ~4s.
 * Respects prefers-reduced-motion and pauses when tab is hidden.
 *
 * @param {Element} root
 * @param {{ intervalMs?: number }} [options]
 * @returns {() => void}
 */
export function initAboutPolarStack(root, options = {}) {
  const slides = Array.from(root.querySelectorAll(".about-polar-slide"));
  if (slides.length <= 1) return () => {};

  const intervalMs = options.intervalMs ?? 4000;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  let index = Math.max(
    0,
    slides.findIndex((slide) => slide.getAttribute("data-active") === "true"),
  );
  let timerId = null;

  const show = (nextIndex) => {
    slides.forEach((slide, i) => {
      slide.setAttribute("data-active", i === nextIndex ? "true" : "false");
    });
    index = nextIndex;
  };

  const stop = () => {
    if (timerId !== null) {
      window.clearInterval(timerId);
      timerId = null;
    }
  };

  const start = () => {
    if (reducedMotion.matches || document.hidden || timerId !== null) return;
    timerId = window.setInterval(() => {
      show((index + 1) % slides.length);
    }, intervalMs);
  };

  const handleVisibility = () => {
    if (document.hidden) {
      stop();
    } else {
      start();
    }
  };

  const handleMotionChange = () => {
    if (reducedMotion.matches) {
      stop();
    } else {
      start();
    }
  };

  document.addEventListener("visibilitychange", handleVisibility);
  reducedMotion.addEventListener("change", handleMotionChange);
  start();

  return () => {
    stop();
    document.removeEventListener("visibilitychange", handleVisibility);
    reducedMotion.removeEventListener("change", handleMotionChange);
  };
}
