/**
 * IntersectionObserver controller for hairline service illustrations.
 * Plays animations only while in viewport; pauses offscreen; respects reduced motion.
 */
export function initServiceIllustrations(root = document) {
  const plates = Array.from(root.querySelectorAll("[data-service-illustration]"));
  if (!plates.length) return () => {};

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced || typeof IntersectionObserver === "undefined") {
    for (const plate of plates) {
      plate.setAttribute("data-inview", "true");
    }
    return () => {};
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        entry.target.setAttribute(
          "data-inview",
          entry.isIntersecting ? "true" : "false",
        );
      }
    },
    { threshold: 0.12 },
  );

  for (const plate of plates) {
    observer.observe(plate);
  }

  return () => {
    observer.disconnect();
  };
}
