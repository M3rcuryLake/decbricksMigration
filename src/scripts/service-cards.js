import { initServiceCarousel } from "./service-carousel.js";
import { initReflectiveCards } from "./reflective-card.js";

const MOBILE_BREAKPOINT = 768;
const DESKTOP_HIDE_BREAKPOINT = 992;
const BASE_ROTATIONS = [4, -5, 5, -8, 5];

function initDesktopFan(wrapper) {
  const container = wrapper.querySelector(".cards-wrapper");
  const cards = [...wrapper.querySelectorAll(".cards-wrapper .card")];
  if (!container || !cards.length) return () => {};

  const resetAll = () => {
    cards.forEach((card, i) => {
      card.style.transform = `rotate(${BASE_ROTATIONS[i] ?? 0}deg)`;
      card.style.zIndex = String(i + 1);
    });
  };

  const fanTo = (idx) => {
    if (window.innerWidth <= MOBILE_BREAKPOINT) return;
    const active = cards[idx];
    if (!active) return;

    const activeLeft = active.offsetLeft;
    const activeTop = active.offsetTop;

    active.style.transform = `translate3d(0px, ${36 - activeTop}px, 0) rotate(0deg) scale(1.07)`;
    active.style.zIndex = "20";

    const rightStart = activeLeft + active.offsetWidth + 80;
    let rCount = 0;
    for (let i = idx + 1; i < cards.length; i++) {
      const shift = Math.max(rightStart + 140 * rCount - cards[i].offsetLeft, 10);
      const rot = BASE_ROTATIONS[i] ?? 0;
      const dy = shift * Math.tan((rot * Math.PI) / 180);
      cards[i].style.transform = `translate3d(${shift}px, ${dy}px, 0) rotate(${rot}deg) scale(1)`;
      cards[i].style.zIndex = String(i + 1);
      rCount++;
    }

    const leftStart = activeLeft - 80 - active.offsetWidth;
    let lCount = 0;
    for (let i = idx - 1; i >= 0; i--) {
      const shift = Math.min(leftStart - 140 * lCount - cards[i].offsetLeft, -10);
      const rot = BASE_ROTATIONS[i] ?? 0;
      const dy = Math.abs(shift) * Math.tan((rot * Math.PI) / 180) * 0.5;
      cards[i].style.transform = `translate3d(${shift}px, ${dy}px, 0) rotate(${rot}deg) scale(1)`;
      cards[i].style.zIndex = String(i + 1);
      lCount++;
    }
  };

  const handlers = cards.map((card, idx) => {
    const onEnter = () => fanTo(idx);
    const onFocus = () => fanTo(idx);
    card.addEventListener("mouseenter", onEnter);
    card.addEventListener("focus", onFocus);
    return () => {
      card.removeEventListener("mouseenter", onEnter);
      card.removeEventListener("focus", onFocus);
    };
  });

  const onFocusOut = (e) => {
    if (!container.contains(e.relatedTarget)) resetAll();
  };

  container.addEventListener("mouseleave", resetAll);
  container.addEventListener("focusout", onFocusOut);
  resetAll();

  return () => {
    handlers.forEach((fn) => fn());
    container.removeEventListener("mouseleave", resetAll);
    container.removeEventListener("focusout", onFocusOut);
  };
}

export function initServiceCards(wrapper) {
  if (!wrapper) return () => {};

  const io = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) wrapper.classList.add("is-inview");
    },
    { threshold: 0.25 }
  );
  io.observe(wrapper);

  const cardsWrapper = wrapper.querySelector(".cards-wrapper");
  const carouselRoot = wrapper.querySelector("[data-carousel-root]");

  let fanCleanup = null;
  let desktopReflectCleanup = null;
  let carouselCleanup = null;
  let mode = null;

  const syncMode = () => {
    const w = window.innerWidth;
    const nextMode =
      w >= DESKTOP_HIDE_BREAKPOINT ? "hidden" : w <= MOBILE_BREAKPOINT ? "carousel" : "tablet";
    if (nextMode === mode) return;
    mode = nextMode;

    fanCleanup?.();
    fanCleanup = null;
    desktopReflectCleanup?.();
    desktopReflectCleanup = null;
    carouselCleanup?.();
    carouselCleanup = null;

    if (nextMode === "hidden") return;

    if (nextMode === "tablet") {
      desktopReflectCleanup = initReflectiveCards(cardsWrapper);
      fanCleanup = initDesktopFan(wrapper);
      return;
    }

    if (carouselRoot) {
      carouselCleanup = initServiceCarousel(carouselRoot, {
        maxWidth: 314,
        minWidth: 256,
        cardHeight: 408,
        autoplayDelay: 1800,
        loop: true,
        autoplay: true,
      });
    }
  };

  syncMode();
  window.addEventListener("resize", syncMode, { passive: true });

  return () => {
    io.disconnect();
    fanCleanup?.();
    desktopReflectCleanup?.();
    carouselCleanup?.();
    window.removeEventListener("resize", syncMode);
  };
}
