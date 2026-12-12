const smootherstep = (t) => t * t * t * (t * (t * 6 - 15) + 10);

const bump = (t, center, half) => {
  const distance = Math.abs(t - center);
  return distance >= half ? 0 : smootherstep(1 - distance / half);
};

const PROFILES = {
  streak: (t, softness) => bump(t, 0.5, 0.06 + 0.16 * softness) + 0.32 * bump(t, 0.5, 0.5),
  twin: (t, softness) =>
    bump(t, 0.36, 0.08 + 0.18 * softness) + 0.85 * bump(t, 0.7, 0.03 + 0.06 * softness) + 0.26 * bump(t, 0.5, 0.5),
  sheen: (t, softness) => 0.55 * bump(t, 0.5, 0.25 + 0.25 * softness) + 0.3 * bump(t, 0.5, 0.5),
};

function makeGradient(color, opacity, variant, softness) {
  const profile = PROFILES[variant] ?? PROFILES.streak;
  const stops = Array.from({ length: 33 }, (_, index) => {
    const t = index / 32;
    const alpha = Math.round(Math.min(1, profile(t, softness) * opacity) * 1000) / 10;
    return `color-mix(in srgb, ${color} ${alpha}%, transparent) ${(t * 100).toFixed(1)}%`;
  });
  return `linear-gradient(90deg, ${stops.join(", ")})`;
}

const ease = (t) => (1 - Math.cos(Math.PI * t)) / 2;

export function initGlareHover(root, options = {}) {
  if (!root || root.dataset.glareInit === "true") return () => {};
  root.dataset.glareInit = "true";

  const glare = root.querySelector(".glare-hover__glare");
  const band = root.querySelector(".glare-hover__band");
  const rim = root.querySelector(".glare-hover__band--rim");
  if (!glare || !band) return () => {};

  const glareColor = options.glareColor || "#ffffff";
  const glareOpacity = options.glareOpacity ?? 0.16;
  const glareAngle = options.glareAngle ?? -45;
  const glareSize = options.glareSize ?? 32;
  const softness = options.softness ?? 0.65;
  const variant = options.variant || "streak";
  const transitionDuration = options.transitionDuration ?? 650;

  root.style.setProperty("--gh-glare", makeGradient(glareColor, glareOpacity, variant, softness));
  root.style.setProperty("--gh-rim", makeGradient(glareColor, Math.min(1, glareOpacity * 2), variant, softness));

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const geometry = { band: 0, reach: 0, ux: 0, uy: -1, angle: glareAngle };
  const state = { pos: -1e4, sweep: null };
  const bands = [band, rim].filter(Boolean);
  let raf = 0;

  const write = () => {
    const transform = `translate(-50%, -50%) rotate(${geometry.angle - 90}deg) translateX(${state.pos.toFixed(2)}px)`;
    for (const el of bands) el.style.transform = transform;
    glare.style.opacity = "1";
  };

  const measure = () => {
    const width = root.clientWidth;
    const height = root.clientHeight;
    const radians = (glareAngle * Math.PI) / 180;
    const ux = Math.sin(radians);
    const uy = -Math.cos(radians);
    const diagonal = Math.hypot(width, height);
    const bandWidth = Math.max(8, (diagonal * glareSize) / 100);
    const reach = (Math.abs(width * ux) + Math.abs(height * uy)) / 2 + bandWidth / 2 + 2;
    Object.assign(geometry, { band: bandWidth, reach, ux, uy, angle: glareAngle });
    for (const el of bands) {
      el.style.width = `${bandWidth}px`;
      el.style.height = `${diagonal + bandWidth}px`;
    }
    if (!state.sweep) state.pos = state.pos > 0 ? reach : -reach;
    write();
  };

  const frame = (now) => {
    raf = 0;
    if (!state.sweep) return;
    const t = Math.min(1, (now - state.sweep.start) / state.sweep.duration);
    state.pos = state.sweep.from + (state.sweep.to - state.sweep.from) * ease(t);
    write();
    if (t < 1) raf = requestAnimationFrame(frame);
    else state.sweep = null;
  };

  const sweep = (sign) => {
    if (reduced || !geometry.reach) return;
    const end = sign * geometry.reach;
    const from = state.sweep || Math.abs(state.pos) < geometry.reach ? state.pos : -end;
    if (from === end) return;
    const share = Math.abs(end - from) / (2 * geometry.reach);
    state.sweep = {
      from,
      to: end,
      start: performance.now(),
      duration: Math.max(120, transitionDuration * share),
    };
    if (!raf) raf = requestAnimationFrame(frame);
  };

  const along = (event) => {
    const rect = root.getBoundingClientRect();
    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height / 2);
    return dx * geometry.ux + dy * geometry.uy;
  };

  const onEnter = (event) => sweep(along(event) > 0 ? -1 : 1);
  const onLeave = (event) => sweep(along(event) > 0 ? 1 : -1);

  root.addEventListener("pointerenter", onEnter);
  root.addEventListener("pointerleave", onLeave);
  const ro = new ResizeObserver(measure);
  ro.observe(root);
  measure();

  return () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
    root.removeEventListener("pointerenter", onEnter);
    root.removeEventListener("pointerleave", onLeave);
    delete root.dataset.glareInit;
  };
}
