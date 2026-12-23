/* 11장 Least squares: 그림 code (la.js, la3d.js, la2d.js 다음에 읽는다)
   Chapter 11, Least Squares: figure code (loaded after la.js, la3d.js and la2d.js)
   색 약속 / colour code: column a₁ = 주황 (c.miss), a₂ = 초록 (c.ok), b와 측정점 = 빨강 (c.fa), projection·오차·맞춘 직선 = 보라 (c.vio) */
"use strict";

const H2 = w => Math.round(Math.min(460, Math.max(300, w * 0.6)));    // 평면 그림 높이 / plane-figure height
const H3 = w => Math.round(Math.min(470, Math.max(300, w * 0.64)));   // 3D 그림 높이 / 3D figure height
const HS = w => Math.round(Math.min(230, Math.max(180, w * 0.86)));   // 유도 띠 그림 높이 / derivation-strip picture height
const snap = (v, st = 0.5) => Math.round(v / st) * st;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const setOut = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = fx(v, 2); };
const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
const O3 = [0, 0, 0];
const qv = v => "(" + v.map(x => Q.of(x).tex()).join(",\\ ") + ")";
// 반올림했으면 ≈, 아니면 = / '≈' when the shown value is rounded, '=' otherwise
const isRound = (v, d) => Math.abs(v * 10 ** d - Math.round(v * 10 ** d)) < 1e-6;
const eqs = (v, d) => (isRound(v, d) ? " = " : " \\approx ");
const eqsAll = (vs, d) => (vs.every(v => isRound(v, d)) ? " = " : " \\approx ");
const abt = (v, d) => (isRound(v, d) ? "" : tr("약 ", "about "));
const nv = (v, d = 3) => "(" + v.map(x => numTex(x, d)).join(",\\ ") + ")";
function mark3(S, c, q, u, v, s = 0.25, color) {
  const a = V3.unit(u), b = V3.unit(v);
  S.curve([V3.add(q, V3.mul(a, s)), V3.add(V3.add(q, V3.mul(a, s)), V3.mul(b, s)), V3.add(q, V3.mul(b, s))], { color: color || c.muted, lw: 1.4, bias: 0.06 });
}
const vlab = (S, p, s, color, o = {}) => S.label(p, s, { color, bold: true, size: o.size || 14, dx: o.dx ?? 6, dy: o.dy ?? -6 });

/* ---------- 공통: A = [1 0; 1 1; 1 2] / shared: A = [1 0; 1 1; 1 2] ---------- */
const A1 = [[1, 0], [1, 1], [1, 2]], CA1 = [1, 1, 1], CA2 = [0, 1, 2], NRM = V3.cross(CA1, CA2);
/* normal equation (숫자) / normal equations (numeric) */
function lsNum(A, b) { const At = Mx.T(A), x = Mx.solve(Mx.mm(At, A), Mx.mv(At, b)); if (!x) return null; const p = Mx.mv(A, x); return { x, p, e: b.map((v, i) => v - p[i]) }; }
/* normal equation (분수, 보여 주기용) / normal equations (fractions, for display) */
function lsExact(A, b) {
  const At = Mx.T(A), AtA = Mx.mm(At, A), Atb = Mx.mv(At, b);
  const R = rowSteps(AtA.map((r, i) => [...r, Atb[i]]), { aug: 1, rref: true }).pop();
  const ok = R.piv.length === A[0].length;
  return { AtA, Atb, x: ok ? R.M.map(r => r[r.length - 1]) : null };
}
const VIEW = { az: 135, el: 30, range: 2.6, center: [0.8, 1.6, 1.5] };
/* Col A 평면 + 두 column / the Col A plane and the two columns */
function colPlane(S, c, o = {}) {
  S.plane(o.ctr || [0.9, 1.4, 1.5], NRM, o.half || 2.3, { color: c.muted, alpha: 0.16, n: 8, edgeColor: c.muted });
  S.arrow(O3, CA1, { color: c.miss, lw: 3 }); S.arrow(O3, CA2, { color: c.ok, lw: 3 });
  vlab(S, CA1, "a₁", c.miss, { dx: 6, dy: 14 }); vlab(S, CA2, "a₂", c.ok, { dx: 8, dy: 16 });
}

/* ---------- §1 해가 없을 때 / no solution ---------- */
(function () {
  const B = [1, 3, 2], best = lsNum(A1, B);
  let X1 = 1, X2 = 1;
  const f = fig3("cv1", H3, (S, c) => {
    colPlane(S, c);
    const ax = Mx.mv(A1, [X1, X2]);
    S.seg(best.p, B, { color: c.vio, lw: 1.4, dash: [5, 4], alpha: 0.55 }); S.point(best.p, { r: 5, fill: c.vio }); vlab(S, best.p, "p", c.vio, { dx: 8, dy: 14 });
    mark3(S, c, best.p, best.e, CA1, 0.22);
    S.seg(ax, B, { color: c.muted, lw: 1.6, dash: [5, 4] });
    S.arrow(O3, ax, { color: c.ink, lw: 1.8, alpha: 0.8 }); S.point(ax, { r: 5.5, fill: c.ink }); S.label(ax, "Ax", { color: c.ink, size: 13, w: "700", dx: -26, dy: 14 });
    S.arrow(O3, B, { color: c.fa, lw: 3 }); vlab(S, B, "b", c.fa, { dx: 8, dy: -4 });
  }, VIEW);
  function upd() {
    const ax = Mx.mv(A1, [X1, X2]), d = Math.hypot(...B.map((v, i) => v - ax[i]));
    readMix("r1", [{ tex: "A\\mathbf x = " + numTex(X1) + "\\,\\Co{\\mathbf a_1} + " + "(" + numTex(X2) + ")\\,\\Cg{\\mathbf a_2} = " + nv(ax, 2) + ",\\qquad |\\Cr{\\mathbf b} - A\\mathbf x|" + eqs(d, 3) + numTex(d, 3) }, { br: true },
      Math.abs(d - Math.sqrt(1.5)) < 2e-3 ? tr("가장 가까운 점입니다: x̂ = (1.5, 0.5), 거리 √1.5 ≈ 1.225.", "This is the closest point: x̂ = (1.5, 0.5), distance √1.5 ≈ 1.225.") : tr("가장 짧은 거리는 √1.5 ≈ 1.225 (보라 점 p).", "The shortest possible distance is √1.5 ≈ 1.225 (the violet point p).")]);
  }
  bindRange("i1a", "o1a", v => fx(v, 2), v => { X1 = v; f.repaint(); upd(); });
  bindRange("i1b", "o1b", v => fx(v, 2), v => { X2 = v; f.repaint(); upd(); });
  document.getElementById("b1s").addEventListener("click", () => { X1 = 1.5; X2 = 0.5; setVal("i1a", X1); setVal("i1b", X2); setOut("o1a", X1); setOut("o1b", X2); f.repaint(); upd(); });
  upd();
})();

/* ---------- §2 normal equation ---------- */
function drawNormal(S, c, B, stage) {
  const r = lsNum(A1, B);
  colPlane(S, c);
  if (stage >= 2) {
    S.arrow(O3, r.p, { color: c.vio, lw: 3 }); vlab(S, r.p, "p", c.vio, { dx: 8, dy: 14 });
    if (Math.hypot(...r.e) > 0.05) { S.seg(r.p, B, { color: c.vio, lw: 2.8, dash: [6, 4], bias: 0.05 }); mark3(S, c, r.p, r.e, CA1, 0.22); vlab(S, V3.lerp(r.p, B, 0.5), "e", c.vio, { dx: -20, dy: 4 }); }
  }
  if (stage >= 3 && Math.hypot(...r.e) > 0.05) {
    S.arrow(O3, r.e, { color: c.vio, lw: 3 }); vlab(S, r.e, "e", c.vio, { dx: -18, dy: -4 });
    mark3(S, c, O3, r.e, CA1, 0.22, c.miss); mark3(S, c, O3, r.e, CA2, 0.22, c.ok);
  }
  S.arrow(O3, B, { color: c.fa, lw: 3 }); vlab(S, B, "b", c.fa, { dx: -6, dy: 18 });
}
(function () {
  const figs = ["d2a", "d2b", "d2c"].map((id, k) => fig3(id, HS, (S, c) => drawNormal(S, c, [1, 3, 2], k + 1), { ...VIEW, range: 2.8, hint: k === 0 }));
  link3(figs);
})();
(function () {
  let B = [1, 3, 2];
  const f = fig3("cv2", H3, (S, c) => drawNormal(S, c, B, 3), VIEW);
  function upd() {
    const ex = lsExact(A1, B), r = lsNum(A1, B), Ate = Mx.mv(Mx.T(A1), r.e);
    readMix("r2", [{ tex: "A^{T}A = " + texMat(ex.AtA, { d: 0 }) + ",\\quad A^{T}\\Cr{\\mathbf b} = " + texVec(ex.Atb.map(v => Q.of(v))) + ",\\quad \\hat{\\mathbf x} = " + texVec(ex.x) }, { br: true },
      { tex: "\\Cv{\\mathbf p} = A\\hat{\\mathbf x} = " + qv(r.p) + ",\\quad \\Cv{\\mathbf e} = " + qv(r.e) + ",\\quad A^{T}\\mathbf e = " + nv(Ate, 3) + ",\\quad |\\mathbf e|" + eqs(Math.hypot(...r.e), 3) + numTex(Math.hypot(...r.e), 3) },
      Math.hypot(...r.e) < 1e-9 ? tr("  b가 평면 위: 진짜 해.", "  b is on the plane: a true solution.") : ""]);
  }
  const setB = j => v => { B = B.slice(); B[j] = v; f.repaint(); upd(); };
  bindRange("i2a", "o2a", v => fx(v, 2), setB(0));
  bindRange("i2b", "o2b", v => fx(v, 2), setB(1));
  bindRange("i2c", "o2c", v => fx(v, 2), setB(2));
  upd();
})();

/* ---------- §3 직선 맞추기 / fitting a line ---------- */
function lineLS(pts) {
  const n = pts.length, st = pts.reduce((s, p) => s + p[0], 0), stt = pts.reduce((s, p) => s + p[0] * p[0], 0), sy = pts.reduce((s, p) => s + p[1], 0), sty = pts.reduce((s, p) => s + p[0] * p[1], 0);
  const det = n * stt - st * st; if (Math.abs(det) < 1e-12) return null;
  return { C: (stt * sy - st * sty) / det, D: (n * sty - st * sy) / det, n, st, stt, sy, sty };
}
const sse = (pts, C, D) => pts.reduce((s, p) => s + (p[1] - C - D * p[0]) ** 2, 0);
/* residual과 그 정사각형 / residuals and their squares */
function drawResid(P, c, pts, C, D, color, squares) {
  pts.forEach(([t, y]) => {
    const yh = C + D * t, r = y - yh;
    if (squares && Math.abs(r) > 1e-3) P.poly([[t, y], [t, yh], [t + Math.abs(r), yh], [t + Math.abs(r), y]], { fill: color, alpha: 0.16, stroke: color, lw: 1 });
    P.seg([t, y], [t, yh], { color, lw: 1.8 });
  });
}
const DATA3 = [[0, 1], [1, 3], [2, 2], [3, 4]];
(function () {
  const opt = { xr: [-0.6, 4.4], yr: [-0.4, 5], hint: null };
  const base = (P, c) => { P.grid(1, { alpha: 0.5 }); P.axes({ ticks: 1, labels: false, names: ["t", "y"] }); };
  fig2("d3a", HS, (P, c) => {
    base(P, c); P.line([0, 1], [1, 1], { color: c.ink, lw: 2 }); drawResid(P, c, DATA3, 1, 1, c.vio, true);
    DATA3.forEach(p => P.point(p, { r: 4.5, fill: c.fa }));
  }, opt);
  fig("d3b", HS, (ctx, w, h, c) => {
    const rows = DATA3, cw = Math.min(44, (w - 40) / 4.2), rh = Math.min(30, (h - 60) / 4.4), x0 = (w - (3 * cw + 16)) / 2, y0 = (h - 4 * rh) / 2 + 8;
    const cols = [c.miss, c.ok, c.fa], X = j => x0 + j * cw + (j === 2 ? 16 : 0);
    ["1", "t", "y"].forEach((s, j) => txt(ctx, s, X(j) + cw / 2, y0 - 12, { color: cols[j], size: 14, align: "center", it: j > 0, w: "700" }));
    cols.forEach((col, j) => { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(X(j) + 4, y0 - 4, cw - 8, 4 * rh + 8, 7); else ctx.rect(X(j) + 4, y0 - 4, cw - 8, 4 * rh + 8); ctx.stroke(); ctx.restore(); });
    rows.forEach(([t, y], i) => { [1, t, y].forEach((v, j) => txt(ctx, String(v), X(j) + cw / 2, y0 + (i + 0.5) * rh + 5, { color: c.ink, size: 15, align: "center", mono: true })); });
    ctx.save(); ctx.strokeStyle = c.muted; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(X(2) - 8, y0 - 2); ctx.lineTo(X(2) - 8, y0 + 4 * rh + 2); ctx.stroke(); ctx.restore();
    txt(ctx, tr("점마다 식 하나: C·1 + D·t = y", "one equation per point: C·1 + D·t = y"), w / 2, y0 + 4 * rh + 26, { color: c.muted, size: 11.5, align: "center" });
  });
  fig2("d3c", HS, (P, c) => {
    base(P, c); P.line([0, 1.3], [1, 0.8], { color: c.vio, lw: 2.4 }); drawResid(P, c, DATA3, 1.3, 0.8, c.vio, true);
    DATA3.forEach(p => P.point(p, { r: 4.5, fill: c.fa }));
  }, opt);
})();
(function () {
  let pts = DATA3.map(p => p.slice()), mode = "ls", MC = 1, MD = 1;
  const cur = () => { const L = lineLS(pts); return mode === "ls" && L ? { C: L.C, D: L.D } : { C: MC, D: MD }; };
  const f = fig2("cv3", H2, (P, c) => {
    const L = lineLS(pts), k = cur();
    P.grid(1); P.axes({ ticks: 1, names: ["t", "y"] });
    if (mode === "mine" && L) P.line([0, L.C], [1, L.D], { color: c.vio, lw: 1.4, dash: [6, 5], alpha: 0.7 });
    P.line([0, k.C], [1, k.D], { color: mode === "ls" ? c.vio : c.ink, lw: 2.8 });
    drawResid(P, c, pts, k.C, k.D, c.vio, true);
    pts.forEach(p => P.point(p, { r: 6, fill: c.fa, ring: true }));
  }, {
    xr: [-0.8, 4.4], yr: [-0.6, 5.4],
    pick: (x, y, f) => f.near(pts, x, y),
    drag: (i, x, y) => { pts[i] = [pts[i][0], clamp(Math.round(y * 10) / 10, -0.5, 5.3)]; upd(); }
  });
  /* SSE 그릇 (3D) / the SSE bowl (3D) */
  const ZK = 0.09;  // 높이 축척 / height scale
  const g = fig3("cv3b", H3, (S, c) => {
    const L = lineLS(pts), k = cur();
    S.axes({ x: [0, 2.9], y: [0, 1.9], z: [0, 2.5], ticks: 0, labels: false, names: ["C", "D", "SSE"] });
    // 바닥의 등고선 (SSE가 같은 (C, D)) / contours on the floor ((C, D) with equal SSE)
    S.contour((C, D) => sse(pts, C, D), [2, 2.5, 3.5, 5, 8], [0, 2.6], [0, 1.6], { color: c.muted, lw: 1.2, n: 40, z: 0 });
    S.surface((C, D) => Math.min(2.2, ZK * sse(pts, C, D)), [0, 2.6], [0, 1.6], { color: c.sig, colorBy: "z", n: 26, mesh: 4, alpha: 0.62 });
    if (L) {
      const zl = ZK * sse(pts, L.C, L.D);
      S.seg([L.C, L.D, 0], [L.C, L.D, zl], { color: c.vio, lw: 1.4, dash: [4, 4], bias: 0.5 }); S.point([L.C, L.D, 0], { r: 4.5, fill: c.vio, bias: 0.5 });
      S.point([L.C, L.D, zl], { r: 6, fill: c.vio, bias: 0.6 }); S.label([L.C, L.D, 0], "least squares", { color: c.vio, size: 12, dx: 8, dy: 16 });
    }
    const zk = Math.min(2.2, ZK * sse(pts, k.C, k.D));
    if (mode === "mine" && k.C >= 0 && k.C <= 2.6 && k.D >= 0 && k.D <= 1.6) { S.seg([k.C, k.D, 0], [k.C, k.D, zk], { color: c.fa, lw: 1.4, dash: [4, 4], bias: 0.5 }); S.point([k.C, k.D, 0], { r: 4, fill: c.fa, bias: 0.5 }); S.point([k.C, k.D, zk], { r: 6, fill: c.fa, bias: 0.6 }); S.label([k.C, k.D, zk], tr("내 직선", "my line"), { color: c.fa, size: 12, dx: 8, dy: -6 }); }
  }, { az: -150, el: 38, range: 2.1, center: [1.3, 0.8, 0.8] });
  function upd() {
    const L = lineLS(pts), k = cur(), s = sse(pts, k.C, k.D);
    const parts = [{ tex: "y" + eqsAll([k.C, k.D], 3) + numTex(k.C, 3) + (k.D < 0 ? " - " + numTex(-k.D, 3) : " + " + numTex(k.D, 3)) + "\\,t,\\qquad \\text{SSE}" + eqs(s, 3) + numTex(s, 3) }, { br: true }];
    if (L) {
      const rs = pts.map(([t, y]) => y - L.C - L.D * t);
      parts.push({ tex: "\\begin{bmatrix} " + L.n + " & " + numTex(L.st) + " \\\\ " + numTex(L.st) + " & " + numTex(L.stt) + " \\end{bmatrix}\\begin{bmatrix} C \\\\ D \\end{bmatrix} = \\begin{bmatrix} " + numTex(L.sy) + " \\\\ " + numTex(L.sty) + " \\end{bmatrix} \\Rightarrow \\Cv{C" + eqs(L.C, 3) + numTex(L.C, 3) + ",\\ D" + eqs(L.D, 3) + numTex(L.D, 3) + "},\\ \\ \\text{SSE}_{\\min}" + eqs(sse(pts, L.C, L.D), 3) + numTex(sse(pts, L.C, L.D), 3) }, { br: true },
        mode === "ls" ? tr("residual의 합 = " + fx(rs.reduce((a, b) => a + b, 0), 3) + " (늘 0).", "Sum of residuals = " + fx(rs.reduce((a, b) => a + b, 0), 3) + " (always 0).") : tr("내 직선의 SSE는 least squares보다 " + abt(s - sse(pts, L.C, L.D), 3) + fx(s - sse(pts, L.C, L.D), 3) + " 큽니다.", "My line's SSE exceeds least squares by " + abt(s - sse(pts, L.C, L.D), 3) + fx(s - sse(pts, L.C, L.D), 3) + "."));
    }
    readMix("r3", parts);
    g.repaint();
  }
  bindSeg("i3s", v => { mode = v; f.repaint(); upd(); });
  bindRange("i3c", "o3c", v => fx(v, 2), v => { MC = v; if (mode === "mine") f.repaint(); upd(); });
  bindRange("i3d", "o3d", v => fx(v, 2), v => { MD = v; if (mode === "mine") f.repaint(); upd(); });
  upd();
})();

/* ---------- §4 곡선 맞추기 / fitting curves ---------- */
(function () {
  let pts = [[-2, 3.9], [-1, 1.5], [0, 1.6], [1, 1.7], [2, 6.3]], deg = 2;
  const fitDeg = d => {
    const A = pts.map(([t]) => Array.from({ length: d + 1 }, (_, k) => t ** k)), r = lsNum(A, pts.map(p => p[1]));
    return r ? { c: r.x, sse: r.e.reduce((s, v) => s + v * v, 0) } : null;
  };
  const poly = (cs, t) => cs.reduce((s, ck, k) => s + ck * t ** k, 0);
  const f = fig2("cv4", H2, (P, c) => {
    const F = fitDeg(deg);
    P.grid(1); P.axes({ ticks: 1, names: ["t", "y"] });
    if (F) { P.curve(t => [t, poly(F.c, t)], P.x0, P.x1, { color: c.vio, lw: 2.8, n: 240 }); pts.forEach(([t, y]) => P.seg([t, y], [t, poly(F.c, t)], { color: c.vio, lw: 1.6, dash: [3, 3] })); }
    pts.forEach(p => P.point(p, { r: 6, fill: c.fa, ring: true }));
  }, {
    xr: [-2.8, 2.8], yr: [-0.8, 7.4],
    pick: (x, y, f) => f.near(pts, x, y),
    drag: (i, x, y) => { pts[i] = [pts[i][0], clamp(Math.round(y * 10) / 10, -0.5, 7.2)]; upd(); }
  });
  function upd() {
    const F = fitDeg(deg), all = [1, 2, 3, 4].map(d => fitDeg(d));
    const coef = v => (Math.abs(Math.abs(v) - 1) < 5e-4 ? "" : numTex(Math.abs(v), 3));  // 1은 숨김 / hide a coefficient of 1
    const terms = F ? F.c.map((ck, k) => (k === 0 ? numTex(ck, 3) : (Math.abs(ck) < 5e-4 ? "" : (ck < 0 ? " - " : " + ") + coef(ck) + (k === 1 ? "t" : "t^{" + k + "}")))).join("") : "";
    readMix("r4", [{ tex: "y" + (F ? eqsAll(F.c, 3) : " = ") + "\\Cv{" + terms + "},\\qquad \\text{SSE}" + (F ? eqs(Math.max(0, F.sse), 3) : " = ") + numTex(F ? F.sse : NaN, 3) }, { br: true },
      tr("degree별 SSE: ", "SSE by degree: "), { tex: all.map((a, i) => (i + 1) + ":\\ " + (a && !isRound(Math.max(0, a.sse), 3) ? "\\approx " : "") + numTex(a ? Math.max(0, a.sse) : NaN, 3)).join(",\\quad ") },
      deg === 4 ? tr("  (4차: 다섯 점을 모두 지남, overfitting)", "  (degree 4 passes through all five points: overfitting)") : ""]);
  }
  bindSeg("i4s", v => { deg = +v; f.repaint(); upd(); });
  upd();
})();

/* ---------- §5 projection matrix / the projection matrix ---------- */
const PM = (() => { const At = Mx.T(A1); return Mx.mm(Mx.mm(A1, Mx.inv(Mx.mm(At, A1))), At); })();
function drawProjM(S, c, B, stage, again) {
  const p = Mx.mv(PM, B), e = V3.sub(B, p);
  colPlane(S, c);
  S.arrow(O3, B, { color: c.fa, lw: 3 }); vlab(S, B, "b", c.fa, { dx: 8, dy: -4 });
  if (stage === 3) {
    S.arrow(O3, p, { color: c.vio, lw: 3 }); vlab(S, p, "Pb", c.vio, { dx: 8, dy: 14 });
    S.arrow(O3, e, { color: c.vio, lw: 3, dash: [6, 4] }); vlab(S, e, "(I − P)b", c.vio, { dx: -60, dy: -6 });
    S.seg(p, B, { color: c.muted, lw: 1.2, dash: [4, 4] }); S.seg(e, B, { color: c.muted, lw: 1.2, dash: [4, 4] });
    mark3(S, c, O3, e, CA1, 0.22);
    return;
  }
  S.seg(p, B, { color: c.vio, lw: 2, dash: [6, 4], bias: 0.05 }); mark3(S, c, p, e, CA1, 0.22);
  S.arrow(O3, p, { color: c.vio, lw: 3 }); vlab(S, p, stage === 2 ? "P(Pb) = Pb" : "Pb", c.vio, { dx: -12, dy: -14 });
  if (stage === 2 || again) { S.point(p, { r: 9, fill: "transparent", stroke: c.vio }); S.point(p, { r: 4, fill: c.vio }); }
}
(function () {
  const figs = ["d5a", "d5b", "d5c"].map((id, k) => fig3(id, HS, (S, c) => drawProjM(S, c, [1, 3, 2], k + 1, false), { ...VIEW, range: 2.8, hint: k === 0 }));
  link3(figs);
})();
(function () {
  let B = [2, 0, 3], again = false;
  const f = fig3("cv5", H3, (S, c) => drawProjM(S, c, B, 1, again), VIEW);
  function upd() {
    const p = Mx.mv(PM, B), pp = Mx.mv(PM, p), e = V3.sub(B, p), P2 = Mx.mm(PM, PM), err = Math.max(...P2.flat().map((v, i) => Math.abs(v - PM.flat()[i])));
    readMix("r5", [{ tex: "P = \\tfrac16" + texMat([[5, 2, -1], [2, 2, 2], [-1, 2, 5]]) + ",\\quad P\\Cr{\\mathbf b} = " + qv(p) + ",\\quad (I - P)\\Cr{\\mathbf b} = " + qv(e) }, { br: true },
      { tex: "P(P\\mathbf b) = " + qv(pp) + ",\\quad \\max|P^2 - P| = " + numTex(err, 3) },
      again ? tr("  한 번 더 비춰도 그대로 (고리).", "  Projecting again changes nothing (ring).") : ""]);
  }
  const setB = j => v => { B = B.slice(); B[j] = v; f.repaint(); upd(); };
  bindRange("i5a", "o5a", v => fx(v, 2), setB(0));
  bindRange("i5b", "o5b", v => fx(v, 2), setB(1));
  bindRange("i5c", "o5c", v => fx(v, 2), setB(2));
  document.getElementById("b5p").addEventListener("click", () => { again = !again; f.repaint(); upd(); });
  upd();
})();

/* ---------- §6 QR로 풀기 / least squares with QR ---------- */
(function () {
  let mode = "q";
  const B = [1, 3, 2], q1 = V3.unit(CA1), q2 = V3.unit([-1, 0, 1]), p = Mx.mv(PM, B);
  const f = fig3("cv6", H3, (S, c) => {
    colPlane(S, c);
    S.arrow(O3, B, { color: c.fa, lw: 3 }); vlab(S, B, "b", c.fa, { dx: 8, dy: -4 });
    if (mode === "q") {
      const s1 = V3.mul(q1, V3.dot(q1, B)), s2 = V3.mul(q2, V3.dot(q2, B));
      S.arrow(O3, s1, { color: c.vio, lw: 2.2, dash: [6, 4] }); S.arrow(O3, s2, { color: c.vio, lw: 2.2, dash: [6, 4] });
      S.seg(s1, p, { color: c.muted, lw: 1.2, dash: [4, 4] }); S.seg(s2, p, { color: c.muted, lw: 1.2, dash: [4, 4] });
      S.arrow(O3, q1, { color: c.vio, lw: 3.4 }); S.arrow(O3, q2, { color: c.vio, lw: 3.4 }); mark3(S, c, O3, q1, q2, 0.2);
      vlab(S, q1, "q₁", c.vio, { dx: 6, dy: 20 }); vlab(S, q2, "q₂", c.vio, { dx: -22, dy: -4 });
    } else {
      const s1 = V3.mul(CA1, 1.5), s2 = V3.mul(CA2, 0.5);
      S.arrow(O3, s1, { color: c.miss, lw: 2.2, dash: [6, 4] }); S.arrow(O3, s2, { color: c.ok, lw: 2.2, dash: [6, 4] });
      S.seg(s1, p, { color: c.ok, lw: 1.2, dash: [4, 4] }); S.seg(s2, p, { color: c.miss, lw: 1.2, dash: [4, 4] });
      S.label(s1, "1.5 a₁", { color: c.miss, size: 12, w: "700", dx: 8, dy: 14 }); S.label(s2, "0.5 a₂", { color: c.ok, size: 12, w: "700", dx: -50, dy: 0 });
    }
    S.arrow(O3, p, { color: c.vio, lw: 3 }); vlab(S, p, "p", c.vio, { dx: 8, dy: 12 });
  }, VIEW);
  function upd() {
    if (mode === "q") readMix("r6", [{ tex: "Q^{T}\\Cr{\\mathbf b} = (\\mathbf q_1\\cdot\\mathbf b,\\ \\mathbf q_2\\cdot\\mathbf b) = (2\\sqrt3,\\ \\tfrac{\\sqrt2}{2}) \\approx (3.464,\\ 0.707),\\qquad \\Cv{\\mathbf p} = 2\\sqrt3\\,\\mathbf q_1 + \\tfrac{\\sqrt2}{2}\\,\\mathbf q_2 = (1.5,\\ 2,\\ 2.5)" }, { br: true },
      tr("orthogonal 방향이라 그림자 둘을 더하기만 하면 p.", "Orthogonal directions: just add the two shadows to get p.")]);
    else readMix("r6", [{ tex: "R\\hat{\\mathbf x} = Q^{T}\\mathbf b:\\ \\begin{bmatrix} \\sqrt3 & \\sqrt3 \\\\ 0 & \\sqrt2 \\end{bmatrix}\\begin{bmatrix} C \\\\ D \\end{bmatrix} = \\begin{bmatrix} 2\\sqrt3 \\\\ \\tfrac{\\sqrt2}{2} \\end{bmatrix} \\Rightarrow D = \\tfrac12,\\ C = 2 - D = \\tfrac32" }, { br: true },
      tr("R이 upper triangular라 아래 식부터 바로 풀립니다 (back substitution).", "R is upper triangular, so it solves from the bottom up (back substitution).")]);
  }
  bindSeg("i6s", v => { mode = v; f.repaint(); upd(); });
  upd();
})();

/* ---------- §7 실험 data (만든 숫자) / lab data (made-up numbers) ---------- */
(function () {
  let pts = [[0, 0.4], [1, 2.1], [2, 4.4], [3, 6.4], [4, 8.1], [5, 10.4]];
  const xr = [-0.3, 5.6], yr = [-0.8, 11.8];
  let bx = null;
  const box = (w, h) => ({ l: 56, t: 22, w: w - 78, h: h - 66 });
  const f = fig("cv7", H2, (ctx, w, h, c) => {
    bx = box(w, h);
    const { X, Y } = axes(ctx, c, bx, xr, yr, { xt: [0, 1, 2, 3, 4, 5], yt: [0, 2, 4, 6, 8, 10], xlabel: "V (V)", ylabel: "I (mA)" });
    const L = lineLS(pts), G0 = pts.reduce((s, p) => s + p[0] * p[1], 0) / pts.reduce((s, p) => s + p[0] * p[0], 0);
    clipBox(ctx, bx);
    line(ctx, [[X(0), Y(0)], [X(xr[1]), Y(G0 * xr[1])]], c.muted, 1.8, [7, 5]);
    if (L) {
      line(ctx, [[X(xr[0]), Y(L.C + L.D * xr[0])], [X(xr[1]), Y(L.C + L.D * xr[1])]], c.vio, 2.6);
      pts.forEach(([v, i]) => line(ctx, [[X(v), Y(i)], [X(v), Y(L.C + L.D * v)]], c.vio, 1.4, [3, 3]));
    }
    ctx.restore();
    pts.forEach(([v, i]) => { ctx.save(); ctx.globalAlpha = 0.25; dot(ctx, X(v), Y(i), 11, c.fa); ctx.restore(); dot(ctx, X(v), Y(i), 5.5, c.fa, c.bg); });
    txt(ctx, tr("보라: I = I₀ + GV (least squares)", "violet: I = I₀ + GV (least squares)"), bx.l + 10, bx.t + 14, { color: c.vio, size: 12, w: "600", halo: c.bg });
    txt(ctx, tr("회색 점선: 원점을 지나게 강제", "grey dashed: forced through the origin"), bx.l + 10, bx.t + 32, { color: c.muted, size: 12, halo: c.bg });
    txt(ctx, tr("만든 숫자 (실제 측정 아님)", "made-up numbers (not real measurements)"), bx.l + bx.w - 6, bx.t + bx.h - 10, { color: c.muted, size: 11, align: "right", halo: c.bg });
  });
  const toI = sy => yr[0] + (bx.t + bx.h - sy) / bx.h * (yr[1] - yr[0]);
  const toX = v => bx.l + (v - xr[0]) / (xr[1] - xr[0]) * bx.w, toY = i => bx.t + bx.h - (i - yr[0]) / (yr[1] - yr[0]) * bx.h;
  dragOn(f, (sx, sy) => { if (!bx) return null; let best = null, bd = 18; pts.forEach(([v, i], k) => { const d = Math.hypot(toX(v) - sx, toY(i) - sy); if (d < bd) { bd = d; best = k; } }); return best; },
    (k, sx, sy) => { pts[k] = [pts[k][0], clamp(Math.round(toI(sy) * 10) / 10, -0.5, 11.5)]; paint(f); upd(); });
  function upd() {
    const L = lineLS(pts), G0 = pts.reduce((s, p) => s + p[0] * p[1], 0) / pts.reduce((s, p) => s + p[0] * p[0], 0);
    if (!L) return;
    readMix("r7", [{ tex: "\\Cv{I_0" + eqs(L.C, 3) + numTex(L.C, 3) + "\\ \\text{mA},\\ \\ G" + eqs(L.D, 3) + numTex(L.D, 3) + "\\ \\text{mA/V}} \\Rightarrow R = \\frac{1}{G}" + eqs(1000 / L.D, 1) + numTex(1000 / L.D, 1) + "\\ \\Omega,\\qquad \\text{SSE}" + eqs(sse(pts, L.C, L.D), 3) + numTex(sse(pts, L.C, L.D), 3) }, { br: true },
      { tex: "G_0 = \\frac{\\mathbf V\\cdot\\mathbf I}{\\mathbf V\\cdot\\mathbf V}" + eqs(G0, 3) + numTex(G0, 3) + "\\ \\text{mA/V} \\Rightarrow R_0 = \\frac{1}{G_0}" + eqs(1000 / G0, 1) + numTex(1000 / G0, 1) + "\\ \\Omega" }, tr("  (원점 강제: 영점 오차가 기울기에 섞임)", "  (forced through the origin: the zero offset leaks into the slope)")]);
  }
  upd();
})();
