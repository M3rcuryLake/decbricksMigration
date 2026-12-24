let queueTail = 0;

export function deferInit(fn: () => (() => void) | void, delayMs = 60): void {
  let cleanup: (() => void) | void;
  const scheduledDelay = queueTail;
  queueTail += delayMs;

  const id = window.setTimeout(() => {
    cleanup = fn();
  }, scheduledDelay);

  window.addEventListener(
    "pagehide",
    () => {
      window.clearTimeout(id);
      cleanup?.();
    },
    { once: true },
  );
}

export function deferOnVisible(
  target: Element | string,
  fn: (el: Element) => (() => void) | void,
  rootMargin = "400px 0px",
): void {
  const el = typeof target === "string" ? document.querySelector(target) : target;
  if (!el) return;

  let cleanup: (() => void) | void;
  let initialized = false;
  const run = () => {
    if (initialized) return;
    initialized = true;
    cleanup = fn(el);
  };

  if (!("IntersectionObserver" in window)) {
    deferInit(run);
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        io.disconnect();
        run();
      }
    },
    { rootMargin, threshold: 0 },
  );
  io.observe(el);

  window.addEventListener(
    "pagehide",
    () => {
      io.disconnect();
      cleanup?.();
    },
    { once: true },
  );
}
