/**
 * Interactive isometric blueprint stack controller (Hairline-inspired).
 * Animates only SVG transform via damped spring interpolation; respects prefers-reduced-motion.
 */
export function initBlueprintFigure(root) {
  const plates = Array.from(root.querySelectorAll("[data-bp-plate]"));
  const titleEl = root.querySelector("[data-bp-readout-title]");
  const countEl = root.querySelector("[data-bp-readout-count]");
  if (!plates.length) return () => {};

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const state = plates.map((el) => ({
    el,
    slug: el.getAttribute("data-bp-plate") || "",
    title: el.getAttribute("data-bp-title") || "",
    count: el.getAttribute("data-bp-count") || "",
    href: el.getAttribute("data-bp-href") || "/services",
    y: 0,
    v: 0,
    target: 0,
  }));

  let highlightedSlugs = new Set([state[state.length - 1]?.slug]);
  let hoveredSlug = null;
  let rafId = 0;

  function updateReadout(item) {
    if (!item) return;
    if (titleEl) titleEl.textContent = item.title;
    if (countEl) countEl.textContent = item.count;
  }

  function applyTargets() {
    const activeSet = hoveredSlug ? new Set([hoveredSlug]) : highlightedSlugs;
    for (const item of state) {
      const isActive = activeSet.has(item.slug);
      item.el.setAttribute("data-active", isActive ? "true" : "false");
      item.target = isActive ? -10 : 0;
    }

    const focusItem =
      state.find((item) => item.slug === hoveredSlug) ||
      state.find((item) => activeSet.has(item.slug));
    if (focusItem) updateReadout(focusItem);

    if (reduced) {
      for (const item of state) {
        item.y = item.target;
        item.el.setAttribute("transform", `translate(0 ${item.y.toFixed(2)})`);
      }
      return;
    }

    if (!rafId) {
      rafId = requestAnimationFrame(tick);
    }
  }

  function tick() {
    let moving = false;
    const stiffness = 0.16;
    const damping = 0.72;

    for (const item of state) {
      const force = (item.target - item.y) * stiffness;
      item.v = (item.v + force) * damping;
      item.y += item.v;
      if (Math.abs(item.target - item.y) > 0.08 || Math.abs(item.v) > 0.08) {
        moving = true;
      } else {
        item.y = item.target;
        item.v = 0;
      }
      item.el.setAttribute("transform", `translate(0 ${item.y.toFixed(2)})`);
    }

    if (moving) {
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = 0;
    }
  }

  const cleanups = [];

  for (const item of state) {
    const onEnter = () => {
      hoveredSlug = item.slug;
      applyTargets();
    };
    const onLeave = () => {
      hoveredSlug = null;
      applyTargets();
    };
    const onClick = () => {
      const targetSection = document.getElementById(`pillar-${item.slug}`);
      if (targetSection) {
        targetSection.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
      } else {
        window.location.href = item.href;
      }
    };
    const onKeyDown = (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        onClick();
      }
    };

    item.el.addEventListener("mouseenter", onEnter);
    item.el.addEventListener("focus", onEnter);
    item.el.addEventListener("mouseleave", onLeave);
    item.el.addEventListener("blur", onLeave);
    item.el.addEventListener("click", onClick);
    item.el.addEventListener("keydown", onKeyDown);

    cleanups.push(() => {
      item.el.removeEventListener("mouseenter", onEnter);
      item.el.removeEventListener("focus", onEnter);
      item.el.removeEventListener("mouseleave", onLeave);
      item.el.removeEventListener("blur", onLeave);
      item.el.removeEventListener("click", onClick);
      item.el.removeEventListener("keydown", onKeyDown);
    });
  }

  const onStageChange = (event) => {
    const detail = event?.detail;
    if (detail && Array.isArray(detail.pillarSlugs) && detail.pillarSlugs.length) {
      highlightedSlugs = new Set(detail.pillarSlugs);
      hoveredSlug = null;
      applyTargets();
    }
  };

  window.addEventListener("decbricks:stage-change", onStageChange);
  applyTargets();

  return () => {
    if (rafId) cancelAnimationFrame(rafId);
    window.removeEventListener("decbricks:stage-change", onStageChange);
    for (const fn of cleanups) fn();
  };
}
