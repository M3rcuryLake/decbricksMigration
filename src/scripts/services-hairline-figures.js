import HL from "./hairline-kernel.js";

const {
  Cam,
  clamp,
  disposer,
  facing,
  fillet,
  fit,
  flatDot,
  hull,
  inject,
  mk,
  open,
  place,
  pointer,
  poly,
  prism,
  proj,
  put,
  rad,
  reflect,
  register,
  ringAt,
  rings,
  rrect,
  run,
  seg,
  solid,
  spring,
  stepS,
  tdone,
  tour,
  tset,
  tval,
  tween,
  unproj,
} = HL;

const LR = (pts) => (pts[0][0] <= pts[pts.length - 1][0] ? pts : pts.slice().reverse());

/* --------------------------------------------------------------------------
 * 1. STACK — Web & software engineering (5 modular rounded slabs)
 * -------------------------------------------------------------------------- */
function mountStack({ stage, svg, read }, restIdx = 2) {
  const bag = disposer();
  const N = 5, W = 92, D = 66, T = 9, GAP = 14, PART = 15;
  const C = Cam(45, 0.5, 1.65);
  fit(C, [[0, 0, -10], [W, D, 0], [W, 0, 0], [0, D, 0], [0, 0, N * GAP + T + PART]], 200, 168);
  const P = proj(C), front = facing(C);

  const [ring, inner] = rings(0, 0, W, D, 11, 2.0);
  const g = mk("g", {}, svg);
  reflect(svg, g, P, front, ring, 0, 14);

  const restFocus = clamp(restIdx % N, 0, N - 1);
  const slabs = [];
  for (let i = 0; i < N; i++) {
    const baseZ = i * GAP + (i > restFocus ? 6 : 0);
    const el = solid(g);
    const dots = [0, 1, 2].map((k) =>
      flatDot(el.g, C, 0.85, k === 0 ? "dot" : "dot off"),
    );
    slabs.push({ i, baseZ, el, dots, z: tween(baseZ), drawn: NaN });
  }

  // Static resting hit bands (Rule 01)
  const restCentres = slabs.map((s) => P(W / 2, D / 2, s.baseZ + T / 2)[1]);
  function hit([x, y]) {
    if (x < 75 || x > 325 || y < 35 || y > 280) return -1;
    let best = -1, bestDist = 26;
    for (let i = 0; i < N; i++) {
      const dist = Math.abs(y - restCentres[i]);
      if (dist < bestDist) {
        bestDist = dist;
        best = i;
      }
    }
    return best;
  }

  let act = -1;
  function drawSlab(s, z) {
    if (Math.abs(z - s.drawn) < 0.02) return;
    s.drawn = z;
    put(s.el, prism(P, front, ring, inner, z, z + T));
    s.dots.forEach((d, k) => place(d, P(14 + k * 7, D - 12, z + T)));
  }

  function applyHighlight() {
    const lit = act >= 0 ? act : restFocus;
    slabs.forEach((s, i) => {
      const on = i === lit;
      s.el.sil.classList.toggle("hi", on);
      s.dots.forEach((d, k) => {
        d.setAttribute("class", on ? (k === 0 ? "dot" : "dot m") : "dot off");
      });
    });
  }

  function setActive(a) {
    if (a === act) return;
    const now = performance.now(), from = a >= 0 ? a : act;
    act = a;
    slabs.forEach((s, i) => {
      const delay = Math.abs(i - from) * 45;
      const target =
        a < 0
          ? s.baseZ
          : i < a
            ? i * GAP
            : i === a
              ? i * GAP + 6
              : i * GAP + PART;
      tset(s.z, target, now, delay);
    });
    applyHighlight();
    read.textContent = a < 0 ? "rest" : `layer 0${a + 1}`;
    B.wake();
  }

  const B = register(stage, (_dt, now) => {
    let moving = false;
    for (const s of slabs) {
      drawSlab(s, tval(s.z, now));
      if (!tdone(s.z, now)) moving = true;
    }
    return moving;
  });
  bag.add(B.unregister);
  slabs.forEach((s) => drawSlab(s, s.baseZ));
  applyHighlight();
  read.textContent = "rest";

  bag.add(
    pointer(stage, {
      move: (p) => setActive(hit(p)),
      down: (p) => setActive(hit(p)),
      leave: () => setActive(-1),
    }),
  );
  bag.add(() => svg.replaceChildren());
  return {
    destroy: bag.dispose,
    stops: [
      [200, restCentres[4]],
      [200, restCentres[2]],
      [200, restCentres[0]],
      null,
    ],
  };
}

/* --------------------------------------------------------------------------
 * 2. HANDSET — Mobile app development (rounded device + 4 floating UI tiles)
 * -------------------------------------------------------------------------- */
function mountHandset({ stage, svg, read }, restIdx = 0) {
  const bag = disposer();
  const W = 74, D = 128, H = 9, LIFT = 24;
  const C = Cam(45, 0.5, 1.56);
  fit(C, [[0, 0, -10], [W, D, 0], [W, 0, 0], [0, D, 0], [0, 0, H + LIFT + 14]], 200, 174);
  const P = proj(C), front = facing(C);

  const [bodyR, bodyI] = rings(0, 0, W, D, 13, 2.2);
  const screenR = rrect(6, 10, W - 6, D - 10, 7, 5);
  const pillR = rrect(W / 2 - 9, 4.2, W / 2 + 9, 6.8, 1.3, 4);

  const g = mk("g", {}, svg);
  reflect(svg, g, P, front, bodyR, 0, 14);
  put(solid(g), prism(P, front, bodyR, bodyI, 0, H));
  mk("path", { d: poly(ringAt(P, screenR, H)), class: "nf lo" }, g);
  mk("path", { d: poly(ringAt(P, pillR, H)), class: "nf lo" }, g);

  const tileSpecs = [
    [11, 16, 63, 40],
    [11, 46, 35, 76],
    [39, 46, 63, 76],
    [11, 82, 63, 108],
  ];
  const restFocus = clamp(restIdx % tileSpecs.length, 0, tileSpecs.length - 1);

  const tiles = tileSpecs.map(([x0, y0, x1, y1], i) => {
    const [tr, ti] = rings(x0, y0, x1, y1, 4.5, 1.1);
    const restZ = H + 5 + (i === restFocus ? 9 : (i % 2) * 3);
    const el = solid(g);
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    const guide = mk("path", { class: "nf dash" }, g);
    el.g.before(guide);
    const dot = flatDot(el.g, C, 0.75, "dot off");
    return { i, x0, y0, x1, y1, cx, cy, tr, ti, restZ, el, guide, dot, z: tween(restZ), drawn: NaN };
  });

  function hit([sx, sy]) {
    const [wx, wy] = unproj(C, sx, sy, H + 8);
    for (const t of tiles) {
      if (wx >= t.x0 - 4 && wx <= t.x1 + 4 && wy >= t.y0 - 4 && wy <= t.y1 + 4) {
        return t.i;
      }
    }
    return -1;
  }

  let act = -1;
  function drawTile(t, z) {
    if (Math.abs(z - t.drawn) < 0.02) return;
    t.drawn = z;
    put(t.el, prism(P, front, t.tr, t.ti, z, z + 3.6));
    t.guide.setAttribute("d", seg(P(t.cx, t.cy, H), P(t.cx, t.cy, z)));
    place(t.dot, P(t.x0 + 6, t.y0 + 6, z + 3.6));
  }

  function applyHighlight() {
    const lit = act >= 0 ? act : restFocus;
    tiles.forEach((t, i) => {
      const on = i === lit;
      t.el.sil.classList.toggle("hi", on);
      t.dot.setAttribute("class", on ? "dot" : "dot off");
    });
  }

  function setActive(a) {
    if (a === act) return;
    const now = performance.now(), from = a >= 0 ? a : act;
    act = a;
    tiles.forEach((t, i) => {
      const delay = Math.abs(i - from) * 42;
      const target = a < 0 ? t.restZ : i === a ? H + LIFT : H + 4;
      tset(t.z, target, now, delay);
    });
    applyHighlight();
    read.textContent = a < 0 ? "rest" : `view 0${a + 1}`;
    B.wake();
  }

  const B = register(stage, (_dt, now) => {
    let moving = false;
    for (const t of tiles) {
      drawTile(t, tval(t.z, now));
      if (!tdone(t.z, now)) moving = true;
    }
    return moving;
  });
  bag.add(B.unregister);
  tiles.forEach((t) => drawTile(t, t.restZ));
  applyHighlight();
  read.textContent = "rest";

  bag.add(
    pointer(stage, {
      move: (p) => setActive(hit(p)),
      down: (p) => setActive(hit(p)),
      leave: () => setActive(-1),
    }),
  );
  bag.add(() => svg.replaceChildren());
  return {
    destroy: bag.dispose,
    stops: [
      P(37, 28, H + 8),
      P(23, 61, H + 8),
      P(37, 95, H + 8),
      null,
    ],
  };
}

/* --------------------------------------------------------------------------
 * 3. RELAY — AI & workflow automation (3x3 node matrix + dashed bridges)
 * -------------------------------------------------------------------------- */
function mountRelay({ stage, svg, read }, restIdx = 4) {
  const bag = disposer();
  const N = 3, CELL = 34, FOOT = 22, HMAX = 44, EXT = N * CELL, PB = 6;
  const C = Cam(45, 0.5, 1.72);
  fit(C, [[-8, -8, -PB], [EXT + 8, EXT + 8, -PB], [EXT + 8, -8, -PB], [-8, EXT + 8, -PB], [0, 0, HMAX]], 200, 170);
  const P = proj(C), front = facing(C);

  const g = mk("g", {}, svg);
  const [pr, pi] = rings(-8, -8, EXT + 8, EXT + 8, 10, 2.2);
  reflect(svg, g, P, front, pr, -PB, 12);
  put(solid(g), prism(P, front, pr, pi, -PB, 0));

  // Dashed conduit guides appended behind the node solids (Rule 06)
  const conduits = [];
  for (let i = 0; i < N; i++) {
    const cx = (i + 0.5) * CELL;
    conduits.push(seg(P(cx, 0.5 * CELL, 0.4), P(cx, (N - 0.5) * CELL, 0.4)));
    conduits.push(seg(P(0.5 * CELL, cx, 0.4), P((N - 0.5) * CELL, cx, 0.4)));
  }
  mk("path", { d: conduits.join(""), class: "nf dash" }, g);

  const peakI = restIdx % N, peakJ = Math.floor(restIdx / N) % N;
  const nodes = [];
  for (let s = 0; s <= 2 * (N - 1); s++) {
    for (let i = 0; i < N; i++) {
      const j = s - i;
      if (j < 0 || j >= N) continue;
      const dist = Math.hypot(i - peakI, j - peakJ);
      const h0 = clamp(28 - dist * 9, 7, 30);
      const x0 = i * CELL + (CELL - FOOT) / 2, y0 = j * CELL + (CELL - FOOT) / 2;
      const [ring, inner] = rings(x0, y0, x0 + FOOT, y0 + FOOT, 5, 1.4);
      nodes.push({ i, j, h0, ring, inner, sp: spring(h0, { eps: 0.04 }), el: solid(g), drawn: NaN });
    }
  }

  const mark = mk("g", {}, g);
  const md = [0, 1, 2, 3].map((k) => flatDot(mark, C, 0.75, k === 0 ? "dot" : "dot m"));
  const restPeak = nodes.find((n) => n.i === peakI && n.j === peakJ) || nodes[4];
  let mc = null, want = restPeak, over = null;

  function drawMark() {
    if (want !== mc) {
      mc = want;
      mc.el.g.after(mark);
    }
    const cx = (mc.i + 0.5) * CELL, cy = (mc.j + 0.5) * CELL, h = Math.max(1, mc.sp.x);
    const offs = [[-3.5, -3.5], [3.5, -3.5], [-3.5, 3.5], [3.5, 3.5]];
    md.forEach((el, k) => place(el, P(cx + offs[k][0], cy + offs[k][1], h)));
  }

  function drawNode(n) {
    const h = Math.max(1, n.sp.x);
    if (Math.abs(h - n.drawn) < 0.02) return;
    n.drawn = h;
    put(n.el, prism(P, front, n.ring, n.inner, 0, h));
    n.el.sil.classList.toggle("hi", n === want);
  }

  const B = register(stage, (dt) => {
    let moving = false;
    for (const n of nodes) {
      if (stepS(n.sp, dt)) moving = true;
      drawNode(n);
    }
    drawMark();
    return moving;
  });
  bag.add(B.unregister);

  function retarget() {
    const R = CELL * 1.9;
    let best = restPeak, bestD = Infinity;
    for (const n of nodes) {
      if (!over) {
        n.sp.t = n.h0;
        continue;
      }
      const dx = (n.i + 0.5) * CELL - over[0];
      const dy = (n.j + 0.5) * CELL - over[1];
      const d = Math.hypot(dx, dy);
      if (d < bestD) {
        bestD = d;
        best = n;
      }
      const u = clamp(d / R, 0, 1);
      n.sp.t = 6 + (HMAX - 6) * Math.pow(1 - u, 1.8);
    }
    want = over ? best : restPeak;
    nodes.forEach((n) => n.el.sil.classList.toggle("hi", n === want));
    read.textContent = over ? `node ${want.i + 1}·${want.j + 1}` : "rest";
    B.wake();
  }

  nodes.forEach(drawNode);
  drawMark();
  read.textContent = "rest";

  bag.add(
    pointer(stage, {
      move: (p) => { over = unproj(C, p[0], p[1], 0); retarget(); },
      down: (p) => { over = unproj(C, p[0], p[1], 0); retarget(); },
      leave: () => { over = null; retarget(); },
    }),
  );
  bag.add(() => svg.replaceChildren());
  return {
    destroy: bag.dispose,
    stops: [
      P(0.5 * CELL, 0.5 * CELL, 0),
      P(1.5 * CELL, 1.5 * CELL, 0),
      P(2.5 * CELL, 2.5 * CELL, 0),
      null,
    ],
  };
}

/* --------------------------------------------------------------------------
 * 4. SPECIMEN — Brand & product design (riffled design-system cards in tray)
 * -------------------------------------------------------------------------- */
function mountSpecimen({ stage, svg, read }, restIdx = 1) {
  const bag = disposer();
  const N = 6, W = 82, H = 52, G = 15, TW = 22, TH = 7, TABS = [6, 30, 54], TK = 1.4;
  const REST = -12, BACK = -24, FWD = 18, LIFT = 15;
  const X0 = -5, X1 = W + 5, Y0 = -9, Y1 = (N - 1) * G + 9, WH = 18, WR = 6, WT = 2.4;

  const C = Cam(45, 0.5, 1.66);
  fit(C, [[X0, Y0, 0], [X1, Y1, -8], [X1, Y0, 0], [X0, Y1, 0], [X0, Y0, H + TH], [X1, Y0, H + TH + LIFT]], 200, 168);
  const P = proj(C), front = facing(C);

  const outer = rrect(X0, Y0, X1, Y1, WR, 6);
  const inner = rrect(X0 + WT, Y0 + WT, X1 - WT, Y1 - WT, WR - WT, 6);
  const far = [
    [poly(hull(ringAt(P, outer, 0).concat(ringAt(P, outer, WH)))), "sil"],
    [poly(ringAt(P, inner, WH)), "nf"],
    [open(ringAt(P, run(inner, (q) => !front(q)), 2.5)), "nf lo"],
  ];
  const iF = LR(ringAt(P, run(inner, front), WH));
  const oT = LR(ringAt(P, run(outer, front), WH));
  const oB = LR(ringAt(P, run(outer, front), 0));
  const near = [
    [poly([...iF, oT[oT.length - 1], ...oB.slice().reverse(), oT[0]]), "fo"],
    [open(oT), "nf lo"],
    [open(iF), "nf"],
    [open([oT[0], ...oB, oT[oT.length - 1]]), "nf sil"],
  ];

  const g = mk("g", {}, svg);
  reflect(svg, g, P, front, outer, 0, 14);
  for (const [d, cls] of far) mk("path", { d, class: cls }, g);

  const restFocus = clamp(restIdx % N, 0, N - 1);
  const cards = [];
  for (let i = 0; i < N; i++) {
    const n = N - i, t0 = TABS[(N - 1 - i) % 3];
    const shape = fillet(
      [[0, 0], [W, 0], [W, H], [t0 + TW, H], [t0 + TW, H + TH], [t0, H + TH], [t0, H], [0, H]],
      [1, 1, 3.2, 1.8, 2.4, 2.4, 1.8, 3.2],
    );
    const grp = mk("g", {}, g);
    const back = mk("path", { class: "lo" }, grp);
    const face = mk("path", { class: i === restFocus ? "sil hi" : "sil" }, grp);
    const head = mk("path", { class: "nf" }, grp);
    const rules = mk("path", { class: "nf lo" }, grp);
    const punch = [];
    for (let k = 0; k < 6; k++) punch.push(mk("circle", { r: 1.05, class: "dot " + (k === (n - 1) % 6 ? "m" : "off") }, grp));
    const initA = i === restFocus ? -2 : REST;
    const initZ = i === restFocus ? 5 : 0;
    cards.push({ n, t0, shape, back, face, head, rules, punch, initA, initZ, a: tween(initA), z: tween(initZ) });
  }
  for (const [d, cls] of near) mk("path", { d, class: cls }, g);

  const top = (i) => P(W / 2, i * G + H * Math.sin(rad(REST)), H * Math.cos(rad(REST)));
  const c0 = top(0), c1 = top(1), d = [c1[0] - c0[0], c1[1] - c0[1]];
  const px0 = P(0, 0, 0), px1 = P(1, 0, 0), ex = [px1[0] - px0[0], px1[1] - px0[1]];
  const HALF = W / 2 + 6, det = d[0] * ex[1] - d[1] * ex[0];

  function hit([x, y]) {
    const qx = x - c0[0], qy = y - c0[1];
    const s = (qx * ex[1] - qy * ex[0]) / det, r = (d[0] * qy - d[1] * qx) / det;
    if (Math.abs(r) > HALF || s < -0.5 || s > N + 0.8) return -1;
    return clamp(Math.round(s), 0, N - 1);
  }

  function drawCard(i, th, lift) {
    const cd = cards[i], yb = i * G, s = Math.sin(rad(th)), c = Math.cos(rad(th));
    const w = (u, v) => P(u, yb + v * s, v * c + lift);
    const wb = (u, v) => P(u, yb + v * s - TK * c, v * c + TK * s + lift);
    cd.back.setAttribute("d", poly(cd.shape.map((p) => wb(p[0], p[1]))));
    cd.face.setAttribute("d", poly(cd.shape.map((p) => w(p[0], p[1]))));
    cd.head.setAttribute("d", seg(w(6, H - 11), w(W - 6, H - 11)));
    cd.rules.setAttribute("d", [H - 19, H - 27, H - 35].map((v) => seg(w(6, v), w(W - 6, v))).join(""));
    cd.punch.forEach((el, k) => {
      place(el, w(cd.t0 + TW / 2 + ((k % 3) - 1) * 4.2, H + TH / 2 + (0.5 - Math.floor(k / 3)) * 2.6));
    });
  }

  const B = register(stage, (_dt, now) => {
    let moving = false;
    cards.forEach((cd, i) => {
      drawCard(i, tval(cd.a, now), tval(cd.z, now));
      if (!tdone(cd.a, now) || !tdone(cd.z, now)) moving = true;
    });
    return moving;
  });
  bag.add(B.unregister);

  let act = -1;
  function setActive(a) {
    if (a === act) return;
    const now = performance.now(), from = a >= 0 ? a : act;
    act = a;
    const lit = a >= 0 ? a : restFocus;
    cards.forEach((cd, i) => {
      const delay = Math.abs(i - from) * 42;
      tset(cd.a, a < 0 ? cd.initA : i === a ? 0 : i < a ? BACK : FWD, now, delay);
      tset(cd.z, a < 0 ? cd.initZ : i === a ? LIFT : 0, now, delay);
      cd.face.classList.toggle("hi", i === lit);
    });
    read.textContent = a < 0 ? "rest" : `spec 0${N - a}`;
    B.wake();
  }

  cards.forEach((cd, i) => drawCard(i, cd.initA, cd.initZ));
  read.textContent = "rest";

  bag.add(
    pointer(stage, {
      move: (p) => setActive(hit(p)),
      down: (p) => setActive(hit(p)),
      leave: () => setActive(-1),
    }),
  );
  bag.add(() => svg.replaceChildren());
  return {
    destroy: bag.dispose,
    stops: [top(0), top(2), top(4), null],
  };
}

/* --------------------------------------------------------------------------
 * 5. FUNNEL — Growth & customer acquisition (7 stepped attribution columns)
 * -------------------------------------------------------------------------- */
function mountFunnel({ stage, svg, read }, restIdx = 4) {
  const bag = disposer();
  const N = 7, STEP = 18, W = 13, D = 46, HMAX = 62, PB = 6;
  const EXT = (N - 1) * STEP + W;
  const C = Cam(45, 0.5, 1.64);
  fit(C, [[-8, -8, -PB], [EXT + 8, D + 8, -PB], [EXT + 8, -8, -PB], [-8, D + 8, -PB], [0, 0, HMAX]], 200, 172);
  const P = proj(C), front = facing(C);

  const g = mk("g", {}, svg);
  const [pr, pi] = rings(-8, -8, EXT + 8, D + 8, 9, 2.2);
  reflect(svg, g, P, front, pr, -PB, 14);
  put(solid(g), prism(P, front, pr, pi, -PB, 0));

  const restFocus = clamp(restIdx % N, 0, N - 1);
  const restHeights = [14, 21, 29, 36, 46, 38, 28];

  const cols = [];
  for (let i = 0; i < N; i++) {
    const x0 = i * STEP;
    const h0 = restHeights[(i + (restFocus - 4) + N) % N];
    const [ring, inner] = rings(x0, 0, x0 + W, D, 3.6, 1.1);
    cols.push({ i, x0, cx: x0 + W / 2, h0, ring, inner, sp: spring(h0, { eps: 0.04 }), el: solid(g), drawn: NaN });
  }

  const peak = cols.reduce((a, b) => (b.h0 > a.h0 ? b : a));
  const mark = flatDot(g, C, 1.2, "dot");
  let want = peak, over = null;

  function drawCol(c) {
    const h = Math.max(2, c.sp.x);
    if (Math.abs(h - c.drawn) < 0.02) return;
    c.drawn = h;
    put(c.el, prism(P, front, c.ring, c.inner, 0, h));
    c.el.sil.classList.toggle("hi", c === want);
  }

  function drawMark() {
    want.el.g.after(mark);
    place(mark, P(want.cx, D / 2, Math.max(2, want.sp.x)));
  }

  const B = register(stage, (dt) => {
    let moving = false;
    for (const c of cols) {
      if (stepS(c.sp, dt)) moving = true;
      drawCol(c);
    }
    drawMark();
    return moving;
  });
  bag.add(B.unregister);

  function retarget() {
    const R = STEP * 2.6;
    let best = peak, bestD = Infinity;
    for (const c of cols) {
      if (!over) {
        c.sp.t = c.h0;
        continue;
      }
      const d = Math.abs(c.cx - over[0]);
      if (d < bestD) {
        bestD = d;
        best = c;
      }
      const u = clamp(d / R, 0, 1);
      c.sp.t = 10 + (HMAX - 10) * Math.pow(1 - u, 1.7);
    }
    want = over ? best : peak;
    cols.forEach((c) => c.el.sil.classList.toggle("hi", c === want));
    read.textContent = over ? `ch 0${want.i + 1}` : "rest";
    B.wake();
  }

  cols.forEach(drawCol);
  drawMark();
  read.textContent = "rest";

  bag.add(
    pointer(stage, {
      move: (p) => { over = unproj(C, p[0], p[1], 0); retarget(); },
      down: (p) => { over = unproj(C, p[0], p[1], 0); retarget(); },
      leave: () => { over = null; retarget(); },
    }),
  );
  bag.add(() => svg.replaceChildren());
  return {
    destroy: bag.dispose,
    stops: [
      P(cols[1].cx, D / 2, 0),
      P(cols[4].cx, D / 2, 0),
      P(cols[6].cx, D / 2, 0),
      null,
    ],
  };
}

const MOUNTERS = {
  "web-and-software-engineering": mountStack,
  "mobile-app-development": mountHandset,
  "ai-and-workflow-automation": mountRelay,
  "brand-and-product-design": mountSpecimen,
  "growth-and-customer-acquisition": mountFunnel,
};

export function initServiceHairline(root) {
  inject(document);
  const stage = root.querySelector("[data-hairline]");
  const svg = root.querySelector("[data-hl-svg]");
  const read = root.querySelector("[data-hl-read]");
  if (!(stage instanceof HTMLElement) || !(svg instanceof SVGSVGElement) || !(read instanceof HTMLElement)) {
    return () => {};
  }

  const category = root.getAttribute("data-hl-category") || "web-and-software-engineering";
  const restIdx = Number(root.getAttribute("data-hl-seed") || "0") || 0;
  const mount = MOUNTERS[category] || mountStack;
  const instance = mount({ stage, svg, read }, restIdx);

  let activeTour = null;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduced && instance.stops) {
    // Gentle single intro lap; yields immediately when user moves pointer
    activeTour = tour(stage, instance.stops);
  }

  return () => {
    activeTour?.stop();
    instance.destroy();
  };
}
