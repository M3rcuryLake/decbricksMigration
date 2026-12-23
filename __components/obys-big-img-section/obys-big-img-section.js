/**
 * Exact scroll choreography for section.big-img-section (data-w-id="4fa4e2c2-c102-c29f-7653-a8656627dbf0")
 * Cloned from https://aim.obys.agency/
 *
 * Timeline across 1000vh runway (progress 0.0 -> 1.0):
 *   0.00 -> 0.16 : 3-column full-bleed triptych rises from 100vh -> 0vh
 *                  (photo-slider-anim at x=-203% + big-img-item._2 + big-img-item._3)
 *   0.16 -> 0.34 : big-img-item._2 & ._3 exit upward (0vh -> -100vh) while
 *                  photo-slider-anim sweeps horizontally left->right (-203% -> 0%),
 *                  Explore/Experiment headings slide up (120% -> 0%), and CTA/counter/list fade in
 *   0.34 -> 0.92 : 6-slide stacked vertical wipe (#big-photo-1 -> #big-photo-6)
 *                  synced to rolling 1—6 counter and [06] Featured list
 *   0.92 -> 1.00 : dark footer-trigger veil fades in (opacity 0 -> 1)
 */

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function initObysBigImgSection(section) {
  if (!section) return { destroy() {} };

  const runway = section.querySelector(".scroll-anim-wrapper");
  const introCol2 = section.querySelector(".experiment-wrapper .big-img-wrapper > .big-img-item._2");
  const introCol3 = section.querySelector(".experiment-wrapper .big-img-wrapper > .big-img-item._3");
  const sliderWrap = section.querySelector(".photo-slider-anim");
  const slides = Array.from(section.querySelectorAll(".photo-slider-anim .img-slider-item"));
  const slideImgs = slides.map((s) => s.querySelector(".big-scroll-img"));
  const heading1 = section.querySelector(".big-heading.big-img-anim._1");
  const heading2 = section.querySelector(".big-heading.big-img-anim._2");
  const ctaBtn = section.querySelector(".big-btn-wrapper");
  const rightWrap = section.querySelector(".experiment-right-wrapper");
  const bottomMeta = Array.from(section.querySelectorAll(".mobile-hide-wrapper.home"));
  const counterItems = Array.from(section.querySelectorAll(".counter-anim-scroll-wrapper .counter-item-wrapper"));
  const listItems = Array.from(section.querySelectorAll(".modernist-wrapper[data-slide-target]"));
  const footerVeil = section.querySelector(".big-img-bg.trigger-footer");

  if (!runway || !sliderWrap || slides.length === 0) return { destroy() {} };

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mobileMq = window.matchMedia("(max-width: 991px)");

  const T_RISE_END = 0.16;
  const T_SWEEP_END = 0.34;
  const T_SLIDES_END = 0.92;
  const totalSlides = slides.length;
  let activeIndex = 0;
  let rafId = 0;

  function setActiveSlide(idx) {
    const clamped = Math.max(0, Math.min(totalSlides - 1, idx));
    if (clamped === activeIndex) return;
    activeIndex = clamped;

    const shift = -(clamped * 1.15);
    counterItems.forEach((el) => {
      el.style.transform = `translate3d(0px, ${shift.toFixed(3)}em, 0px)`;
    });

    listItems.forEach((el, i) => {
      el.style.opacity = i === clamped ? "1" : "0.4";
      el.setAttribute("aria-current", i === clamped ? "true" : "false");
    });
  }

  function render(progress) {
    if (mobileMq.matches) return;

    if (reducedMotion) {
      if (introCol2) introCol2.style.transform = "translate3d(0%, -100vh, 0px)";
      if (introCol3) introCol3.style.transform = "translate3d(0%, -100vh, 0px)";
      sliderWrap.style.transform = "translate3d(0%, 0vh, 0px)";
      if (heading1) heading1.style.transform = "translate3d(0px, 0%, 0px)";
      if (heading2) heading2.style.transform = "translate3d(0px, 0%, 0px)";
      if (ctaBtn) ctaBtn.style.opacity = "1";
      if (rightWrap) rightWrap.style.opacity = "1";
      bottomMeta.forEach((el) => (el.style.opacity = "1"));
      const idx = Math.min(totalSlides - 1, Math.floor(progress * totalSlides));
      slides.forEach((slide, i) => {
        if (i === 0) return;
        slide.style.transform = i <= idx ? "translate3d(0px, -100vh, 0px)" : "translate3d(0px, 0vh, 0px)";
        if (slideImgs[i]) slideImgs[i].style.opacity = i <= idx ? "1" : "0";
      });
      if (footerVeil) footerVeil.style.opacity = "0";
      setActiveSlide(idx);
      return;
    }

    // Stage 1 (0.00 -> 0.16): 3-column triptych rises from 100vh -> 0vh
    const riseP = clamp01(progress / T_RISE_END);
    const col1Y = (1 - easeOutCubic(clamp01(riseP / 0.86))) * 100;
    const col2RiseY = (1 - easeOutCubic(clamp01((riseP - 0.08) / 0.86))) * 100;
    const col3RiseY = (1 - easeOutCubic(clamp01((riseP - 0.16) / 0.84))) * 100;

    // Stage 2 (0.16 -> 0.34): center & right exit up; left slider sweeps -203% -> 0%; text reveals
    const sweepP = clamp01((progress - T_RISE_END) / (T_SWEEP_END - T_RISE_END));
    const col2ExitY = easeInOutCubic(clamp01(sweepP / 0.78)) * -100;
    const col3ExitY = easeInOutCubic(clamp01((sweepP - 0.1) / 0.78)) * -100;
    const sliderX = -203 * (1 - easeInOutCubic(sweepP));

    if (introCol2) {
      const y2 = progress <= T_RISE_END ? col2RiseY : col2ExitY;
      introCol2.style.transform = `translate3d(0%, ${y2.toFixed(3)}vh, 0px)`;
    }
    if (introCol3) {
      const y3 = progress <= T_RISE_END ? col3RiseY : col3ExitY;
      introCol3.style.transform = `translate3d(0%, ${y3.toFixed(3)}vh, 0px)`;
    }

    sliderWrap.style.transform = `translate3d(${sliderX.toFixed(3)}%, ${col1Y.toFixed(3)}vh, 0px)`;

    // Headings & UI reveal during second half of Stage 2
    const h1P = easeOutCubic(clamp01((sweepP - 0.25) / 0.65));
    const h2P = easeOutCubic(clamp01((sweepP - 0.38) / 0.62));
    if (heading1) heading1.style.transform = `translate3d(0px, ${((1 - h1P) * 120).toFixed(2)}%, 0px)`;
    if (heading2) heading2.style.transform = `translate3d(0px, ${((1 - h2P) * 120).toFixed(2)}%, 0px)`;

    const uiFade = easeOutCubic(clamp01((sweepP - 0.42) / 0.58));
    if (ctaBtn) ctaBtn.style.opacity = uiFade.toFixed(3);
    if (rightWrap) rightWrap.style.opacity = uiFade.toFixed(3);
    bottomMeta.forEach((el) => {
      el.style.opacity = uiFade.toFixed(3);
    });

    // Stage 3 (0.34 -> 0.92): 6-slide vertical wipes
    const slidesP = clamp01((progress - T_SWEEP_END) / (T_SLIDES_END - T_SWEEP_END));
    const transitions = Math.max(1, totalSlides - 1);
    const exactSlide = slidesP * transitions;

    for (let i = 1; i < totalSlides; i += 1) {
      const t = clamp01(exactSlide - (i - 1));
      const eased = easeInOutCubic(t);
      slides[i].style.transform = `translate3d(0px, ${(-eased * 100).toFixed(3)}vh, 0px)`;
      if (slideImgs[i]) {
        const imgOpacity = clamp01((t - 0.14) / 0.55);
        const scale = 1.08 - eased * 0.08;
        slideImgs[i].style.opacity = imgOpacity.toFixed(3);
        slideImgs[i].style.transform = `scale(${scale.toFixed(4)})`;
      }
    }

    setActiveSlide(Math.round(exactSlide));

    // Stage 4 (0.92 -> 1.00): dark footer transition veil
    if (footerVeil) {
      const veilP = easeOutCubic(clamp01((progress - T_SLIDES_END) / (1 - T_SLIDES_END)));
      footerVeil.style.opacity = veilP.toFixed(3);
    }
  }

  function update() {
    rafId = 0;
    const rect = runway.getBoundingClientRect();
    const scrollable = Math.max(1, rect.height - window.innerHeight);
    const scrolled = Math.min(scrollable, Math.max(0, -rect.top));
    render(clamp01(scrolled / scrollable));
  }

  function scheduleUpdate() {
    if (!rafId) rafId = window.requestAnimationFrame(update);
  }

  // Click any item in [06] Featured list to scroll straight to that slide
  const clickCleanups = listItems.map((el, idx) => {
    const onClick = () => {
      const rect = runway.getBoundingClientRect();
      const runwayTop = window.scrollY + rect.top;
      const scrollable = Math.max(1, rect.height - window.innerHeight);
      const transitions = Math.max(1, totalSlides - 1);
      const targetProgress =
        T_SWEEP_END + (idx / transitions) * (T_SLIDES_END - T_SWEEP_END);
      window.scrollTo({
        top: runwayTop + targetProgress * scrollable,
        behavior: reducedMotion ? "auto" : "smooth",
      });
    };
    el.addEventListener("click", onClick);
    return () => el.removeEventListener("click", onClick);
  });

  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", scheduleUpdate, { passive: true });

  // Set initial active list item & render frame 0
  listItems.forEach((el, i) => {
    el.style.opacity = i === 0 ? "1" : "0.4";
  });
  update();

  return {
    refresh: update,
    destroy() {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      clickCleanups.forEach((fn) => fn());
    },
  };
}
