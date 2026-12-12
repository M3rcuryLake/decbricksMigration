import { gsap } from "gsap";

/**
 * Exact FAQ accordion hover wipe (--anim + mix-blend-mode: difference)
 * and GSAP height expand/collapse.
 */
export function initFaqs(section) {
  if (!section) return () => {};

  const accordions = Array.from(section.querySelectorAll(".accordion"));
  const cleanups = [];

  for (const accordion of accordions) {
    if (accordion.dataset.accordionReady === "true") continue;
    accordion.dataset.accordionReady = "true";

    const items = Array.from(accordion.querySelectorAll("li"));

    const setHover = (li, entering) => {
      if (li.classList.contains("selected")) {
        li._accordionHoverActive = false;
        li.classList.remove("is-hovering");
        gsap.killTweensOf(li, "--anim");
        gsap.set(li, { "--anim": 0 });
        return;
      }

      li._accordionHoverActive = entering;
      if (entering) {
        li.classList.add("is-hovering");
        gsap.killTweensOf(li, "--anim");
        gsap.set(li, { "--accordion-origin": "100%" });
        gsap.to(li, {
          "--anim": 1,
          ease: "power2.out",
          duration: 0.2,
          onComplete: () => {
            if (!li._accordionHoverActive) leaveHover(li);
          },
        });
        return;
      }

      const currentAnim = Number.parseFloat(getComputedStyle(li).getPropertyValue("--anim")) || 0;
      if (currentAnim >= 0.98) leaveHover(li);
    };

    const leaveHover = (li) => {
      gsap.killTweensOf(li, "--anim");
      gsap.set(li, { "--accordion-origin": "0%" });
      gsap.to(li, {
        "--anim": 0,
        ease: "power2.inOut",
        duration: 0.1,
        onComplete: () => {
          if (!li._accordionHoverActive) li.classList.remove("is-hovering");
        },
      });
    };

    const openItem = (li) => {
      const content = li.querySelector(".accordion__content");
      const more = li.querySelector(".more");
      const trigger = li.querySelector(".faq-trigger");
      if (!content || !more) return;

      gsap.set(content, { height: "auto" });
      gsap.from(content, { height: 0, ease: "expo.out", duration: 0.5 });

      li.classList.add("active", "selected");
      li._accordionHoverActive = false;
      li.classList.remove("is-hovering");
      gsap.killTweensOf(li, "--anim");
      gsap.set(li, { "--anim": 0 });
      more.textContent = "–";
      trigger?.setAttribute("aria-expanded", "true");
      window.setTimeout(() => li.classList.remove("active"), 200);
    };

    const closeItem = (li) => {
      const content = li.querySelector(".accordion__content");
      const more = li.querySelector(".more");
      const trigger = li.querySelector(".faq-trigger");
      if (!content || !more) return;

      gsap.to(content, { height: 0, ease: "expo.out", duration: 0.5 });
      li.classList.remove("selected");
      more.textContent = "+";
      trigger?.setAttribute("aria-expanded", "false");
    };

    const closeOthers = () => {
      section.querySelectorAll(".accordion li").forEach((other) => {
        if (!other.classList.contains("active")) closeItem(other);
      });
    };

    for (const li of items) {
      const onEnter = () => setHover(li, true);
      const onLeave = () => setHover(li, false);
      const onClick = () => {
        if (li.classList.contains("selected")) {
          closeItem(li);
        } else {
          openItem(li);
        }
        closeOthers();
      };

      li.addEventListener("mouseenter", onEnter);
      li.addEventListener("mouseleave", onLeave);
      li.addEventListener("click", onClick);

      cleanups.push(() => {
        li.removeEventListener("mouseenter", onEnter);
        li.removeEventListener("mouseleave", onLeave);
        li.removeEventListener("click", onClick);
      });
    }
  }

  return () => cleanups.forEach((fn) => fn());
}
