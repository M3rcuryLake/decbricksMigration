import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const lerp = (a, b, n) => (1 - n) * a + n * b;
const mapRange = (x, a, b, c, d) => ((x - a) * (d - c)) / (b - a) + c;
const clamp = (num, min, max) => (num <= min ? min : num >= max ? max : num);
const expoOut = (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));

function getMousePos(e) {
  if (!e) return { x: 0, y: 0 };
  return {
    x: e.clientX || 0,
    y: e.clientY || 0,
  };
}

function splitLines(el) {
  if (!el) return [];
  const raw = el.dataset.rawText ?? el.textContent ?? "";
  el.dataset.rawText = raw;

  const trimmed = raw.trim();
  if (!trimmed) return [];

  const words = trimmed.split(/\s+/);
  if (words.length <= 1) {
    el.innerHTML = `<span class="line"><span class="line__inner">${trimmed}</span></span>`;
    el.removeAttribute("data-splitting");
    return Array.from(el.querySelectorAll(".line__inner"));
  }

  el.innerHTML = "";
  const wordSpans = words.map((word, idx) => {
    const span = document.createElement("span");
    span.style.display = "inline-block";
    span.textContent = word;
    el.appendChild(span);
    if (idx < words.length - 1) el.appendChild(document.createTextNode(" "));
    return span;
  });

  const lines = [];
  let currentTop = null;
  let bucket = [];

  for (const span of wordSpans) {
    const top = Math.round(span.getBoundingClientRect().top);
    if (currentTop === null || Math.abs(top - currentTop) <= 4) {
      currentTop = currentTop === null ? top : currentTop;
      bucket.push(span.textContent);
    } else {
      lines.push(bucket);
      currentTop = top;
      bucket = [span.textContent];
    }
  }
  if (bucket.length) lines.push(bucket);

  el.innerHTML = lines
    .map((lineWords) => `<span class="line"><span class="line__inner">${lineWords.join(" ")}</span></span>`)
    .join("");
  el.removeAttribute("data-splitting");
  return Array.from(el.querySelectorAll(".line__inner"));
}

function animateTween(durationMs, onUpdate, onComplete) {
  let rafId = 0;
  let cancelled = false;
  const start = performance.now();

  const tick = (now) => {
    if (cancelled) return;
    const progress = clamp((now - start) / durationMs, 0, 1);
    onUpdate(expoOut(progress));
    if (progress < 1) {
      rafId = requestAnimationFrame(tick);
    } else if (onComplete) {
      onComplete();
    }
  };

  rafId = requestAnimationFrame(tick);
  return () => {
    cancelled = true;
    if (rafId) cancelAnimationFrame(rafId);
  };
}

class HoverMenuItem {
  constructor(el, sharedState, mouseState) {
    this.el = el;
    this.sharedState = sharedState;
    this.mouseState = mouseState;
    this.requestId = null;
    this.firstRAFCycle = true;
    this.cancelTween = null;
    this.bounds = null;
    this.mouseArea = "up";
    this.innerScale = 0.6;
    this.innerOpacity = 0;
    this.imgScale = 1.4;

    this.layout();
    this.initEvents();
  }

  layout() {
    const existing = this.el.querySelector(".hover-reveal");
    if (existing) existing.remove();

    this.reveal = document.createElement("div");
    this.reveal.className = "hover-reveal";
    this.reveal.style.transformOrigin = "0% 0%";

    this.revealInner = document.createElement("div");
    this.revealInner.className = "hover-reveal__inner";

    this.revealImage = document.createElement("div");
    this.revealImage.className = "hover-reveal__img";
    this.revealImage.style.backgroundImage = `url(${this.el.dataset.img || ""})`;

    this.revealInner.appendChild(this.revealImage);
    this.reveal.appendChild(this.revealInner);
    this.el.appendChild(this.reveal);
  }

  calcBounds() {
    this.bounds = {
      el: this.el.getBoundingClientRect(),
      reveal: this.reveal.getBoundingClientRect(),
    };
  }

  getMouseArea() {
    return this.bounds.el.top + this.bounds.el.height / 2 <= window.innerHeight / 2 ? "up" : "down";
  }

  initEvents() {
    this.onMouseEnter = (e) => {
      if (e && (e.clientX || e.clientY)) {
        const pos = getMousePos(e);
        this.mouseState.current = pos;
        this.mouseState.last = pos;
      }
      this.showImage();
      this.firstRAFCycle = true;
      this.reveal.style.transformOrigin = "0% 50%";
      this.loopRender();
    };

    this.onMouseLeave = () => {
      this.stopRendering();
      this.hideImage();
    };

    this.el.addEventListener("mouseenter", this.onMouseEnter);
    this.el.addEventListener("mouseleave", this.onMouseLeave);
    this.el.addEventListener("click", this.onMouseLeave);
  }

  showImage() {
    this.cancelTween?.();
    this.reveal.style.opacity = "1";
    this.revealInner.style.opacity = "1";
    this.el.style.zIndex = "3";

    const fromInnerScale = 0.6;
    const fromImgScale = 1.4;
    this.cancelTween = animateTween(600, (t) => {
      this.innerScale = lerp(fromInnerScale, 1, t);
      this.innerOpacity = 1;
      this.imgScale = lerp(fromImgScale, 1, t);
      this.revealInner.style.transform = `scale(${this.innerScale})`;
      this.revealImage.style.transform = `scale(${this.imgScale})`;
    });
  }

  hideImage() {
    this.cancelTween?.();
    this.el.style.zIndex = "1";

    const fromInnerScale = this.innerScale;
    const fromInnerOpacity = this.innerOpacity;
    const fromImgScale = this.imgScale;

    this.cancelTween = animateTween(
      400,
      (t) => {
        this.innerScale = lerp(fromInnerScale, 0.6, t);
        this.innerOpacity = lerp(fromInnerOpacity, 0, t);
        this.imgScale = lerp(fromImgScale, 1.4, t);
        this.revealInner.style.transform = `scale(${this.innerScale})`;
        this.revealInner.style.opacity = `${this.innerOpacity}`;
        this.revealImage.style.transform = `scale(${this.imgScale})`;
      },
      () => {
        this.reveal.style.opacity = "0";
        this.el.style.zIndex = "";
      }
    );
  }

  loopRender() {
    if (!this.requestId) {
      this.requestId = requestAnimationFrame(() => this.render());
    }
  }

  stopRendering() {
    if (this.requestId) {
      cancelAnimationFrame(this.requestId);
      this.requestId = null;
    }
  }

  render() {
    this.requestId = null;
    if (this.firstRAFCycle) {
      this.calcBounds();
      this.mouseArea = this.getMouseArea();
    }

    const curr = this.mouseState.current;
    const prev = this.mouseState.last;
    const mouseDistanceX = clamp(Math.abs(prev.x - curr.x), 0, 100);
    const directionX = prev.x - curr.x;
    this.mouseState.last = { x: curr.x, y: curr.y };

    const props = this.sharedState;
    props.tx.current =
      (-window.innerWidth * 2) / 100 +
      (Math.abs(curr.x - this.bounds.el.left) - this.bounds.reveal.width / 2) / 5;
    props.ty.current = Math.abs(curr.y - this.bounds.el.top) - this.bounds.reveal.height / 2;

    if (this.firstRAFCycle) {
      props.rotation.current = 0;
      props.brightness.current = 1;
      props.tx.previous = props.tx.current;
      props.ty.previous = props.ty.current;
      props.rotation.previous = props.rotation.current;
      props.brightness.previous = props.brightness.current;
    } else {
      const targetRot =
        directionX < 0
          ? this.mouseArea === "up"
            ? 60
            : -60
          : this.mouseArea === "up"
            ? -60
            : 60;
      props.rotation.current = mapRange(mouseDistanceX, 0, 175, 0, targetRot);
      props.brightness.current = mapRange(mouseDistanceX, 0, 100, 1, 8);

      props.tx.previous = lerp(props.tx.previous, props.tx.current, props.tx.amt);
      props.ty.previous = lerp(props.ty.previous, props.ty.current, props.ty.amt);
      props.rotation.previous = lerp(props.rotation.previous, props.rotation.current, props.rotation.amt);
      props.brightness.previous = lerp(props.brightness.previous, props.brightness.current, props.brightness.amt);
    }

    this.reveal.style.transform = `translate3d(${props.tx.previous}px, ${props.ty.previous}px, 0) rotate(${props.rotation.previous}deg)`;
    this.reveal.style.filter = `brightness(${props.brightness.previous})`;

    this.firstRAFCycle = false;
    this.loopRender();
  }

  destroy() {
    this.el.removeEventListener("mouseenter", this.onMouseEnter);
    this.el.removeEventListener("mouseleave", this.onMouseLeave);
    this.el.removeEventListener("click", this.onMouseLeave);
    this.stopRendering();
    this.cancelTween?.();
    this.reveal?.remove();
  }
}

function splitWordsChars(el) {
  if (!el) return [];
  const raw = (el.textContent ?? "").trim();
  if (!raw) return [];
  const words = raw.split(/\s+/);
  el.innerHTML = words
    .map((word) => {
      const chars = Array.from(word)
        .map((ch) => `<span class="char">${ch}</span>`)
        .join("");
      return `<span class="word">${chars}</span>`;
    })
    .join(" ");
  el.classList.add("words", "chars", "splitting");
  return Array.from(el.querySelectorAll(".word"));
}

function initTitleRandom(section) {
  const targets = Array.from(section.querySelectorAll("[data-effect-title-random]"));
  if (!targets.length) return () => {};

  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  const ctx = gsap.context(() => {
    targets.forEach((el) => {
      const words = splitWordsChars(el);
      if (!words.length || reduced) return;
      const isSmall = el.getAttribute("data-small") === "true";
      words.forEach((w) => gsap.set(w.parentNode, { perspective: 1000 }));
      gsap.fromTo(
        words,
        { willChange: "opacity, transform", transformOrigin: "50% 100%", opacity: 0, z: -100 },
        {
          ease: "power4",
          opacity: 1,
          rotationX: 0,
          z: 0,
          stagger: { each: 0.03, from: "random" },
          scrollTrigger: {
            trigger: el,
            scroller: window,
            start: "top 95%",
            end: isSmall ? "top 72%" : "top 62%",
            scrub: true,
          },
        },
      );
    });
  }, section);

  return () => ctx.revert();
}

export function initJournal(section) {
  if (!section) return () => {};

  const stopTitleRandom = initTitleRandom(section);
  const list = section.querySelector(".journal__list");
  const items = Array.from(section.querySelectorAll(".menu__item"));
  const mouseState = {
    current: { x: 0, y: 0 },
    last: { x: 0, y: 0 },
  };
  const onWindowMove = (e) => {
    mouseState.current = getMousePos(e);
  };
  window.addEventListener("mousemove", onWindowMove, { passive: true });

  const sharedState = {
    tx: { previous: 0, current: 0, amt: 0.08 },
    ty: { previous: 0, current: 0, amt: 0.08 },
    rotation: { previous: 0, current: 0, amt: 0.08 },
    brightness: { previous: 1, current: 1, amt: 0.08 },
  };

  const menuInstances = items.map((item) => new HoverMenuItem(item, sharedState, mouseState));

  const runSplitAndReveal = () => {
    const lineInners = [];
    section.querySelectorAll("[data-splitting='lines'], [data-raw-text]").forEach((el) => {
      lineInners.push(...splitLines(el));
    });

    if (list) list.classList.add("is-ready");

    lineInners.forEach((inner, idx) => {
      inner.style.opacity = "1";
      inner.style.transform = "translateY(100%)";
      inner.style.transition = `transform 1s cubic-bezier(0.16, 1, 0.3, 1) ${idx * 0.03}s`;
    });

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        lineInners.forEach((inner) => {
          inner.style.transform = "translateY(0%)";
        });
      });
    });
  };

  let resizeTimer = null;
  const onResize = () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      section.querySelectorAll("[data-raw-text]").forEach((el) => splitLines(el));
    }, 150);
  };
  window.addEventListener("resize", onResize);

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(runSplitAndReveal);
  } else {
    runSplitAndReveal();
  }

  return () => {
    stopTitleRandom();
    window.removeEventListener("mousemove", onWindowMove);
    window.removeEventListener("resize", onResize);
    clearTimeout(resizeTimer);
    menuInstances.forEach((instance) => instance.destroy());
  };
}
