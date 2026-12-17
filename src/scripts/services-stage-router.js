/**
 * Accessible stage router adapted from 21st.dev 35021 (Animated Tabs).
 * Uses transform-only indicator movement and emits stage updates for BlueprintFigure.
 */
export function initStageRouter(root) {
  const tabs = Array.from(root.querySelectorAll("[data-stage-tab]"));
  const panels = Array.from(root.querySelectorAll("[data-stage-panel]"));
  const indicator = root.querySelector("[data-tab-indicator]");
  const tablist = root.querySelector('[role="tablist"]');
  if (!tabs.length || !panels.length) return () => {};

  let activeIndex = 0;

  function positionIndicator(tab) {
    if (!(indicator instanceof HTMLElement) || !(tablist instanceof HTMLElement)) return;
    const listRect = tablist.getBoundingClientRect();
    const tabRect = tab.getBoundingClientRect();
    const x = tabRect.left - listRect.left;
    indicator.style.width = `${tabRect.width}px`;
    indicator.style.transform = `translate3d(${x}px, 0, 0)`;
    indicator.style.opacity = "1";
  }

  function activate(index, shouldFocus = false) {
    activeIndex = (index + tabs.length) % tabs.length;
    const activeTab = tabs[activeIndex];
    const stageId = activeTab.getAttribute("data-stage-tab");

    tabs.forEach((tab, idx) => {
      const selected = idx === activeIndex;
      tab.setAttribute("aria-selected", selected ? "true" : "false");
      tab.setAttribute("tabindex", selected ? "0" : "-1");
    });

    panels.forEach((panel) => {
      const match = panel.getAttribute("data-stage-panel") === stageId;
      panel.hidden = !match;
    });

    positionIndicator(activeTab);
    if (shouldFocus) activeTab.focus();

    let pillarSlugs = [];
    try {
      pillarSlugs = JSON.parse(activeTab.getAttribute("data-stage-pillars") || "[]");
    } catch {
      pillarSlugs = [];
    }

    window.dispatchEvent(
      new CustomEvent("decbricks:stage-change", {
        detail: { stageId, pillarSlugs },
      }),
    );
  }

  const cleanups = [];

  tabs.forEach((tab, idx) => {
    const onClick = () => activate(idx, false);
    const onKeyDown = (event) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        activate(idx + 1, true);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        activate(idx - 1, true);
      } else if (event.key === "Home") {
        event.preventDefault();
        activate(0, true);
      } else if (event.key === "End") {
        event.preventDefault();
        activate(tabs.length - 1, true);
      }
    };

    tab.addEventListener("click", onClick);
    tab.addEventListener("keydown", onKeyDown);
    cleanups.push(() => {
      tab.removeEventListener("click", onClick);
      tab.removeEventListener("keydown", onKeyDown);
    });
  });

  const onResize = () => positionIndicator(tabs[activeIndex]);
  window.addEventListener("resize", onResize);

  // Initial sync after layout
  requestAnimationFrame(() => positionIndicator(tabs[activeIndex]));

  return () => {
    window.removeEventListener("resize", onResize);
    for (const fn of cleanups) fn();
  };
}
