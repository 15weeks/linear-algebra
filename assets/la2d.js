/* MATH240 평면 그림 엔진 + matrix 도구 (외부 library 없음). la.js, la3d.js 다음에 읽는다.
   MATH240 plane-figure engine + matrix helpers (no external library). Load after la.js and la3d.js.

   평면 그림 / plane figures
     const f = fig2("cv1", w => Math.min(420, w * 0.72), (P, c, f) => {
       P.grid(1); P.axes({ ticks: 1 });
       P.tgrid(A, { color: c.sig });                       // A가 옮긴 격자 / the grid moved by A
       P.arrow([0, 0], [2, 1], { color: c.fa, lw: 2.6 });  // 세계 좌표 / world coordinates
       P.label([2, 1], "v", { color: c.fa, bold: true });
     }, { xr: [-4, 4], yr: [-3, 3], pick: (x, y, f) => f.near([p, q], x, y), drag: (i, x, y, f) => { … } });
   - 세계 좌표 [x, y], y가 위. 가로·세로 축척이 같다 (격자가 정사각형). xr, yr가 다 보이게 맞추고 남는 방향은 넓어진다.
     World coordinates [x, y], y up, the same scale on both axes (square grid). xr and yr always fit; the spare direction widens.
   - pick(wx, wy, f) → hit | null, drag(hit, wx, wy, f): 세계 좌표로 / in world coordinates. f.near(pts, wx, wy, rad px) → 가장 가까운 점 번호 / index of the nearest point.
   - 그림은 매번 build로 다시 그린다. 글자 (label, text)는 늘 맨 위에 halo와 함께. / The figure is rebuilt by build on every paint; labels go on top with a halo.

   matrix 도구 / matrix helpers
   - Q: 분수 (row operation 단계를 정확히 보여 줄 때) / fractions (exact row-operation steps)
   - rowSteps(A, {aug, rref}): row operation 단계 기록 / record of row-operation steps; opTex(op): 단계 이름 (KaTeX) / the step's name in KaTeX
   - texMat(M, o): matrix → KaTeX (augmented 막대, pivot 상자, 바뀐 행, 열 색) / matrix → KaTeX (augmented bar, pivot boxes, changed row, column colours)
   - Mx: 숫자 matrix 계산 (곱, transpose, det, inv, solve, rank, 2×2 eigen, 대칭 eigen) / numeric matrix work (products, transpose, det, inv, solve, rank, 2×2 eigen, symmetric eigen)
   - stepper(ids, n, on): 처음·이전·다음 button / reset · back · next buttons */
"use strict";

/* ---------- 2D vector ---------- */
const V2 = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1]],
  sub: (a, b) => [a[0] - b[0], a[1] - b[1]],
  mul: (a, s) => [a[0] * s, a[1] * s],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1],
  len: a => Math.hypot(a[0], a[1]),
  unit: a => { const l = Math.hypot(a[0], a[1]) || 1; return [a[0] / l, a[1] / l]; },
  perp: a => [-a[1], a[0]],
  lerp: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t],
  cross: (a, b) => a[0] * b[1] - a[1] * b[0]   // 부호 있는 넓이 / signed area
};

/* ---------- 평면 그림 / plane figure ---------- */
class Plane {
  constructor(ctx, w, h, c, o) {
    this.ctx = ctx; this.c = c; this.w = w; this.h = h; this.top = []; this.o = o;
    const pad = o.pad ?? 14, xr = o.xr || [-5, 5], yr = o.yr || [-5, 5];
    const s = Math.min((w - 2 * pad) / (xr[1] - xr[0]), (h - 2 * pad) / (yr[1] - yr[0]));
    this.s = s;
    this.cx = w / 2 - s * (xr[0] + xr[1]) / 2 + (o.offx || 0);
    this.cy = h / 2 + s * (yr[0] + yr[1]) / 2 + (o.offy || 0);
    this.x0 = -this.cx / s; this.x1 = (w - this.cx) / s; this.y0 = (this.cy - h) / s; this.y1 = this.cy / s;  // 보이는 세계 / visible world
  }
  X(x) { return this.cx + this.s * x; }
  Y(y) { return this.cy - this.s * y; }
  S(p) { return [this.cx + this.s * p[0], this.cy - this.s * p[1]]; }
  W(sx, sy) { return [(sx - this.cx) / this.s, (this.cy - sy) / this.s]; }
  /* 바탕 격자 / background grid. o: color, alpha, lw */
  grid(step = 1, o = {}) {
    const ctx = this.ctx, c = this.c;
    ctx.save(); ctx.strokeStyle = o.color || c.line; ctx.globalAlpha = o.alpha ?? 0.8; ctx.lineWidth = o.lw || 1; ctx.beginPath();
    for (let x = Math.ceil(this.x0 / step) * step; x <= this.x1 + 1e-9; x += step) { const X = Math.round(this.X(x)) + 0.5; ctx.moveTo(X, 0); ctx.lineTo(X, this.h); }
    for (let y = Math.ceil(this.y0 / step) * step; y <= this.y1 + 1e-9; y += step) { const Y = Math.round(this.Y(y)) + 0.5; ctx.moveTo(0, Y); ctx.lineTo(this.w, Y); }
    ctx.stroke(); ctx.restore();
  }
  /* 좌표축 / axes. o: ticks (간격 / step, 0 = 없음), labels (false 또는 함수 (t, 축 0|1) → 보일지 / false or a function), names ["x", "y"], color */
  axes(o = {}) {
    const ctx = this.ctx, c = this.c, col = o.color || c.muted, st = o.ticks === undefined ? 1 : o.ticks;
    const names = o.names || ["x", "y"];
    const xa = [this.x0 + 4 / this.s, this.x1 - 4 / this.s], ya = [this.y0 + 4 / this.s, this.y1 - 4 / this.s];
    if (this.y0 < 0 && this.y1 > 0) arrow(ctx, this.X(xa[0]), this.Y(0), this.X(xa[1]), this.Y(0), col, 1.3, 8);
    if (this.x0 < 0 && this.x1 > 0) arrow(ctx, this.X(0), this.Y(ya[0]), this.X(0), this.Y(ya[1]), col, 1.3, 8);
    if (st > 0) {
      ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 1; ctx.beginPath();
      for (let t = Math.ceil(xa[0] / st) * st; t < xa[1] - 12 / this.s; t += st) { if (Math.abs(t) < 1e-9) continue; ctx.moveTo(this.X(t), this.Y(0) - 3.5); ctx.lineTo(this.X(t), this.Y(0) + 3.5); }
      for (let t = Math.ceil(ya[0] / st) * st; t < ya[1] - 12 / this.s; t += st) { if (Math.abs(t) < 1e-9) continue; ctx.moveTo(this.X(0) - 3.5, this.Y(t)); ctx.lineTo(this.X(0) + 3.5, this.Y(t)); }
      ctx.stroke(); ctx.restore();
      if (o.labels !== false) {
        const show = typeof o.labels === "function" ? o.labels : () => true;
        for (let t = Math.ceil(xa[0] / st) * st; t < xa[1] - 12 / this.s; t += st) if (Math.abs(t) > 1e-9 && show(t, 0)) this.top.push(cx => txt(cx, fx(t, 2), this.X(t), this.Y(0) + 15, { color: c.muted, size: 10, mono: true, align: "center", halo: c.bg }));
        for (let t = Math.ceil(ya[0] / st) * st; t < ya[1] - 12 / this.s; t += st) if (Math.abs(t) > 1e-9 && show(t, 1)) this.top.push(cx => txt(cx, fx(t, 2), this.X(0) - 6, this.Y(t) + 3.5, { color: c.muted, size: 10, mono: true, align: "right", halo: c.bg }));
      }
    }
    if (names[0]) this.top.push(cx => txt(cx, names[0], this.X(xa[1]) - 2, this.Y(0) - 7, { color: c.ink, size: 13, it: true, align: "right", halo: c.bg }));
    if (names[1]) this.top.push(cx => txt(cx, names[1], this.X(0) + 7, this.Y(ya[1]) + 10, { color: c.ink, size: 13, it: true, halo: c.bg }));
  }
  /* matrix A가 옮긴 격자 / the grid moved by the matrix A = [[a, b], [c, d]]. o: color, alpha, lw, n (격자선 수 / lines each way), step */
  tgrid(A, o = {}) {
    const ctx = this.ctx, n = o.n || 14, st = o.step || 1, col = o.color || this.c.sig;
    const T = p => [A[0][0] * p[0] + A[0][1] * p[1], A[1][0] * p[0] + A[1][1] * p[1]];
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, this.w, this.h); ctx.clip();
    ctx.strokeStyle = col; ctx.lineCap = "round";
    for (let k = -n; k <= n; k++) {
      const v = k * st, main = Math.abs(v) < 1e-9;
      ctx.globalAlpha = main ? Math.min(1, (o.alpha ?? 0.45) + 0.35) : (o.alpha ?? 0.45); ctx.lineWidth = main ? (o.lw || 1) + 0.8 : (o.lw || 1);
      [[[v, -n * st], [v, n * st]], [[-n * st, v], [n * st, v]]].forEach(([a, b]) => {
        const P = this.S(T(a)), Q = this.S(T(b)); ctx.beginPath(); ctx.moveTo(P[0], P[1]); ctx.lineTo(Q[0], Q[1]); ctx.stroke();
      });
    }
    ctx.restore();
  }
  seg(a, b, o = {}) { line(this.ctx, [this.S(a), this.S(b)], o.color || this.c.ink, o.lw || 1.5, o.dash || null); }
  path(pts, o = {}) { if (o.alpha !== undefined) { this.ctx.save(); this.ctx.globalAlpha = o.alpha; } line(this.ctx, pts.map(p => this.S(p)), o.color || this.c.ink, o.lw || 1.8, o.dash || null); if (o.alpha !== undefined) this.ctx.restore(); }
  /* 다각형 / polygon. o: fill, alpha, stroke, lw, dash */
  poly(pts, o = {}) {
    const ctx = this.ctx; ctx.save(); ctx.beginPath(); pts.forEach((p, i) => { const q = this.S(p); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); ctx.closePath();
    if (o.fill) { ctx.globalAlpha = o.alpha ?? 0.3; ctx.fillStyle = o.fill; ctx.fill(); ctx.globalAlpha = 1; }
    if (o.stroke) { ctx.strokeStyle = o.stroke; ctx.lineWidth = o.lw || 1.5; if (o.dash) ctx.setLineDash(o.dash); ctx.stroke(); }
    ctx.restore();
  }
  /* 화살표 / arrow. o: color, lw, head (px), dash, alpha */
  arrow(a, b, o = {}) {
    const P = this.S(a), Q = this.S(b), ctx = this.ctx, col = o.color || this.c.ink, lw = o.lw || 2.4, dist = Math.hypot(Q[0] - P[0], Q[1] - P[1]);
    if (dist < 1.5) { this.point(b, { r: lw * 1.3, fill: col, stroke: "transparent" }); return; }
    const ang = Math.atan2(Q[1] - P[1], Q[0] - P[0]), L = Math.min(o.head || 10, dist * 0.6);
    ctx.save(); ctx.globalAlpha = o.alpha ?? 1;
    line(ctx, [P, [Q[0] - 0.6 * L * Math.cos(ang), Q[1] - 0.6 * L * Math.sin(ang)]], col, lw, o.dash || null);
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(Q[0], Q[1]);
    ctx.lineTo(Q[0] - L * Math.cos(ang - 0.4), Q[1] - L * Math.sin(ang - 0.4)); ctx.lineTo(Q[0] - L * Math.cos(ang + 0.4), Q[1] - L * Math.sin(ang + 0.4));
    ctx.closePath(); ctx.fill(); ctx.restore();
  }
  /* 점 / point. o: r, fill, stroke, ring (끌 수 있는 손잡이 표시 / marks a draggable handle) */
  point(p, o = {}) {
    const q = this.S(p), ctx = this.ctx, c = this.c;
    if (o.ring) { ctx.save(); ctx.globalAlpha = 0.25; dot(ctx, q[0], q[1], (o.r || 5) + 6, o.fill || c.ink); ctx.restore(); }
    ctx.save(); dot(ctx, q[0], q[1], o.r || 5, o.fill || c.ink, o.stroke === undefined ? c.bg : o.stroke); ctx.restore();
  }
  /* 글자 (맨 위, halo) / label (on top, with a halo). o: color, size, dx, dy, align, it, bold, w, halo:false */
  label(p, s, o = {}) {
    const q = this.S(p), c = this.c;
    this.top.push(ctx => txt(ctx, s, q[0] + (o.dx ?? 7), q[1] + (o.dy ?? -7), { color: o.color || c.ink, size: o.size || 13, align: o.align || "left", it: o.it, bold: o.bold, w: o.w || "600", mono: o.mono, halo: o.halo === false ? null : c.bg }));
  }
  /* 화면 좌표 글자 / text at screen coordinates */
  text(sx, sy, s, o = {}) { const c = this.c; this.top.push(ctx => txt(ctx, s, sx, sy, { color: o.color || c.muted, size: o.size || 11.5, align: o.align || "left", it: o.it, bold: o.bold, w: o.w, mono: o.mono, halo: o.halo === false ? null : c.bg })); }
  /* 끝없는 직선: p를 지나고 방향 d / an endless line through p with direction d */
  line(p, d, o = {}) {
    const L = V2.len(d); if (L < 1e-12) return;
    const R = 2 * Math.hypot(this.x1 - this.x0, this.y1 - this.y0) + Math.hypot(p[0], p[1]);
    const u = [d[0] / L, d[1] / L];
    this.ctx.save(); if (o.alpha !== undefined) this.ctx.globalAlpha = o.alpha;
    this.seg(V2.add(p, V2.mul(u, -R)), V2.add(p, V2.mul(u, R)), o); this.ctx.restore();
  }
  /* 직선 a x + b y = k / the line a x + b y = k */
  lineEq(a, b, k, o = {}) {
    if (Math.abs(a) < 1e-12 && Math.abs(b) < 1e-12) return false;
    const n2 = a * a + b * b, p = [a * k / n2, b * k / n2];
    this.line(p, [-b, a], o); return true;
  }
  circle(cen, r, o = {}) {
    const ctx = this.ctx, q = this.S(cen); ctx.save(); ctx.beginPath(); ctx.arc(q[0], q[1], r * this.s, 0, 2 * Math.PI);
    if (o.fill) { ctx.globalAlpha = o.alpha ?? 0.25; ctx.fillStyle = o.fill; ctx.fill(); ctx.globalAlpha = 1; }
    ctx.strokeStyle = o.color || this.c.ink; ctx.lineWidth = o.lw || 1.5; if (o.dash) ctx.setLineDash(o.dash); if (o.color !== "none") ctx.stroke(); ctx.restore();
  }
  /* 곡선 t → [x, y] / a curve t → [x, y]. o: n, color, lw, dash */
  curve(fn, t0, t1, o = {}) {
    const n = o.n || 120, pts = [];
    for (let i = 0; i <= n; i++) { const p = fn(t0 + (t1 - t0) * i / n); if (p && isFinite(p[0]) && isFinite(p[1])) pts.push(p); else if (pts.length > 1) { this.path(pts, o); pts.length = 0; } }
    if (pts.length > 1) this.path(pts, o);
  }
  /* 직각 표시 (화면 px 크기) / right-angle mark (size in screen px) at q between directions u, v */
  rightMark(q, u, v, size = 9, o = {}) {
    const a = V2.unit(u), b = V2.unit(v), k = size / this.s;
    this.path([V2.add(q, V2.mul(a, k)), V2.add(V2.add(q, V2.mul(a, k)), V2.mul(b, k)), V2.add(q, V2.mul(b, k))], { color: o.color || this.c.muted, lw: 1.3 });
  }
  flush() { this.top.forEach(fn => fn(this.ctx)); }
}

function fig2(id, hf, build, opts = {}) {
  let f;
  f = fig(id, hf, (ctx, w, h, c) => {
    const P = new Plane(ctx, w, h, c, opts); f.P = P;
    build(P, c, f);
    P.flush();
    const hint = opts.hint === undefined ? (opts.pick ? tr("● 점을 끌어 보세요", "● drag the points") : null) : opts.hint;
    if (hint && !f.touched) txt(ctx, hint, w - 8, h - 8, { color: c.muted, size: 11, align: "right", halo: c.bg });
  });
  f.touched = false;
  f.repaint = () => paint(f);
  f.toWorld = (sx, sy) => (f.P ? f.P.W(sx, sy) : [0, 0]);
  f.near = (pts, wx, wy, rad = 18) => {
    if (!f.P) return null; const [sx, sy] = f.P.S([wx, wy]); let best = null, bd = rad;
    pts.forEach((p, i) => { if (!p) return; const q = f.P.S(p), d = Math.hypot(q[0] - sx, q[1] - sy); if (d < bd) { bd = d; best = i; } });
    return best;
  };
  if (opts.pick) {
    const cv = f.cv; let on = null, raf = 0;
    cv.style.touchAction = opts.touch || "none";
    const pos = ev => { const r = cv.getBoundingClientRect(); return [ev.clientX - r.left, ev.clientY - r.top]; };
    const redraw = () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; paint(f); if (opts.after) opts.after(f); }); };
    const has = v => v !== null && v !== undefined;
    cv.addEventListener("pointerdown", ev => {
      const [sx, sy] = pos(ev), [wx, wy] = f.toWorld(sx, sy); on = opts.pick(wx, wy, f);
      if (has(on)) { f.touched = true; try { cv.setPointerCapture(ev.pointerId); } catch (e) { /* 합성 event / synthetic event */ } opts.drag(on, wx, wy, f); redraw(); ev.preventDefault(); }
    });
    cv.addEventListener("pointermove", ev => {
      const [sx, sy] = pos(ev), [wx, wy] = f.toWorld(sx, sy);
      if (has(on)) { opts.drag(on, wx, wy, f); redraw(); }
      else cv.style.cursor = has(opts.pick(wx, wy, f)) ? "grab" : "default";
    });
    const end = () => { on = null; };
    cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
  }
  return f;
}

/* ---------- 분수 / fractions ---------- */
function gcdI(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { const t = a % b; a = b; b = t; } return a || 1; }
/* 소수 → 가까운 분수 (연분수, 분모 ≤ maxD) / decimal → nearest fraction (continued fraction, denominator ≤ maxD) */
function ratApprox(x, maxD = 1000) {
  if (Number.isInteger(x)) return [x, 1];
  let h0 = 0, h1 = 1, k0 = 1, k1 = 0, v = x;
  for (let i = 0; i < 40; i++) {
    const a = Math.floor(v), h2 = a * h1 + h0, k2 = a * k1 + k0;
    if (k2 > maxD) break;
    h0 = h1; h1 = h2; k0 = k1; k1 = k2;
    if (Math.abs(v - a) < 1e-12) break;
    v = 1 / (v - a);
  }
  return [h1, k1];
}
class Q {
  constructor(n, d = 1) {
    if (!Number.isInteger(n) || !Number.isInteger(d) || d === 0) throw new Error("Q(" + n + ", " + d + ")");
    if (d < 0) { n = -n; d = -d; }
    const g = gcdI(n, d); this.n = n / g; this.d = d / g;
  }
  // Q.of(3, 4) = 3/4 도 된다 (두 번째 인수 = 분모) / Q.of(3, 4) = 3/4 works too (second argument = denominator)
  static of(x, den) { if (den !== undefined) return new Q(x, den); if (x instanceof Q) return x; if (Number.isInteger(x)) return new Q(x, 1); const [n, d] = ratApprox(x); return new Q(n, d); }
  add(b) { b = Q.of(b); return new Q(this.n * b.d + b.n * this.d, this.d * b.d); }
  sub(b) { b = Q.of(b); return new Q(this.n * b.d - b.n * this.d, this.d * b.d); }
  mul(b) { b = Q.of(b); return new Q(this.n * b.n, this.d * b.d); }
  div(b) { b = Q.of(b); if (!b.n) throw new Error("division by 0"); return new Q(this.n * b.d, this.d * b.n); }
  neg() { return new Q(-this.n, this.d); }
  get zero() { return this.n === 0; }
  get one() { return this.n === 1 && this.d === 1; }
  eq(b) { b = Q.of(b); return this.n === b.n && this.d === b.d; }
  valueOf() { return this.n / this.d; }
  /* 글자: 진짜 빼기표 / text with a true minus sign */
  toString() { const a = Math.abs(this.n); return (this.n < 0 ? "−" : "") + (this.d === 1 ? String(a) : a + "/" + this.d); }
  /* KaTeX: o.slash = 3/4 꼴 (좁은 곳) / 3/4 form for tight spots */
  tex(o = {}) { const a = Math.abs(this.n); return (this.n < 0 ? "-" : "") + (this.d === 1 ? String(a) : (o.slash ? a + "/" + this.d : "\\tfrac{" + a + "}{" + this.d + "}")); }
}
const qMat = A => A.map(r => r.map(v => Q.of(v)));
const copyMat = A => A.map(r => r.slice());

/* ---------- row operation 단계 / row-operation steps ----------
   rowSteps(A, o): A = 숫자나 Q의 matrix. o.aug = 막대 오른쪽 열 수 (그 열에서는 pivot을 찾지 않음), o.rref = true면 reduced echelon form까지
   (앞으로 elimination → echelon, 그다음 아래에서 위로: pivot을 1로, pivot 위를 0으로)
   A = matrix of numbers or Q. o.aug = columns right of the bar (no pivots searched there); o.rref = true goes on to the reduced echelon form
   o.full = true면 막대 오른쪽에서도 pivot을 찾는다 (해가 없는 [0 … 0 | c]가 [0 … 0 | 1]로) / o.full = true also searches pivots right of the bar (an inconsistent [0 … 0 | c] becomes [0 … 0 | 1])
   (forward elimination → echelon form, then bottom-up: scale pivots to 1, clear above the pivots)
   반환 / returns [{op, M, piv}]: op null (시작 / start) | {t:"swap", i, j} | {t:"scale", i, k} | {t:"add", i, j, k} (R_i ← R_i + k R_j); piv = 지금까지 정한 pivot 위치 [[행, 열]] / pivot positions so far */
function rowSteps(A0, o = {}) {
  const A = qMat(A0), m = A.length, n = A[0].length - (o.full ? 0 : (o.aug || 0)), out = [{ op: null, M: copyMat(A), piv: [] }], piv = [];
  const rec = op => out.push({ op, M: copyMat(A), piv: piv.slice() });
  let r = 0;
  for (let c = 0; c < n && r < m; c++) {
    let p = -1; for (let i = r; i < m; i++) if (!A[i][c].zero) { p = i; break; }  // 손계산처럼 맨 위의 0 아닌 수 / the topmost nonzero entry, as by hand
    if (p < 0) continue;
    if (p !== r) { [A[p], A[r]] = [A[r], A[p]]; rec({ t: "swap", i: r, j: p }); }
    piv.push([r, c]);
    for (let i = r + 1; i < m; i++) {
      if (A[i][c].zero) continue;
      const k = A[i][c].div(A[r][c]).neg(); A[i] = A[i].map((v, j) => v.add(A[r][j].mul(k))); rec({ t: "add", i, j: r, k });
    }
    r++;
  }
  if (out.length === 1 || out[out.length - 1].piv.length !== piv.length) out.push({ op: { t: "mark" }, M: copyMat(A), piv: piv.slice() });  // pivot 표시만 / pivots marked only
  if (o.rref) {
    for (let q = piv.length - 1; q >= 0; q--) {
      const [pr, pc] = piv[q];
      if (!A[pr][pc].one) { const k = Q.of(1).div(A[pr][pc]); A[pr] = A[pr].map(v => v.mul(k)); rec({ t: "scale", i: pr, k }); }
      for (let i = pr - 1; i >= 0; i--) {
        if (A[i][pc].zero) continue;
        const k = A[i][pc].neg(); A[i] = A[i].map((v, j) => v.add(A[pr][j].mul(k))); rec({ t: "add", i, j: pr, k });
      }
    }
  }
  return out;
}
/* 단계 이름 (KaTeX) / the step's name in KaTeX: R_2 \to R_2 - 2R_1 */
function opTex(op) {
  if (!op) return "\\text{start}";
  if (op.t === "mark") return "\\text{pivots}";
  const R = i => "R_{" + (i + 1) + "}";
  if (op.t === "swap") return R(op.i) + " \\leftrightarrow " + R(op.j);
  if (op.t === "scale") return R(op.i) + " \\to " + (op.k.eq(-1) ? "-" : op.k.tex()) + R(op.i);
  const k = op.k, a = k.n < 0 ? k.neg() : k;
  return R(op.i) + " \\to " + R(op.i) + (k.n < 0 ? " - " : " + ") + (a.one ? "" : a.tex()) + R(op.j);
}
/* matrix → KaTeX / matrix → KaTeX
   o: aug (막대 오른쪽 열 수 / columns right of the bar), piv ([[r, c]] 상자 / boxed), hl (강조할 행 / row to highlight),
      dim ([행] 흐리게 / dimmed rows), col (열마다 색 macro, 예 / colour macro per column, e.g. ["\\Co", "\\Cg", "\\Cb", "\\Cr"]), d (소수 자리 / decimals for plain numbers),
      cell (함수 (글자, i, j) → 글자 / function to post-process each entry) */
function numTex(v, d = 2) { return fx(v, d).replace("−", "-"); }
function texMat(M, o = {}) {
  const m = M.length, n = M[0].length, aug = o.aug || 0;
  const cell = (v, i, j) => {
    let s = v instanceof Q ? v.tex(o) : typeof v === "number" ? numTex(v, o.d ?? 2) : String(v);
    if (o.cell) s = o.cell(s, i, j);
    if (o.col && o.col[j]) s = o.col[j] + "{" + s + "}";
    if (o.piv && o.piv.some(p => p[0] === i && p[1] === j)) s = "\\Pv{" + s + "}";
    if (o.hl === i) s = "\\Hl{" + s + "}";
    if (o.dim && o.dim.includes(i)) s = "\\Dm{" + s + "}";
    return s;
  };
  const spec = aug ? "r".repeat(n - aug) + "|" + "r".repeat(aug) : "r".repeat(n);
  return "\\left[\\begin{array}{" + spec + "}" + M.map((r, i) => r.map((v, j) => cell(v, i, j)).join(" & ")).join(" \\\\ ") + "\\end{array}\\right]";
}
/* 열 vector → KaTeX / column vector → KaTeX */
const texVec = (v, o = {}) => texMat(v.map(x => [x]), o);

/* ---------- 숫자 matrix 계산 / numeric matrix work (행의 배열 / arrays of rows) ---------- */
const Mx = {
  I: n => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => +(i === j))),
  T: A => A[0].map((_, j) => A.map(r => r[j])),
  mv: (A, x) => A.map(r => r.reduce((s, v, j) => s + v * x[j], 0)),
  mm: (A, B) => A.map(r => B[0].map((_, j) => r.reduce((s, v, k) => s + v * B[k][j], 0))),
  add: (A, B) => A.map((r, i) => r.map((v, j) => v + B[i][j])),
  scale: (A, s) => A.map(r => r.map(v => v * s)),
  col: (A, j) => A.map(r => r[j]),
  /* 부분 pivoting elimination으로 det / det by elimination with partial pivoting */
  det(A0) {
    const A = A0.map(r => r.slice()), n = A.length; let d = 1;
    for (let c = 0; c < n; c++) {
      let p = c; for (let i = c + 1; i < n; i++) if (Math.abs(A[i][c]) > Math.abs(A[p][c])) p = i;
      if (Math.abs(A[p][c]) < 1e-12) return 0;
      if (p !== c) { [A[p], A[c]] = [A[c], A[p]]; d = -d; }
      d *= A[c][c];
      for (let i = c + 1; i < n; i++) { const k = A[i][c] / A[c][c]; for (let j = c; j < n; j++) A[i][j] -= k * A[c][j]; }
    }
    return d;
  },
  /* Gauss–Jordan inverse (특이하면 null) / inverse by Gauss–Jordan (null when singular) */
  inv(A0) {
    const n = A0.length, A = A0.map((r, i) => [...r, ...Mx.I(n)[i]]);
    for (let c = 0; c < n; c++) {
      let p = c; for (let i = c + 1; i < n; i++) if (Math.abs(A[i][c]) > Math.abs(A[p][c])) p = i;
      if (Math.abs(A[p][c]) < 1e-12) return null;
      [A[p], A[c]] = [A[c], A[p]];
      const k = A[c][c]; for (let j = 0; j < 2 * n; j++) A[c][j] /= k;
      for (let i = 0; i < n; i++) if (i !== c) { const m = A[i][c]; for (let j = 0; j < 2 * n; j++) A[i][j] -= m * A[c][j]; }
    }
    return A.map(r => r.slice(n));
  },
  solve(A, b) { const Ai = Mx.inv(A); return Ai ? Mx.mv(Ai, b) : null; },
  /* 숫자 rank (tol 이하는 0) / numeric rank (entries below tol count as 0) */
  rank(A0, tol = 1e-9) {
    const A = A0.map(r => r.slice()), m = A.length, n = A[0].length; let r = 0;
    for (let c = 0; c < n && r < m; c++) {
      let p = r; for (let i = r + 1; i < m; i++) if (Math.abs(A[i][c]) > Math.abs(A[p][c])) p = i;
      if (Math.abs(A[p][c]) < tol) continue;
      [A[p], A[r]] = [A[r], A[p]];
      for (let i = r + 1; i < m; i++) { const k = A[i][c] / A[r][c]; for (let j = c; j < n; j++) A[i][j] -= k * A[r][j]; }
      r++;
    }
    return r;
  },
  /* 2×2 eigen: 실수면 {real: true, l: [λ1 ≥ λ2], v: [v1, v2] (unit)}, 복소면 {real: false, re, im} / 2×2 eigen: real → sorted values + unit vectors, complex → re ± i im */
  eig2(A) {
    const a = A[0][0], b = A[0][1], c = A[1][0], d = A[1][1], tr2 = (a + d) / 2, det = a * d - b * c, disc = tr2 * tr2 - det;
    if (disc < -1e-12) return { real: false, re: tr2, im: Math.sqrt(-disc) };
    const s = Math.sqrt(Math.max(0, disc)), l = [tr2 + s, tr2 - s];
    const vec = lam => {
      const r1 = [a - lam, b], r2 = [c, d - lam], r = Math.hypot(...r1) >= Math.hypot(...r2) ? r1 : r2;
      if (Math.hypot(...r) < 1e-12) return null;  // A = λI: 모든 방향 / every direction
      return V2.unit([-r[1], r[0]]);
    };
    return { real: true, l, v: [vec(l[0]), vec(l[1])] };
  },
  /* symmetric matrix의 eigen (Jacobi 회전) / eigen of a symmetric matrix (Jacobi rotations): {l: [큰 것부터 / descending], V: 열 = unit eigenvector / columns = unit eigenvectors} */
  symEig(S0) {
    const n = S0.length, S = S0.map(r => r.slice()), V = Mx.I(n);
    for (let sweep = 0; sweep < 60; sweep++) {
      let off = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) off += S[i][j] * S[i][j];
      if (off < 1e-22) break;
      for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
        if (Math.abs(S[p][q]) < 1e-15) continue;
        const th = 0.5 * Math.atan2(2 * S[p][q], S[q][q] - S[p][p]), co = Math.cos(th), si = Math.sin(th);
        for (let k = 0; k < n; k++) { const a = S[k][p], b = S[k][q]; S[k][p] = co * a - si * b; S[k][q] = si * a + co * b; }
        for (let k = 0; k < n; k++) { const a = S[p][k], b = S[q][k]; S[p][k] = co * a - si * b; S[q][k] = si * a + co * b; }
        for (let k = 0; k < n; k++) { const a = V[k][p], b = V[k][q]; V[k][p] = co * a - si * b; V[k][q] = si * a + co * b; }
      }
    }
    const idx = [...Array(n).keys()].sort((i, j) => S[j][j] - S[i][i]);
    return { l: idx.map(i => S[i][i]), V: V.map(r => idx.map(i => r[i])) };
  }
};

/* ---------- 단계 button / step buttons ----------
   stepper({reset, back, next, label}, n, on): button id들, 단계 수, on(k) 호출 / button ids, number of steps, calls on(k). 반환 / returns {go(k), get k, set n} */
function stepper(ids, n, on, start = 0) {
  let k = start, N = n;
  const $ = id => (id ? document.getElementById(id) : null), bR = $(ids.reset), bB = $(ids.back), bN = $(ids.next), lab = $(ids.label);
  const go = v => {
    k = Math.max(0, Math.min(N - 1, v));
    if (bB) bB.disabled = k === 0; if (bN) bN.disabled = k === N - 1; if (bR) bR.disabled = k === 0;
    if (lab) lab.textContent = tr("단계 ", "Step ") + k + " / " + (N - 1);
    on(k);
  };
  if (bR) bR.addEventListener("click", () => go(0));
  if (bB) bB.addEventListener("click", () => go(k - 1));
  if (bN) bN.addEventListener("click", () => go(k + 1));
  go(start);
  return { go, get k() { return k; }, set n(v) { N = v; go(Math.min(k, N - 1)); } };
}

/* ---------- 식 글자 / equation text ----------
   eqLhs([1, -2, 0.5], ["x", "y", "z"]) → "x - 2y + \tfrac{1}{2}z" (0은 빼고, 1은 숨김 / zeros dropped, 1 hidden)
   sysTex(M, vars, o): matrix의 행마다 식 하나 (aligned). o.col = 행마다 색 macro (예 / e.g. ["\\Co", "\\Cg", "\\Cb"]) */
function eqLhs(row, vars) {
  let s = "";
  row.forEach((v, j) => {
    const q = Q.of(v); if (q.zero) return;
    const a = q.n < 0 ? q.neg() : q, coef = a.one ? "" : a.tex();
    s += (s ? (q.n < 0 ? " - " : " + ") : (q.n < 0 ? "-" : "")) + coef + vars[j];
  });
  return s || "0";
}
function sysTex(M, vars, o = {}) {
  const n = vars.length;
  return "\\begin{aligned}" + M.map((r, i) => {
    const L = eqLhs(r.slice(0, n), vars), R = Q.of(r[n]).tex(), col = o.col && o.col[i];
    return (col ? col + "{" + L + "}" : L) + " &= " + (col ? col + "{" + R + "}" : R);
  }).join(" \\\\ ") + "\\end{aligned}";
}
/* 읽기 칸에 글과 식을 섞어 쓴다 (KaTeX 안에는 한글을 넣지 않는다)
   Write text and formulas mixed into a readout (never Korean inside KaTeX)
   parts: 문자열 (글 / text) | {tex, d (따로 선 식 / display)} | {b: 굵은 글 / bold text} | {br: true} */
function readMix(id, parts) {
  const el = typeof id === "string" ? document.getElementById(id) : id; if (!el) return;
  el.textContent = "";
  parts.forEach(p => {
    if (typeof p === "string") el.append(p);
    else if (p.br) el.append(document.createElement("br"));
    else if (p.b !== undefined) { const b = document.createElement("b"); b.textContent = p.b; el.append(b); }
    else if (p.tex !== undefined) { const s = document.createElement(p.d ? "div" : "span"); texInto(s, p.tex, !!p.d); el.append(s); }
  });
}
