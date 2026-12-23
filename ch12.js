/* 12장 linear transformation: 그림 code (la.js, la3d.js, la2d.js 다음에 읽는다)
   Chapter 12, Linear Transformations: figure code (loaded after la.js, la3d.js and la2d.js)
   색 약속 / colour code: T(e₁)·첫째 column = 주황 (c.miss), T(e₂)·둘째 = 초록 (c.ok), 3D 셋째 = 파랑 (c.sig),
   입력 x = 검정 (c.ink), 출력 T(x)·range = 빨강 (c.fa), kernel 같은 특별한 방향 = 보라 (c.vio), 옮긴 격자 = 옅은 파랑 */
"use strict";

const H2 = w => Math.round(Math.min(460, Math.max(300, w * 0.62)));   // 평면 그림 높이 / plane-figure height
const H2s = w => Math.round(Math.min(330, Math.max(240, w * 0.86)));  // 나란한 두 그림 / two side-by-side figures
const H3 = w => Math.round(Math.min(470, Math.max(300, w * 0.64)));   // 3D 그림 높이 / 3D figure height
const HS = w => Math.round(Math.min(230, Math.max(180, w * 0.86)));   // 유도 띠 그림 높이 / derivation-strip picture height
const snap = (v, st = 0.5) => Math.round(v / st) * st;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// 반올림했으면 ≈, 아니면 = / '≈' when the shown value is rounded, '=' otherwise
const isRound = (v, d) => Math.abs(v * 10 ** d - Math.round(v * 10 ** d)) < 1e-6;
const eqV = (vs, d) => ([vs].flat(2).every(v => isRound(v, d)) ? " = " : " \\approx ");
const abt = (v, d) => (isRound(v, d) ? "" : tr("약 ", "about "));
const ptS = (p, d = 2) => "(" + p.map(v => fx(v, d)).join(", ") + ")";
const setOut = (id, v, d = 2) => { const el = document.getElementById(id); if (el) el.textContent = fx(v, d); };
const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
const mv2 = (A, p) => [A[0][0] * p[0] + A[0][1] * p[1], A[1][0] * p[0] + A[1][1] * p[1]];
const rotM = th => [[Math.cos(th), -Math.sin(th)], [Math.sin(th), Math.cos(th)]];
const det2 = A => A[0][0] * A[1][1] - A[0][1] * A[1][0];
const vecTex = (p, d = 2) => "(" + p.map(v => numTex(v, d)).join(",\\ ") + ")";
/* column 색을 넣은 2×2 matrix / a 2×2 matrix with coloured columns */
const colMat = (A, d = 2) => texMat(A.map(r => r.map(v => (Math.abs(v) < 1e-12 ? 0 : v))), { d, col: ["\\Co", "\\Cg"] });
/* 집 모양 (문은 왼쪽 아래: 뒤집힘이 보이게) / a house shape (door at the lower left, so flips show) */
const HOUSE = [[0, 0], [2, 0], [2, 1.4], [1, 2.3], [0, 1.4]];
const DOOR = [[0.3, 0], [0.8, 0], [0.8, 0.9], [0.3, 0.9]];
/* 함수 f로 격자선을 휘어 그린다 (nonlinearity도 됨) / draw grid lines bent by any map f (non-linear too) */
function mapGrid(P, f, o = {}) {
  const n = o.n || 8, st = o.step || 1, ctx = P.ctx;
  ctx.save(); ctx.strokeStyle = o.color; ctx.lineWidth = 1; ctx.globalAlpha = o.alpha ?? 0.5;
  for (let k = -n; k <= n; k++) {
    [t => [k * st, t], t => [t, k * st]].forEach(g => {
      ctx.beginPath();
      for (let i = 0; i <= 60; i++) { const q = P.S(f(g(-n * st + 2 * n * st * i / 60))); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }
      ctx.lineWidth = k === 0 ? 1.8 : 1; ctx.stroke();
    });
  }
  ctx.restore();
}

/* ---------- §1 선형인가 / linear or not ---------- */
(function () {
  const MAPS = {
    shear: { f: p => [p[0] + 0.5 * p[1], p[1]], lin: true },
    rot: { f: p => mv2(rotM(30 * DEG), p), lin: true },
    shift: { f: p => [p[0] + 1, p[1] + 0.5], lin: false },
    bend: { f: p => [p[0], p[1] + 0.25 * p[0] * p[0]], lin: false }
  };
  let cur = "shear", U = [2, 0], W = [1, 1.5];
  const f = fig2("cv1", H2, (P, c) => {
    const F = MAPS[cur].f, s = V2.add(U, W);
    P.grid(1); P.axes({ ticks: 1, labels: t => t % 2 === 0 });
    mapGrid(P, F, { color: c.sig, alpha: 0.5 });
    const O = F([0, 0]);
    if (V2.len(O) > 1e-9) { P.point(O, { r: 6, fill: c.fa, ring: true }); P.label(O, "T(0)", { color: c.fa, size: 13, dx: 9, dy: -8 }); }
    // 입력 (점선) / inputs (dashed)
    P.arrow([0, 0], U, { color: c.miss, lw: 1.6, dash: [5, 4], alpha: 0.8 }); P.arrow([0, 0], W, { color: c.ok, lw: 1.6, dash: [5, 4], alpha: 0.8 });
    P.point(U, { r: 5.5, fill: c.miss, ring: true }); P.label(U, "u", { color: c.miss, bold: true, dx: -6, dy: 24 });
    P.point(W, { r: 5.5, fill: c.ok, ring: true }); P.label(W, "v", { color: c.ok, bold: true, dx: -22, dy: 10 });
    // 출력 (원점에서 그린 vector) / outputs (vectors drawn from the origin)
    const TU = F(U), TW = F(W), TS = F(s), S2 = V2.add(TU, TW);
    P.arrow([0, 0], TU, { color: c.miss, lw: 2.8 }); P.arrow([0, 0], TW, { color: c.ok, lw: 2.8 });
    P.label(TU, "T(u)", { color: c.miss, dx: 8, dy: -10 }); P.label(TW, "T(v)", { color: c.ok, dx: 6, dy: -12 });
    P.path([TU, S2, TW], { color: c.muted, lw: 1.3, dash: [4, 4] });
    P.point(S2, { r: 9, fill: "transparent", stroke: c.ink }); P.label(S2, "T(u) + T(v)", { color: c.ink, dx: 12, dy: 16, size: 11.5 });
    P.point(TS, { r: 5.5, fill: c.fa }); P.label(TS, "T(u + v)", { color: c.fa, dx: 10, dy: -8 });
  }, {
    xr: [-3, 5], yr: [-2, 5],
    pick: (x, y, f) => f.near([U, W], x, y),
    drag: (i, x, y) => { const p = [clamp(snap(x), -3, 4), clamp(snap(y), -2, 4)]; if (i === 0) U = p; else W = p; upd(); }
  });
  function upd() {
    const F = MAPS[cur].f, s = V2.add(U, W), TS = F(s), sum = V2.add(F(U), F(W)), O = F([0, 0]);
    const gap = V2.len(V2.sub(TS, sum));
    const parts = [{ tex: "T(\\mathbf u + \\mathbf v)" + eqV(TS, 2) + vecTex(TS) + ",\\quad T(\\mathbf u) + T(\\mathbf v)" + eqV(sum, 2) + vecTex(sum) + ",\\quad T(\\mathbf 0)" + eqV(O, 2) + vecTex(O) }, { br: true }];
    if (MAPS[cur].lin) parts.push(tr("같습니다: 덧셈을 지키고 원점도 그대로. 옮긴 격자가 곧고 평행하고 같은 간격입니다 → 선형.", "They agree: the sum is kept and the origin stays. The moved grid is straight, parallel and evenly spaced → linear."));
    else if (cur === "shift") parts.push(tr("원점이 (1, 0.5)로 움직였습니다. T(u) + T(v)는 T(0)을 두 번 더해 T(u + v)와 어긋납니다 → 선형 아님.", "The origin moved to (1, 0.5). T(u) + T(v) counts T(0) twice and misses T(u + v) → not linear."));
    else parts.push(gap > 1e-9 ? tr("격자선이 휘고, T(u + v)가 T(u) + T(v)와 " + abt(gap, 2) + fx(gap, 2) + "만큼 어긋납니다 → 선형 아님.", "The grid lines bend and T(u + v) misses T(u) + T(v) by " + abt(gap, 2) + fx(gap, 2) + " → not linear.") : tr("이 u, v에서는 우연히 같지만 (x component가 0인 vector), 격자선이 휘어 선형이 아닙니다. 점을 옮겨 보세요.", "For these u, v they happen to agree (a vector with x = 0), but the grid lines bend, so the map is not linear. Move the points."));
    readMix("r1", parts);
  }
  bindSeg("i1s", v => { cur = v; f.repaint(); upd(); });
  upd();
})();

/* ---------- §2 standard matrix / the standard matrix ---------- */
(function () {
  let E1 = [2, 1], E2 = [-1, 2], X1 = 2, X2 = 1;
  const f = fig2("cv2", H2, (P, c) => {
    const A = [[E1[0], E2[0]], [E1[1], E2[1]]];
    P.grid(1, { alpha: 0.6 }); P.axes({ ticks: 1, labels: t => t % 2 === 0 });
    P.tgrid(A, { color: c.sig, alpha: 0.4 });
    P.poly([[0, 0], E1, V2.add(E1, E2), E2], { fill: c.sig, alpha: 0.12 });
    const x = [X1, X2], a = V2.mul(E1, X1), Tx = V2.add(a, V2.mul(E2, X2));
    P.arrow([0, 0], x, { color: c.ink, lw: 1.8, dash: [5, 4], alpha: 0.7 }); P.label(x, "x", { color: c.ink, bold: true, dx: 8, dy: 14 });
    if (Math.abs(X1) > 1e-9) P.arrow([0, 0], a, { color: c.miss, lw: 2, alpha: 0.75 });
    if (Math.abs(X2) > 1e-9) P.arrow(a, Tx, { color: c.ok, lw: 2, alpha: 0.75 });
    P.arrow([0, 0], E1, { color: c.miss, lw: 3 }); P.arrow([0, 0], E2, { color: c.ok, lw: 3 });
    P.point(E1, { r: 5.5, fill: c.miss, ring: true }); P.point(E2, { r: 5.5, fill: c.ok, ring: true });
    P.label(E1, "T(e₁)", { color: c.miss, dx: 8, dy: 16 }); P.label(E2, "T(e₂)", { color: c.ok, dx: -44, dy: -8 });
    P.point(Tx, { r: 6, fill: c.fa }); P.label(Tx, "T(x)", { color: c.fa, dx: 9, dy: -8 });
  }, {
    xr: [-4, 5], yr: [-3, 5.5],
    pick: (x, y, f) => f.near([E1, E2], x, y),
    drag: (i, x, y) => { const p = [clamp(snap(x), -4, 4), clamp(snap(y), -3, 4)]; if (i === 0) E1 = p; else E2 = p; upd(); }
  });
  function upd() {
    const A = [[E1[0], E2[0]], [E1[1], E2[1]]], Tx = mv2(A, [X1, X2]);
    readMix("r2", [{ tex: "A = " + colMat(A, 2) + ",\\quad A\\begin{bmatrix}" + numTex(X1) + "\\\\" + numTex(X2) + "\\end{bmatrix} = " + numTex(X1) + "\\,\\Co{T(\\mathbf e_1)} + " + "(" + numTex(X2) + ")\\,\\Cg{T(\\mathbf e_2)} = \\Cr{" + vecTex(Tx) + "}" }, { br: true },
      Math.abs(det2(A)) < 1e-9 ? tr("두 column이 한 직선 위: 평면 전체가 직선 (또는 점)으로 납작해졌습니다.", "The two columns lie on one line: the whole plane collapsed onto a line (or a point).") : tr("파랑 격자의 한 칸이 원래 한 칸 (단위 정사각형)의 행선지입니다.", "One cell of the blue grid is where the unit square went.")]);
  }
  bindRange("i2a", "o2a", v => fx(v, 2), v => { X1 = v; f.repaint(); upd(); });
  bindRange("i2b", "o2b", v => fx(v, 2), v => { X2 = v; f.repaint(); upd(); });
  upd();
})();

/* ---------- §2 유도 띠 / derivation strip ---------- */
(function () {
  const A = [[2, -1], [1, 2]], opt = { xr: [-1.6, 4.6], yr: [-0.6, 4.6], hint: null };
  fig2("d2a", HS, (P, c) => {
    P.grid(1); P.axes({ ticks: 1, labels: false });
    P.arrow([0, 0], [1, 0], { color: c.miss, lw: 2.8 }); P.arrow([1, 0], [2, 0], { color: c.miss, lw: 2.8 }); P.arrow([2, 0], [2, 1], { color: c.ok, lw: 2.8 });
    P.label([0.5, 0], "e₁", { color: c.miss, dx: -6, dy: 18, bold: true }); P.label([1.5, 0], "e₁", { color: c.miss, dx: -6, dy: 18, bold: true }); P.label([2, 0.5], "e₂", { color: c.ok, dx: 8, dy: 4, bold: true });
    P.arrow([0, 0], [2, 1], { color: c.ink, lw: 1.6, dash: [5, 4] }); P.point([2, 1], { r: 5, fill: c.ink }); P.label([2, 1], "x", { color: c.ink, bold: true, dx: 8, dy: -6 });
  }, opt);
  fig2("d2b", HS, (P, c) => {
    P.tgrid(A, { color: c.sig, alpha: 0.4 }); P.axes({ ticks: 0, labels: false });
    P.arrow([0, 0], [2, 1], { color: c.miss, lw: 2.8 }); P.arrow([2, 1], [4, 2], { color: c.miss, lw: 2.8 }); P.arrow([4, 2], [3, 4], { color: c.ok, lw: 2.8 });
    P.label([1, 0.5], "T(e₁)", { color: c.miss, dx: -30, dy: -10 }); P.label([3.5, 3], "T(e₂)", { color: c.ok, dx: 8, dy: 0 });
    P.point([3, 4], { r: 6, fill: c.fa }); P.label([3, 4], "T(x)", { color: c.fa, dx: -46, dy: -4 });
  }, opt);
  fig2("d2c", HS, (P, c) => {
    P.grid(1); P.axes({ ticks: 1, labels: false });
    P.poly([[0, 0], [2, 1], [1, 3], [-1, 2]], { fill: c.sig, alpha: 0.18, stroke: c.sig, lw: 1 });
    P.arrow([0, 0], [2, 1], { color: c.miss, lw: 3 }); P.arrow([0, 0], [-1, 2], { color: c.ok, lw: 3 });
    P.arrow([0, 0], [3, 4], { color: c.fa, lw: 2.6 }); P.label([3, 4], "Ax", { color: c.fa, dx: -30, dy: -4, bold: true });
    P.label([2, 1], "(2, 1)", { color: c.miss, dx: 4, dy: 16 }); P.label([-1, 2], "(−1, 2)", { color: c.ok, dx: -20, dy: -8 });
  }, opt);
})();

/* ---------- §3 기하 transformation 모음 / gallery ---------- */
(function () {
  let mode = "rot", TH = 30, K = 1.5;
  const matOf = () => {
    const t = TH * DEG, cs = Math.cos(t), sn = Math.sin(t);
    if (mode === "rot") return rotM(t);
    if (mode === "ref") return [[Math.cos(2 * t), Math.sin(2 * t)], [Math.sin(2 * t), -Math.cos(2 * t)]];
    if (mode === "str") return [[K, 0], [0, 1]];
    if (mode === "shr") return [[1, K], [0, 1]];
    return [[cs * cs, cs * sn], [cs * sn, sn * sn]];
  };
  const f = fig2("cv3", H2, (P, c) => {
    const A = matOf(), T = p => mv2(A, p);
    P.grid(1, { alpha: 0.6 }); P.axes({ ticks: 1, labels: t => t % 2 === 0 });
    P.tgrid(A, { color: c.sig, alpha: 0.3 });
    if (mode === "ref" || mode === "prj") { const u = [Math.cos(TH * DEG), Math.sin(TH * DEG)]; P.line([0, 0], u, { color: c.vio, lw: 1.8, dash: [7, 5] }); P.label(V2.mul(u, 3.2), "φ = " + TH + "°", { color: c.vio, dx: 4, dy: -6 }); }
    P.poly(HOUSE, { stroke: c.muted, lw: 1.4, dash: [5, 4] }); P.poly(DOOR, { stroke: c.vio, lw: 1.2, dash: [4, 3] });
    P.poly(HOUSE.map(T), { fill: c.sig, alpha: 0.16, stroke: c.ink, lw: 2 }); P.poly(DOOR.map(T), { fill: c.vio, alpha: 0.45, stroke: c.vio, lw: 1.4 });
    P.arrow([0, 0], [A[0][0], A[1][0]], { color: c.miss, lw: 2.8 }); P.arrow([0, 0], [A[0][1], A[1][1]], { color: c.ok, lw: 2.8 });
    P.label([A[0][0], A[1][0]], "T(e₁)", { color: c.miss, dx: 6, dy: 16 }); P.label([A[0][1], A[1][1]], "T(e₂)", { color: c.ok, dx: -44, dy: -6 });
    if (mode === "rot" && TH > 0) { const pts = []; for (let i = 0; i <= 24; i++) { const a = TH * DEG * i / 24; pts.push([0.7 * Math.cos(a), 0.7 * Math.sin(a)]); } P.path(pts, { color: c.miss, lw: 1.5 }); P.label(pts[12], "θ", { color: c.miss, dx: 6, dy: 0, size: 14 }); }
  }, { xr: [-3.5, 3.5], yr: [-2.6, 3.6] });
  const NOTE = {
    rot: ["회전: 길이와 넓이를 지킵니다 (det 1).", "Rotation: keeps lengths and areas (det 1)."],
    ref: ["반사: 보라 직선 위는 그대로, 문이 반대쪽으로 뒤집힙니다 (det −1).", "Reflection: the violet line stays put and the door flips to the other side (det −1)."],
    str: ["늘이기: x 방향만 k배. k가 음수면 뒤집히고, 0이면 납작해집니다 (det k).", "Stretch: only the x direction is multiplied by k; negative k flips, k = 0 flattens (det k)."],
    shr: ["shear: 높이에 비례해 옆으로 밀립니다. 바닥은 그대로, 넓이도 그대로 (det 1).", "Shear: pushed sideways in proportion to height; the floor stays, so does the area (det 1)."],
    prj: ["projection: 집 전체가 보라 직선 위로 납작해집니다 (det 0). 두 번 해도 같습니다.", "Projection: the whole house flattens onto the violet line (det 0); doing it twice changes nothing."]
  };
  function upd() {
    const A = matOf();
    readMix("r3", [{ tex: "A" + eqV(A, 3) + colMat(A, 3) + ",\\qquad \\det A" + eqV(det2(A), 3) + numTex(det2(A), 3) }, { br: true }, tr(NOTE[mode][0], NOTE[mode][1])]);
    const useT = mode === "rot" || mode === "ref" || mode === "prj";
    document.getElementById("i3t").disabled = !useT; document.getElementById("i3k").disabled = useT;
  }
  bindSeg("i3s", v => { mode = v; f.repaint(); upd(); });
  bindRange("i3t", "o3t", v => fx(v, 0) + "°", v => { TH = v; f.repaint(); upd(); });
  bindRange("i3k", "o3k", v => fx(v, 2), v => { K = v; f.repaint(); upd(); });
  upd();
})();

/* ---------- §3 유도 띠: 회전 matrix / derivation strip: the rotation matrix ---------- */
(function () {
  const t = 30 * DEG, c1 = [Math.cos(t), Math.sin(t)], c2 = [-Math.sin(t), Math.cos(t)], opt = { xr: [-1.25, 1.35], yr: [-0.35, 1.3], hint: null };
  const arc = (P, a0, a1, r, col) => { const pts = []; for (let i = 0; i <= 20; i++) { const a = a0 + (a1 - a0) * i / 20; pts.push([r * Math.cos(a), r * Math.sin(a)]); } P.path(pts, { color: col, lw: 1.4 }); };
  const base = (P, c) => { P.axes({ ticks: 0, labels: false }); P.circle([0, 0], 1, { color: c.line, lw: 1.2 }); };
  fig2("d3a", HS, (P, c) => {
    base(P, c);
    P.arrow([0, 0], [1, 0], { color: c.miss, lw: 1.5, alpha: 0.35 }); arc(P, 0, t, 0.35, c.miss); P.label([0.33, 0.09], "θ", { color: c.miss, dx: 4, dy: 2 });
    P.seg(c1, [c1[0], 0], { color: c.miss, lw: 1.2, dash: [3, 3] }); P.seg(c1, [0, c1[1]], { color: c.miss, lw: 1.2, dash: [3, 3] });
    P.arrow([0, 0], c1, { color: c.miss, lw: 2.8 }); P.label([c1[0], 0], "cos θ", { color: c.miss, dx: -18, dy: 16, size: 12 }); P.label([0, c1[1]], "sin θ", { color: c.miss, dx: -44, dy: 4, size: 12 });
  }, opt);
  fig2("d3b", HS, (P, c) => {
    base(P, c);
    P.arrow([0, 0], [0, 1], { color: c.ok, lw: 1.5, alpha: 0.35 }); arc(P, Math.PI / 2, Math.PI / 2 + t, 0.35, c.ok);
    P.seg(c2, [c2[0], 0], { color: c.ok, lw: 1.2, dash: [3, 3] }); P.seg(c2, [0, c2[1]], { color: c.ok, lw: 1.2, dash: [3, 3] });
    P.arrow([0, 0], c2, { color: c.ok, lw: 2.8 }); P.label([c2[0], 0], "−sin θ", { color: c.ok, dx: -22, dy: 16, size: 12 }); P.label([0, c2[1]], "cos θ", { color: c.ok, dx: 6, dy: 4, size: 12 });
  }, opt);
  fig2("d3c", HS, (P, c) => {
    base(P, c);
    P.poly([[0, 0], [1, 0], [1, 1], [0, 1]], { stroke: c.muted, lw: 1.2, dash: [4, 3] });
    P.poly([[0, 0], c1, V2.add(c1, c2), c2], { fill: c.sig, alpha: 0.18, stroke: c.sig, lw: 1 });
    P.arrow([0, 0], c1, { color: c.miss, lw: 2.8 }); P.arrow([0, 0], c2, { color: c.ok, lw: 2.8 });
    P.label(c1, "(0.866, 0.5)", { color: c.miss, dx: 4, dy: 20, size: 11.5 }); P.label(c2, "(−0.5, 0.866)", { color: c.ok, dx: -6, dy: -8, size: 11.5, align: "right" });
  }, opt);
})();

/* ---------- §4 kernel, range ---------- */
(function () {
  let a = 0, X = [1, 1];
  const K = [-2, 1];   // a = 0일 때의 kernel 방향 / the kernel direction when a = 0
  const Am = () => [[1, 2], [2, 4 + a]];
  const opt = { xr: [-3, 3], yr: [-3, 3] };
  const fa = fig2("cv4a", H2s, (P, c) => {
    const sing = Math.abs(det2(Am())) < 1e-9;
    P.grid(1); P.axes({ ticks: 1, labels: t => t % 2 === 0 });
    P.line(X, K, { color: c.ink, lw: 1.4, dash: [6, 5], alpha: 0.7 });
    if (sing) { P.line([0, 0], K, { color: c.vio, lw: 2.8 }); P.label(V2.mul(K, 1.6), "ker T", { color: c.vio, dx: 6, dy: -8, size: 13 }); }
    else { P.point([0, 0], { r: 6, fill: c.vio }); P.label([0, 0], "ker T = {0}", { color: c.vio, dx: 8, dy: 18, size: 12.5 }); }
    P.point(X, { r: 6, fill: c.ink, ring: true }); P.label(X, "x", { color: c.ink, bold: true, dx: 9, dy: -8 });
    P.label(V2.add(X, V2.mul(K, 0.8)), "x + ker", { color: c.muted, dx: 4, dy: -10, size: 11.5 });
  }, { ...opt, pick: (x, y, f) => f.near([X], x, y), drag: (i, x, y) => { X = [clamp(snap(x), -1.5, 1.5), clamp(snap(y), -1.5, 1.5)]; fb.repaint(); upd(); } });
  const fb = fig2("cv4b", H2s, (P, c) => {
    const A = Am(), sing = Math.abs(det2(A)) < 1e-9, TX = mv2(A, X);
    P.grid(2); P.axes({ ticks: 2, labels: t => t % 4 === 0 });
    if (sing) { P.line([0, 0], [1, 2], { color: c.fa, lw: 2.8, alpha: 0.85 }); P.label([-3.5, -7], "range", { color: c.fa, dx: 10, dy: 4, size: 13 }); }
    else { P.tgrid(A, { color: c.fa, alpha: 0.25 }); P.text(12, 20, tr("range = ℝ² (평면 전체)", "range = ℝ² (the whole plane)"), { color: c.fa, size: 12.5 }); }
    const AK = mv2(A, K);
    if (V2.len(AK) > 1e-9) P.line(TX, AK, { color: c.ink, lw: 1.4, dash: [6, 5], alpha: 0.7 });
    P.point(TX, { r: 6.5, fill: c.fa }); P.label(TX, "T(x) " + ptS(TX), { color: c.fa, dx: 9, dy: -8, size: 12 });
  }, { xr: [-10, 10], yr: [-10, 10], hint: null });
  function upd() {
    const A = Am(), d = det2(A), TX = mv2(A, X);
    const parts = [{ tex: "A" + eqV(A, 2) + texMat(A, { d: 2 }) + ",\\ \\det A" + eqV(d, 2) + numTex(d, 2) + ",\\quad T(\\mathbf x)" + eqV(TX, 2) + "\\Cr{" + vecTex(TX) + "}" }, { br: true }];
    if (Math.abs(d) < 1e-9) parts.push(tr("det = 0: kernel은 (−2, 1) 방향 직선, range는 (1, 2) 방향 직선. 점선 위 어디서나 T(x)가 같습니다.", "det = 0: the kernel is the line along (−2, 1) and the range the line along (1, 2). Anywhere on the dashed line T(x) is the same."));
    else parts.push(tr("det ≠ 0: kernel = {0}, range = ℝ². 점선 (x + t(−2, 1))의 image도 이제 직선으로 펼쳐집니다.", "det ≠ 0: kernel = {0}, range = ℝ². The image of the dashed line x + t(−2, 1) now opens into a line."));
    readMix("r4", parts);
  }
  bindRange("i4a", "o4a", v => fx(v, 2), v => { a = v; fa.repaint(); fb.repaint(); upd(); });
  upd();
})();

/* ---------- §5 one-to-one, onto (3D) ---------- */
(function () {
  let cur = "emb";
  const f = fig3("cv5", H3, (S, c) => {
    S.axes({ x: [-2.4, 2.6], y: [-2.4, 2.6], z: [-2.2, 3.6], ticks: 1, labels: false });
    if (cur === "emb") {
      // 입력 ℝ² = 바닥 격자, 출력 = 평면 z = x + y / input ℝ² = the floor grid, output = the plane z = x + y
      for (let k = -1.5; k <= 1.51; k += 0.5) { S.seg([k, -1.5, 0], [k, 1.5, 0], { color: c.muted, lw: 1, alpha: 0.6 }); S.seg([-1.5, k, 0], [1.5, k, 0], { color: c.muted, lw: 1, alpha: 0.6 }); }
      S.psurf((u, v) => [u, v, u + v], [-1.5, 1.5], [-1.5, 1.5], { color: c.fa, alpha: 0.22, nu: 6, nv: 6, mesh: 1, shade: false });
      [[1, 1], [-1, 1.5], [1.5, -1]].forEach(p => { const q = [p[0], p[1], p[0] + p[1]]; S.point([p[0], p[1], 0], { r: 4, fill: c.ink }); S.seg([p[0], p[1], 0], q, { color: c.muted, lw: 1.2, dash: [4, 3] }); S.point(q, { r: 4.5, fill: c.fa }); });
      S.point([-1, -1, 1], { r: 6, fill: c.fa, ring: true }); S.seg([-1, -1, 1], [-1, -1, -2], { color: c.fa, lw: 1.2, dash: [3, 3] }); S.label([-1, -1, 1], tr("b = (−1, −1, 1): 닿지 못함", "b = (−1, −1, 1): never reached"), { color: c.fa, size: 12.5 });
      S.label([1.5, -1.5, 0], tr("입력 ℝ²", "inputs ℝ²"), { color: c.muted, size: 12, dx: 4, dy: 14 });
      S.label([1.5, 1.5, 3], "range", { color: c.fa, size: 12.5 });
    } else {
      S.plane([0, 0, 0], [0, 0, 1], 2.2, { color: c.fa, alpha: 0.18, n: 4 });
      S.seg([0, 0, -2], [0, 0, 3.3], { color: c.vio, lw: 3.4, bias: 0.05 }); S.label([0, 0, 3.3], "ker T", { color: c.vio, size: 13, dx: 8 });
      [-1, 0, 1, 2, 3].forEach(z => { S.point([1.5, 1, z], { r: 4.5, fill: c.ink }); });
      S.seg([1.5, 1, -1], [1.5, 1, 3], { color: c.muted, lw: 1.2, dash: [4, 3] });
      S.point([1.5, 1, 0], { r: 6.5, fill: c.fa }); S.label([1.5, 1, 0], "T(x)", { color: c.fa, size: 12.5, dx: 10, dy: 14 });
      S.label([2, -2, 0], tr("출력 ℝ² = 바닥", "outputs ℝ² = the floor"), { color: c.fa, size: 12, dx: 4, dy: 14 });
    }
  }, { az: 36, el: 22, range: 3.4, center: [0, 0, 0.6] });
  const SAY = {
    emb: [{ tex: "A = \\begin{bmatrix}1 & 0\\\\ 0 & 1\\\\ 1 & 1\\end{bmatrix}" }, " ", tr("column 2개에 pivot 2개 → one-to-one. row 3개 중 pivot은 2개 → onto 아님: b = (−1, −1, 1)처럼 평면 z = x + y 밖의 점에는 닿지 못합니다 (그 자리의 평면 높이는 −2, 빨간 점선).", "2 pivots for 2 columns → one-to-one. Only 2 pivots for 3 rows → not onto: points off the plane z = x + y, such as b = (−1, −1, 1), are never reached (the plane is at height −2 there, red dashed line).")],
    prj: [{ tex: "A = \\begin{bmatrix}1 & 0 & 0\\\\ 0 & 1 & 0\\end{bmatrix}" }, " ", tr("row 2개 모두 pivot → onto. column 3에 pivot이 없어 kernel = z축 → one-to-one 아님: 수직선 위의 점이 모두 한 점으로 떨어집니다.", "Both rows have pivots → onto. Column 3 has no pivot, so the kernel is the z axis → not one-to-one: every point on a vertical line drops to one point.")]
  };
  const upd = () => readMix("r5", SAY[cur]);
  bindSeg("i5s", v => { cur = v; f.repaint(); upd(); });
  upd();
})();

/* ---------- §6 합성 / composition ---------- */
(function () {
  const F = [[0, 0], [0.5, 0], [0.5, 1], [1.2, 1], [1.2, 1.5], [0.5, 1.5], [0.5, 2], [1.6, 2], [1.6, 2.5], [0, 2.5]];
  let order = "rh", T = 2;
  const Hk = s => [[1, s], [0, 1]], Rs = s => rotM(90 * DEG * s);
  const matAt = (ord, t) => { const s1 = Math.min(t, 1), s2 = Math.max(t - 1, 0); return ord === "rh" ? Mx.mm(Hk(s2), Rs(s1)) : Mx.mm(Rs(s2), Hk(s1)); };
  const f = fig2("cv6", H2, (P, c) => {
    const M = matAt(order, T), Mo = matAt(order === "rh" ? "hr" : "rh", 2), Tm = p => mv2(M, p);
    P.grid(1, { alpha: 0.6 }); P.axes({ ticks: 1, labels: t => t % 2 === 0 });
    P.poly(F, { stroke: c.muted, lw: 1.3, dash: [5, 4] });
    P.poly(F.map(p => mv2(Mo, p)), { stroke: c.muted, lw: 1.6, dash: [2, 3] });
    P.tgrid(M, { color: c.sig, alpha: 0.25 });
    P.poly(F.map(Tm), { fill: c.sig, alpha: 0.2, stroke: c.ink, lw: 2 });
    P.arrow([0, 0], [M[0][0], M[1][0]], { color: c.miss, lw: 2.6 }); P.arrow([0, 0], [M[0][1], M[1][1]], { color: c.ok, lw: 2.6 });
    P.text(10, 20, order === "rh" ? tr("회전 → shear  (점선 = shear → 회전의 끝)", "rotate → shear  (dotted = end of shear → rotate)") : tr("shear → 회전  (점선 = 회전 → shear의 끝)", "shear → rotate  (dotted = end of rotate → shear)"), { color: c.muted, size: 12 });
  }, { xr: [-3.4, 3], yr: [-1.2, 4.4] });
  function upd() {
    const M = matAt(order, T), fin = order === "rh" ? "HR = " + texMat([[1, -1], [1, 0]]) : "RH = " + texMat([[0, -1], [1, 1]]);
    const stage = T < 1 ? (order === "rh" ? tr("1단계: 회전 중", "Stage 1: rotating") : tr("1단계: shear 중", "Stage 1: shearing")) : T < 2 ? (order === "rh" ? tr("2단계: shear 중", "Stage 2: shearing") : tr("2단계: 회전 중", "Stage 2: rotating")) : tr("끝", "Done");
    readMix("r6", [{ tex: "\\text{now: } " + texMat(M, { d: 2 }) + "\\qquad \\text{end: } " + fin }, { br: true }, stage + tr(". 먼저 한 transformation의 matrix가 오른쪽에 옵니다.", ". The matrix of the map done first stands on the right.")]);
  }
  const range = bindRange("i6t", "o6t", v => fx(v, 2), v => { T = v; f.repaint(); upd(); });
  const ani = anim(f, dt => { T = Math.min(2, T + dt * 0.7); range.value = T; setOut("o6t", T); upd(); return T < 2; });
  document.getElementById("b6p").addEventListener("click", () => { if (T >= 2) T = 0; ani.play(); });
  bindSeg("i6s", v => { order = v; f.repaint(); upd(); });
  upd();
})();

/* ---------- §7 다른 basis / another basis ---------- */
(function () {
  const A = [[2, 1], [1, 2]];
  let B1 = [1, 1], B2 = [-1, 1], X = [0.5, 1.5], view = "b";
  const coords = (p, b1, b2) => { const d = V2.cross(b1, b2); if (Math.abs(d) < 1e-9) return null; return [V2.cross(p, b2) / d, V2.cross(b1, p) / d]; };
  const f = fig2("cv7", H2, (P, c) => {
    const ok = Math.abs(V2.cross(B1, B2)) > 1e-9, TX = mv2(A, X);
    if (view === "b" && ok) { for (let k = -8; k <= 8; k++) { P.line(V2.mul(B1, k), B2, { color: c.line, lw: 1 }); P.line(V2.mul(B2, k), B1, { color: c.line, lw: 1 }); } }
    else P.grid(1);
    P.axes({ ticks: 1, labels: view === "b" ? false : (t => t % 2 === 0) });
    if (ok && view === "b") {
      [[X, c.ink], [TX, c.fa]].forEach(([p, col]) => { const q = coords(p, B1, B2); const m = V2.mul(B1, q[0]); P.path([[0, 0], m, p], { color: col, lw: 1.4, dash: [4, 3], alpha: 0.8 }); });
    }
    P.arrow([0, 0], B1, { color: c.miss, lw: 3 }); P.arrow([0, 0], B2, { color: c.ok, lw: 3 });
    P.point(B1, { r: 5.5, fill: c.miss, ring: true }); P.point(B2, { r: 5.5, fill: c.ok, ring: true });
    P.label(B1, "b₁", { color: c.miss, bold: true, dx: 8, dy: 14 }); P.label(B2, "b₂", { color: c.ok, bold: true, dx: -20, dy: -6 });
    P.arrow(X, TX, { color: c.fa, lw: 1.6, alpha: 0.6, dash: [6, 4] });
    P.point(X, { r: 6, fill: c.ink, ring: true }); P.label(X, "x", { color: c.ink, bold: true, dx: -16, dy: -6 });
    P.point(TX, { r: 6, fill: c.fa }); P.label(TX, "T(x)", { color: c.fa, dx: 9, dy: -6 });
  }, {
    xr: [-3, 4.5], yr: [-1.5, 4.5],
    pick: (x, y, f) => f.near([B1, B2, X], x, y),
    drag: (i, x, y) => { const p = [clamp(snap(x), -3, 4), clamp(snap(y), -1.5, 4)]; if (i === 0) B1 = p; else if (i === 1) B2 = p; else X = p; upd(); }
  });
  function upd() {
    const B = [[B1[0], B2[0]], [B1[1], B2[1]]], d = det2(B);
    if (Math.abs(d) < 1e-9) { readMix("r7", [tr("b₁, b₂가 한 직선 위에 있어 basis가 아닙니다. 하나를 옮겨 보세요.", "b₁ and b₂ lie on one line, so they are not a basis. Move one of them.")]); return; }
    const Bi = Mx.inv(B), TB = Mx.mm(Mx.mm(Bi, A), B), xb = Mx.mv(Bi, X), txb = Mx.mv(TB, xb);
    const diag = Math.abs(TB[0][1]) < 1e-9 && Math.abs(TB[1][0]) < 1e-9;
    readMix("r7", [{ tex: "B" + eqV(B, 2) + colMat(B, 2) + ",\\quad [T]_B = B^{-1}AB" + eqV(TB, 2) + "\\Cv{" + texMat(TB, { d: 2 }) + "}" }, { br: true },
      { tex: "[\\mathbf x]_B" + eqV(xb, 2) + vecTex(xb) + ",\\quad [T(\\mathbf x)]_B" + eqV(txb, 2) + vecTex(txb) }, " ",
      diag ? tr("diagonal matrix: 이 basis에서 T는 b₁ 방향으로 " + abt(TB[0][0], 2) + fx(TB[0][0], 2) + "배, b₂ 방향으로 " + abt(TB[1][1], 2) + fx(TB[1][1], 2) + "배 늘이기만 합니다.", "Diagonal: in this basis T only stretches, by " + abt(TB[0][0], 2) + fx(TB[0][0], 2) + " along b₁ and " + abt(TB[1][1], 2) + fx(TB[1][1], 2) + " along b₂.") : tr("diagonal이 아님: 이 basis에서는 T가 방향도 섞습니다.", "Not diagonal: in this basis T also mixes the directions.")]);
  }
  bindSeg("i7s", v => { view = v; f.repaint(); });
  upd();
})();

/* ---------- §7 유도 띠 / derivation strip ---------- */
(function () {
  const b1 = [1, 1], b2 = [-1, 1], opt = { xr: [-1.3, 4], yr: [-0.6, 4], hint: null };
  const lattice = (P, c) => { for (let k = -6; k <= 6; k++) { P.line(V2.mul(b1, k), b2, { color: c.line, lw: 1 }); P.line(V2.mul(b2, k), b1, { color: c.line, lw: 1 }); } P.axes({ ticks: 0, labels: false }); };
  fig2("d7a", HS, (P, c) => {
    lattice(P, c);
    P.arrow([0, 0], b1, { color: c.miss, lw: 2.8 }); P.arrow(b1, [0.5, 1.5], { color: c.ok, lw: 2.8 });
    P.point([0.5, 1.5], { r: 5.5, fill: c.ink }); P.label([0.5, 1.5], "x", { color: c.ink, bold: true, dx: -16, dy: -6 });
    P.label(b1, "1·b₁", { color: c.miss, dx: 6, dy: 14, size: 12 }); P.label([0.25, 1.75], "½·b₂", { color: c.ok, dx: -10, dy: -10, size: 12 });
  }, opt);
  fig2("d7b", HS, (P, c) => {
    P.grid(1); P.axes({ ticks: 0, labels: false });
    P.arrow([0, 0], [0.5, 1.5], { color: c.ink, lw: 2.2 }); P.arrow([0.5, 1.5], [2.5, 3.5], { color: c.fa, lw: 1.6, dash: [5, 4] });
    P.point([2.5, 3.5], { r: 6, fill: c.fa }); P.label([2.5, 3.5], "Ax = (5/2, 7/2)", { color: c.fa, dx: -60, dy: -10, size: 12 });
    P.label([0.5, 1.5], "x", { color: c.ink, bold: true, dx: -16, dy: -2 });
  }, opt);
  fig2("d7c", HS, (P, c) => {
    lattice(P, c);
    P.arrow([0, 0], [3, 3], { color: c.miss, lw: 2.8 }); P.arrow([3, 3], [2.5, 3.5], { color: c.ok, lw: 2.8 });
    P.point([2.5, 3.5], { r: 6, fill: c.fa }); P.label([2.5, 3.5], "T(x)", { color: c.fa, dx: -42, dy: -6, size: 12 });
    P.label([1.5, 1.5], "3·b₁", { color: c.miss, dx: 8, dy: 12, size: 12 }); P.label([2.75, 3.25], "½·b₂", { color: c.ok, dx: 8, dy: 8, size: 12 });
  }, opt);
})();
