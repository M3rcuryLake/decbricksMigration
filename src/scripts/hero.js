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
  const photoTiles = Array.from(section.querySelectorAll(".hero-photo-tile"));
  const copyBtn = section.querySelector(".hero-copy-btn");
  const copyIcon = section.querySelector("[data-copy-icon]");
  const checkIcon = section.querySelector("[data-check-icon]");

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let stepIdx = 0;
  let stepTimer = 0;
  let copyTimer = 0;

  function renderStep() {
    const step = reducedMotion ? "agentBooked" : STEPS[stepIdx];
    section.dataset.step = step;

    if (!reducedMotion && step.endsWith("Booked")) {
      photoTiles.forEach((tile) => {
        const photos = Array.from(tile.querySelectorAll(".hero-photo"));
        const current = photos.findIndex((img) => img.dataset.active === "true");
        const next = (current + 1) % Math.max(photos.length, 1);
        photos.forEach((img, i) => {
          img.dataset.active = String(i === next);
        });
      });
    }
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

  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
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
    });
  }

  renderStep();
  scheduleNextStep();

  return () => {
    clearTimeout(stepTimer);
    clearTimeout(copyTimer);
  };
}
