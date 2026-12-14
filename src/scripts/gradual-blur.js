const clamp01 = (value) => Math.min(Math.max(value, 0), 1);

function findScroller(containerSelector, root, target, vertical) {
  if (containerSelector) {
    return document.querySelector(containerSelector);
  }
  if (target === "page") return window;
  const parent = root.parentElement;
  if (!parent) return null;
  const scrolls = (node) => {
    const style = getComputedStyle(node);
    return /(auto|scroll|overlay)/.test(vertical ? style.overflowY : style.overflowX);
  };
  const sibling = Array.from(parent.children).find((child) => child !== root && scrolls(child));
  return sibling || (scrolls(parent) ? parent : null);
}

export function initGradualBlur(root) {
  if (!root || root.dataset.gradualBlurInit === "true") return () => {};
  root.dataset.gradualBlurInit = "true";

  let opts = {};
  try {
    opts = JSON.parse(root.dataset.gradualBlur || "{}");
  } catch {
    opts = {};
  }

  const edge = opts.position || "bottom";
  const vertical = edge === "top" || edge === "bottom";
  const target = opts.target || "parent";
  const autoHide = Boolean(opts.autoHide);
  const hoverIntensity = typeof opts.hoverIntensity === "number" ? opts.hoverIntensity : 1;
  const containerSelector = typeof opts.container === "string" ? opts.container : "";

  const cleanups = [];

  if (autoHide) {
    const scroller = findScroller(containerSelector, root, target, vertical);
    if (scroller) {
      const element = scroller instanceof Element ? scroller : null;
      const start = edge === "top" || edge === "left";
      let cachedReach = 1;
      let lastReveal = "";

      const measureReach = () => {
        const box = root.getBoundingClientRect();
        cachedReach = Math.max(vertical ? box.height : box.width, 1);
      };

      const update = () => {
        const page = document.documentElement;
        const offset = element
          ? vertical
            ? element.scrollTop
            : element.scrollLeft
          : vertical
            ? window.scrollY
            : window.scrollX;
        const limit = element
          ? vertical
            ? element.scrollHeight - element.clientHeight
            : element.scrollWidth - element.clientWidth
          : vertical
            ? page.scrollHeight - window.innerHeight
            : page.scrollWidth - window.innerWidth;
        const room = start ? offset : limit - offset;
        const nextReveal = clamp01(room / cachedReach).toFixed(3);
        if (nextReveal !== lastReveal) {
          lastReveal = nextReveal;
          root.style.opacity = nextReveal;
        }
      };

      const onResize = () => {
        measureReach();
        update();
      };

      measureReach();
      update();
      const source = element ?? window;
      source.addEventListener("scroll", update, { passive: true });
      window.addEventListener("resize", onResize, { passive: true });
      const observer = element && typeof ResizeObserver !== "undefined" ? new ResizeObserver(onResize) : null;
      if (observer && element) {
        observer.observe(element);
        if (element.firstElementChild) observer.observe(element.firstElementChild);
      }

      cleanups.push(() => {
        source.removeEventListener("scroll", update);
        window.removeEventListener("resize", onResize);
        observer?.disconnect();
        root.style.removeProperty("opacity");
      });
    }
  }

  if (hoverIntensity !== 1) {
    let frame = 0;
    let inside = false;
    let point = null;

    const check = () => {
      frame = 0;
      if (!point) return;
      const box = root.getBoundingClientRect();
      const now = point.x >= box.left && point.x <= box.right && point.y >= box.top && point.y <= box.bottom;
      if (now === inside) return;
      inside = now;
      root.style.setProperty("--gradual-blur-hover", inside ? String(Math.max(hoverIntensity, 0)) : "1");
    };

    const onMove = (event) => {
      point = { x: event.clientX, y: event.clientY };
      if (!frame) frame = requestAnimationFrame(check);
    };

    const onLeave = () => {
      point = null;
      inside = false;
      root.style.setProperty("--gradual-blur-hover", "1");
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);

    cleanups.push(() => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      root.style.removeProperty("--gradual-blur-hover");
    });
  }

  return () => {
    cleanups.forEach((fn) => fn());
    delete root.dataset.gradualBlurInit;
  };
}
