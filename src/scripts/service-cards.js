import { initDepthCarousel } from "./depth-carousel.js";
import { initReflectiveCards } from "./reflective-card.js";

const MOBILE_BREAKPOINT = 768;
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
  const carouselEl = wrapper.querySelector("[data-service-carousel]");
  const runway = wrapper.closest(".showcase-scroll-runway");

  let fanCleanup = null;
  let desktopReflectCleanup = null;
  let carouselApi = null;
  let carouselReflectCleanup = null;
  let mode = null;
  let scrollRaf = 0;

  const syncScrollToCarousel = () => {
    scrollRaf = 0;
    if (!carouselApi || !runway || window.innerWidth > MOBILE_BREAKPOINT) return;
    const rect = runway.getBoundingClientRect();
    const travel = rect.height - window.innerHeight;
    if (travel <= 20) return;
    const progress = Math.min(1, Math.max(0, -rect.top / travel));
    carouselApi.setScrollProgress(progress);
  };

  const onScroll = () => {
    if (!scrollRaf && carouselApi && window.innerWidth <= MOBILE_BREAKPOINT) {
      scrollRaf = requestAnimationFrame(syncScrollToCarousel);
    }
  };

  const syncMode = () => {
    const isMobile = window.innerWidth <= MOBILE_BREAKPOINT;
    const nextMode = isMobile ? "carousel" : "desktop";
    if (nextMode === mode) return;
    mode = nextMode;

    fanCleanup?.();
    fanCleanup = null;
    desktopReflectCleanup?.();
    desktopReflectCleanup = null;
    carouselReflectCleanup?.();
    carouselReflectCleanup = null;
    carouselApi?.destroy?.();
    carouselApi = null;

    if (!isMobile) {
      desktopReflectCleanup = initReflectiveCards(cardsWrapper);
      fanCleanup = initDesktopFan(wrapper);
      return;
    }

    if (carouselEl && cardsWrapper) {
      const clonedCards = [...cardsWrapper.querySelectorAll(".reflective-card")].map((card) => {
        const clone = card.cloneNode(true);
        delete clone.dataset.rcMounted;
        clone.style.transform = "";
        clone.style.zIndex = "";
        return clone;
      });
      if (clonedCards.length) {
        const cardW = window.innerWidth <= 400 ? 310 : 324;
        const cardH = window.innerWidth <= 400 ? 430 : 454;
        carouselApi = initDepthCarousel(carouselEl, {
          elements: clonedCards,
          cardWidth: cardW,
          cardHeight: cardH,
          radius: 22,
          tint: "#0b0b0e",
          depth: 180,
          spread: 26,
          tilt: 16,
          tiltDirection: "right",
          visibleCards: 4,
          falloff: 0.2,
          blur: 5,
          loop: false,
          showControls: true,
          showIndicators: true,
        });
        carouselReflectCleanup = initReflectiveCards(carouselEl);
        syncScrollToCarousel();
      }
    }
  };

  syncMode();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", syncMode, { passive: true });

  return () => {
    if (scrollRaf) cancelAnimationFrame(scrollRaf);
    io.disconnect();
    fanCleanup?.();
    desktopReflectCleanup?.();
    carouselReflectCleanup?.();
    carouselApi?.destroy?.();
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", syncMode);
  };
}
