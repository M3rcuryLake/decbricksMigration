const STEPS = ["person", "personPick", "personBooked", "agent", "agentPick", "agentBooked"];
const STEP_DURATIONS = {
  person: 1800,
  personPick: 400,
  personBooked: 2600,
  agent: 1800,
  agentPick: 400,
  agentBooked: 2600,
};

function getTimeZoneAbbr(date) {
  try {
    const parts = new Intl.DateTimeFormat("en-US", { timeZoneName: "short" }).formatToParts(date);
    const tz = parts.find((p) => p.type === "timeZoneName")?.value || "UTC";
    if (tz === "GMT+5:30") return "IST";
    return tz.length <= 4 ? tz : "CAL";
  } catch {
    return "CAL";
  }
}

function formatSlotTime(date) {
  return new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}

function getRoundedHalfHour(now) {
  const d = new Date(now);
  d.setSeconds(0, 0);
  const mins = d.getMinutes();
  d.setMinutes(mins < 30 ? 30 : 60);
  return d;
}

export function initHero(section) {
  const photos = Array.from(section.querySelectorAll(".hero-photo"));
  const slot = section.querySelector(".hero-booking-slot");
  const slotOpen = section.querySelector(".hero-slot-open");
  const slotPicked = section.querySelector(".hero-slot-picked");
  const slotBooked = section.querySelector(".hero-slot-booked");
  const openTimeEl = section.querySelector("[data-slot-time='open']");
  const pickedTimeEl = section.querySelector("[data-slot-time='picked']");

  const hourHand = section.querySelector(".hero-clock-hour");
  const minuteHand = section.querySelector(".hero-clock-minute");
  const secondHand = section.querySelector(".hero-clock-second");
  const tzEl = section.querySelector(".hero-clock-tz");

  const copyBtn = section.querySelector(".hero-copy-btn");
  const copyIcon = section.querySelector("[data-copy-icon]");
  const checkIcon = section.querySelector("[data-check-icon]");

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let stepIdx = 0;
  let photoIdx = 0;
  let stepTimer = 0;
  let clockTimer = 0;
  let copyTimer = 0;
  let baseSlotDate = getRoundedHalfHour(new Date());

  function renderStep() {
    const step = reducedMotion ? "agentBooked" : STEPS[stepIdx];
    section.dataset.step = step;

    const kind = step.endsWith("Booked") ? "booked" : step.endsWith("Pick") ? "picked" : "open";
    const isAgent = step.startsWith("agent");

    if (step === "person") {
      baseSlotDate = getRoundedHalfHour(new Date());
    }
    const displayDate = isAgent ? new Date(baseSlotDate.getTime() + 1800000) : baseSlotDate;
    const formatted = formatSlotTime(displayDate);
    if (openTimeEl) openTimeEl.textContent = formatted;
    if (pickedTimeEl) pickedTimeEl.textContent = formatted;

    if (slot) slot.dataset.picked = String(kind === "picked");
    if (slotOpen) slotOpen.dataset.visible = String(kind === "open");
    if (slotPicked) slotPicked.dataset.visible = String(kind === "picked");
    if (slotBooked) slotBooked.dataset.visible = String(kind === "booked");

    if (!reducedMotion && kind === "booked") {
      photoIdx = (photoIdx + 1) % Math.max(photos.length, 1);
      photos.forEach((img, i) => {
        img.dataset.active = String(i === photoIdx);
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

  function updateClock() {
    const now = new Date();
    const h = now.getHours() % 12;
    const m = now.getMinutes();
    const s = now.getSeconds();
    const hourDeg = h * 30 + m * 0.5;
    const minDeg = m * 6 + s * 0.1;
    const secDeg = s * 6;

    if (hourHand) hourHand.style.transform = `rotate(${hourDeg}deg)`;
    if (minuteHand) minuteHand.style.transform = `rotate(${minDeg}deg)`;
    if (secondHand) secondHand.style.transform = `rotate(${secDeg}deg)`;
    if (tzEl) tzEl.textContent = getTimeZoneAbbr(now);

    if (!reducedMotion) {
      clockTimer = window.setTimeout(updateClock, 1000 - now.getMilliseconds());
    }
  }

  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(
          "Read https://cal.com/auth.md to connect your AI agent with Cal.com."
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
  updateClock();

  return () => {
    clearTimeout(stepTimer);
    clearTimeout(clockTimer);
    clearTimeout(copyTimer);
  };
}
