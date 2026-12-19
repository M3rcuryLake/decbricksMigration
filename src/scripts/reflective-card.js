// Vanilla JS + shared WebGL2 port of React Bits ReflectiveCard-JS-CSS.
// Uses a single offscreen WebGL2 shader pipeline to paint each card's 2D canvas on demand,
// avoiding WebGL context limits when rendering 5+ cards across desktop & carousel layouts.

const VIEW_DISTANCE = 900;
const INTRO_MS = 1400;

const VERTEX = `#version 300 es
in vec2 aPosition;
out vec2 vUv;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

const PLATE = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;

uniform vec2 uSize;
uniform float uRadius;
uniform float uScale;
uniform mat3 uRotate;
uniform float uBlur;
uniform float uRough;
uniform float uMetal;
uniform vec3 uTint;
uniform float uWarp;
uniform float uWarpScale;
uniform float uShine;
uniform float uBevel;
uniform float uGlare;
uniform vec2 uPointer;
uniform vec2 uSweepDir;
uniform float uSweepOffset;

const float VIEW = ${VIEW_DISTANCE.toFixed(1)};

float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

vec2 hash2(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.103, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy) * 2.0 - 1.0;
}

vec3 gradientNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  vec2 du = 30.0 * f * f * (f * (f - 2.0) + 1.0);
  vec2 ga = hash2(i);
  vec2 gb = hash2(i + vec2(1.0, 0.0));
  vec2 gc = hash2(i + vec2(0.0, 1.0));
  vec2 gd = hash2(i + vec2(1.0, 1.0));
  float va = dot(ga, f);
  float vb = dot(gb, f - vec2(1.0, 0.0));
  float vc = dot(gc, f - vec2(0.0, 1.0));
  float vd = dot(gd, f - vec2(1.0, 1.0));
  float k = va - vb - vc + vd;
  float value = va + u.x * (vb - va) + u.y * (vc - va) + u.x * u.y * k;
  vec2 slope = ga + u.x * (gb - ga) + u.y * (gc - ga) + u.x * u.y * (ga - gb - gc + gd) + du * (u.yx * k + vec2(vb, vc) - va);
  return vec3(value, slope);
}

float valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float erf(float x) {
  float x2 = x * x;
  return sign(x) * sqrt(1.0 - exp(-x2 * (1.2732395 + 0.147 * x2) / (1.0 + 0.147 * x2)));
}

float band(float x, float halfWidth, float sigma) {
  float s = 1.4142136 * max(sigma, 0.0001);
  return 0.5 * (erf((x + halfWidth) / s) - erf((x - halfWidth) / s));
}

float strip(vec2 q, vec2 center, vec2 dir, float halfWidth, vec2 sigma) {
  vec2 normal = vec2(-dir.y, dir.x);
  return band(dot(q - center, normal), halfWidth, length(sigma * normal));
}

float softbox(vec2 q, vec2 sigma) {
  vec2 dir = normalize(uSweepDir);
  vec2 center = vec2(-0.1, -0.16) + vec2(-dir.y, dir.x) * uSweepOffset;
  float key = strip(q, center, dir, 0.024, sigma + 0.018);
  float top = band(q.y + 0.6, 0.12, sigma.y + 0.05);
  float side = band(q.x - 0.46, 0.05, sigma.x + 0.05);
  return key + top * 0.8 + side * 0.35;
}

float room(vec2 q, vec2 sigma) {
  float fall = smoothstep(-0.55, 0.5, q.y);
  float flag = strip(q, vec2(0.24, -0.02) + uSweepDir * (uSweepOffset * 0.5), normalize(uSweepDir), 0.09, sigma + 0.08);
  return mix(0.85, 0.12, fall) * (1.0 - 0.6 * flag);
}

void main() {
  vec2 p = vec2(vUv.x - 0.5, 0.5 - vUv.y) * uSize;
  vec2 halfSize = uSize * 0.5;
  float r = min(uRadius, min(halfSize.x, halfSize.y));
  vec2 corner = abs(p) - halfSize + r;
  vec2 side = vec2(p.x >= 0.0 ? 1.0 : -1.0, p.y >= 0.0 ? 1.0 : -1.0);
  float d;
  vec2 outward;
  if (corner.x > 0.0 && corner.y > 0.0) {
    d = length(corner) - r;
    outward = normalize(corner) * side;
  } else if (corner.x > corner.y) {
    d = corner.x - r;
    outward = vec2(side.x, 0.0);
  } else {
    d = corner.y - r;
    outward = vec2(0.0, side.y);
  }
  float coverage = clamp(0.5 - d * uScale, 0.0, 1.0);

  float chamferWidth = min(uBevel, max(r, 1.0));
  float chamfer = chamferWidth > 0.01 ? 1.0 - smoothstep(0.0, chamferWidth, -d) : 0.0;
  vec2 slope = outward * chamfer;

  vec2 wp = p / (220.0 * uWarpScale);
  vec3 w1 = gradientNoise(wp);
  vec3 w2 = gradientNoise(wp * 2.07 + 13.7);
  vec2 ripple = (w1.yz + w2.yz * 0.5) * uWarp;
  slope += ripple * 0.008;

  float grain =
    valueNoise(vec2(p.x * 0.008, p.y * 0.55)) * 0.45 +
    valueNoise(vec2(p.x * 0.019 + 3.7, p.y * 0.23)) * 0.35 +
    valueNoise(vec2(p.x * 0.004 + 9.2, p.y * 0.09)) * 0.2;
  float brush = uRough * uRough;
  slope.y += (grain - 0.5) * brush * 0.004;

  vec3 normal = uRotate * normalize(vec3(slope, 1.0));
  vec3 position = uRotate * vec3(p, 0.0);
  vec3 view = normalize(position - vec3(0.0, 0.0, VIEW));
  vec3 bounce = reflect(view, normal);
  vec2 q = bounce.xy / max(bounce.z, 0.2);

  vec2 footprint = fwidth(q);
  vec2 sigma = sqrt(vec2(uBlur / VIEW) * vec2(uBlur / VIEW) + footprint * footprint * 0.5);
  sigma += vec2(0.004, 0.05) * uRough;

  float scene = room(q, sigma) * (1.0 + (grain - 0.5) * brush * 0.3);

  vec2 toPointer = (uPointer - p) / (120.0 + uBlur * 4.0);
  vec2 spread = toPointer * vec2(1.0, 1.0 / (1.0 + 2.5 * uRough));
  float reach = dot(spread, spread);
  float glint = max(1.0 + 3.0 * dot(slope, toPointer), 0.0);
  float glare = (exp(-reach * 1.6) + exp(-reach * 0.35) * 0.15) * glint * uGlare * (1.0 + 0.8 * (grain - 0.5) * brush);
  float highlight = (softbox(q, sigma) * uShine + glare) * mix(0.4, 1.0, uMetal);

  vec3 color = vec3(0.006, 0.006, 0.008) + uTint * (scene * 0.055 * uMetal + highlight * 0.34);
  color = min(color, 0.7) + 0.3 * (1.0 - exp(-max(color - 0.7, 0.0) / 0.3));
  color = pow(clamp(color, 0.0, 1.0), vec3(1.0 / 2.2));
  color += (hash(gl_FragCoord.xy) - 0.5) / 255.0;
  color = clamp(color, 0.0, 1.0);
  fragColor = vec4(color * coverage, coverage);
}`;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const parseColor = (value) => {
  const text = String(value || "").trim();
  const hex = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(text);
  if (hex) {
    const full = hex[1].length === 3 ? hex[1].replace(/./g, (d) => d + d) : hex[1];
    return [0, 2, 4].map((i) => Math.pow(parseInt(full.slice(i, i + 2), 16) / 255, 2.2));
  }
  return [1, 1, 1];
};

let sharedRenderer = null;

function getSharedPlateRenderer() {
  if (sharedRenderer) return sharedRenderer;

  const glCanvas = document.createElement("canvas");
  const gl = glCanvas.getContext("webgl2", {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    preserveDrawingBuffer: false,
    powerPreference: "default",
  });
  if (!gl) return null;

  const compile = (type, source) => {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  };

  const vs = compile(gl.VERTEX_SHADER, VERTEX);
  const fs = compile(gl.FRAGMENT_SHADER, PLATE);
  const program = vs && fs ? gl.createProgram() : null;
  if (!vs || !fs || !program) return null;

  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.bindAttribLocation(program, 0, "aPosition");
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }

  const u = {};
  const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < count; i++) {
    const info = gl.getActiveUniform(program, i);
    if (info) u[info.name] = gl.getUniformLocation(program, info.name);
  }

  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.disable(gl.BLEND);
  gl.disable(gl.DEPTH_TEST);

  const rotation = new Float32Array(9);

  sharedRenderer = {
    drawTo(targetCanvas, targetCtx, { width, height, rotateX, rotateY, glare, pointerX, pointerY, settings }) {
      const pw = targetCanvas.width;
      const ph = targetCanvas.height;
      if (!pw || !ph || !width || !height) return;

      if (glCanvas.width !== pw || glCanvas.height !== ph) {
        glCanvas.width = pw;
        glCanvas.height = ph;
      }

      const cx = Math.cos(rotateX);
      const sx = Math.sin(rotateX);
      const cy = Math.cos(rotateY);
      const sy = Math.sin(rotateY);
      rotation.set([cy, sx * sy, -cx * sy, 0, cx, sx, sy, -sx * cy, cx * cy]);

      gl.viewport(0, 0, pw, ph);
      gl.useProgram(program);
      gl.uniform2f(u.uSize, width, height);
      gl.uniform1f(u.uRadius, settings.radius);
      gl.uniform1f(u.uScale, pw / Math.max(1, width));
      gl.uniformMatrix3fv(u.uRotate, false, rotation);
      gl.uniform1f(u.uBlur, settings.blurStrength);
      gl.uniform1f(u.uRough, settings.roughness);
      gl.uniform1f(u.uMetal, settings.metalness);
      gl.uniform3fv(u.uTint, settings.tint);
      gl.uniform1f(u.uWarp, settings.warp);
      gl.uniform1f(u.uWarpScale, settings.warpScale);
      gl.uniform1f(u.uShine, settings.shine);
      gl.uniform1f(u.uBevel, settings.bevel);
      gl.uniform1f(u.uGlare, glare);
      gl.uniform2f(u.uPointer, pointerX, pointerY);
      gl.uniform2f(u.uSweepDir, settings.sweepDir[0], settings.sweepDir[1]);
      gl.uniform1f(u.uSweepOffset, settings.sweepOffset);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      targetCtx.clearRect(0, 0, pw, ph);
      targetCtx.drawImage(glCanvas, 0, 0, pw, ph);
    },
  };

  return sharedRenderer;
}

function mountReflectiveCard(root, options = {}) {
  if (!root || root.dataset.rcMounted === "true") return () => {};
  root.dataset.rcMounted = "true";

  const body = root.querySelector(".reflective-card__body");
  const canvas = root.querySelector(".reflective-card__canvas");
  if (!body || !canvas) return () => {};

  const ctx = canvas.getContext("2d");
  const renderer = getSharedPlateRenderer();
  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;

  const sweepAngle = Number(root.dataset.rcAngle ?? options.sweepAngle ?? 1.04);
  const settings = {
    tint: parseColor(root.dataset.rcTint || options.tint || "#e4e4e7"),
    metalness: clamp(Number(root.dataset.rcMetal ?? options.metalness ?? 0.94), 0, 1),
    roughness: clamp(Number(root.dataset.rcRough ?? options.roughness ?? 0.34), 0, 1),
    blurStrength: clamp(Number(options.blurStrength ?? 6), 0, 40),
    warp: clamp(Number(options.warp ?? 0.55), 0, 2),
    warpScale: clamp(Number(options.warpScale ?? 1), 0.2, 4),
    shine: clamp(Number(root.dataset.rcShine ?? options.shine ?? 0.82), 0, 3),
    bevel: clamp(Number(options.bevel ?? 3.5), 0, 16),
    glare: clamp(Number(options.glare ?? 0.52), 0, 1),
    sweepDir: [Math.cos(sweepAngle), Math.sin(sweepAngle)],
    sweepOffset: clamp(Number(root.dataset.rcOffset ?? options.sweepOffset ?? 0), -0.6, 0.6),
    enableTilt: options.enableTilt ?? true,
    tiltStrength: clamp(Number(options.tiltStrength ?? 7), 0, 30),
    radius: Math.max(0, Number(options.radius ?? 22)),
    intro: options.intro ?? true,
  };

  const x = { p: 0, v: 0, target: 0 };
  const y = { p: 0, v: 0, target: 0 };
  const light = { p: 0, target: 0 };
  const pointer = { x: 0, y: 0 };
  const size = { width: body.offsetWidth, height: body.offsetHeight, scale: 1 };

  let presence = 1;
  let presenceStart = 0;
  let slowUntil = 0;
  let touchId = null;
  let raf = 0;
  let last = 0;
  let lastDraw = 0;
  let visible = false;
  let pageVisible = document.visibilityState !== "hidden";
  let dirty = true;
  let introPlayed = false;

  const writeVars = () => {
    const angle = settings.enableTilt && !reduced ? settings.tiltStrength : 0;
    root.style.setProperty("--rc-rotate-x", `${(y.p * angle).toFixed(3)}deg`);
    root.style.setProperty("--rc-rotate-y", `${(-x.p * angle).toFixed(3)}deg`);
    const eased = 1 - Math.pow(1 - presence, 3);
    root.style.setProperty("--rc-presence", eased.toFixed(4));
    root.style.setProperty("--rc-lift", `${((1 - eased) * 14).toFixed(2)}px`);
  };

  const syncSize = () => {
    size.width = body.offsetWidth;
    size.height = body.offsetHeight;
    size.scale = 0.5;
    const w = Math.max(1, Math.round(size.width * size.scale));
    const h = Math.max(1, Math.round(size.height * size.scale));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      dirty = true;
    }
  };

  const frame = (now) => {
    raf = 0;
    if (!visible || !pageVisible) return;

    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;

    const slow = now < slowUntil;
    const stiffness = slow ? 24 : 120;
    const damping = slow ? 9 : 16;
    const steps = Math.max(1, Math.ceil(dt / (1 / 120)));
    const h = dt / steps;

    for (let i = 0; i < steps; i++) {
      for (const axis of [x, y]) {
        axis.v += (stiffness * (axis.target - axis.p) - damping * axis.v) * h;
        axis.p += axis.v * h;
      }
    }

    const tau = light.target > light.p ? 0.18 : slow ? 0.9 : 0.45;
    light.p += (light.target - light.p) * (1 - Math.exp(-dt / tau));
    if (presence < 1) presence = clamp((now - presenceStart) / 650, 0, 1);

    const moving =
      !reduced &&
      (Math.abs(x.target - x.p) > 0.0005 ||
        Math.abs(y.target - y.p) > 0.0005 ||
        Math.abs(x.v) > 0.0005 ||
        Math.abs(y.v) > 0.0005 ||
        Math.abs(light.target - light.p) > 0.002 ||
        presence < 1);

    if (!moving) {
      x.p = x.target;
      y.p = y.target;
      x.v = 0;
      y.v = 0;
      light.p = light.target;
      presence = 1;
    }

    writeVars();

    const shouldDraw = dirty || (moving && (!slow || now - lastDraw >= 32));
    if (shouldDraw && renderer && ctx && size.width > 0 && size.height > 0) {
      lastDraw = now;
      const angle = (settings.enableTilt && !reduced ? settings.tiltStrength : 0) * (Math.PI / 180);
      renderer.drawTo(canvas, ctx, {
        width: size.width,
        height: size.height,
        rotateX: y.p * angle,
        rotateY: -x.p * angle,
        glare: settings.glare * light.p,
        pointerX: pointer.x,
        pointerY: pointer.y,
        settings,
      });
      dirty = false;
    }

    if (moving) raf = requestAnimationFrame(frame);
  };

  const wake = () => {
    if (raf || !visible || !pageVisible) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  };

  const aim = (nx, ny, on = true) => {
    x.target = clamp(nx, -1, 1);
    y.target = clamp(ny, -1, 1);
    light.target = on ? 1 : 0;
    slowUntil = 0;
    dirty = true;
    wake();
  };

  const aimAt = (event) => {
    const rect = root.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1;
    pointer.x = nx * size.width * 0.5;
    pointer.y = ny * size.height * 0.5;
    aim(nx, ny, true);
  };

  const release = () => aim(0, 0, false);

  const onEnter = (e) => {
    if (e.pointerType === "mouse") aimAt(e);
  };
  const onMove = (e) => {
    if (e.pointerType === "mouse" || e.pointerId === touchId) aimAt(e);
  };
  const onLeave = (e) => {
    if (e.pointerType === "mouse") release();
  };
  const onDown = (e) => {
    if (e.pointerType === "mouse") return;
    touchId = e.pointerId;
    aimAt(e);
  };
  const onUp = (e) => {
    if (e.pointerId !== touchId) return;
    touchId = null;
    release();
  };
  const onFocus = () => aim(0.24, -0.2, true);
  const onBlur = () => release();

  root.addEventListener("pointerenter", onEnter);
  root.addEventListener("pointermove", onMove);
  root.addEventListener("pointerleave", onLeave);
  root.addEventListener("pointerdown", onDown);
  root.addEventListener("pointerup", onUp);
  root.addEventListener("pointercancel", onUp);
  root.addEventListener("focus", onFocus);
  root.addEventListener("blur", onBlur);

  const ro = new ResizeObserver(() => {
    syncSize();
    dirty = true;
    wake();
  });
  ro.observe(body);

  const io = new IntersectionObserver(
    (entries) => {
      const nowVisible = entries.some((entry) => entry.isIntersecting);
      if (nowVisible && !introPlayed && settings.intro && !reduced) {
        introPlayed = true;
        x.p = 0.58;
        y.p = -0.5;
        light.p = 1;
        pointer.x = 0.58 * size.width * 0.5;
        pointer.y = -0.5 * size.height * 0.5;
        presence = 0.15;
        presenceStart = performance.now();
        slowUntil = performance.now() + INTRO_MS;
      }
      visible = nowVisible;
      if (visible) {
        dirty = true;
        wake();
      }
    },
    { threshold: 0.05 }
  );
  io.observe(root);

  const onVis = () => {
    pageVisible = document.visibilityState !== "hidden";
    wake();
  };
  document.addEventListener("visibilitychange", onVis);

  syncSize();
  writeVars();

  return () => {
    if (raf) cancelAnimationFrame(raf);
    ro.disconnect();
    io.disconnect();
    document.removeEventListener("visibilitychange", onVis);
    root.removeEventListener("pointerenter", onEnter);
    root.removeEventListener("pointermove", onMove);
    root.removeEventListener("pointerleave", onLeave);
    root.removeEventListener("pointerdown", onDown);
    root.removeEventListener("pointerup", onUp);
    root.removeEventListener("pointercancel", onUp);
    root.removeEventListener("focus", onFocus);
    root.removeEventListener("blur", onBlur);
    delete root.dataset.rcMounted;
  };
}

export function initReflectiveCards(container) {
  if (!container) return () => {};
  const cards = Array.from(container.querySelectorAll(".reflective-card"));
  const cleanups = cards.map((card) =>
    mountReflectiveCard(card, {
      blurStrength: 6,
      warp: 0.55,
      bevel: 3.5,
      glare: 0.52,
      tiltStrength: 7,
      radius: 22,
      intro: true,
    })
  );
  return () => cleanups.forEach((fn) => fn());
}
