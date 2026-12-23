/* 13장 eigenvalue와 eigenvector: 그림 code (la.js, la3d.js, la2d.js 다음에 읽는다)
   Chapter 13, Eigenvalues and Eigenvectors: figure code (loaded after la.js, la3d.js and la2d.js)
   색 약속 / colour code: 돌리는 v = 검정 (c.ink), Av = 빨강 (c.fa), 나란해진 순간·eigenvector = 보라 (c.vio),
   첫째 (큰) eigenvalue와 eigenspace = 주황 (c.miss), 둘째 = 초록 (c.ok), 옮긴 격자 = 옅은 파랑 (c.sig) */
"use strict";

const H2 = w => Math.round(Math.min(460, Math.max(300, w * 0.62)));   // 평면 그림 높이 / plane-figure height
const H2s = w => Math.round(Math.min(330, Math.max(240, w * 0.86)));  // 나란한 두 그림 / two side-by-side figures
// 반올림했으면 ≈, 아니면 = / '≈' when the shown value is rounded, '=' otherwise
const isRound = (v, d) => Math.abs(v * 10 ** d - Math.round(v * 10 ** d)) < 1e-6;
const eqV = (vs, d) => ([vs].flat(2).every(v => isRound(v, d)) ? " = " : " \\approx ");
const abt = (v, d) => (isRound(v, d) ? "" : tr("약 ", "about "));
const HG = w => Math.round(Math.min(360, Math.max(240, w * 0.5)));    // 함수 그래프 / function graph
const H3 = w => Math.round(Math.min(470, Math.max(300, w * 0.64)));   // 3D 그림 높이 / 3D figure height
const HS = w => Math.round(Math.min(230, Math.max(180, w * 0.86)));   // 유도 띠 그림 높이 / derivation-strip picture height
const snap = (v, st = 0.5) => Math.round(v / st) * st;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ptS = (p, d = 2) => "(" + p.map(v => fx(v, d)).join(", ") + ")";
const setOut = (id, v, d = 2) => { const el = document.getElementById(id); if (el) el.textContent = fx(v, d); };
const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
const mv2 = (A, p) => [A[0][0] * p[0] + A[0][1] * p[1], A[1][0] * p[0] + A[1][1] * p[1]];
const det2 = A => A[0][0] * A[1][1] - A[0][1] * A[1][0];
const vecTex = (p, d = 2) => "(" + p.map(v => numTex(v, d)).join(",\\ ") + ")";
const A0 = [[4, 1], [2, 3]];                         // 이 장의 주인공 / this chapter's main matrix
const pA = l => l * l - 7 * l + 10;                   // det(A0 − λI)
/* A − λI의 0 아닌 null vector (singular일 때) / a nonzero null vector of A − λI (when singular) */
function nullVec(M) {
  const r = Math.hypot(M[0][0], M[0][1]) >= Math.hypot(M[1][0], M[1][1]) ? M[0] : M[1];
  if (Math.hypot(r[0], r[1]) < 1e-12) return [1, 0];
  return V2.unit([-r[1], r[0]]);
}
/* 함수 그래프 그림 (x·y 축척이 다름): draw(ctx, c, box) / a function-graph figure (separate x and y scales) */
function graphFig(id, hf, draw) {
  return fig(id, hf, (ctx, w, h, c) => draw(ctx, c, { l: 44, t: 18, w: w - 62, h: h - 46 }));
}
function plotFn(ctx, box, X, Y, f, x0, x1, color, lw = 2.4) {
  const pts = []; for (let i = 0; i <= 240; i++) { const x = x0 + (x1 - x0) * i / 240; pts.push([X(x), Y(f(x))]); }
  clipBox(ctx, box); line(ctx, pts, color, lw); ctx.restore();
}
const ticks = (a, b, st) => { const out = []; for (let t = Math.ceil(a / st) * st; t <= b + 1e-9; t += st) out.push(+t.toFixed(6)); return out; };

/* ---------- §1 eigen 탐색 / eigen search ---------- */
(function () {
  const PRE = { A: [[4, 1], [2, 3]], sym: [[2, 1], [1, 2]], shear: [[1, 1], [0, 1]], rot: [[0, -1], [1, 0]], scal: [[2, 0], [0, 2]] };
  const R0 = 1.6;
  let cur = "A", TH = 10, showE = false;
  const sigmax = A => { let m = 0; for (let i = 0; i < 360; i++) { const t = i * DEG; m = Math.max(m, V2.len(mv2(A, [Math.cos(t), Math.sin(t)]))); } return m; };
  const opts = { xr: [-9, 9], yr: [-9, 9] };
  const fitView = () => { const s = R0 * Math.max(1, sigmax(PRE[cur])) + 0.9; opts.xr = [-s, s]; opts.yr = [-s, s]; };
  const state = () => {
    const A = PRE[cur], u = [Math.cos(TH * DEG), Math.sin(TH * DEG)], Au = mv2(A, u), L = V2.len(Au);
    const sn = L < 1e-9 ? 0 : V2.cross(u, Au) / L, par = Math.abs(sn) < 0.02;
    return { A, u, Au, par, lam: V2.dot(u, Au), phi: Math.atan2(V2.cross(u, Au), V2.dot(u, Au)) / DEG };
  };
  const f = fig2("cv1", H2, (P, c) => {
    const st = state(), v = V2.mul(st.u, R0), Av = V2.mul(st.Au, R0);
    P.grid(1, { alpha: 0.5 }); P.axes({ ticks: 1, labels: t => t % 2 === 0 });
    P.circle([0, 0], R0, { color: c.muted, lw: 1.2, dash: [4, 4] });
    P.curve(t => mv2(st.A, [R0 * Math.cos(t), R0 * Math.sin(t)]), 0, 2 * Math.PI, { color: c.sig, lw: 1.6, alpha: 0.7, n: 180 });
    if (showE) {
      const E = Mx.eig2(st.A);
      if (E.real && E.v[0]) E.v.forEach((w, i) => { if (!w) return; P.line([0, 0], w, { color: i === 0 ? c.miss : c.ok, lw: 1.4, dash: [7, 5] }); P.label(V2.mul(w, R0 * Math.max(1.4, Math.abs(E.l[i]) * 0.9)), "λ = " + fx(E.l[i], 2), { color: i === 0 ? c.miss : c.ok, size: 12.5, dx: 6, dy: -6 }); });
      else if (!E.real) P.text(12, 22, tr("실수 eigen 직선 없음", "no real eigen line"), { color: c.vio, size: 12.5 });
      else P.text(12, 22, tr("모든 방향이 eigenvector", "every direction is an eigenvector"), { color: c.vio, size: 12.5 });
    }
    if (st.par) { P.line([0, 0], st.u, { color: c.vio, lw: 1.4, dash: [4, 4] }); }
    P.arrow([0, 0], Av, { color: st.par ? c.vio : c.fa, lw: 3 });
    P.arrow([0, 0], v, { color: st.par ? c.vio : c.ink, lw: 2.6 });
    P.point(v, { r: 5.5, fill: st.par ? c.vio : c.ink, ring: true });
    P.label(v, "v", { color: st.par ? c.vio : c.ink, bold: true, dx: 8, dy: -8 });
    P.label(Av, st.par ? "Av = " + fx(st.lam, 2) + "v" : "Av", { color: st.par ? c.vio : c.fa, bold: true, dx: 8, dy: -8 });
  }, Object.assign(opts, {
    pick: (x, y, f) => f.near([V2.mul([Math.cos(TH * DEG), Math.sin(TH * DEG)], R0)], x, y, 22),
    drag: (i, x, y) => { if (Math.hypot(x, y) < 1e-6) return; TH = ((Math.atan2(y, x) / DEG) + 360) % 360; setVal("i1t", TH); setOut("o1t", TH, 1); upd(); }
  }));
  function upd() {
    const st = state(), parts = [{ tex: "\\mathbf v" + eqV(st.u, 2) + vecTex(st.u) + ",\\quad A\\mathbf v" + eqV(st.Au, 2) + vecTex(st.Au) }, { br: true }];
    if (st.par) parts.push(tr("나란합니다! v는 eigenvector, ", "Parallel! v is an eigenvector, "), { tex: "\\lambda" + eqV(st.lam, 2) + numTex(st.lam, 2) });
    else parts.push(tr("Av는 v에서 " + abt(st.phi, 1) + fx(st.phi, 1) + "° 돌아가 있습니다: eigenvector가 아님.", "Av is turned by " + abt(st.phi, 1) + fx(st.phi, 1) + "° from v: not an eigenvector."));
    readMix("r1", parts);
  }
  const range = bindRange("i1t", "o1t", v => fx(v, 1), v => { TH = v; f.repaint(); upd(); });
  let swept = 0;
  const ani = anim(f, dt => { TH = (TH + dt * 45) % 360; swept += dt * 45; range.value = TH; setOut("o1t", TH, 1); upd(); return swept < 360; });
  document.getElementById("b1p").addEventListener("click", () => { swept = 0; ani.play(); });
  document.getElementById("b1n").addEventListener("click", () => {
    const E = Mx.eig2(PRE[cur]);
    if (!E.real) { readMix("r1", [tr("회전에는 방향이 그대로인 실수 vector가 없습니다 (5절).", "A rotation keeps no real direction (section 5).")]); return; }
    if (!E.v[0]) { readMix("r1", [tr("2I는 모든 방향을 2배로: 어느 v나 eigenvector입니다.", "2I doubles every direction: every v is an eigenvector.")]); return; }
    const cands = []; E.v.forEach(w => { if (!w) return; const a = Math.atan2(w[1], w[0]) / DEG; cands.push((a + 360) % 360, (a + 540) % 360); });
    const d = a => { const x = Math.abs(a - TH) % 360; return Math.min(x, 360 - x); };
    TH = cands.reduce((b, a) => (d(a) < d(b) ? a : b), cands[0]);
    range.value = TH; setOut("o1t", TH, 1); f.repaint(); upd();
  });
  const bE = document.getElementById("b1e");
  bE.addEventListener("click", () => { showE = !showE; bE.setAttribute("aria-pressed", String(showE)); f.repaint(); });
  bindSeg("i1s", v => { cur = v; fitView(); f.repaint(); upd(); });
  fitView(); upd();
})();

/* ---------- §2 유도 띠 / derivation strip ---------- */
(function () {
  fig2("d2a", HS, (P, c) => {
    P.grid(1); P.axes({ ticks: 1, labels: false });
    P.line([0, 0], [1, 1], { color: c.vio, lw: 1.2, dash: [4, 4] });
    P.arrow([0, 0], [5, 5], { color: c.fa, lw: 2.6 }); P.arrow([0, 0], [1, 1], { color: c.vio, lw: 3.2 });
    P.label([1, 1], "v", { color: c.vio, bold: true, dx: 8, dy: 12 }); P.label([5, 5], "Av = 5v", { color: c.fa, bold: true, dx: -70, dy: -6 });
  }, { xr: [-1, 6], yr: [-1, 6], hint: null });
  fig2("d2b", HS, (P, c) => {
    const M = [[-1, 1], [2, -2]];
    P.grid(1, { alpha: 0.5 }); P.axes({ ticks: 0, labels: false });
    P.tgrid(M, { color: c.sig, alpha: 0.6 });
    P.arrow([0, 0], [1, 1], { color: c.vio, lw: 3 }); P.label([1, 1], "v", { color: c.vio, bold: true, dx: 8, dy: -4 });
    P.point([0, 0], { r: 6, fill: c.vio }); P.label([0, 0], "(A − 5I)v = 0", { color: c.vio, dx: 8, dy: 20, size: 12 });
  }, { xr: [-2.5, 2.5], yr: [-2.5, 2.5], hint: null });
  fig2("d2c", HS, (P, c) => {
    P.grid(1, { alpha: 0.6 }); P.axes({ ticks: 0, labels: false });
    const a = [0.5, 2], b = [1, -0.5];   // λ = 3.5: A − λI의 두 column / the two columns of A − λI
    P.poly([[0, 0], a, V2.add(a, b), b], { fill: c.sig, alpha: 0.25, stroke: c.sig, lw: 1.2 });
    P.label(V2.add(a, b), tr("λ = 3.5: 넓이 2.25", "λ = 3.5: area 2.25"), { color: c.sig, size: 11.5, dx: 4, dy: -6 });
    P.seg([-1, 2], [1, -2], { color: c.vio, lw: 3.4 });
    P.label([-1, 2], tr("λ = 5: 넓이 0", "λ = 5: area 0"), { color: c.vio, size: 11.5, dx: 6, dy: 4 });
  }, { xr: [-1.6, 2.4], yr: [-2.3, 2.6], hint: null });
  graphFig("d2d", HS, (ctx, c, box) => {
    const { X, Y } = axes(ctx, c, box, [0, 7], [-3, 10], { xt: [1, 2, 3, 4, 5, 6], yt: [5, 10], cross: true, xlabel: "λ", xit: true });
    plotFn(ctx, box, X, Y, pA, 0, 7, c.ink, 2.4);
    [[2, c.ok], [5, c.miss]].forEach(([r, col]) => { dot(ctx, X(r), Y(0), 6, col, c.bg); txt(ctx, "λ = " + r, X(r), Y(0) - 12, { color: col, size: 12, align: "center", w: "700", halo: c.bg }); });
  });
})();

/* ---------- §2 A − λI와 det 그래프 / A − λI and the det graph ---------- */
(function () {
  let L = 3;
  const fa = fig2("cv2a", H2s, (P, c) => {
    const M = [[4 - L, 1], [2, 3 - L]], d = det2(M), a = [M[0][0], M[1][0]], b = [M[0][1], M[1][1]];
    P.grid(1, { alpha: 0.5 }); P.axes({ ticks: 1, labels: false });
    P.tgrid(M, { color: c.sig, alpha: 0.35 });
    P.poly([[0, 0], a, V2.add(a, b), b], { fill: Math.abs(d) < 0.03 ? c.vio : c.sig, alpha: 0.25, stroke: c.sig, lw: 1 });
    P.arrow([0, 0], a, { color: c.miss, lw: 2.6 }); P.arrow([0, 0], b, { color: c.ok, lw: 2.6 });
    if (Math.abs(d) < 0.03) { const w = nullVec(M); P.line([0, 0], w, { color: c.vio, lw: 2.4, dash: [7, 5] }); P.label(V2.mul(w, 2.4), tr("eigenvector 방향 → 0", "eigenvector direction → 0"), { color: c.vio, size: 12, dx: 6, dy: -6 }); }
  }, { xr: [-4, 4], yr: [-4, 4], hint: null });
  const fb = graphFig("cv2b", H2s, (ctx, c, box) => {
    const { X, Y } = axes(ctx, c, box, [-1, 7], [-4, 12], { xt: [0, 2, 4, 6], yt: [-4, 4, 8, 12], cross: true, xlabel: "λ", xit: true, ylabel: "det(A − λI)" });
    plotFn(ctx, box, X, Y, pA, -1, 7, c.ink, 2.4);
    [[2, c.ok], [5, c.miss]].forEach(([r, col]) => dot(ctx, X(r), Y(0), 5, col, c.bg));
    clipBox(ctx, box); dot(ctx, X(L), Y(pA(L)), 7, c.vio, c.bg); ctx.restore();
  });
  function upd() {
    const M = [[4 - L, 1], [2, 3 - L]], d = det2(M);
    readMix("r2", [{ tex: "A - \\lambda I = " + texMat(M, { d: 2 }) + ",\\quad \\det(A - \\lambda I) = \\lambda^2 - 7\\lambda + 10" + eqV(d, 3) + numTex(d, 3) }, { br: true },
      Math.abs(d) < 0.03 ? tr("det = 0: 평면이 직선으로 납작해지고 보라 방향이 0으로 갑니다. 이 λ는 eigenvalue.", "det = 0: the plane flattens onto a line and the violet direction goes to 0. This λ is an eigenvalue.") : tr("det ≠ 0: A − λI는 inverse가 있어 0으로 가는 vector는 0뿐. eigenvalue가 아님.", "det ≠ 0: A − λI is invertible, so only 0 goes to 0. Not an eigenvalue.")]);
  }
  const range = bindRange("i2l", "o2l", v => fx(v, 2), v => { L = v; fa.repaint(); paint(fb); upd(); });
  const set = v => { L = v; range.value = v; setOut("o2l", v); fa.repaint(); paint(fb); upd(); };
  document.getElementById("b2a").addEventListener("click", () => set(2));
  document.getElementById("b2b").addEventListener("click", () => set(5));
  upd();
})();

/* ---------- §3 characteristic polynomial 그래프 / characteristic polynomial graphs ---------- */
(function () {
  const PRE = {
    A: { f: l => l * l - 7 * l + 10, roots: [2, 5], xr: [-1, 6.5], yr: [-4, 12], tex: "p(\\lambda) = \\lambda^2 - 7\\lambda + 10 = (\\lambda - 2)(\\lambda - 5)" },
    A3: { f: l => -l * l * l + 7 * l * l - 14 * l + 8, roots: [1, 2, 4], xr: [-0.5, 5.2], yr: [-6, 10], tex: "p(\\lambda) = -\\lambda^3 + 7\\lambda^2 - 14\\lambda + 8 = -(\\lambda - 1)(\\lambda - 2)(\\lambda - 4)" },
    rot: { f: l => l * l + 1, roots: [], xr: [-3, 3], yr: [-1, 10], tex: "p(\\lambda) = \\lambda^2 + 1 \\quad (\\lambda = \\pm i)" },
    shear: { f: l => (l - 1) * (l - 1), roots: [1], xr: [-1.5, 3.5], yr: [-1, 7], tex: "p(\\lambda) = (\\lambda - 1)^2" }
  };
  let cur = "A", L = 0.5;
  const g = graphFig("cv3", HG, (ctx, c, box) => {
    const p = PRE[cur], st = (p.yr[1] - p.yr[0]) > 12 ? 4 : 2;
    const { X, Y } = axes(ctx, c, box, p.xr, p.yr, { xt: ticks(p.xr[0], p.xr[1], 1).filter(t => t !== 0), yt: ticks(p.yr[0], p.yr[1], st).filter(t => t !== 0), cross: true, xlabel: "λ", xit: true, ylabel: "p(λ)" });
    plotFn(ctx, box, X, Y, p.f, p.xr[0], p.xr[1], c.ink, 2.6);
    p.roots.forEach(r => { dot(ctx, X(r), Y(0), 6.5, c.vio, c.bg); txt(ctx, fx(r, 0), X(r), Y(0) + 20, { color: c.vio, size: 12.5, align: "center", w: "700", halo: c.bg }); });
    const l = clamp(L, p.xr[0], p.xr[1]);
    clipBox(ctx, box); ctx.save(); ctx.setLineDash([3, 3]); ctx.strokeStyle = c.muted; ctx.beginPath(); ctx.moveTo(X(l), Y(0)); ctx.lineTo(X(l), Y(p.f(l))); ctx.stroke(); ctx.restore(); dot(ctx, X(l), Y(p.f(l)), 5.5, c.fa, c.bg); ctx.restore();
  });
  function upd() {
    const p = PRE[cur], l = clamp(L, p.xr[0], p.xr[1]);
    readMix("r3", [{ tex: p.tex + ",\\qquad p(" + numTex(l, 2) + ")" + eqV(p.f(l), 3) + numTex(p.f(l), 3) }, { br: true },
      cur === "rot" ? tr("그래프가 λ축에 닿지 않습니다: 실수 eigenvalue 없음.", "The graph never touches the λ axis: no real eigenvalue.") : cur === "shear" ? tr("그래프가 λ = 1에서 축에 접합니다: 근이 두 번 겹침.", "The graph just touches the axis at λ = 1: a double root.") : tr("보라 점이 근 = eigenvalue입니다.", "The violet dots are the roots = the eigenvalues.")]);
  }
  bindSeg("i3s", v => { cur = v; paint(g); upd(); });
  bindRange("i3l", "o3l", v => fx(v, 2), v => { L = v; paint(g); upd(); });
  upd();
})();

/* ---------- §4 eigenspace (3D) ---------- */
(function () {
  const A = [[3, 1, 1], [1, 3, 1], [1, 1, 3]], M3 = (p) => A.map(r => r[0] * p[0] + r[1] * p[1] + r[2] * p[2]);
  let s = 0.6, t = -0.3;
  const u = [0.45, 0.45, 0.45];
  const f = fig3("cv4", H3, (S, c) => {
    S.axes({ x: [-2.6, 2.6], y: [-2.6, 2.6], z: [-2, 3], ticks: 1, labels: false });
    S.plane([0, 0, 0], [1, 1, 1], 2.3, { color: c.ok, alpha: 0.2, n: 6 });
    const e = V3.unit([1, 1, 1]);
    S.seg(V3.mul(e, -2.2), V3.mul(e, 4.2), { color: c.miss, lw: 2, alpha: 0.8, bias: 0.03 });
    S.label(V3.mul(e, -2.2), "E₅", { color: c.miss, size: 14, w: "700" });
    S.label([1.6, -1.9, 0.3], "E₂", { color: c.ok, size: 14, w: "700" });
    const v = V3.add(V3.mul([-1, 1, 0], s), V3.mul([-1, 0, 1], t)), Av = M3(v), Au = M3(u), w = V3.add(u, v), Aw = M3(w);
    if (V3.len(v) > 1e-6) { S.arrow([0, 0, 0], Av, { color: c.ok, lw: 4, alpha: 0.55, bias: 0.05 }); S.arrow([0, 0, 0], v, { color: c.ok, lw: 2.2, bias: 0.08 }); S.label(v, "v", { color: c.ok, bold: true }); S.label(Av, "Av = 2v", { color: c.ok, size: 12.5 }); }
    S.arrow([0, 0, 0], Au, { color: c.miss, lw: 4, alpha: 0.55, bias: 0.05 }); S.arrow([0, 0, 0], u, { color: c.miss, lw: 2.2, bias: 0.08 });
    S.label(Au, "Au = 5u", { color: c.miss, size: 12.5 });
    S.arrow([0, 0, 0], w, { color: c.ink, lw: 2.2, bias: 0.06 }); S.label(w, "w = u + v", { color: c.ink, size: 12 });
    S.arrow([0, 0, 0], Aw, { color: c.fa, lw: 2.6, bias: 0.06 }); S.label(Aw, "Aw", { color: c.fa, bold: true });
  }, { az: -20, el: 20, range: 3.1, center: [0, 0, 0.5] });
  function upd() {
    const v = V3.add(V3.mul([-1, 1, 0], s), V3.mul([-1, 0, 1], t)), Av = M3(v), w = V3.add(u, v), Aw = M3(w);
    const cosw = V3.len(w) > 1e-9 ? V3.dot(w, Aw) / (V3.len(w) * V3.len(Aw)) : 1;
    readMix("r4", [{ tex: "\\Cg{\\mathbf v}" + eqV(v, 2) + vecTex(v) + ",\\ A\\mathbf v" + eqV(Av, 2) + vecTex(Av) + " = 2\\Cg{\\mathbf v};\\quad \\Co{\\mathbf u} = " + vecTex(u) + ",\\ A\\mathbf u = 5\\Co{\\mathbf u}" }, { br: true },
      { tex: "\\mathbf w = \\mathbf u + \\mathbf v" + eqV(w, 2) + vecTex(w) + ",\\quad A\\mathbf w = 5\\mathbf u + 2\\mathbf v" + eqV(Aw, 2) + "\\Cr{" + vecTex(Aw) + "}" }, " ",
      V3.len(v) < 1e-9 ? tr("v = 0이면 w = u: w는 eigenvector입니다 (λ = 5).", "With v = 0, w = u: w is an eigenvector (λ = 5).") : tr("w와 Aw 사이의 각 " + abt(Math.acos(clamp(cosw, -1, 1)) / DEG, 1) + fx(Math.acos(clamp(cosw, -1, 1)) / DEG, 1) + "°: w는 eigenvector가 아닙니다.", "angle between w and Aw: " + abt(Math.acos(clamp(cosw, -1, 1)) / DEG, 1) + fx(Math.acos(clamp(cosw, -1, 1)) / DEG, 1) + "°, so w is not an eigenvector.")]);
  }
  bindRange("i4s", "o4s", v => fx(v, 2), v => { s = v; f.repaint(); upd(); });
  bindRange("i4t", "o4t", v => fx(v, 2), v => { t = v; f.repaint(); upd(); });
  upd();
})();

/* ---------- §5 복소 eigenvalue: 나선 / complex eigenvalues: the spiral ---------- */
(function () {
  let TH = 30, R = 1.1;
  const Am = () => { const t = TH * DEG; return [[R * Math.cos(t), -R * Math.sin(t)], [R * Math.sin(t), R * Math.cos(t)]]; };
  const f = fig2("cv5", H2, (P, c) => {
    const A = Am();
    P.grid(1, { alpha: 0.5 }); P.axes({ ticks: 1, labels: t => t % 2 === 0 });
    for (let j = 0; j < 8; j++) { const v = [1.3 * Math.cos(j * 45 * DEG), 1.3 * Math.sin(j * 45 * DEG)]; P.arrow([0, 0], v, { color: c.muted, lw: 1.4, alpha: 0.7 }); P.arrow([0, 0], mv2(A, v), { color: c.fa, lw: 1.6, alpha: 0.8 }); }
    let x = [2, 0]; const pts = [x];
    for (let k = 0; k < 14; k++) { x = mv2(A, x); pts.push(x); }
    P.path(pts, { color: c.vio, lw: 1.4, alpha: 0.7 });
    pts.forEach((p, k) => P.point(p, { r: k === 0 ? 5.5 : 4, fill: c.vio }));
    P.label(pts[0], "x₀", { color: c.vio, dx: 6, dy: 16 });
  }, { xr: [-4.5, 4.5], yr: [-4.5, 4.5] });
  function upd() {
    const a = R * Math.cos(TH * DEG), b = R * Math.sin(TH * DEG);
    const parts = [{ tex: "\\lambda = " + numTex(R, 2) + "(\\cos " + fx(TH, 0) + "^\\circ \\pm i\\sin " + fx(TH, 0) + "^\\circ)" + eqV([a, b], 3) + numTex(a, 3) + " \\pm " + numTex(Math.abs(b), 3) + "\\,i,\\quad |\\lambda| = " + numTex(R, 2) }, { br: true }];
    if (TH === 0 || TH === 180) parts.push(tr("θ = " + TH + "°: imaginary part가 0, 실수 eigenvalue (모든 방향이 eigenvector).", "θ = " + TH + "°: no imaginary part, real eigenvalue (every direction is an eigenvector)."));
    else parts.push(R > 1.0001 ? tr("|λ| > 1: 바깥으로 도는 나선.", "|λ| > 1: a spiral outward.") : R < 0.9999 ? tr("|λ| < 1: 안으로 도는 나선.", "|λ| < 1: a spiral inward.") : tr("|λ| = 1: 원을 따라 돌기만.", "|λ| = 1: just turning around a circle."));
    readMix("r5", parts);
  }
  bindRange("i5t", "o5t", v => fx(v, 0) + "°", v => { TH = v; f.repaint(); upd(); });
  bindRange("i5r", "o5r", v => fx(v, 2), v => { R = v; f.repaint(); upd(); });
  upd();
})();

/* ---------- §6 유도 띠: trace와 det / derivation strip: trace and det ---------- */
(function () {
  const base = (ctx, c, box) => {
    const r = axes(ctx, c, box, [-0.5, 7], [-3.5, 11], { xt: [1, 2, 3, 4, 5, 6], yt: [5, 10], cross: true, xlabel: "λ", xit: true });
    plotFn(ctx, box, r.X, r.Y, pA, -0.5, 7, c.ink, 2.2);
    dot(ctx, r.X(5), r.Y(0), 6, c.miss, c.bg); dot(ctx, r.X(2), r.Y(0), 6, c.ok, c.bg);
    return r;
  };
  graphFig("d6a", HS, (ctx, c, box) => {
    const { X, Y } = base(ctx, c, box);
    txt(ctx, "λ₂ = 2", X(2), Y(0) - 12, { color: c.ok, size: 12, align: "center", w: "700", halo: c.bg });
    txt(ctx, "λ₁ = 5", X(5), Y(0) - 12, { color: c.miss, size: 12, align: "center", w: "700", halo: c.bg });
  });
  graphFig("d6b", HS, (ctx, c, box) => {
    const { X, Y } = base(ctx, c, box);
    ctx.save(); ctx.setLineDash([5, 4]); ctx.strokeStyle = c.vio; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(X(3.5), box.t); ctx.lineTo(X(3.5), box.t + box.h); ctx.stroke(); ctx.restore();
    txt(ctx, "(λ₁ + λ₂)/2 = 3.5", X(3.5) + 6, box.t + 14, { color: c.vio, size: 11.5, halo: c.bg });
  });
  graphFig("d6c", HS, (ctx, c, box) => {
    const { X, Y } = base(ctx, c, box);
    dot(ctx, X(0), Y(10), 6.5, c.vio, c.bg);
    txt(ctx, "p(0) = det A = 10", X(0) + 10, Y(10) + 4, { color: c.vio, size: 11.5, halo: c.bg });
  });
})();

/* ---------- §6 trace–det 평면 / the trace–det plane ---------- */
(function () {
  let T = 7, D = 10, BOX = null, XR = [-5, 9], YR = [-4, 14];
  const EX = [[7, 10, "A"], [4, 3, "[2 1; 1 2]"], [2, 1, "shear"], [0, 1, tr("회전", "rotation")]];
  const f = graphFig("cv6", H2, (ctx, c, box) => {
    BOX = box;
    const { X, Y } = axes(ctx, c, box, XR, YR, { xt: [-4, -2, 2, 4, 6, 8], yt: [-4, 4, 8, 12], cross: true, xlabel: "tr A", ylabel: "det A" });
    clipBox(ctx, box);
    ctx.save(); ctx.globalAlpha = 0.08; ctx.fillStyle = c.vio; ctx.beginPath(); ctx.moveTo(X(XR[0]), Y(YR[1]));
    for (let i = 0; i <= 120; i++) { const t = XR[0] + (XR[1] - XR[0]) * i / 120; ctx.lineTo(X(t), Y(Math.min(YR[1], t * t / 4))); }
    ctx.lineTo(X(XR[1]), Y(YR[1])); ctx.closePath(); ctx.fill(); ctx.restore();
    plotFn(ctx, box, X, Y, t => t * t / 4, XR[0], XR[1], c.vio, 2.2);
    ctx.restore();
    txt(ctx, tr("복소 λ (회전)", "complex λ (rotation)"), X(-3.6), Y(11), { color: c.vio, size: 12, w: "600", halo: c.bg });
    txt(ctx, tr("실수 λ 둘", "two real λ"), X(6.2), Y(2.2), { color: c.muted, size: 12, w: "600", halo: c.bg });
    txt(ctx, tr("det < 0: 부호가 반대", "det < 0: opposite signs"), X(-4.6), Y(-2.6), { color: c.muted, size: 11.5, halo: c.bg });
    EX.forEach(([t, d, name]) => { dot(ctx, X(t), Y(d), 4, c.muted, c.bg); txt(ctx, name, X(t) + 14, Y(d) + 16, { color: c.muted, size: 11, halo: c.bg }); });
    dot(ctx, X(T), Y(D), 11, null, c.ink); dot(ctx, X(T), Y(D), 6, c.fa, c.bg);
  });
  const inv = (sx, sy) => [XR[0] + (sx - BOX.l) / BOX.w * (XR[1] - XR[0]), YR[0] + (BOX.t + BOX.h - sy) / BOX.h * (YR[1] - YR[0])];
  dragOn(f, (sx, sy) => { if (!BOX) return null; const X = BOX.l + (T - XR[0]) / (XR[1] - XR[0]) * BOX.w, Y = BOX.t + BOX.h - (D - YR[0]) / (YR[1] - YR[0]) * BOX.h; return Math.hypot(sx - X, sy - Y) < 22 ? 0 : null; },
    (on, sx, sy) => { const [t, d] = inv(sx, sy); T = clamp(snap(t, 0.5), XR[0], XR[1]); D = clamp(snap(d, 0.5), YR[0], YR[1]); paint(f); upd(); });
  function upd() {
    const disc = T * T - 4 * D, parts = [{ tex: "\\operatorname{tr} = " + numTex(T, 2) + ",\\ \\det = " + numTex(D, 2) + ":\\quad \\lambda = \\tfrac12\\big(" + numTex(T, 2) + " \\pm \\sqrt{" + numTex(disc, 2) + "}\\big)" }, { br: true }];
    if (disc > 1e-9) { const r = Math.sqrt(disc); parts.push({ tex: "\\lambda" + eqV([(T + r) / 2, (T - r) / 2], 3) + numTex((T + r) / 2, 3) + ",\\ " + numTex((T - r) / 2, 3) }, " ", D < 0 ? tr("(부호가 반대)", "(opposite signs)") : tr("(실수 둘)", "(two real)")); }
    else if (disc < -1e-9) { const r = Math.sqrt(-disc); parts.push({ tex: "\\lambda" + eqV([T / 2, r / 2], 3) + numTex(T / 2, 3) + " \\pm " + numTex(r / 2, 3) + "\\,i" }, " ", tr("(복소수: 돌리기)", "(complex: turning)")); }
    else parts.push({ tex: "\\lambda = " + numTex(T / 2, 3) }, " ", tr("(두 번 겹침)", "(repeated)"));
    readMix("r6", parts);
  }
  upd();
})();

/* ---------- §7 유도 띠: 반복 / derivation strip: iteration ---------- */
(function () {
  const A5 = [[0.8, 0.2], [0.4, 0.6]], opt = { xr: [-0.4, 2.6], yr: [-1.4, 1.7], hint: null };
  const base = (P, c) => { P.grid(1, { alpha: 0.5 }); P.axes({ ticks: 0, labels: false }); P.line([0, 0], [1, 1], { color: c.miss, lw: 1.4, dash: [6, 5] }); P.line([0, 0], [1, -2], { color: c.ok, lw: 1.4, dash: [6, 5] }); };
  const iters = n => { let x = [2, -1]; const out = [x]; for (let k = 0; k < n; k++) { x = mv2(A5, x); out.push(x); } return out; };
  fig2("d7a", HS, (P, c) => {
    base(P, c);
    P.arrow([0, 0], [1, 1], { color: c.miss, lw: 2.8 }); P.arrow([1, 1], [2, -1], { color: c.ok, lw: 2.8 });
    P.point([2, -1], { r: 6, fill: c.ink }); P.label([2, -1], "x₀", { color: c.ink, dx: -24, dy: 4 });
    P.label([0.5, 0.5], "v₁", { color: c.miss, bold: true, dx: -22, dy: -2 }); P.label([1.5, 0], "v₂", { color: c.ok, bold: true, dx: 8, dy: 0 });
  }, opt);
  fig2("d7b", HS, (P, c) => {
    base(P, c);
    const x1 = [1.4, 0.2];
    P.arrow([0, 0], [1, 1], { color: c.miss, lw: 2.8 }); P.arrow([1, 1], x1, { color: c.ok, lw: 2.8 });
    iters(2).forEach((p, k) => { P.point(p, { r: 5, fill: c.vio }); P.label(p, ["x₀", "x₁", "x₂"][k], { color: c.vio, dx: k === 2 ? -26 : 9, dy: k === 1 ? 14 : 4, size: 12 }); });
    P.label([1.2, 0.6], "0.4 v₂", { color: c.ok, dx: 16, dy: -4, size: 12 });
  }, opt);
  fig2("d7c", HS, (P, c) => {
    base(P, c);
    const pts = iters(8);
    P.path(pts, { color: c.vio, lw: 1.3, alpha: 0.7 });
    pts.forEach(p => P.point(p, { r: 4, fill: c.vio }));
    P.point([1, 1], { r: 9, fill: "transparent", stroke: c.fa }); P.label([1, 1], "(1, 1)", { color: c.fa, dx: -46, dy: -8, size: 12 });
  }, opt);
})();

/* ---------- §7 반복 그림 / iteration figure ---------- */
(function () {
  const PRE = { M: [[0.8, 0.3], [0.2, 0.7]], A5: [[0.8, 0.2], [0.4, 0.6]], A4: [[1, 0.25], [0.5, 0.75]] };
  let cur = "M", X0 = [2, -1];
  const f = fig2("cv7", H2, (P, c) => {
    const A = PRE[cur], E = Mx.eig2(A);
    P.grid(1, { alpha: 0.5 }); P.axes({ ticks: 1, labels: t => t % 2 === 0 });
    E.v.forEach((w, i) => { if (!w) return; P.line([0, 0], w, { color: i === 0 ? c.miss : c.ok, lw: 1.6, dash: [7, 5] }); P.label(V2.mul(w, i === 0 ? 2.6 : -2.2), "λ = " + fx(E.l[i], 2), { color: i === 0 ? c.miss : c.ok, size: 12.5, dx: 6, dy: -6 }); });
    let x = X0; const pts = [x];
    for (let k = 0; k < 12; k++) { x = mv2(A, x); pts.push(x); }
    P.path(pts, { color: c.vio, lw: 1.3, alpha: 0.7 });
    pts.slice(1).forEach(p => P.point(p, { r: 4.2, fill: c.vio }));
    P.point(X0, { r: 6, fill: c.ink, ring: true }); P.label(X0, "x₀", { color: c.ink, dx: 8, dy: 16 });
  }, {
    xr: [-2, 3.5], yr: [-2, 2.8],
    pick: (x, y, f) => f.near([X0], x, y),
    drag: (i, x, y) => { X0 = [clamp(snap(x), -1.5, 3), clamp(snap(y), -1.5, 2.5)]; upd(); }
  });
  function upd() {
    const A = PRE[cur], E = Mx.eig2(A); let x = X0; for (let k = 0; k < 12; k++) x = mv2(A, x);
    const parts = [{ tex: "A = " + texMat(A, { d: 2 }) + ",\\quad \\lambda_1" + eqV(E.l[0], 2) + numTex(E.l[0], 2) + ",\\ \\lambda_2" + eqV(E.l[1], 2) + numTex(E.l[1], 2) + ",\\quad \\mathbf x_{12}" + eqV(x, 3) + vecTex(x, 3) }, { br: true }];
    if (cur === "M") parts.push(tr("Markov: 합 x + y가 그대로 (지금 " + fx(X0[0] + X0[1], 2) + "), 점들이 그 합의 (0.6, 0.4) 비율로 갑니다.", "Markov: the total x + y is preserved (now " + fx(X0[0] + X0[1], 2) + "), and the points head to that total split 0.6 : 0.4."));
    else if (cur === "A5") parts.push(tr("λ₁ = 1은 그대로, λ₂ = 0.4는 사라짐: 점들이 주황 직선 위의 한 점에 멈춥니다.", "λ₁ = 1 stays, λ₂ = 0.4 fades: the points stop at one point of the orange line."));
    else parts.push(tr("λ₁ = 1.25 > 1: 점들이 주황 직선을 따라 점점 멀어집니다. 방향은 그 직선으로 모입니다.", "λ₁ = 1.25 > 1: the points run off along the orange line; their direction settles on that line."));
    readMix("r7", parts);
  }
  bindSeg("i7s", v => { cur = v; f.repaint(); upd(); });
  upd();
})();
