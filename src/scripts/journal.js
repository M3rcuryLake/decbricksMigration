import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { initTextIntro } from "./text-intro.js";

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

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

function formatFiledDate(isoDate) {
  if (!isoDate) return "Date not filed";
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return "Date not filed";
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "2-digit",
  }).format(parsed);
}

function initJournalDrawer(section) {
  const dataScript = section.querySelector("[data-journal-posts]");
  const drawer = section.querySelector("[data-journal-drawer]");
  if (!dataScript || !drawer) return { destroy: () => {}, onResize: () => {} };

  let posts = [];
  try {
    posts = JSON.parse(dataScript.textContent || "[]");
  } catch {
    return { destroy: () => {}, onResize: () => {} };
  }
  if (!posts.length) return { destroy: () => {}, onResize: () => {} };

  // Portal to document.body so fixed positioning sits above section stacking contexts and overflow:clip
  if (drawer.parentElement !== document.body) {
    document.body.appendChild(drawer);
  }

  const scrollEl = drawer.querySelector("[data-drawer-scroll]");
  const contentEl = drawer.querySelector("[data-drawer-content]");
  const currentPanel = drawer.querySelector("[data-drawer-current-panel]");
  const articleSlot = drawer.querySelector("[data-drawer-article-slot]");
  const nextPanel = drawer.querySelector("[data-drawer-next-panel]");
  const nextBar = drawer.querySelector("[data-drawer-next-bar]");
  const nextInner = drawer.querySelector("[data-drawer-next-inner]");
  const closeCurrentBtn = drawer.querySelector(".journalDrawer__close--current");
  const closeButtons = Array.from(drawer.querySelectorAll("[data-drawer-close]"));

  const docNumber = drawer.querySelector("[data-doc-number]");
  const docSubject = drawer.querySelector("[data-doc-subject]");
  const docAuthor = drawer.querySelector("[data-doc-author]");
  const docDate = drawer.querySelector("[data-doc-date]");
  const docClass = drawer.querySelector("[data-doc-classification]");
  const docTitle = drawer.querySelector("[data-doc-title]");
  const docExcerpt = drawer.querySelector("[data-doc-excerpt]");
  const docBody = drawer.querySelector("[data-doc-body]");
  const docHeader = drawer.querySelector(".journalArticle__documentHeader");

  const nextImg = drawer.querySelector("[data-next-img]");
  const nextTitle = drawer.querySelector("[data-next-title]");
  const nextExcerpt = drawer.querySelector("[data-next-excerpt]");

  const reducedMotion = () => window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

  let isOpen = false;
  let isTransitioning = false;
  let currentSlug = posts[0].slug;
  let closeTimer = null;
  let lastFocused = null;
  let stopTitleIntro = null;
  const initialPathname = window.location.pathname;
  let returnUrl = initialPathname.startsWith("/journal/")
    ? "/"
    : `${initialPathname}${window.location.search}${window.location.hash}`;

  const getSlugFromPath = (pathname) => {
    const match = pathname.match(/^\/journal\/([^/]+)\/?$/);
    return match ? decodeURIComponent(match[1]) : null;
  };

  const syncUrl = (nextPath) => {
    if (window.location.pathname === nextPath) return;
    window.history.pushState({ journalPath: nextPath }, "", nextPath);
  };

  const getNextPost = (slug) => {
    const idx = posts.findIndex((p) => p.slug === slug);
    return idx < 0 ? posts[0] : posts[(idx + 1) % posts.length];
  };

  const renderPost = (slug) => {
    const post = posts.find((p) => p.slug === slug) || posts[0];
    const nextPost = getNextPost(post.slug);
    currentSlug = post.slug;

    drawer.setAttribute("aria-label", post.title);
    if (docNumber) docNumber.textContent = post.number;
    if (docSubject) docSubject.textContent = post.subject;
    if (docAuthor) docAuthor.textContent = post.author;
    if (docDate) docDate.textContent = formatFiledDate(post.date);
    if (docClass) docClass.textContent = post.classification;
    if (docBody) docBody.innerHTML = post.bodyHtml;

    if (docTitle) {
      stopTitleIntro?.();
      stopTitleIntro = null;
      delete docTitle._btgLines;
      docTitle.textContent = post.title;
      docTitle.style.visibility = "hidden";
    }
    if (docExcerpt) {
      docExcerpt.dataset.rawText = post.excerpt;
      splitLines(docExcerpt);
    }

    if (nextImg) {
      nextImg.src = nextPost.thumb;
      nextImg.alt = nextPost.title;
    }
    if (nextTitle) nextTitle.textContent = nextPost.title;
    if (nextExcerpt) nextExcerpt.textContent = nextPost.excerpt;

    return { post, nextPost };
  };

  const animateArticleReveal = () => {
    if (reducedMotion()) {
      gsap.set([docHeader, docBody, articleSlot], { clearProps: "opacity,transform" });
      if (docTitle) docTitle.style.visibility = "visible";
      docBody?.classList.add("is-visible");
      return;
    }

    if (docTitle) {
      stopTitleIntro?.();
      stopTitleIntro = initTextIntro(docTitle, 0.05);
    }

    const lineInners = Array.from(drawer.querySelectorAll(".journalArticle__article > p.lead .line__inner"));

    const tl = gsap.timeline();
    if (docHeader) {
      tl.fromTo(docHeader, { opacity: 0 }, { opacity: 1, duration: 0.8, ease: "power2.out", overwrite: "auto" }, 0);
    }
    if (lineInners.length) {
      gsap.set(lineInners, { opacity: 0 });
      tl.fromTo(
        lineInners,
        { yPercent: 100, opacity: 0 },
        { yPercent: 0, opacity: 1, ease: "expo.out", duration: 1, stagger: 0.05, overwrite: "auto" },
        0,
      );
    }
    if (docBody) {
      docBody.classList.add("is-visible");
      tl.fromTo(docBody, { opacity: 0 }, { opacity: 1, duration: 0.7, ease: "power1.out", overwrite: "auto" }, 0.25);
    }
  };

  const openDrawer = (slug, triggerEl, { pushHistory = true } = {}) => {
    if (isTransitioning) return;
    clearTimeout(closeTimer);
    lastFocused = triggerEl || document.activeElement;
    isOpen = true;

    if (!window.location.pathname.startsWith("/journal/")) {
      returnUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    }

    drawer.hidden = false;
    drawer.setAttribute("aria-hidden", "false");
    document.body.classList.add("journal-drawer-open");
    window.__lenis?.stop?.();

    if (scrollEl) scrollEl.scrollTop = 0;
    renderPost(slug);
    if (pushHistory) {
      syncUrl(`/journal/${currentSlug}`);
    }

    requestAnimationFrame(() => {
      drawer.classList.add("is-open");
      closeCurrentBtn?.classList.add("is-revealing");
      animateArticleReveal();
      closeCurrentBtn?.focus?.({ preventScroll: true });
    });
  };

  const closeDrawer = ({ pushHistory = true } = {}) => {
    if (!isOpen || isTransitioning) return;
    isOpen = false;
    drawer.classList.remove("is-open");
    closeCurrentBtn?.classList.remove("is-revealing");
    if (pushHistory && window.location.pathname.startsWith("/journal/")) {
      syncUrl(returnUrl || "/");
    }

    const finishClose = () => {
      if (isOpen) return;
      drawer.hidden = true;
      drawer.setAttribute("aria-hidden", "true");
      document.body.classList.remove("journal-drawer-open");
      window.__lenis?.start?.();
      lastFocused?.focus?.({ preventScroll: true });
    };

    if (reducedMotion()) {
      finishClose();
    } else {
      closeTimer = setTimeout(finishClose, 700);
    }
  };

  const openNextArticle = async () => {
    if (!isOpen || isTransitioning || !scrollEl || !currentPanel || !nextPanel) return;
    const nextPost = getNextPost(currentSlug);
    isTransitioning = true;
    contentEl?.classList.add("is-transitioning");
    nextPanel.classList.add("is-incoming");
    closeCurrentBtn?.classList.remove("is-revealing");

    const marginTop = Number.parseFloat(window.getComputedStyle(nextPanel).marginTop) || 0;
    const targetScroll = currentPanel.offsetHeight + marginTop;

    if (!reducedMotion()) {
      const state = { top: scrollEl.scrollTop };
      await Promise.all([
        new Promise((resolve) => {
          gsap.to(state, {
            top: targetScroll,
            duration: 0.85,
            ease: "expo.inOut",
            overwrite: true,
            onUpdate: () => {
              scrollEl.scrollTop = state.top;
            },
            onComplete: resolve,
          });
        }),
        nextInner
          ? new Promise((resolve) => {
              gsap.to(nextInner, { opacity: 0, duration: 0.85, ease: "expo.inOut", onComplete: resolve });
            })
          : Promise.resolve(),
      ]);
    }

    nextBar?.classList.add("is-visible");
    if (articleSlot) gsap.set(articleSlot, { opacity: 0 });
    renderPost(nextPost.slug);
    syncUrl(`/journal/${nextPost.slug}`);
    scrollEl.scrollTop = 0;

    contentEl?.classList.remove("is-transitioning");
    nextPanel.classList.remove("is-incoming");
    nextBar?.classList.remove("is-visible");
    if (nextInner) gsap.set(nextInner, { clearProps: "opacity" });
    closeCurrentBtn?.classList.add("is-revealing");

    if (articleSlot) {
      if (reducedMotion()) {
        gsap.set(articleSlot, { clearProps: "opacity" });
      } else {
        gsap.to(articleSlot, {
          opacity: 1,
          duration: 0.35,
          ease: "power1.out",
          clearProps: "opacity",
        });
      }
    }
    animateArticleReveal();
    isTransitioning = false;
  };

  const list = section.querySelector(".journal__list");
  const onListClick = (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    const item = e.target.closest?.(".journal__list--item");
    if (!item) return;
    e.preventDefault();
    const slug = item.dataset.slug || item.querySelector("[data-slug]")?.dataset.slug;
    openDrawer(slug, item.querySelector("a") || item);
  };
  list?.addEventListener("click", onListClick);

  const onCloseClick = (e) => {
    e.stopPropagation();
    closeDrawer();
  };
  closeButtons.forEach((btn) => btn.addEventListener("click", onCloseClick));

  const onScrollClick = (e) => {
    if (!e.target.closest?.(".journalDrawer__panel")) {
      closeDrawer();
    }
  };
  scrollEl?.addEventListener("click", onScrollClick);

  const onNextClick = (e) => {
    e.stopPropagation();
    openNextArticle();
  };
  const onNextKeydown = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openNextArticle();
    }
  };
  nextPanel?.addEventListener("click", onNextClick);
  nextPanel?.addEventListener("keydown", onNextKeydown);

  const onKeyDown = (e) => {
    if (e.key === "Escape" && isOpen) {
      closeDrawer();
    }
  };
  window.addEventListener("keydown", onKeyDown);

  const onPopState = () => {
    const slug = getSlugFromPath(window.location.pathname);
    if (slug && posts.some((p) => p.slug === slug)) {
      if (!isOpen) {
        openDrawer(slug, null, { pushHistory: false });
      } else if (currentSlug !== slug) {
        renderPost(slug);
        if (scrollEl) scrollEl.scrollTop = 0;
        animateArticleReveal();
      }
    } else if (isOpen) {
      closeDrawer({ pushHistory: false });
    }
  };
  window.addEventListener("popstate", onPopState);

  const initialSlug = section.dataset.initialSlug || getSlugFromPath(window.location.pathname);
  if (initialSlug && posts.some((p) => p.slug === initialSlug)) {
    openDrawer(initialSlug, null, { pushHistory: false });
  }

  return {
    onResize: () => {
      if (!isOpen) return;
      if (docExcerpt) splitLines(docExcerpt);
    },
    destroy: () => {
      stopTitleIntro?.();
      stopTitleIntro = null;
      clearTimeout(closeTimer);
      list?.removeEventListener("click", onListClick);
      closeButtons.forEach((btn) => btn.removeEventListener("click", onCloseClick));
      scrollEl?.removeEventListener("click", onScrollClick);
      nextPanel?.removeEventListener("click", onNextClick);
      nextPanel?.removeEventListener("keydown", onNextKeydown);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("popstate", onPopState);
      document.body.classList.remove("journal-drawer-open");
      if (drawer.parentElement === document.body) {
        drawer.remove();
      }
    },
  };
}

export function initJournal(section) {
  if (!section) return () => {};

  const stopTitleRandom = initTitleRandom(section);
  const list = section.querySelector(".journal__list");
  const items = Array.from(section.querySelectorAll(".journal__list .menu__item"));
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
  const drawerController = initJournalDrawer(section);

  const runSplitAndReveal = () => {
    const lineInners = [];
    section.querySelectorAll(".journal__list [data-splitting='lines'], .journal__list [data-raw-text]").forEach((el) => {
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
  let lastResizeWidth = window.innerWidth;
  const onResize = () => {
    const nextWidth = window.innerWidth;
    if (nextWidth === lastResizeWidth) return;
    lastResizeWidth = nextWidth;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      section.querySelectorAll(".journal__list [data-raw-text]").forEach((el) => splitLines(el));
      drawerController.onResize();
    }, 150);
  };
  window.addEventListener("resize", onResize, { passive: true });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(runSplitAndReveal);
  } else {
    runSplitAndReveal();
  }

  return () => {
    stopTitleRandom();
    drawerController.destroy();
    window.removeEventListener("mousemove", onWindowMove);
    window.removeEventListener("resize", onResize);
    clearTimeout(resizeTimer);
    menuInstances.forEach((instance) => instance.destroy());
  };
}
