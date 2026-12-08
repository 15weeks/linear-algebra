/* 4장 해 공간: 그림 code (la.js, la3d.js, la2d.js 다음에 읽는다)
   Chapter 4, Solution Spaces: figure code (loaded after la.js, la3d.js and la2d.js)
   색 약속 / colour code: 1·2·3번째 식, column, free variable = 주황·초록·파랑 (c.miss, c.ok, c.sig), b = 빨강 (c.fa), null space와 해 = 보라 (c.vio), particular solution p = 검정 (c.ink) */
"use strict";

const H2 = w => Math.round(Math.min(480, Math.max(300, w * 0.62)));   // 평면 그림 높이 / plane-figure height
const H3 = w => Math.round(Math.min(470, Math.max(300, w * 0.64)));   // 3D 그림 높이 / 3D figure height
const HS = w => Math.round(Math.min(230, Math.max(180, w * 0.86)));   // 유도 띠 그림 높이 / derivation-strip picture height
const IDX = c => [c.miss, c.ok, c.sig];                                // 몇 번째 → 색 / index → colour
const CIRC = ["①", "②", "③", "④"];
const XYZ = ["x", "y", "z"];
const ROWCOL = ["\\Co", "\\Cg", "\\Cb"];
const snap = (v, st = 0.5) => Math.round(v / st) * st;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ptS = (p, d = 2) => "(" + p.map(v => fx(v, d)).join(", ") + ")";
const setOut = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = fx(v, 2); };
const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
const qTex = v => Q.of(v).tex();
const vecTexQ = v => "\\begin{bmatrix}" + v.map(qTex).join("\\\\") + "\\end{bmatrix}";

/* ---------- 3D 평면 도구 (1장과 같은 규칙) / 3D plane helpers (same rules as chapter 1) ---------- */
function planeCenter(n, d, R) { const k = (V3.dot(n, R) - d) / V3.dot(n, n); return V3.sub(R, V3.mul(n, k)); }
function inPlaneDir(n) { const u = V3.unit(n); return V3.unit(Math.abs(u[2]) < 0.9 ? V3.cross(u, [0, 0, 1]) : V3.cross(u, [1, 0, 0])); }
/* 행 [a, b, c, d]마다 평면 하나 / one plane per row [a, b, c, d]. o: R (가운데 기준점 / centre reference), half, alpha, colors, labels, names */
function drawPlanes(S, c, M, o = {}) {
  const R = o.R || [0, 0, 0], half = o.half || 1.8, cols = o.colors || IDX(c);
  M.forEach((row0, i) => {
    const row = row0.map(Number), n = row.slice(0, 3), d = row[3], col = cols[i % cols.length];
    if (V3.len(n) < 1e-9) return;
    const p0 = planeCenter(n, d, R);
    S.plane(p0, n, half, { color: col, alpha: o.alpha ?? 0.32, n: o.sub || 8, edgeColor: col });
    if (o.labels !== false) {
      const a = inPlaneDir(n), b = V3.cross(V3.unit(n), a), sg = [[1, 1], [-1, 1], [1, -1]][i % 3];
      S.label(V3.add(p0, V3.add(V3.mul(a, sg[0] * half * 0.88), V3.mul(b, sg[1] * half * 0.88))), o.names ? o.names[i] : CIRC[i], { color: col, size: 14, w: "700" });
    }
  });
}
function seg3(S, p, d, r, o) { const u = V3.unit(d); S.curve([V3.add(p, V3.mul(u, -r)), V3.add(p, V3.mul(u, r))], o); }

/* ---------- §1 Ax = 0: 원점을 지나는 평면 / planes through the origin ---------- */
(function () {
  const E = [[1, 2, -1, 0], [2, 4, 1, 0], [1, -1, 1, 0]];
  const SAY = {
    1: ["pivot 1개, free variable 2개 (y, z): 해 = 평면 전체. 이 평면이 null space.", "One pivot, two free variables (y, z): the solutions fill the plane; this plane is the null space."],
    2: ["pivot 2개, free variable 1개 (y): 해 = 보라 직선 t(−2, 1, 0).", "Two pivots, one free variable (y): the solutions are the violet line t(−2, 1, 0)."],
    3: ["pivot 3개, free variable 없음: 해는 x = 0 하나뿐 (trivial solution).", "Three pivots, no free variable: the only solution is x = 0 (the trivial solution)."]
  };
  let k = 1;
  const f = fig3("cv1", H3, (S, c) => {
    S.axes({ x: [-2.6, 2.6], y: [-2.6, 2.6], z: [-2.6, 2.6], ticks: 1, labels: false });
    drawPlanes(S, c, E.slice(0, k), { half: 2.1, alpha: 0.28 });
    if (k === 1) {
      // null space = 평면 1 전체: 보라 테두리 / the whole plane 1: violet outline
      const n = [1, 2, -1], a = inPlaneDir(n), b = V3.cross(V3.unit(n), a), r = 1.75;
      const P = (s, t) => V3.add(V3.mul(a, s * r), V3.mul(b, t * r));
      S.curve([P(-1, -1), P(1, -1), P(1, 1), P(-1, 1), P(-1, -1)], { color: c.vio, lw: 2.6, dash: [8, 5], bias: 0.05 });
    } else if (k === 2) seg3(S, [0, 0, 0], [-2, 1, 0], 2.5, { color: c.vio, lw: 3.6, bias: 0.06 });
    S.point([0, 0, 0], { r: k === 3 ? 7.5 : 5.5, fill: c.vio });
    S.label([0, 0, 0], "0", { color: c.vio, size: 14, w: "700", dx: 9, dy: 16 });
  }, { az: 28, el: 22, range: 2.9 });
  function upd() {
    const M = E.slice(0, k), R = rowSteps(M.map(r => r.slice(0, 3)), { rref: true }).pop();
    readMix("r1", [{ tex: sysTex(M, XYZ, { col: ROWCOL }) }, "   RREF ", { tex: texMat(R.M, { piv: R.piv }) }, { br: true }, tr(SAY[k][0], SAY[k][1])]);
  }
  bindSeg("i1s", v => { k = +v; f.repaint(); upd(); });
  upd();
})();

/* ---------- §2 null space: 입력 x와 출력 Ax / input x and output Ax ---------- */
(function () {
  const A = [[2, 4], [1, 2]], X0 = [1, 1], NU = V2.unit([-2, 1]);
  let X = X0.slice(), L = null, LR = null;
  const hf = w => (w >= 600 ? Math.round(Math.min(390, w * 0.45)) : Math.round(Math.min(760, w * 1.5)));
  const f = fig("cv2", hf, (ctx, w, h, c) => {
    const pr = panels(w, h, 2, 18, 290), Y = Mx.mv(A, X), zero = V2.len(Y) < 1e-9;
    // 왼쪽: 입력 / left: input
    LR = pr[0];
    ctx.save(); ctx.translate(LR.x, LR.y); ctx.beginPath(); ctx.rect(0, 0, LR.w, LR.h); ctx.clip();
    const P = new Plane(ctx, LR.w, LR.h, c, { xr: [-2.3, 2.3], yr: [-2.3, 2.3], pad: 14 }); L = P;
    P.grid(1, { alpha: 0.6 }); P.axes({ ticks: 1, labels: false });
    P.line([0, 0], [-2, 1], { color: c.vio, lw: 3.2 });
    P.label(V2.mul(NU, 2.05), "Nul A", { color: c.vio, dx: 6, dy: -8, size: 13 });
    if (!zero) P.line(X, [-2, 1], { color: c.ink, lw: 1.3, dash: [5, 5] });
    P.point(X, { r: 6.5, fill: zero ? c.vio : c.ink, ring: true }); P.label(X, "x", { bold: true, size: 15, dx: 10, dy: -8 });
    P.text(10, 20, tr("입력 x", "input x"), { color: c.ink, size: 13, w: "600" });
    P.flush(); ctx.restore();
    // 오른쪽: 출력 / right: output
    const RR = pr[1];
    ctx.save(); ctx.translate(RR.x, RR.y); ctx.beginPath(); ctx.rect(0, 0, RR.w, RR.h); ctx.clip();
    const O = new Plane(ctx, RR.w, RR.h, c, { xr: [-9.5, 9.5], yr: [-5, 5], pad: 14 });
    O.grid(2, { alpha: 0.5 }); O.axes({ ticks: 2, labels: false });
    O.tgrid(A, { color: c.sig, alpha: 0.4, n: 6 });
    O.label([-8, -4], "Col A", { color: c.sig, dx: 0, dy: -10, size: 13 });
    if (zero) { O.circle([0, 0], 0.55, { color: c.vio, lw: 2.4 }); O.label([0, 0], "Ax = 0", { color: c.vio, dx: 12, dy: -12, size: 13 }); }
    O.point(Y, { r: 6.5, fill: zero ? c.vio : c.ink }); if (!zero) O.label(Y, "Ax", { bold: true, size: 14, dx: 9, dy: -9 });
    O.text(10, 20, tr("출력 Ax", "output Ax"), { color: c.ink, size: 13, w: "600" });
    O.flush(); ctx.restore();
    // 칸 경계 / panel border
    ctx.save(); ctx.strokeStyle = c.line; ctx.lineWidth = 1;
    pr.forEach(r => { ctx.strokeRect(r.x + 0.5, r.y + 0.5, r.w - 1, r.h - 1); }); ctx.restore();
  });
  dragOn(f, (sx, sy) => {
    if (!L || !LR) return null;
    const lx = sx - LR.x, ly = sy - LR.y; if (lx < 0 || ly < 0 || lx > LR.w || ly > LR.h) return null;
    const q = L.S(X); return Math.hypot(q[0] - lx, q[1] - ly) < 24 ? 0 : null;
  }, (hit, sx, sy) => { const wp = L.W(sx - LR.x, sy - LR.y); X = [clamp(snap(wp[0], 0.25), -2, 2), clamp(snap(wp[1], 0.25), -2, 2)]; paint(f); upd(); });
  function upd() {
    const Y = Mx.mv(A, X), zero = V2.len(Y) < 1e-9;
    readMix("r2", [{ tex: "\\begin{bmatrix}2 & 4\\\\ 1 & 2\\end{bmatrix}" + vecTexQ(X) + " = " + vecTexQ(Y) }, "   ",
      zero ? tr("x가 null space 위에 있어 Ax = 0입니다.", "x lies in the null space, so Ax = 0.")
           : tr("Ax는 파란 직선 (Col A) 위의 점입니다. 검은 점선을 따라 x를 옮겨도 Ax는 그대로.", "Ax is a point on the blue line (Col A). Sliding x along the black dashed line leaves Ax unchanged.")]);
  }
  document.getElementById("b2n").addEventListener("click", () => { X = V2.mul(NU, V2.dot(X, NU)); paint(f); upd(); });
  document.getElementById("b2r").addEventListener("click", () => { X = X0.slice(); paint(f); upd(); });
  upd();
})();

/* ---------- §3 parametric form: 해 평면 x1 + 2x2 − x3 = 0 / the solution plane ---------- */
const N3 = [1, 2, -1], VA = [-2, 1, 0], VB = [1, 0, 1];
const comb3 = (s, t) => V3.add(V3.mul(VA, s), V3.mul(VB, t));
const VIEWP = { az: 34, el: 20, range: 4.1, center: [0, 0, 0] };
function axesP(S) { S.axes({ x: [-3.5, 3.5], y: [-2, 2], z: [-2.4, 2.4], ticks: 1, labels: false, names: ["x₁", "x₂", "x₃"] }); }
/* s ∈ [−1, 1], t ∈ [−2, 2]의 기울어진 격자 / the slanted grid for s ∈ [−1, 1], t ∈ [−2, 2] */
function slantGrid(S, c, o = {}) {
  S.poly([comb3(-1, -2), comb3(1, -2), comb3(1, 2), comb3(-1, 2)], { fill: c.vio, alpha: o.alpha ?? 0.13, shade: false });
  for (let s = -1; s <= 1.001; s += 0.5) S.curve([comb3(s, -2), comb3(s, 2)], { color: c.vio, lw: s === 0 ? 1.6 : 1, alpha: 0.55, bias: 0.01 });
  for (let t = -2; t <= 2.001; t += 0.5) S.curve([comb3(-1, t), comb3(1, t)], { color: c.vio, lw: t === 0 ? 1.6 : 1, alpha: 0.55, bias: 0.01 });
}
function basisArrows(S, c) {
  S.arrow([0, 0, 0], VA, { color: c.miss, lw: 3, bias: 0.08 }); S.label(VA, "v₁", { color: c.miss, bold: true, size: 14 });
  S.arrow([0, 0, 0], VB, { color: c.ok, lw: 3, bias: 0.08 }); S.label(VB, "v₂", { color: c.ok, bold: true, size: 14 });
}
(function () {
  const figs = [
    fig3("d3a", HS, (S, c) => { axesP(S); S.plane([0, 0, 0], N3, 2.2, { color: c.vio, alpha: 0.2, n: 6, edgeColor: c.vio }); S.point([0, 0, 0], { r: 4, fill: c.vio }); }, { ...VIEWP, hint: true }),
    fig3("d3b", HS, (S, c) => { axesP(S); S.plane([0, 0, 0], N3, 2.2, { color: c.vio, alpha: 0.2, n: 6, edgeColor: c.vio }); basisArrows(S, c); }, { ...VIEWP, hint: false }),
    fig3("d3c", HS, (S, c) => { axesP(S); slantGrid(S, c); basisArrows(S, c); }, { ...VIEWP, hint: false })
  ];
  link3(figs);
})();
(function () {
  let s = 1, t = 1;
  const f = fig3("cv3", H3, (S, c) => {
    axesP(S); slantGrid(S, c, { alpha: 0.1 });
    S.arrow([0, 0, 0], VA, { color: c.miss, lw: 1.6, alpha: 0.5 }); S.arrow([0, 0, 0], VB, { color: c.ok, lw: 1.6, alpha: 0.5 });
    S.label(VA, "v₁", { color: c.miss, bold: true }); S.label(VB, "v₂", { color: c.ok, bold: true });
    const a = V3.mul(VA, s), x = comb3(s, t);
    S.arrow([0, 0, 0], a, { color: c.miss, lw: 3.2, bias: 0.1 });
    S.arrow(a, x, { color: c.ok, lw: 3.2, bias: 0.1 });
    S.point(x, { r: 6.5, fill: c.vio }); S.label(x, ptS(x), { color: c.vio, size: 12.5, dx: 9, dy: -9 });
  }, VIEWP);
  function upd() {
    const x = comb3(s, t), chk = V3.dot(N3, x);
    readMix("r3", [{ tex: "\\Cv{\\mathbf x} = (" + numTex(s) + ")\\Co{\\begin{bmatrix}-2\\\\1\\\\0\\end{bmatrix}} + (" + numTex(t) + ")\\Cg{\\begin{bmatrix}1\\\\0\\\\1\\end{bmatrix}} = " + vecTexQ(x) }, { br: true },
      tr("확인: ", "Check: "), { tex: "x_1 + 2x_2 - x_3 = " + numTex(x[0]) + " + 2(" + numTex(x[1]) + ") - (" + numTex(x[2]) + ") = " + numTex(chk) }]);
  }
  bindRange("i3s", "o3s", v => fx(v, 2), v => { s = v; f.repaint(); upd(); });
  bindRange("i3t", "o3t", v => fx(v, 2), v => { t = v; f.repaint(); upd(); });
  upd();
})();

/* ---------- §4 유도 띠 (2D): particular solution + null space / derivation strip (2D): particular + null space ---------- */
(function () {
  const opt = { xr: [-3.5, 5], yr: [-1.6, 3.2], hint: null };
  const base = (P, c) => { P.grid(1); P.axes({ ticks: 1, labels: false }); P.lineEq(1, 2, 4, { color: c.miss, lw: 2.6 }); };
  const pDot = (P, c) => { P.point([4, 0], { r: 6, fill: c.ink }); P.label([4, 0], "p", { size: 15, bold: true, dx: 8, dy: -8 }); };
  fig2("d4a", HS, (P, c) => { base(P, c); P.label([-3.3, 1.9], "x + 2y = 4", { color: c.miss, dx: 0, dy: 0, size: 12 }); pDot(P, c); }, opt);
  fig2("d4b", HS, (P, c) => {
    base(P, c); P.lineEq(1, 2, 0, { color: c.vio, lw: 1.8, dash: [7, 5] });
    P.arrow([0, 0], [-2, 1], { color: c.vio, lw: 2.8 }); P.label([-2, 1], "h", { color: c.vio, bold: true, size: 15, dx: -16, dy: -6 });
    P.arrow([4, 0], [2, 1], { color: c.vio, lw: 2.8 }); P.point([2, 1], { r: 5.5, fill: c.vio }); P.label([2, 1], "p + h", { color: c.vio, size: 13, dx: -8, dy: 20, align: "right" });
    pDot(P, c);
  }, opt);
  fig2("d4c", HS, (P, c) => {
    P.grid(1); P.axes({ ticks: 1, labels: false });
    P.lineEq(1, 2, 0, { color: c.vio, lw: 1.8, dash: [7, 5] }); P.lineEq(1, 2, 4, { color: c.vio, lw: 3 });
    [[4, 0], [2, 1], [0, 2]].forEach(q => P.point(q, { r: 5, fill: c.vio }));
    P.arrow([0, 0], [4, 0], { color: c.ink, lw: 1.8, dash: [5, 4] }); pDot(P, c);
    P.label([0.9, 1.55], "p + Nul A", { color: c.vio, size: 13, dx: 8, dy: -12 });
    P.label([-2.9, 1.45], "Nul A", { color: c.vio, size: 12, dx: 4, dy: -10 });
  }, opt);
})();

/* ---------- §4 3D: b를 바꾸면 해 직선이 평행이동 / changing b shifts the solution line ---------- */
(function () {
  let b1 = 3, b2 = 9;
  const pOf = () => [(b1 + b2) / 3, 0, (b2 - 2 * b1) / 3];
  const f = fig3("cv4", H3, (S, c) => {
    const p = pOf();
    S.axes({ x: [-3.5, 4.5], y: [-2.5, 2.5], z: [-3.5, 4.5], ticks: 1, labels: false });
    drawPlanes(S, c, [[1, 2, -1, b1], [2, 4, 1, b2]], { R: p, half: 1.9, alpha: 0.2 });
    seg3(S, [0, 0, 0], [-2, 1, 0], 2.4, { color: c.vio, lw: 2.2, dash: [8, 6], bias: 0.05 });
    seg3(S, p, [-2, 1, 0], 2.8, { color: c.vio, lw: 3.6, bias: 0.06 });
    if (V3.len(p) > 0.05) S.arrow([0, 0, 0], p, { color: c.ink, lw: 1.8, dash: [5, 4], bias: 0.07 });
    S.point([0, 0, 0], { r: 4, fill: c.vio }); S.label(V3.mul(V3.unit([-2, 1, 0]), 2.3), "Nul A", { color: c.vio, size: 12.5 });
    S.point(p, { r: 6.5, fill: c.ink }); S.label(p, "p" + ptS(p), { size: 12.5, dx: 9, dy: -9 });
  }, { az: -117, el: 48, range: 4.2, center: [0.8, 0.2, 0.6] });
  function upd() {
    const p = pOf(), R = rowSteps([[1, 2, -1, b1], [2, 4, 1, b2]], { aug: 1, rref: true, full: true }).pop();
    readMix("r4", [{ tex: "\\text{RREF }" + texMat(R.M, { aug: 1, piv: R.piv }) + "\\;\\Longrightarrow\\; \\Cv{\\mathbf x} = " + vecTexQ(p) + " + t\\,\\Cv{\\begin{bmatrix}-2\\\\1\\\\0\\end{bmatrix}}" }, { br: true },
      V3.len(p) < 1e-9 ? tr("b = 0: 해 직선 = null space (원점을 지남).", "b = 0: the solution line is the null space itself (through the origin).")
                       : tr("방향 (−2, 1, 0)은 b와 상관없이 같고, particular solution p만 바뀝니다.", "The direction (−2, 1, 0) is the same for every b; only the particular solution p changes.")]);
  }
  bindRange("i4a", "o4a", v => fx(v, 2), v => { b1 = v; f.repaint(); upd(); });
  bindRange("i4b", "o4b", v => fx(v, 2), v => { b2 = v; f.repaint(); upd(); });
  upd();
})();

/* ---------- §5 column space ---------- */
const A1 = [1, 0, 1], A2c = [0, 1, 1], NC = [-1, -1, 1];
const VIEWC = { az: 38, el: 14, range: 3.6, center: [1, 1.4, 2.1] };
function colPlane(S, c, o = {}) {
  const p0 = planeCenter(NC, 0, [1.2, 1.6, 2.8]);
  S.plane(p0, NC, o.half || 2.8, { color: c.vio, alpha: o.alpha ?? 0.16, n: 8, edgeColor: c.vio });
  S.label(V3.add(p0, V3.mul(inPlaneDir(NC), (o.half || 2.8) * 0.9)), "Col A", { color: c.vio, size: 13 });
}
function colAxes(S) { S.axes({ x: [-0.5, 3.4], y: [-0.5, 4], z: [-0.5, 6], ticks: 1, labels: false }); }
function cols3(S, c) {
  S.arrow([0, 0, 0], A1, { color: c.miss, lw: 3, bias: 0.06 }); S.label(A1, "a₁", { color: c.miss, bold: true, dx: -22, dy: 4 });
  S.arrow([0, 0, 0], A2c, { color: c.ok, lw: 3, bias: 0.06 }); S.label(A2c, "a₂", { color: c.ok, bold: true });
}
(function () {
  const figs = [
    fig3("d5a", HS, (S, c) => { colAxes(S); colPlane(S, c); cols3(S, c); }, { ...VIEWC, hint: true }),
    fig3("d5b", HS, (S, c) => {
      colAxes(S); colPlane(S, c); cols3(S, c);
      S.arrow([0, 0, 0], [2, 0, 2], { color: c.miss, lw: 2.6, bias: 0.07 }); S.arrow([2, 0, 2], [2, 3, 5], { color: c.ok, lw: 2.6, bias: 0.07 });
      S.arrow([0, 0, 0], [2, 3, 5], { color: c.fa, lw: 2.6, bias: 0.08 }); S.label([2, 3, 5], "b", { color: c.fa, bold: true, size: 15 });
    }, { ...VIEWC, hint: false }),
    fig3("d5c", HS, (S, c) => {
      colAxes(S); colPlane(S, c); cols3(S, c);
      const b = [2, 3, 4], q = [2, 3, 5];
      S.seg(b, q, { color: c.fa, lw: 2.2, dash: [4, 3], bias: 0.1 }); S.point(q, { r: 4.5, fill: c.vio }); S.label(q, "(2, 3, 5)", { color: c.vio, size: 11.5, dx: 8, dy: -6 });
      S.arrow([0, 0, 0], b, { color: c.fa, lw: 2.6, bias: 0.08 }); S.label(b, "b", { color: c.fa, bold: true, size: 15 });
    }, { ...VIEWC, hint: false })
  ];
  link3(figs);
})();
(function () {
  let b = [2, 3, 4];
  const f = fig3("cv5", H3, (S, c) => {
    colAxes(S); colPlane(S, c, { half: 3 }); cols3(S, c);
    const gap = b[2] - b[0] - b[1];
    if (Math.abs(gap) < 1e-9) {
      const t1 = V3.mul(A1, b[0]);
      S.arrow([0, 0, 0], t1, { color: c.miss, lw: 2.8, bias: 0.07 }); S.arrow(t1, b, { color: c.ok, lw: 2.8, bias: 0.07 });
    } else {
      const q = [b[0], b[1], b[0] + b[1]];   // b 바로 위·아래의 평면 점 / the plane point directly above or below b
      S.seg(b, q, { color: c.fa, lw: 2.2, dash: [4, 3], bias: 0.1 }); S.point(q, { r: 5, fill: c.vio }); S.label(q, "(b₁, b₂, b₁ + b₂)", { color: c.vio, size: 12, dx: 9, dy: -8 });
    }
    S.arrow([0, 0, 0], b, { color: c.fa, lw: 3, bias: 0.08 }); S.point(b, { r: 5, fill: c.fa }); S.label(b, "b" + ptS(b), { color: c.fa, size: 12.5 });
  }, VIEWC);
  function upd() {
    const gap = b[2] - b[0] - b[1], M = [[1, 0, b[0]], [0, 1, b[1]], [0, 0, gap]];
    const parts = [{ tex: texMat(M, { aug: 1, piv: [[0, 0], [1, 1]], hl: 2 }) }, "   "];
    if (Math.abs(gap) < 1e-9) parts.push(tr("마지막 행이 0 = 0: b가 평면 위, 해 ", "Last row 0 = 0: b is on the plane; the solution is "), { tex: "\\mathbf x = (" + numTex(b[0]) + ",\\ " + numTex(b[1]) + ")" });
    else parts.push(tr("마지막 행이 0 = " + fx(gap, 2) + ": 거짓, 해 없음. 빨간 점선의 길이가 |" + fx(gap, 2) + "|, 평면까지의 가장 짧은 (수직) 거리는 " + fx(Math.abs(gap) / Math.sqrt(3), 3) + ".", "Last row says 0 = " + fx(gap, 2) + ": false, no solution. The red dashed segment has length |" + fx(gap, 2) + "|; the shortest (perpendicular) distance to the plane is " + fx(Math.abs(gap) / Math.sqrt(3), 3) + "."));
    readMix("r5", parts);
  }
  ["i5a", "i5b", "i5c"].forEach((id, k) => bindRange(id, "o5" + "abc"[k], v => fx(v, 2), v => { b[k] = v; f.repaint(); upd(); }));
  document.getElementById("b5p").addEventListener("click", () => { b[2] = b[0] + b[1]; setVal("i5c", b[2]); setOut("o5c", b[2]); f.repaint(); upd(); });
  upd();
})();

/* ---------- §6 pivot 수와 echelon 모양 / the number of pivots and the echelon shape ---------- */
(function () {
  let m = 3, n = 4, r = 2;
  // pivot column을 고르게 펼친다 / spread the pivot columns evenly
  const pivCols = (rr, nn) => (rr <= 0 ? [] : rr === 1 ? [0] : Array.from({ length: rr }, (_, i) => Math.round(i * (nn - 1) / (rr - 1))));
  const f = fig("cv6", w => Math.round(Math.min(300, Math.max(240, w * 0.36))), (ctx, w, h, c) => {
    const pc = pivCols(r, n), cols = n + 1, cell = Math.min(56, (w - 60) / (cols + 0.6), (h - 84) / (m + 0.4));
    const gapB = cell * 0.5, x0 = (w - (cols * cell + gapB)) / 2, y0 = 48;
    const X = j => x0 + j * cell + (j === n ? gapB : 0);
    // free column 띠 / free-column bands
    for (let j = 0; j < n; j++) {
      const free = !pc.includes(j);
      ctx.save(); ctx.globalAlpha = free ? 0.16 : 0.08; ctx.fillStyle = free ? c.vio : c.sig; ctx.fillRect(X(j) + 2, y0 - 26, cell - 4, m * cell + 30); ctx.restore();
      txt(ctx, free ? "free" : "pivot", X(j) + cell / 2, y0 - 10, { color: free ? c.vio : c.sig, size: 11, align: "center", w: "600" });
    }
    txt(ctx, "b", X(n) + cell / 2, y0 - 10, { color: c.fa, size: 12.5, align: "center", w: "700" });
    for (let i = 0; i < m; i++) {
      const zeroRow = i >= r, pj = zeroRow ? n : pc[i];
      for (let j = 0; j <= n; j++) {
        const cx = X(j) + cell / 2, cy = y0 + i * cell + cell / 2;
        if (j === n) { txt(ctx, zeroRow ? "?" : "*", cx, cy + 6, { color: zeroRow ? c.fa : c.muted, size: 17, align: "center", w: zeroRow ? "700" : "400" }); continue; }
        if (!zeroRow && j === pj) {
          ctx.save(); ctx.fillStyle = c.sig; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(cx - cell * 0.3, cy - cell * 0.3, cell * 0.6, cell * 0.6, 5); else ctx.rect(cx - cell * 0.3, cy - cell * 0.3, cell * 0.6, cell * 0.6); ctx.fill(); ctx.restore();
        } else if (!zeroRow && j > pj) txt(ctx, "*", cx, cy + 6, { color: c.ink, size: 17, align: "center" });
        else txt(ctx, "0", cx, cy + 5, { color: c.muted, size: 14, align: "center", mono: true });
      }
      if (zeroRow) { ctx.save(); ctx.globalAlpha = 0.07; ctx.fillStyle = c.ink; ctx.fillRect(x0 - 4, y0 + i * cell + 2, cols * cell + gapB + 8, cell - 4); ctx.restore(); }
    }
    ctx.save(); ctx.strokeStyle = c.muted; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(X(n) - gapB / 2, y0); ctx.lineTo(X(n) - gapB / 2, y0 + m * cell); ctx.stroke(); ctx.restore();
    txt(ctx, `m = ${m}, n = ${n}, r = ${r}`, w / 2, y0 + m * cell + 26, { color: c.ink, size: 13, align: "center", w: "600", mono: true });
  });
  function upd() {
    const free = n - r, parts = [];
    parts.push({ b: tr("Ax = 0: ", "Ax = 0: ") }, free > 0 ? tr(`free variable ${free}개 → 0 아닌 해가 있습니다 (해 vector ${free}개).`, `${free} free variable${free > 1 ? "s" : ""} → nonzero solutions exist (${free} solution vector${free > 1 ? "s" : ""}).`) : tr("free variable 없음 → 해는 x = 0뿐.", "no free variable → only x = 0."), { br: true });
    parts.push({ b: tr("모든 b에 해? ", "A solution for every b? ") }, r === m ? tr("예 (r = m: 모든 행에 pivot).", "Yes (r = m: a pivot in every row).") : tr(`아니오: 0행 ${m - r}개의 '?'가 0인 b만 해가 있습니다.`, `No: only the b that make the ${m - r} zero row${m - r > 1 ? "s'" : "'s"} '?' equal 0.`), { br: true });
    parts.push({ b: tr("해가 있으면: ", "When there is a solution: ") }, r === n ? tr("하나뿐 (r = n).", "exactly one (r = n).") : tr("무수히 많음 (free variable이 있음).", "infinitely many (free variables)."));
    readMix("r6", parts);
  }
  const fix = () => { r = Math.min(r, m, n); setVal("i6r", r); setOut("o6r", r); };
  bindRange("i6m", "o6m", v => String(v), v => { m = v; fix(); paint(f); upd(); });
  bindRange("i6n", "o6n", v => String(v), v => { n = v; fix(); paint(f); upd(); });
  bindRange("i6r", "o6r", v => String(v), v => { r = v; fix(); paint(f); upd(); });
  upd();
})();

/* ---------- §7 화학 반응식: 원자 수 막대 / chemical equation: atom-count bars ---------- */
(function () {
  let X = [1, 3, 3, 2];
  const f = fig("cv7", w => Math.round(Math.min(330, Math.max(250, w * 0.42))), (ctx, w, h, c) => {
    const [x1, x2, x3, x4] = X, Lc = [3 * x1, 8 * x1, 2 * x2], Rc = [x3, 2 * x4, 2 * x3 + x4], el = ["C", "H", "O"];
    txt(ctx, `${x1} C₃H₈ + ${x2} O₂  →  ${x3} CO₂ + ${x4} H₂O`, w / 2, 24, { color: c.ink, size: 15, align: "center", w: "600", plain: true });
    const top = 50, bot = h - 46, mx = Math.max(8, ...Lc, ...Rc), gw = Math.min(170, (w - 40) / 3), bw = Math.min(42, gw * 0.3);
    const x0 = (w - 3 * gw) / 2;
    ctx.save(); ctx.strokeStyle = c.line; ctx.beginPath(); ctx.moveTo(x0, bot + 0.5); ctx.lineTo(x0 + 3 * gw, bot + 0.5); ctx.stroke(); ctx.restore();
    el.forEach((e, k) => {
      const cx = x0 + (k + 0.5) * gw, ok = Lc[k] === Rc[k];
      [[Lc[k], c.miss, -1], [Rc[k], c.ok, 1]].forEach(([v, col, sgn]) => {
        const hh = (bot - top) * v / mx, bx = cx + sgn * (bw * 0.5 + 3) - bw / 2;
        ctx.save(); ctx.fillStyle = col; ctx.globalAlpha = 0.85; ctx.fillRect(bx, bot - hh, bw, hh); ctx.restore();
        txt(ctx, String(v), bx + bw / 2, bot - hh - 6, { color: c.ink, size: 12.5, align: "center", mono: true });
      });
      txt(ctx, e + (ok ? "  ✓" : "  ≠"), cx, bot + 22, { color: ok ? c.ok : c.fa, size: 15, align: "center", w: "700", plain: true });
    });
    txt(ctx, tr("■ 왼쪽 (반응물)   ■ 오른쪽 (생성물)", "■ left (reactants)   ■ right (products)"), w / 2, h - 6, { color: c.muted, size: 11.5, align: "center", plain: true });
    // 범례 색 칠하기 / colour the legend squares
    const lw0 = txtW(ctx, tr("■ 왼쪽 (반응물)   ■ 오른쪽 (생성물)", "■ left (reactants)   ■ right (products)"), { size: 11.5 });
    txt(ctx, "■", w / 2 - lw0 / 2, h - 6, { color: c.miss, size: 11.5, plain: true });
    const off = txtW(ctx, tr("■ 왼쪽 (반응물)   ", "■ left (reactants)   "), { size: 11.5 });
    txt(ctx, "■", w / 2 - lw0 / 2 + off, h - 6, { color: c.ok, size: 11.5, plain: true });
  });
  function upd() {
    const [x1, x2, x3, x4] = X, d = [3 * x1 - x3, 8 * x1 - 2 * x4, 2 * x2 - 2 * x3 - x4], ok = d.every(v => v === 0) && X.some(v => v > 0);
    readMix("r7", [{ tex: "\\begin{bmatrix} 3 & 0 & -1 & 0\\\\ 8 & 0 & 0 & -2\\\\ 0 & 2 & -2 & -1 \\end{bmatrix}" + vecTexQ(X) + " = " + vecTexQ(d) }, "   ",
      ok ? tr("세 원소 모두 0: 맞춘 반응식 (null space의 vector).", "All three are 0: a balanced equation (a vector of the null space).")
         : tr("0이 아닌 줄이 있으면 그 원소의 원자 수가 맞지 않습니다.", "A nonzero entry means that element's atoms do not balance.")]);
  }
  const ids = ["i7a", "i7b", "i7c", "i7d"];
  const setAll = () => ids.forEach((id, k) => { setVal(id, X[k]); const o = document.getElementById("o7" + "abcd"[k]); if (o) o.textContent = String(X[k]); });
  ids.forEach((id, k) => bindRange(id, "o7" + "abcd"[k], v => String(v), v => { X[k] = v; paint(f); upd(); }));
  document.getElementById("b7n").addEventListener("click", () => { X = [1, 5, 3, 4]; setAll(); paint(f); upd(); });
  document.getElementById("b7x").addEventListener("click", () => { X = X.map(v => Math.min(10, v * 2)); setAll(); paint(f); upd(); });
  upd();
})();
