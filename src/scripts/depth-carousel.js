import gsap from "gsap";

const clamp = (v, min, max) => Math.min(Math.max(v, min), max);

/**
 * Vanilla JS + GSAP port of React Bits DepthCarousel-JS-CSS.
 * Accepts DOM elements (`elements`) so styled HTML cards render on the 3D rail.
 */
export function initDepthCarousel(root, options = {}) {
  if (!root) return () => {};

  const elements = options.elements || [];
  const count = elements.length;
  if (!count) return () => {};

  const cfg = {
    cardWidth: options.cardWidth ?? 300,
    cardHeight: options.cardHeight ?? 430,
    radius: options.radius ?? 12,
    tint: options.tint ?? "#05060a",
    depth: options.depth ?? 190,
    spread: options.spread ?? 64,
    tilt: options.tilt ?? 20,
    tiltDirection: options.tiltDirection ?? "right",
    perspective: options.perspective ?? 1400,
    visibleCards: options.visibleCards ?? 4,
    falloff: options.falloff ?? 0.2,
    blur: options.blur ?? 5,
    duration: options.duration ?? 700,
    ease: options.ease ?? "power3.out",
    autoplay: options.autoplay ?? false,
    autoplayDelay: options.autoplayDelay ?? 3200,
    loop: options.loop ?? true,
    showControls: options.showControls ?? true,
    showIndicators: options.showIndicators ?? true,
  };

  root.className = `depth-carousel ${options.className || ""}`.trim();
  root.style.setProperty("--dc-perspective", `${cfg.perspective}px`);
  root.setAttribute("role", "group");
  root.setAttribute("aria-roledescription", "carousel");
  root.setAttribute("aria-label", "Service cards depth carousel");
  root.tabIndex = 0;
  root.innerHTML = "";

  const stage = document.createElement("div");
  stage.className = "depth-carousel__stage";

  const cardEls = [];
  const overlayEls = [];
  const dotEls = [];

  elements.forEach((node, i) => {
    const cardWrap = document.createElement("div");
    cardWrap.className = "depth-carousel__card";
    cardWrap.style.width = `${cfg.cardWidth}px`;
    cardWrap.style.height = `${cfg.cardHeight}px`;
    cardWrap.style.borderRadius = `${cfg.radius}px`;
    cardWrap.setAttribute("aria-roledescription", "slide");
    cardWrap.setAttribute("aria-label", `${i + 1} of ${count}`);
    cardWrap.setAttribute("aria-hidden", i === 0 ? "false" : "true");

    cardWrap.appendChild(node);

    const tintEl = document.createElement("span");
    tintEl.className = "depth-carousel__tint";
    tintEl.style.background = cfg.tint;
    cardWrap.appendChild(tintEl);

    cardEls.push(cardWrap);
    overlayEls.push(tintEl);
    stage.appendChild(cardWrap);
  });

  root.appendChild(stage);

  let prevBtn = null;
  let nextBtn = null;
  if (cfg.showControls && count > 1) {
    const makeArrow = (dir) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `depth-carousel__arrow depth-carousel__arrow--${dir}`;
      btn.setAttribute("aria-label", dir === "prev" ? "Previous slide" : "Next slide");
      btn.innerHTML =
        dir === "prev"
          ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>'
          : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>';
      return btn;
    };
    prevBtn = makeArrow("prev");
    nextBtn = makeArrow("next");
    root.append(prevBtn, nextBtn);
  }

  if (cfg.showIndicators && count > 1) {
    const dotsWrap = document.createElement("div");
    dotsWrap.className = "depth-carousel__dots";
    for (let i = 0; i < count; i++) {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = `depth-carousel__dot${i === 0 ? " is-active" : ""}`;
      dot.setAttribute("aria-label", `Go to slide ${i + 1}`);
      dot.addEventListener("click", (e) => {
        e.stopPropagation();
        setFocus(i, true);
      });
      dotEls.push(dot);
      dotsWrap.appendChild(dot);
    }
    root.appendChild(dotsWrap);
  }

  let pos = 0;
  let focus = 0;
  let scale = 1;
  let tween = null;
  let drag = null;
  let wheelTimer = null;
  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;

  const layout = (p) => {
    const dir = cfg.tiltDirection === "left" ? -1 : 1;
    for (let i = 0; i < count; i++) {
      const el = cardEls[i];
      if (!el) continue;

      let d = i - p;
      if (cfg.loop && count > 1) {
        d = ((d % count) + count) % count;
        if (d > count / 2) d -= count;
      }

      const back = Math.max(0, d);
      const az = Math.abs(d);
      const shown = az <= cfg.visibleCards + 0.5;

      const tz = -cfg.depth * d;
      const tx = dir * cfg.spread * d;
      const ry = dir * cfg.tilt * clamp(d, 0, 1);

      let opacity = d < 0 ? Math.max(0, 1 + d) : 1;
      if (!shown) opacity = 0;

      const brightness = Math.max(0.15, 1 - back * cfg.falloff);
      const blurPx = cfg.blur > 0 ? Math.min(cfg.blur, (back / Math.max(1, cfg.visibleCards)) * cfg.blur) : 0;
      const zi = Math.round(2000 - d * 20);

      el.style.transform = `translate(-50%, -50%) scale(${scale}) translateX(${tx.toFixed(2)}px) translateZ(${tz.toFixed(2)}px) rotateY(${ry.toFixed(3)}deg)`;
      el.style.opacity = opacity.toFixed(3);
      el.style.filter = `brightness(${brightness.toFixed(3)}) blur(${blurPx.toFixed(2)}px)`;
      el.style.zIndex = String(zi);
      el.style.pointerEvents = shown && opacity > 0.05 ? "auto" : "none";

      const ov = overlayEls[i];
      if (ov) ov.style.opacity = clamp(back * cfg.falloff * 1.25, 0, 0.86).toFixed(3);
    }
  };

  const notify = (idx) => {
    cardEls.forEach((c, i) => c.setAttribute("aria-hidden", i === idx ? "false" : "true"));
    dotEls.forEach((d, i) => d.classList.toggle("is-active", i === idx));
    options.onChange?.(idx);
  };

  const tweenTo = (target, animate) => {
    tween?.kill();
    const proxy = { p: pos };
    const dur = animate && !reduced ? cfg.duration / 1000 : 0;
    tween = gsap.to(proxy, {
      p: target,
      duration: dur,
      ease: cfg.ease,
      onUpdate: () => {
        pos = proxy.p;
        layout(proxy.p);
      },
      onComplete: () => {
        pos = ((pos % count) + count) % count;
        layout(pos);
      },
    });
  };

  const setFocus = (rawIndex, animate = true) => {
    const idx = cfg.loop ? ((rawIndex % count) + count) % count : clamp(rawIndex, 0, count - 1);
    let delta = idx - pos;
    if (cfg.loop && count > 1) {
      delta = ((delta % count) + count) % count;
      if (delta > count / 2) delta -= count;
    }
    tweenTo(pos + delta, animate);
    if (idx !== focus) {
      focus = idx;
      notify(idx);
    }
  };

  const navigateBy = (step) => setFocus(focus + step, true);

  prevBtn?.addEventListener("click", (e) => {
    e.stopPropagation();
    navigateBy(-1);
  });
  nextBtn?.addEventListener("click", (e) => {
    e.stopPropagation();
    navigateBy(1);
  });

  cardEls.forEach((card, i) => {
    card.addEventListener("click", () => {
      if (drag?.moved) return;
      setFocus(i, true);
    });
  });

    const ro = new ResizeObserver((entries) => {
    const w = entries[0].contentRect.width;
    const h = entries[0].contentRect.height;
    const scaleW = w / (cfg.cardWidth + Math.abs(cfg.spread) * 0.8 + 12);
    const scaleH = (h - 56) / cfg.cardHeight;
    scale = clamp(Math.min(scaleW, scaleH), 0.55, 1.08);
    layout(pos);
  });
  ro.observe(root);

  const onWheel = (e) => {
    if (count < 2) return;
    const horizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY);
    if (!horizontal) return;
    e.preventDefault();
    tween?.kill();
    const delta = e.deltaMode === 1 ? e.deltaX * 24 : e.deltaX;
    pos += clamp(delta / (cfg.cardWidth * 0.9), -0.6, 0.6);
    layout(pos);
    if (wheelTimer) clearTimeout(wheelTimer);
    wheelTimer = setTimeout(() => setFocus(Math.round(pos), true), 130);
  };

  const onPointerDown = (e) => {
    if (count < 2 || e.target.closest("button")) return;
    tween?.kill();
    drag = {
      x: e.clientX,
      startPos: pos,
      lastX: e.clientX,
      lastT: performance.now(),
      v: 0,
      moved: false,
      id: e.pointerId,
    };
  };

  const onPointerMove = (e) => {
    if (!drag) return;
    const stepPx = Math.max(cfg.cardWidth * 0.55 * scale, 40);
    const dx = e.clientX - drag.x;
    if (!drag.moved && Math.abs(dx) > 4) {
      drag.moved = true;
      try {
        root.setPointerCapture(drag.id);
      } catch {}
    }
    if (!drag.moved) return;
    const now = performance.now();
    const dt = Math.max(now - drag.lastT, 1);
    drag.v = (e.clientX - drag.lastX) / dt;
    drag.lastX = e.clientX;
    drag.lastT = now;
    pos = drag.startPos - dx / stepPx;
    layout(pos);
  };

  const onPointerEnd = () => {
    if (!drag) return;
    const d = drag;
    drag = null;
    if (!d.moved) return;
    const stepPx = Math.max(cfg.cardWidth * 0.55 * scale, 40);
    const projected = pos - (d.v * 180) / stepPx;
    setFocus(Math.round(projected), true);
  };

  const onKeyDown = (e) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      navigateBy(-1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      navigateBy(1);
    }
  };

  root.addEventListener("wheel", onWheel, { passive: false });
  root.addEventListener("pointerdown", onPointerDown);
  root.addEventListener("pointermove", onPointerMove);
  root.addEventListener("pointerup", onPointerEnd);
  root.addEventListener("pointercancel", onPointerEnd);
  root.addEventListener("keydown", onKeyDown);

  layout(0);

  // Allow external scroll-runway to scrub cards with a dwell plateau on each card
  const setScrollProgress = (progress01) => {
    tween?.kill();
    const p = clamp(progress01, 0, 1);
    const zoneSize = 1 / count;
    const rawZone = Math.min(count - 1, Math.floor(p * count));
    const local = (p - rawZone * zoneSize) / zoneSize;
    const holdRatio = 0.55;

    let targetPos = rawZone;
    if (rawZone < count - 1 && local > holdRatio) {
      const t = clamp((local - holdRatio) / (1 - holdRatio), 0, 1);
      const eased = t * t * (3 - 2 * t);
      targetPos = rawZone + eased;
    }

    pos = targetPos;
    layout(pos);
    const nearestIdx = clamp(Math.round(targetPos), 0, count - 1);
    if (nearestIdx !== focus) {
      focus = nearestIdx;
      notify(nearestIdx);
    }
  };

  return {
    setScrollProgress,
    destroy: () => {
      tween?.kill();
      if (wheelTimer) clearTimeout(wheelTimer);
      ro.disconnect();
      root.removeEventListener("wheel", onWheel);
      root.removeEventListener("pointerdown", onPointerDown);
      root.removeEventListener("pointermove", onPointerMove);
      root.removeEventListener("pointerup", onPointerEnd);
      root.removeEventListener("pointercancel", onPointerEnd);
      root.removeEventListener("keydown", onKeyDown);
    },
  };
}
