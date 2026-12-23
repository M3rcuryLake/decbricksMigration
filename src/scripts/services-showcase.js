/**
 * Scroll choreography for ServicesShowcase (section.big-img-section#services)
 * Entry over sticky "How we work" underlay -> triptych sweep + services tablet reveal -> hold.
 */

import { initTextIntro } from "./text-intro.js";

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function initServicesShowcase(section) {
  if (!section) return { refresh() {}, destroy() {} };

  const runway = section.querySelector(".scroll-anim-wrapper");
  const ground = section.querySelector(".big-img-ground");
  const introCol2 = section.querySelector(".experiment-wrapper .big-img-wrapper > .big-img-item._2");
  const introCol3 = section.querySelector(".experiment-wrapper .big-img-wrapper > .big-img-item._3");
  const sliderWrap = section.querySelector(".photo-slider-anim");
  const tablet = section.querySelector("[data-showcase-tablet]");
  const tabletHeading = tablet?.querySelector(".faqs-heading h2");
  const photoLogo = section.querySelector("[data-showcase-photo-logo]");
  let headingPlayed = false;
  let cleanupHeadingIntro = () => {};

  if (!runway || !sliderWrap) return { refresh() {}, destroy() {} };

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mobileMq = window.matchMedia("(max-width: 991px)");

  const T_RISE_END = 0.25;
  const T_SWEEP_END = 0.62;
  const T_TEXT_START = 0.54;
  const T_TEXT_END = 0.84;
  const T_LOGO_SHOW = 0.78;
  let rafId = 0;

  function setLogoVisible(visible) {
    if (!photoLogo) return;
    const next = visible ? "true" : "false";
    if (photoLogo.dataset.visible !== next) {
      photoLogo.dataset.visible = next;
    }
  }

  function render() {
    if (mobileMq.matches) return;

    if (reducedMotion) {
      if (ground) ground.style.opacity = "1";
      if (introCol2) introCol2.style.transform = "translate3d(0%, -100vh, 0px)";
      if (introCol3) introCol3.style.transform = "translate3d(0%, -100vh, 0px)";
      sliderWrap.style.transform = "translate3d(0%, 0vh, 0px)";
      if (tablet) {
        tablet.style.opacity = "1";
        tablet.style.transform = "translate3d(0px, 0px, 0px)";
        tablet.style.pointerEvents = "auto";
      }
      setLogoVisible(true);
      return;
    }

    const vh = window.innerHeight || 1;
    const rect = runway.getBoundingClientRect();
    const scrollable = Math.max(1, rect.height - vh);
    const scrolled = Math.min(scrollable, Math.max(0, -rect.top));
    const progress = clamp01(scrolled / scrollable);

    const entryFrac = (vh - rect.top) / vh;

    // Stage 1: staggered column entry — col 1 enters first, col 2 kicks in at 0.45, col 3 at 0.75
    if (rect.top > 0 || progress < T_RISE_END) {
      const col2P = easeOutCubic(clamp01((entryFrac - 0.45) / 0.8));
      const col3P = easeOutCubic(clamp01((entryFrac - 0.75) / 0.8));
      const col2Y = (1 - col2P) * 55;
      const col3Y = (1 - col3P) * 95;
      const groundOpacity = progress < 0.21 ? 0 : clamp01((progress - 0.21) / 0.04);

      if (ground) ground.style.opacity = groundOpacity.toFixed(3);
      if (introCol2) introCol2.style.transform = `translate3d(0%, ${col2Y.toFixed(3)}vh, 0px)`;
      if (introCol3) introCol3.style.transform = `translate3d(0%, ${col3Y.toFixed(3)}vh, 0px)`;
      sliderWrap.style.transform = "translate3d(-203%, 0vh, 0px)";
      if (tablet) {
        tablet.style.opacity = "0";
        tablet.style.transform = "translate3d(0px, 24px, 0px)";
        tablet.style.pointerEvents = "none";
      }
      setLogoVisible(false);
      return;
    }

    // Stage 2 (0.25 -> 0.62): col2 & col3 exit up, slider1 sweeps -203% -> 0%
    // Stage 2b (0.54 -> 0.84): once pic has cleared most of the left side, tablet fades & rises in slowly
    // Stage 3 (0.84 -> 1.00): hold steady for reading & clicking
    const sweepP = clamp01((progress - T_RISE_END) / (T_SWEEP_END - T_RISE_END));

    const col2ExitY = easeInOutCubic(clamp01(sweepP / 0.78)) * -100;
    const col3ExitY = easeInOutCubic(clamp01((sweepP - 0.1) / 0.78)) * -100;
    const sliderX = -203 * (1 - easeInOutCubic(sweepP));
    const tabletP = easeInOutCubic(clamp01((progress - T_TEXT_START) / (T_TEXT_END - T_TEXT_START)));
    const tabletY = (1 - tabletP) * 24;

    if (ground) ground.style.opacity = "1";
    if (introCol2) introCol2.style.transform = `translate3d(0%, ${col2ExitY.toFixed(3)}vh, 0px)`;
    if (introCol3) introCol3.style.transform = `translate3d(0%, ${col3ExitY.toFixed(3)}vh, 0px)`;
    sliderWrap.style.transform = `translate3d(${sliderX.toFixed(3)}%, 0vh, 0px)`;
    if (tablet) {
      tablet.style.opacity = tabletP.toFixed(3);
      tablet.style.transform = `translate3d(0px, ${tabletY.toFixed(2)}px, 0px)`;
      tablet.style.pointerEvents = tabletP > 0.35 ? "auto" : "none";
      if (!headingPlayed && tabletP > 0.15 && tabletHeading) {
        headingPlayed = true;
        cleanupHeadingIntro = initTextIntro(tabletHeading, 0);
      }
    }
    setLogoVisible(progress >= T_LOGO_SHOW);
  }

  function update() {
    rafId = 0;
    render();
  }

  function scheduleUpdate() {
    if (!rafId) rafId = window.requestAnimationFrame(update);
  }

  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", scheduleUpdate, { passive: true });

  update();

  return {
    refresh: update,
    destroy() {
      cleanupHeadingIntro();
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    },
  };
}
