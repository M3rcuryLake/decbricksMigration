const STEPS = ["person", "personPick", "personBooked", "agent", "agentPick", "agentBooked"];
const STEP_DURATIONS = {
  person: 1800,
  personPick: 400,
  personBooked: 2600,
  agent: 1800,
  agentPick: 400,
  agentBooked: 2600,
};

export function initHero(section) {
  const copyBtn = section.querySelector(".hero-copy-btn");
  const copyIcon = section.querySelector("[data-copy-icon]");
  const checkIcon = section.querySelector("[data-check-icon]");

  const heroVideos = Array.from(section.querySelectorAll(".hero-photo-tile video"));
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion) {
    heroVideos.forEach((v) => v.pause());
  }

  let videoObserver = null;
  if (!reducedMotion && heroVideos.length > 0 && "IntersectionObserver" in window) {
    videoObserver = new IntersectionObserver(
      (entries) => {
        const isVisible = entries[0]?.isIntersecting ?? true;
        heroVideos.forEach((v) => {
          if (isVisible) v.play().catch(() => {});
          else v.pause();
        });
      },
      { threshold: 0.01 },
    );
    videoObserver.observe(section);
  }

  let stepIdx = 0;
  let stepTimer = 0;
  let copyTimer = 0;

  function renderStep() {
    section.dataset.step = reducedMotion ? "agentBooked" : STEPS[stepIdx];
  }

  function scheduleNextStep() {
    if (reducedMotion) return;
    const current = STEPS[stepIdx];
    stepTimer = window.setTimeout(() => {
      stepIdx = (stepIdx + 1) % STEPS.length;
      renderStep();
      scheduleNextStep();
    }, STEP_DURATIONS[current]);
  }

  const onCopyClick = async () => {
    try {
      await navigator.clipboard.writeText(
        "Read https://decbricks.com/llms.txt for what Decbricks hands over on every build."
      );
      if (copyIcon) copyIcon.style.display = "none";
      if (checkIcon) checkIcon.style.display = "block";
      clearTimeout(copyTimer);
      copyTimer = window.setTimeout(() => {
        if (copyIcon) copyIcon.style.display = "block";
        if (checkIcon) checkIcon.style.display = "none";
      }, 3000);
    } catch {
      // Clipboard permission unavailable
    }
  };

  if (copyBtn) {
    copyBtn.addEventListener("click", onCopyClick);
  }

  renderStep();
  scheduleNextStep();

  return () => {
    clearTimeout(stepTimer);
    clearTimeout(copyTimer);
    if (videoObserver) videoObserver.disconnect();
    if (copyBtn) copyBtn.removeEventListener("click", onCopyClick);
  };
}
