const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

function getColumnCount(maxCols = 3) {
  const vw = window.innerWidth;
  if (vw >= 1200) return maxCols;
  if (vw >= 810) return Math.min(2, maxCols);
  return 1;
}

function packItems(items, width, cols, gap, heightsMap) {
  const colW = (width - gap * (cols - 1)) / cols;
  const colHeights = new Array(cols).fill(0);
  const tiles = [];

  for (const el of items) {
    let col = 0;
    let minY = Infinity;
    for (let c = 0; c < cols; c++) {
      if (colHeights[c] < minY - 0.5) {
        minY = colHeights[c];
        col = c;
      }
    }
    const h = heightsMap.get(el) || el.offsetHeight || 160;
    const x = Math.round(col * (colW + gap));
    const y = Math.round(minY);
    colHeights[col] = minY + h + gap;
    tiles.push({ el, x, y, w: colW, h });
  }

  const maxH = Math.max(0, Math.max(...colHeights) - gap);
  return { tiles, colW, height: maxH };
}

function slotsFor(others, dragged, width, cols, gap, heightsMap) {
  const colW = (width - gap * (cols - 1)) / cols;
  const colHeights = new Array(cols).fill(0);
  const slots = [];
  const dh = heightsMap.get(dragged) || dragged.offsetHeight || 160;

  const nextPos = (h, commit) => {
    let col = 0;
    let minY = Infinity;
    for (let c = 0; c < cols; c++) {
      if (colHeights[c] < minY - 0.5) {
        minY = colHeights[c];
        col = c;
      }
    }
    if (commit) colHeights[col] = minY + h + gap;
    return { x: Math.round(col * (colW + gap)) + colW / 2, y: Math.round(minY) + h / 2 };
  };

  for (let i = 0; i <= others.length; i++) {
    slots.push(nextPos(dh, false));
    if (i < others.length) {
      const oh = heightsMap.get(others[i]) || others[i].offsetHeight || 160;
      nextPos(oh, true);
    }
  }
  return slots;
}

export function initMasonry(root, options = {}) {
  if (!root || root.dataset.masonryReady === "true") return { relayout: () => {}, destroy: () => {} };
  root.dataset.masonryReady = "true";

  const gap = options.gap ?? 16;
  const maxCols = Math.max(1, options.maxCols ?? 3);
  const duration = Math.max(0.05, options.duration ?? 0.62);
  const stagger = Math.max(0, options.stagger ?? 0.045);
  const bounce = clamp(options.bounce ?? 0.16, 0, 0.9);
  const blurToFocus = options.blurToFocus ?? true;
  const hoverEffect = options.hoverEffect ?? "tilt";
  const draggable = options.draggable ?? true;
  const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;

  root.dataset.hover = hoverEffect;

  const allItems = Array.from(root.querySelectorAll("[data-masonry-item]"));
  const order = [...allItems];
  const springs = new Map();
  const heightsMap = new Map();
  const pendingReveal = new Set();

  let engineRaf = 0;
  let flushRaf = 0;
  let lastNow = 0;
  let activeWidth = 0;
  let activeCols = 0;
  let drag = null;

  const isHidden = (el) => getComputedStyle(el).display === "none";

  const paint = (el, s) => {
    el.style.transform = `translate3d(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px, 0) scale(${s.s.toFixed(4)})`;
    if (s.reveal < 1) {
      const eased = 1 - Math.pow(1 - Math.max(0, s.reveal), 3);
      el.style.opacity = String(eased.toFixed(3));
      el.style.filter = s.blur ? `blur(${((1 - eased) * 10).toFixed(2)}px)` : "";
    } else if (el.style.opacity !== "") {
      el.style.opacity = "";
      el.style.filter = "";
    }
  };

  const frame = (now) => {
    engineRaf = 0;
    const elapsed = clamp((now - lastNow) / 1000, 0, 1 / 20);
    lastNow = now;
    const omega = (Math.PI * 2) / duration;
    const zeta = clamp(1 - bounce, 0.1, 1);
    const steps = Math.max(1, Math.ceil(elapsed / (1 / 240)));
    const dt = elapsed / steps;
    let active = false;

    springs.forEach((s, el) => {
      if (!s.shown) return;
      if (s.dragging) {
        paint(el, s);
        return;
      }
      if (now < s.start) {
        active = true;
        return;
      }
      for (let i = 0; i < steps; i++) {
        s.vx += (-omega * omega * (s.x - s.tx) - 2 * zeta * omega * s.vx) * dt;
        s.vy += (-omega * omega * (s.y - s.ty) - 2 * zeta * omega * s.vy) * dt;
        s.vs += (-omega * omega * (s.s - 1) - 2 * zeta * omega * s.vs) * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.s += s.vs * dt;
      }
      const resting =
        Math.abs(s.x - s.tx) < 0.05 &&
        Math.abs(s.y - s.ty) < 0.05 &&
        Math.abs(s.s - 1) < 0.0005 &&
        Math.abs(s.vx) + Math.abs(s.vy) < 0.05 &&
        Math.abs(s.vs) < 0.001;

      if (resting) {
        s.x = s.tx;
        s.y = s.ty;
        s.s = 1;
        s.vx = s.vy = s.vs = 0;
        if (s.reveal >= 1 && el.style.willChange) el.style.willChange = "";
      } else {
        if (!el.style.willChange) el.style.willChange = "transform";
        active = true;
      }

      if (s.reveal < 1) {
        s.reveal = clamp((now - s.start) / (duration * 1000), 0, 1);
        if (s.reveal < 1) {
          if (!el.style.willChange) el.style.willChange = "transform";
          active = true;
        }
      }
      paint(el, s);
    });

    if (active) engineRaf = requestAnimationFrame(frame);
  };

  const kick = () => {
    if (engineRaf) return;
    lastNow = performance.now();
    engineRaf = requestAnimationFrame(frame);
  };

  const flushReveals = () => {
    flushRaf = 0;
    const batch = [];
    pendingReveal.forEach((el) => {
      const s = springs.get(el);
      if (s && !s.shown) batch.push({ el, s });
    });
    pendingReveal.clear();
    if (!batch.length) return;

    batch.sort((a, b) => a.s.ty - b.s.ty || a.s.tx - b.s.tx);
    const now = performance.now();

    batch.forEach(({ el, s }, rank) => {
      s.shown = true;
      s.blur = blurToFocus && !reducedMotion;
      if (reducedMotion) {
        s.x = s.tx;
        s.y = s.ty;
        s.s = 1;
        s.reveal = 1;
        s.start = now;
        paint(el, s);
        return;
      }
      const distance = 56 + Math.min(s.h, 280) * 0.28;
      s.x = s.tx;
      s.y = s.ty + distance;
      s.s = 0.96;
      s.vx = s.vy = s.vs = 0;
      s.reveal = 0;
      s.start = now + rank * stagger * 1000;
      paint(el, s);
    });

    kick();
  };

  const requestReveal = (el) => {
    const s = springs.get(el);
    if (!s || s.shown) return;
    pendingReveal.add(el);
    if (!flushRaf) flushRaf = requestAnimationFrame(flushReveals);
  };

  const relayout = () => {
    const width = Math.round(root.getBoundingClientRect().width);
    if (!width) return;
    const cols = getColumnCount(maxCols);
    activeWidth = width;
    activeCols = cols;
    const colW = (width - gap * (cols - 1)) / cols;

    const visibleItems = order.filter((el) => !isHidden(el));

    // Measure text heights cleanly at target column width
    for (const el of visibleItems) {
      el.style.width = `${colW}px`;
    }
    for (const el of visibleItems) {
      heightsMap.set(el, el.offsetHeight);
    }

    const packed = packItems(visibleItems, width, cols, gap, heightsMap);
    root.style.height = `${packed.height}px`;

    for (const tile of packed.tiles) {
      let s = springs.get(tile.el);
      if (!s) {
        s = {
          x: tile.x,
          y: tile.y,
          s: 1,
          vx: 0,
          vy: 0,
          vs: 0,
          tx: tile.x,
          ty: tile.y,
          w: tile.w,
          h: tile.h,
          shown: false,
          dragging: false,
          blur: false,
          reveal: 0,
          start: 0,
        };
        springs.set(tile.el, s);
        if (!reducedMotion) {
          tile.el.style.opacity = "0";
          tile.el.style.transform = `translate3d(${tile.x}px, ${tile.y}px, 0)`;
        }
      } else if (s.shown && Math.abs(s.w - tile.w) > 0.5 && !reducedMotion) {
        s.s *= s.w / tile.w;
      }
      s.tx = tile.x;
      s.ty = tile.y;
      s.w = tile.w;
      s.h = tile.h;
      if (!s.shown) {
        s.x = tile.x;
        s.y = tile.y;
        tile.el.style.transform = `translate3d(${tile.x}px, ${tile.y}px, 0)`;
      } else if (reducedMotion && !s.dragging) {
        s.x = tile.x;
        s.y = tile.y;
        s.s = 1;
        s.reveal = 1;
        paint(tile.el, s);
      }
    }

    kick();
  };

  // Hover 3D tilt (React Bits onTilt) + drag reorder
  const cardListeners = [];
  for (const item of allItems) {
    const card = item.querySelector(".masonry__card");
    if (!card) continue;

    const onMove = (e) => {
      if (hoverEffect !== "tilt" || drag?.active) return;
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      card.style.setProperty("--masonry-tilt-x", `${(-py * 7).toFixed(2)}deg`);
      card.style.setProperty("--masonry-tilt-y", `${(px * 7).toFixed(2)}deg`);
    };

    const onLeave = () => {
      card.style.removeProperty("--masonry-tilt-x");
      card.style.removeProperty("--masonry-tilt-y");
    };

    const onDown = (e) => {
      if (!draggable || e.button !== 0 || e.pointerType === "touch") return;
      if (e.target.closest("a, button")) return;
      const s = springs.get(item);
      if (!s || !s.shown) return;
      const rr = root.getBoundingClientRect();
      drag = {
        el: item,
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        offsetX: e.clientX - rr.left - s.x,
        offsetY: e.clientY - rr.top - s.y,
        active: false,
      };
      window.addEventListener("pointermove", moveDrag);
      window.addEventListener("pointerup", finishDrag);
      window.addEventListener("pointercancel", finishDrag);
    };

    card.addEventListener("pointermove", onMove, { passive: true });
    card.addEventListener("pointerleave", onLeave);
    card.addEventListener("pointerdown", onDown);
    cardListeners.push(() => {
      card.removeEventListener("pointermove", onMove);
      card.removeEventListener("pointerleave", onLeave);
      card.removeEventListener("pointerdown", onDown);
    });
  }

  function moveDrag(e) {
    if (!drag || e.pointerId !== drag.pointerId) return;
    const s = springs.get(drag.el);
    if (!s) return;
    if (!drag.active) {
      if (Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) < 6) return;
      drag.active = true;
      s.dragging = true;
      s.vx = s.vy = s.vs = 0;
      drag.el.setAttribute("data-dragging", "");
    }
    const rr = root.getBoundingClientRect();
    s.x = e.clientX - rr.left - drag.offsetX;
    s.y = e.clientY - rr.top - drag.offsetY;
    s.s = 1;
    paint(drag.el, s);

    const visibleItems = order.filter((el) => !isHidden(el));
    const others = visibleItems.filter((el) => el !== drag.el);
    if (!activeWidth || !activeCols) return;
    const slots = slotsFor(others, drag.el, activeWidth, activeCols, gap, heightsMap);
    const cx = s.x + s.w / 2;
    const cy = s.y + s.h / 2;
    const currentIdx = visibleItems.indexOf(drag.el);
    let best = currentIdx;
    let nearest = Math.hypot(slots[currentIdx].x - cx, slots[currentIdx].y - cy);
    const threshold = nearest * 0.8 - 6;

    slots.forEach((slot, idx) => {
      const dist = Math.hypot(slot.x - cx, slot.y - cy);
      if (dist < nearest && dist < threshold) {
        nearest = dist;
        best = idx;
      }
    });

    if (best !== currentIdx) {
      const nextVisible = [...others];
      nextVisible.splice(best, 0, drag.el);
      const hiddenItems = order.filter((el) => isHidden(el));
      order.length = 0;
      order.push(...nextVisible, ...hiddenItems);
      relayout();
    }
  }

  function finishDrag() {
    window.removeEventListener("pointermove", moveDrag);
    window.removeEventListener("pointerup", finishDrag);
    window.removeEventListener("pointercancel", finishDrag);
    if (!drag) return;
    const s = springs.get(drag.el);
    if (s) s.dragging = false;
    drag.el.removeAttribute("data-dragging");
    drag = null;
    kick();
  }

  relayout();

  let io = null;
  if (!reducedMotion && "IntersectionObserver" in window) {
    io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          requestReveal(entry.target);
          io.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -30px 0px", threshold: 0.02 }
    );
    allItems.forEach((el) => io.observe(el));
  } else {
    allItems.forEach(requestReveal);
  }

  const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(relayout) : null;
  ro?.observe(root);
  document.fonts?.ready?.then(relayout);

  return {
    relayout: () => {
      relayout();
      order.filter((el) => !isHidden(el)).forEach((el) => {
        const s = springs.get(el);
        if (s && !s.shown) requestReveal(el);
      });
    },
    destroy: () => {
      if (engineRaf) cancelAnimationFrame(engineRaf);
      if (flushRaf) cancelAnimationFrame(flushRaf);
      io?.disconnect();
      ro?.disconnect();
      cardListeners.forEach((fn) => fn());
      finishDrag();
    },
  };
}
