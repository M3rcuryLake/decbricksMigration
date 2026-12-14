import Lenis from "lenis";

export function initLenis() {
  if (typeof window === "undefined") return () => {};
  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  const isTouchPrimary = window.matchMedia?.("(pointer: coarse)")?.matches;
  if (reduced || isTouchPrimary) return () => {};

  const lenis = new Lenis({
    lerp: 0.075,
    smoothWheel: true,
    wheelMultiplier: 0.92,
    touchMultiplier: 1.35,
    autoRaf: true,
  });

  window.__lenis = lenis;

  return () => {
    lenis.destroy();
    if (window.__lenis === lenis) delete window.__lenis;
  };
}
