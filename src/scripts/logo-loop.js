// Vanilla JS port of React Bits LogoLoop conveyor engine (damped speed, drag + fling glide, scroll boost, IO pause)

const SMOOTH_TAU = 0.25;
const GLIDE_TAU = 0.8;
const DRAG_THRESHOLD = 6;
const MAX_FLING = 3200;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export function initLogoLoop(root, options = {}) {
  if (!root || root.dataset.logoloopMounted === "true") return () => {};
  root.dataset.logoloopMounted = "true";

  const track = root.querySelector(".logoloop__track");
  const primaryList = root.querySelector(".logoloop__list");
  if (!track || !primaryList) return () => {};

  const cfg = {
    speed: options.speed ?? 64,
    hoverSpeed: options.hoverSpeed ?? 14,
    scrollBoost: options.scrollBoost ?? 0.08,
    draggable: options.draggable ?? true,
  };

  const query = typeof window.matchMedia === "function"
    ? window.matchMedia("(prefers-reduced-motion: reduce)")
    : null;

  const st = {
    offset: 0,
    velocity: 0,
    period: 0,
    hovered: false,
    visible: typeof IntersectionObserver === "undefined",
    drag: null,
    glide: false,
    scrollVel: 0,
    scrollY: window.scrollY,
    scrollT: performance.now(),
    raf: 0,
    last: 0,
    reduced: !!query?.matches,
    destroyed: false,
    lastLayoutKey: "",
  };

  const syncCopies = () => {
    if (st.reduced) {
      track.querySelectorAll('.logoloop__list[data-clone="true"]').forEach((n) => n.remove());
      st.period = 0;
      st.lastLayoutKey = "";
      track.style.transform = "";
      return;
    }

    const listW = Math.round(primaryList.getBoundingClientRect().width);
    const containerW = Math.round(root.getBoundingClientRect().width || window.innerWidth);
    if (listW <= 0) {
      st.period = 0;
      return;
    }

    const key = `${containerW}:${listW}`;
    if (key === st.lastLayoutKey && st.period > 0) return;
    st.lastLayoutKey = key;

    track.querySelectorAll('.logoloop__list[data-clone="true"]').forEach((n) => n.remove());

    // Ensure seamless infinite track >= container width + 1 full period
    const neededCopies = Math.max(2, Math.ceil((containerW * 2) / listW) + 1);
    for (let i = 1; i < neededCopies; i++) {
      const clone = primaryList.cloneNode(true);
      clone.setAttribute("aria-hidden", "true");
      clone.dataset.clone = "true";
      track.appendChild(clone);
    }

    const second = track.children[1];
    st.period = second
      ? second.getBoundingClientRect().left - primaryList.getBoundingClientRect().left
      : listW;
    if (st.period <= 0) st.period = listW;
    st.offset = ((st.offset % st.period) + st.period) % st.period;
  };

  const render = () => {
    if (st.reduced || st.period <= 0) return;
    track.style.transform = `translate3d(${(-st.offset).toFixed(2)}px, 0px, 0px)`;
  };

  const frame = (now) => {
    st.raf = 0;
    if (st.destroyed || st.reduced || !st.visible || st.period <= 0) return;

    const dt = st.last ? clamp((now - st.last) / 1000, 0, 0.1) : 0;
    st.last = now;

    if (!st.drag?.active) {
      const baseTarget = st.hovered ? cfg.hoverSpeed : cfg.speed;
      st.scrollVel *= Math.exp(-dt / 0.18);
      const target = baseTarget + clamp(st.scrollVel * cfg.scrollBoost, -600, 600);
      const tau = st.glide ? GLIDE_TAU : SMOOTH_TAU;
      st.velocity += (target - st.velocity) * (1 - Math.exp(-dt / tau));
      if (st.glide && Math.abs(st.velocity - target) < 2) st.glide = false;
      st.offset += st.velocity * dt;
      st.offset = ((st.offset % st.period) + st.period) % st.period;
    }

    render();
    st.raf = requestAnimationFrame(frame);
  };

  const wake = () => {
    if (st.raf || st.destroyed || st.reduced || !st.visible || document.hidden) return;
    st.last = 0;
    st.raf = requestAnimationFrame(frame);
  };

  const onEnter = () => {
    st.hovered = true;
  };
  const onLeave = () => {
    st.hovered = false;
  };

  const onDown = (e) => {
    if (!cfg.draggable || st.reduced || (e.pointerType === "mouse" && e.button !== 0)) return;
    st.drag = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      active: false,
      anchor: e.clientX,
      offset: st.offset,
      samples: [],
    };
  };

  const onMove = (e) => {
    const d = st.drag;
    if (!d || e.pointerId !== d.id) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (!d.active) {
      if (Math.abs(dx) < DRAG_THRESHOLD) return;
      if (Math.abs(dy) > Math.abs(dx)) {
        st.drag = null;
        return;
      }
      d.active = true;
      d.anchor = e.clientX;
      d.offset = st.offset;
      st.glide = false;
      st.velocity = 0;
      root.setAttribute("data-dragging", "");
      try {
        root.setPointerCapture(e.pointerId);
      } catch {}
    }

    const P = st.period || 1;
    const next = d.offset - (e.clientX - d.anchor);
    st.offset = ((next % P) + P) % P;
    const now = performance.now();
    d.samples.push([now, e.clientX]);
    while (d.samples.length > 2 && now - d.samples[0][0] > 100) d.samples.shift();
    render();
  };

  const endDrag = (e, cancelled) => {
    const d = st.drag;
    if (!d || e.pointerId !== d.id) return;
    st.drag = null;
    if (!d.active) return;
    root.removeAttribute("data-dragging");
    try {
      root.releasePointerCapture(e.pointerId);
    } catch {}
    const now = performance.now();
    let v = cfg.speed;
    if (!cancelled && d.samples.length > 1) {
      const [t0, x0] = d.samples[0];
      const [t1, x1] = d.samples[d.samples.length - 1];
      if (t1 > t0 && now - t1 < 80) {
        v = clamp((-(x1 - x0) / (t1 - t0)) * 1000, -MAX_FLING, MAX_FLING);
      }
    }
    st.velocity = v;
    st.glide = Math.abs(v - cfg.speed) > 30;
    wake();
  };

  const onUp = (e) => endDrag(e, false);
  const onCancel = (e) => endDrag(e, true);
  const onDragStart = (e) => {
    if (cfg.draggable) e.preventDefault();
  };

  const onScroll = () => {
    const now = performance.now();
    const y = window.scrollY;
    if (st.scrollT && now > st.scrollT) {
      const v = Math.abs(y - st.scrollY) / (now - st.scrollT) * 1000;
      st.scrollVel += (clamp(v, 0, 4000) - st.scrollVel) * 0.45;
    }
    st.scrollY = y;
    st.scrollT = now;
  };

  const onVisibility = () => {
    if (!document.hidden) wake();
  };

  const onMotion = () => {
    st.reduced = !!query?.matches;
    syncCopies();
    if (st.reduced && st.raf) {
      cancelAnimationFrame(st.raf);
      st.raf = 0;
    } else {
      wake();
    }
  };

  const ro = typeof ResizeObserver !== "undefined"
    ? new ResizeObserver(() => {
        syncCopies();
        render();
        wake();
      })
    : null;
  ro?.observe(root);
  ro?.observe(primaryList);

  const io = typeof IntersectionObserver !== "undefined"
    ? new IntersectionObserver(
        (entries) => {
          st.visible = entries.some((entry) => entry.isIntersecting);
          if (st.visible) wake();
        },
        { threshold: 0.05 }
      )
    : null;
  io?.observe(root);

  root.addEventListener("pointerenter", onEnter);
  root.addEventListener("pointerleave", onLeave);
  root.addEventListener("pointerdown", onDown);
  root.addEventListener("pointermove", onMove);
  root.addEventListener("pointerup", onUp);
  root.addEventListener("pointercancel", onCancel);
  root.addEventListener("dragstart", onDragStart);
  window.addEventListener("scroll", onScroll, { passive: true });
  document.addEventListener("visibilitychange", onVisibility);
  query?.addEventListener?.("change", onMotion);

  syncCopies();
  wake();

  return () => {
    st.destroyed = true;
    if (st.raf) cancelAnimationFrame(st.raf);
    ro?.disconnect();
    io?.disconnect();
    root.removeEventListener("pointerenter", onEnter);
    root.removeEventListener("pointerleave", onLeave);
    root.removeEventListener("pointerdown", onDown);
    root.removeEventListener("pointermove", onMove);
    root.removeEventListener("pointerup", onUp);
    root.removeEventListener("pointercancel", onCancel);
    root.removeEventListener("dragstart", onDragStart);
    window.removeEventListener("scroll", onScroll);
    document.removeEventListener("visibilitychange", onVisibility);
    query?.removeEventListener?.("change", onMotion);
    delete root.dataset.logoloopMounted;
  };
}
