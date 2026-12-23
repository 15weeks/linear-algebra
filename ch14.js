/* 14장 diagonalization과 symmetric matrix: 그림 code (la.js, la3d.js, la2d.js 다음에 읽는다)
   Chapter 14, Diagonalization and Symmetric Matrices: figure code (loaded after la.js, la3d.js and la2d.js)
   색 약속 / colour code: v₁·λ₁·q₁ = 주황 (c.miss), v₂·λ₂·q₂ = 초록 (c.ok), 입력 x = 검정 (c.ink), 결과 Ax = 보라 (c.vio) */
"use strict";

const H2 = w => Math.round(Math.min(480, Math.max(300, w * 0.62)));   // 평면 그림 높이 / plane-figure height
const HS = w => Math.round(Math.min(230, Math.max(180, w * 0.86)));   // 유도 띠 그림 높이 / derivation-strip picture height
const HP = w => (w < 640 ? 560 : Math.round(Math.min(420, Math.max(320, w * 0.46))));  // 두 칸 그림 / two-panel figure
const snap = (v, st = 0.5) => Math.round(v / st) * st;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ptS = (p, d = 2) => "(" + p.map(v => fx(v, d)).join(", ") + ")";
// 반올림했으면 ≈, 아니면 = / '≈' when the shown value is rounded, '=' otherwise
const isRound = (v, d) => Math.abs(v * 10 ** d - Math.round(v * 10 ** d)) < 1e-6;
const eqs = (v, d) => (isRound(v, d) ? " = " : " \\approx ");
const abt = (v, d) => (isRound(v, d) ? "" : tr("약 ", "about "));
const setOut = (id, s) => { const el = document.getElementById(id); if (el) el.textContent = s; };
const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
const qTex = v => Q.of(v).tex();                                      // 분수 KaTeX / fraction in KaTeX
const vecTex = (v, f = qTex) => "(" + v.map(f).join(",\\ ") + ")";
const SUPD = { "-": "⁻", "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹" };
const sci = v => { const [m, e] = v.toExponential(2).split("e"); return m + "×10" + String(+e).split("").map(ch => SUPD[ch] || ch).join(""); };  // 3.11×10⁻³

const A14 = [[4, 1], [2, 3]];                 // §1–§4의 A / the A of §1–§4
const EV1 = [1, 1], EV2 = [1, -2], LA1 = 5, LA2 = 2;
const PM = [[1, 1], [1, -2]];                 // P (column = eigenvector)
const S14 = [[5, 2], [2, 2]];                 // §5–§7의 symmetric S / the symmetric S of §5–§7
const RT5 = Math.sqrt(5), QV1 = [2 / RT5, 1 / RT5], QV2 = [-1 / RT5, 2 / RT5];
const TH = Math.atan2(1, 2);                  // q₁의 각 26.57° / angle of q₁, 26.57°
const mv2 = (A, v) => [A[0][0] * v[0] + A[0][1] * v[1], A[1][0] * v[0] + A[1][1] * v[1]];
const rot = t => [[Math.cos(t), -Math.sin(t)], [Math.sin(t), Math.cos(t)]];
const eigC = x => [(2 * x[0] + x[1]) / 3, (x[0] - x[1]) / 3];   // P⁻¹x: x의 eigen 좌표 / eigen-coordinates of x

/* 둥근 사각형 / rounded rectangle */
function rrect(ctx, x, y, w, h, r) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); }

/* ---------- §1 PDP⁻¹ ---------- */
(function () {
  let X = [3, 0], S = 1;
  const f = fig2("cv1", H2, (P, c) => {
    const f1 = 1 + S * (LA1 - 1), f2 = 1 + S * (LA2 - 1);
    const M = Mx.mm(Mx.mm(PM, [[f1, 0], [0, f2]]), Mx.inv(PM));   // 진행 s의 transformation / the map at progress s
    P.grid(1);
    P.tgrid(M, { color: c.vio, alpha: 0.16, n: 18 });
    P.axes({ ticks: 1, labels: t => t % 2 === 0 });
    P.line([0, 0], EV1, { color: c.miss, lw: 1.6, alpha: 0.7 });
    P.line([0, 0], EV2, { color: c.ok, lw: 1.6, alpha: 0.7 });
    P.label([-2, -2], "v₁ (λ₁ = 5)", { color: c.miss, dx: 8, dy: 4, bold: true });
    P.label([-1.6, 3.2], "v₂ (λ₂ = 2)", { color: c.ok, dx: 8, dy: 0, bold: true });
    const [c1, c2] = eigC(X), a1 = V2.mul(EV1, c1), a2 = V2.mul(EV2, c2);
    const b1 = V2.mul(a1, f1), Y = V2.add(b1, V2.mul(a2, f2));
    P.arrow([0, 0], b1, { color: c.miss, lw: 2.2, dash: [7, 5] });
    P.arrow(b1, Y, { color: c.ok, lw: 2.2, dash: [7, 5] });
    P.arrow([0, 0], Y, { color: c.vio, lw: 2.8 });
    P.arrow([0, 0], a1, { color: c.miss, lw: 3 });
    P.arrow(a1, X, { color: c.ok, lw: 3 });
    if (V2.len(a1) > 0.4) P.label(V2.mul(a1, 0.5), "c₁v₁", { color: c.miss, dx: -10, dy: -6, align: "right" });
    if (V2.len(a2) > 0.4) P.label(V2.lerp(a1, X, 0.5), "c₂v₂", { color: c.ok, dx: 8, dy: 4 });
    P.point(Y, { r: 5.5, fill: c.vio }); P.label(Y, S > 0.999 ? "Ax" : "x(" + fx(S, 2) + ")", { color: c.vio, bold: true, dx: 8, dy: -8 });
    P.point(X, { r: 6, fill: c.ink, ring: true }); P.label(X, "x", { bold: true, dx: 8, dy: 16 });
  }, {
    xr: [-2.5, 13], yr: [-5, 11],
    pick: (x, y, f) => f.near([X], x, y),
    drag: (i, x, y) => { X = [clamp(snap(x), -2.5, 3.5), clamp(snap(y), -2.5, 3)]; upd(); }
  });
  function upd() {
    const c1 = Q.of(2 * X[0] + X[1]).div(3), c2 = Q.of(X[0] - X[1]).div(3), Ax = mv2(A14, X);
    readMix("r1", [
      { tex: "\\mathbf x = " + vecTex(X) + ",\\quad \\mathbf c = P^{-1}\\mathbf x = (\\Co{" + c1.tex() + "},\\ \\Cg{" + c2.tex() + "})" }, { br: true },
      { tex: "D\\mathbf c = (\\Co{" + c1.mul(5).tex() + "},\\ \\Cg{" + c2.mul(2).tex() + "}),\\quad A\\mathbf x = P(D\\mathbf c) = \\Cv{" + vecTex(Ax) + "}" }, { br: true },
      tr("진행 " + fx(S, 2) + ": v₁ 방향 ×" + fx(1 + 4 * S, 2) + ", v₂ 방향 ×" + fx(1 + S, 2) + " (회전 없음)", "Progress " + fx(S, 2) + ": ×" + fx(1 + 4 * S, 2) + " along v₁, ×" + fx(1 + S, 2) + " along v₂ (no turning)")
    ]);
  }
  bindRange("i1s", "o1s", v => fx(v, 2), v => { S = v; f.repaint(); upd(); });
  upd();
})();

/* ---------- §1 유도 띠 / derivation strip ---------- */
(function () {
  const lines = (P, c) => { P.line([0, 0], EV1, { color: c.miss, lw: 1.2, alpha: 0.5 }); P.line([0, 0], EV2, { color: c.ok, lw: 1.2, alpha: 0.5 }); };
  fig2("d1a", HS, (P, c) => {
    P.grid(1); P.axes({ ticks: 1, labels: false }); lines(P, c);
    P.arrow([0, 0], [1, 1], { color: c.miss, lw: 2.6 }); P.arrow([1, 1], [2, 2], { color: c.miss, lw: 2.6 });
    P.arrow([2, 2], [3, 0], { color: c.ok, lw: 2.6 });
    P.label([1, 1], "2v₁", { color: c.miss, dx: -10, dy: -4, align: "right", bold: true });
    P.label([2.5, 1], "v₂", { color: c.ok, dx: 7, dy: 0, bold: true });
    P.point([3, 0], { r: 5, fill: c.ink }); P.label([3, 0], "x", { bold: true, dx: 6, dy: 16 });
  }, { xr: [-1, 4], yr: [-1.5, 3], hint: null });
  fig2("d1b", HS, (P, c) => {
    P.grid(1); P.axes({ ticks: 0, names: ["c₁", "c₂"] });
    P.arrow([2, 1], [10, 1], { color: c.miss, lw: 2.6 }); P.arrow([10, 1], [10, 2], { color: c.ok, lw: 2.6 });
    P.point([2, 1], { r: 5, fill: c.ink }); P.label([2, 1], "c", { bold: true, dx: -6, dy: 16, align: "right" });
    P.point([10, 2], { r: 5, fill: c.vio }); P.label([10, 2], "Dc", { color: c.vio, bold: true, dx: -8, dy: -8, align: "right" });
    P.label([6, 1], "×5", { color: c.miss, dx: 0, dy: 16, align: "center", bold: true }); P.label([10, 1.5], "×2", { color: c.ok, dx: 8, dy: 4, bold: true });
  }, { xr: [-1, 11.5], yr: [-1, 3], hint: null });
  fig2("d1c", HS, (P, c) => {
    P.grid(2); P.axes({ ticks: 0 }); lines(P, c);
    P.arrow([0, 0], [10, 10], { color: c.miss, lw: 2.6 }); P.arrow([10, 10], [12, 6], { color: c.ok, lw: 2.6 });
    P.arrow([0, 0], [12, 6], { color: c.vio, lw: 2.6 });
    P.label([5, 5], "10v₁", { color: c.miss, dx: -10, dy: -4, align: "right", bold: true }); P.label([11, 8], "2v₂", { color: c.ok, dx: 8, dy: 0, bold: true });
    P.point([12, 6], { r: 5, fill: c.vio }); P.label([12, 6], "Ax", { color: c.vio, bold: true, dx: 4, dy: 18 });
    P.point([3, 0], { r: 4, fill: c.muted }); P.label([3, 0], "x", { color: c.muted, dx: 4, dy: 16 });
  }, { xr: [-1, 13], yr: [-1.5, 11], hint: null });
})();

/* ---------- §2 diagonalization 조건 / when it works ---------- */
(function () {
  const MS = { dist: [[4, 1], [2, 3]], shear: [[1, 1], [0, 1]], scal: [[2, 0], [0, 2]], rot: [[0, -1], [1, 0]] };
  let cur = "dist", T = 0.6;
  const info = A => {
    const e = Mx.eig2(A);
    if (!e.real) return { kind: "complex", e };
    if (Math.abs(e.l[0] - e.l[1]) < 1e-9) return { kind: e.v[0] ? "defective" : "scalar", e };
    return { kind: "two", e };
  };
  const f = fig2("cv2", H2, (P, c) => {
    const A = MS[cur], I = info(A), u = [Math.cos(T), Math.sin(T)], Au = mv2(A, u);
    P.grid(1); P.axes({ ticks: 1, labels: t => t % 2 === 0 });
    if (I.kind === "two") { P.line([0, 0], I.e.v[0], { color: c.miss, lw: 2.2, alpha: 0.85 }); P.line([0, 0], I.e.v[1], { color: c.ok, lw: 2.2, alpha: 0.85 }); }
    if (I.kind === "defective") P.line([0, 0], I.e.v[0], { color: c.miss, lw: 2.2, alpha: 0.85 });
    P.circle([0, 0], 1, { color: c.muted, lw: 1.4 });
    P.curve(t => mv2(A, [Math.cos(t), Math.sin(t)]), 0, 2 * Math.PI, { color: c.vio, lw: 1.4, alpha: 0.5, n: 180 });
    for (let k = 0; k < 16; k++) {
      const t = k * Math.PI / 8, p = [Math.cos(t), Math.sin(t)], q = mv2(A, p);
      P.seg(p, q, { color: c.muted, lw: 1 }); P.point(q, { r: 2.4, fill: c.vio, stroke: "transparent" });
    }
    P.arrow([0, 0], Au, { color: c.vio, lw: 2.6 }); P.label(Au, "Au", { color: c.vio, bold: true, dx: 8, dy: -6 });
    P.arrow([0, 0], u, { color: c.ink, lw: 2.6 }); P.point(u, { r: 6, fill: c.ink, ring: true }); P.label(u, "u", { bold: true, dx: 8, dy: 16 });
  }, {
    xr: [-5.5, 5.5], yr: [-5.5, 5.5],
    pick: (x, y, f) => f.near([[Math.cos(T), Math.sin(T)]], x, y, 24),
    drag: (i, x, y) => { if (Math.hypot(x, y) > 0.05) T = Math.atan2(y, x); upd(); }
  });
  const SAY = {
    dist: ["λ = 5, 2 (서로 다름) → eigenvector 직선 둘 (주황, 초록) → diagonalization 됨.", "λ = 5, 2 (distinct) → two eigenvector lines (orange, green) → diagonalizable."],
    defective: ["λ = 1이 두 번인데 eigenvector 직선은 x축 하나 (geometric multiplicity 1 < 2) → diagonalization 안 됨.", "λ = 1 twice but only one eigenvector line, the x axis (geometric multiplicity 1 < 2) → not diagonalizable."],
    scalar: ["λ = 2가 두 번이고 모든 방향이 eigenvector (A = 2I) → 이미 대각.", "λ = 2 twice and every direction is an eigenvector (A = 2I) → already diagonal."],
    complex: ["eigenvalue ±i (복소수): u와 Au가 한 직선에 놓이는 실수 방향이 없음 → 실수로는 diagonalization 안 됨.", "Eigenvalues ±i (complex): no real direction puts u and Au on one line → no real diagonalization."]
  };
  function upd() {
    const A = MS[cur], I = info(A), u = [Math.cos(T), Math.sin(T)], Au = mv2(A, u);
    const ang = Math.abs(Math.atan2(V2.cross(u, Au), V2.dot(u, Au))) * 180 / Math.PI;
    const k = I.kind === "two" ? "dist" : I.kind;
    readMix("r2", [{ tex: "A = " + texMat(A) + ",\\quad \\det(A - \\lambda I) = " + (cur === "dist" ? "(\\lambda - 5)(\\lambda - 2)" : cur === "shear" ? "(\\lambda - 1)^2" : cur === "scal" ? "(\\lambda - 2)^2" : "\\lambda^2 + 1") }, { br: true },
      tr(SAY[k][0], SAY[k][1]), { br: true },
      tr("지금 u와 Au 사이의 각: " + abt(ang, 1) + fx(ang, 1) + "°" + (ang < 0.6 || ang > 179.4 ? " → u는 eigenvector" : ""), "Angle between u and Au now: " + abt(ang, 1) + fx(ang, 1) + "°" + (ang < 0.6 || ang > 179.4 ? " → u is an eigenvector" : ""))]);
  }
  bindSeg("i2s", v => { cur = v; f.repaint(); upd(); });
  upd();
})();

/* ---------- §3 Fibonacci ---------- */
(function () {
  let K = 6;
  const fib = [0, 1]; for (let i = 2; i <= 24; i++) fib.push(fib[i - 1] + fib[i - 2]);
  const PHI = (1 + RT5) / 2, PSI = (1 - RT5) / 2;
  const f = fig("cv3", HP, (ctx, w, h, c) => {
    const pn = panels(w, h, 2, 18, 300);
    // 왼쪽: 비율 그래프 / left: the ratio graph
    const a = pn[0], bx = { l: a.x + 46, t: a.y + 26, w: a.w - 62, h: a.h - 70 };
    const { X, Y } = axes(ctx, c, bx, [0.5, 20.5], [0.9, 2.1], { xt: [1, 5, 10, 15, 20], yt: [1, 1.5, 2], xlabel: "k", ylabel: "F_{k+1} / F_k", yit: false });
    line(ctx, [[X(0.5), Y(PHI)], [X(20.5), Y(PHI)]], c.miss, 1.6, [6, 4]);
    txt(ctx, "φ = 1.618", X(20.5) - 4, Y(PHI) - 7, { color: c.miss, size: 12, align: "right", w: "700", halo: c.bg });
    const pts = []; for (let k = 1; k <= K; k++) pts.push([X(k), Y(fib[k + 1] / fib[k])]);
    line(ctx, pts, c.vio, 1.8);
    pts.forEach((p, i) => dot(ctx, p[0], p[1], i === pts.length - 1 ? 5.5 : 3.5, c.vio, c.bg));
    // 오른쪽: (F_{k+1}, F_k)의 방향 / right: the direction of (F_{k+1}, F_k)
    const b = pn[1], R = Math.min(b.w, b.h) * 0.36, cx = b.x + b.w / 2 - R * 0.15, cy = b.y + b.h / 2 + R * 0.25;
    const S = p => [cx + R * p[0], cy - R * p[1]];
    ctx.save(); ctx.strokeStyle = c.line; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 2 * Math.PI); ctx.stroke(); ctx.restore();
    line(ctx, [S([-1.25, 0]), S([1.25, 0])], c.muted, 1); line(ctx, [S([0, -1.25]), S([0, 1.25])], c.muted, 1);
    const e1 = V2.unit([PHI, 1]), e2 = V2.unit([PSI, 1]);
    line(ctx, [S(V2.mul(e1, -1.25)), S(V2.mul(e1, 1.25))], c.miss, 2.2); line(ctx, [S(V2.mul(e2, -1.25)), S(V2.mul(e2, 1.25))], c.ok, 2.2);
    txt(ctx, "(φ, 1)", ...S(V2.mul(e1, 1.25)), { color: c.miss, size: 12, w: "700", halo: c.bg });
    const g = S(V2.mul(e2, 1.25)); txt(ctx, "(ψ, 1)", g[0] + 4, g[1] + 4, { color: c.ok, size: 12, w: "700", halo: c.bg });
    for (let k = 1; k <= K; k++) {
      const u = V2.unit([fib[k + 1], fib[k]]), q = S(u), last = k === K;
      ctx.save(); ctx.globalAlpha = last ? 1 : 0.25 + 0.5 * k / K; arrow(ctx, cx, cy, q[0], q[1], c.vio, last ? 2.6 : 1.4, last ? 10 : 7); ctx.restore();
    }
    const uk = S(V2.unit([fib[K + 1], fib[K]]));
    txt(ctx, "(F_{" + (K + 1) + "}, F_{" + K + "})", uk[0] + 6, uk[1] + 16, { color: c.vio, size: 12, halo: c.bg });
  });
  function upd() {
    const r = fib[K + 1] / fib[K], bin = Math.pow(PHI, K) / RT5;
    readMix("r3", [{ tex: "F_{" + K + "} = " + fib[K] + ",\\ \\ F_{" + (K + 1) + "} = " + fib[K + 1] + ",\\ \\ \\frac{F_{" + (K + 1) + "}}{F_{" + K + "}}" + eqs(r, 6) + r.toFixed(6) + ",\\ \\ \\frac{\\varphi^{" + K + "}}{\\sqrt5}" + eqs(bin, 4) + bin.toFixed(4) }, { br: true },
      tr("φ와의 차이 약 " + sci(Math.abs(r - PHI)) + ". 초록 쪽 coefficient의 비 |ψ/φ|ᵏ ≈ " + sci(Math.pow(Math.abs(PSI / PHI), K)), "Off from φ by about " + sci(Math.abs(r - PHI)) + ". The green coefficient ratio |ψ/φ|ᵏ ≈ " + sci(Math.pow(Math.abs(PSI / PHI), K)))]);
  }
  bindRange("i3k", "o3k", v => String(v), v => { K = v; paint(f); upd(); });
  upd();
})();

/* ---------- §3 유도 띠 / derivation strip ---------- */
(function () {
  // ① 곱의 흐름: 가운데 P⁻¹P가 지워진다 / ① the product: the middle P⁻¹P cancels
  fig("d3a", HS, (ctx, w, h, c) => {
    const bw = Math.min(30, (w - 40) / 6.6), bh = 28, gap = Math.min(7, bw * 0.22), x0 = (w - (6 * bw + 5 * gap)) / 2, y1 = h * 0.24, y2 = h * 0.66;
    const tile = (x, y, s, col, wd) => { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 1.6; rrect(ctx, x, y, wd || bw, bh, 6); ctx.stroke(); ctx.restore(); txt(ctx, s, x + (wd || bw) / 2, y + bh / 2 + 5, { color: c.ink, size: 13, align: "center", w: "600" }); };
    const row1 = ["P", "D", "P⁻¹", "P", "D", "P⁻¹"], cols = [c.muted, c.vio, c.muted, c.muted, c.vio, c.muted];
    row1.forEach((s, i) => tile(x0 + i * (bw + gap), y1, s, cols[i]));
    // 지워지는 쌍 / the cancelling pair
    const xa = x0 + 2 * (bw + gap) - 3, xb = x0 + 4 * (bw + gap) - gap + 3;
    ctx.save(); ctx.strokeStyle = c.fa; ctx.lineWidth = 1.4; ctx.setLineDash([4, 3]); rrect(ctx, xa, y1 - 4, xb - xa, bh + 8, 8); ctx.stroke();
    ctx.setLineDash([]); ctx.beginPath(); ctx.moveTo(xa + 4, y1 + bh + 2); ctx.lineTo(xb - 4, y1 - 2); ctx.stroke(); ctx.restore();
    txt(ctx, "= I", (xa + xb) / 2, y1 + bh + 20, { color: c.fa, size: 12.5, align: "center", w: "700" });
    txt(ctx, "A² =", x0 - 4, y1 + bh / 2 + 5, { color: c.muted, size: 12, align: "right" });
    const xw = x0 + 1.5 * (bw + gap);
    ["P", "D²", "P⁻¹"].forEach((s, i) => tile(xw + i * (bw + gap), y2, s, i === 1 ? c.vio : c.muted));
    txt(ctx, "=", xw - 6, y2 + bh / 2 + 5, { color: c.muted, size: 13, align: "right" });
  });
  // ② 초록 쪽 coefficient가 줄어든다 / ② the green coefficient shrinks
  fig("d3b", HS, (ctx, w, h, c) => {
    const bx = { l: 40, t: 14, w: w - 52, h: h - 48 };
    const { X, Y } = axes(ctx, c, bx, [-0.6, 4.6], [0, 1.15], { xt: [[0, "0"], [1, "1"], [2, "2"], [3, "3"], [4, "4"]], yt: [0, 0.5, 1], xlabel: "k", grid: false });
    for (let k = 0; k <= 4; k++) {
      const g = 0.5 * Math.pow(0.4, k), bwp = (X(1) - X(0)) * 0.3;
      ctx.fillStyle = c.miss; ctx.fillRect(X(k) - bwp - 1, Y(1), bwp, Y(0) - Y(1));
      ctx.fillStyle = c.ok; ctx.fillRect(X(k) + 1, Y(g), bwp, Y(0) - Y(g));
      txt(ctx, fx(g, 3), X(k) + 1 + bwp / 2, Y(g) - 4, { color: c.ok, size: 10, align: "center", mono: true, halo: c.bg });
    }
  });
  // ③ 방향이 v₁로 / ③ the direction turns to v₁
  fig2("d3c", HS, (P, c) => {
    P.axes({ ticks: 0 });
    P.curve(t => [Math.cos(t), Math.sin(t)], -0.15, Math.PI / 2 + 0.1, { color: c.line, lw: 1 });
    P.line([0, 0], EV1, { color: c.miss, lw: 1.8, alpha: 0.85 });
    const xs = [[3, 0], [12, 6], [54, 42], [258, 234], [1266, 1218]], names = ["x", "Ax", "A²x", "", ""];
    xs.forEach((v, k) => { const u = V2.unit(v); P.arrow([0, 0], u, { color: c.vio, lw: k === 4 ? 2.6 : 1.6, alpha: 0.35 + 0.15 * k }); if (names[k]) P.label(u, names[k], { color: c.vio, dx: 6, dy: k === 0 ? 14 : 2, bold: true }); });
    P.label(V2.mul(V2.unit(EV1), 1.08), "v₁", { color: c.miss, bold: true, dx: -6, dy: -6, align: "right" });
  }, { xr: [-0.25, 1.35], yr: [-0.25, 1.2], hint: null });
})();

/* ---------- §4 similar matrix / similar matrices ---------- */
(function () {
  const BAS = { std: [[1, 0], [0, 1]], q: [[1, 0], [1, 1]], eig: [[1, 1], [1, -2]] };   // column = basis vector
  let cur = "q";
  const f = fig2("cv4", H2, (P, c) => {
    const B = BAS[cur], b1 = Mx.col(B, 0), b2 = Mx.col(B, 1), A1 = mv2(A14, b1), A2 = mv2(A14, b2);
    P.grid(1);
    P.tgrid(A14, { color: c.vio, alpha: 0.13, n: 14 });
    P.tgrid(B, { color: c.muted, alpha: 0.22, n: 8 });
    P.axes({ ticks: 1, labels: t => t % 2 === 0 });
    P.poly([[0, 0], b1, V2.add(b1, b2), b2], { fill: c.muted, alpha: 0.28, stroke: c.muted, lw: 1.4 });
    P.poly([[0, 0], A1, V2.add(A1, A2), A2], { fill: c.vio, alpha: 0.16, stroke: c.vio, lw: 1.8 });
    P.arrow([0, 0], A1, { color: c.miss, lw: 2.2, dash: [7, 5] }); P.arrow([0, 0], A2, { color: c.ok, lw: 2.2, dash: [7, 5] });
    P.arrow([0, 0], b1, { color: c.miss, lw: 3 }); P.arrow([0, 0], b2, { color: c.ok, lw: 3 });
    P.label(b1, "b₁", { color: c.miss, bold: true, dx: 6, dy: 14 }); P.label(b2, "b₂", { color: c.ok, bold: true, dx: -8, dy: -6, align: "right" });
    P.label(A1, "Ab₁", { color: c.miss, bold: true, dx: 6, dy: -6 }); P.label(A2, "Ab₂", { color: c.ok, bold: true, dx: 6, dy: 14 });
  }, { xr: [-2.5, 8], yr: [-5, 9] });
  function upd() {
    const B = BAS[cur], Bi = Mx.inv(B), M = Mx.mm(Mx.mm(Bi, A14), B);
    const name = { std: "standard basis", q: "basis {(1, 1), (0, 1)}", eig: "eigenbasis {(1, 1), (1, −2)}" }[cur];
    readMix("r4", [name + ": ", { tex: "P^{-1}AP = " + texMat(M.map(r => r.map(v => Q.of(Math.round(v * 6) / 6)))) }, { br: true },
      tr("trace 7, det 10, eigenvalue 5와 2: 세 basis 모두 같습니다.", "Trace 7, det 10, eigenvalues 5 and 2: the same in all three bases.") + (cur === "eig" ? tr(" 이 basis에서는 diagonal matrix (Ab₁ = 5b₁, Ab₂ = 2b₂).", " In this basis the matrix is diagonal (Ab₁ = 5b₁, Ab₂ = 2b₂).") : "")]);
  }
  bindSeg("i4s", v => { cur = v; f.repaint(); upd(); });
  upd();
})();

/* ---------- §5 symmetric: 단위원 → 타원 / unit circle → ellipse ---------- */
(function () {
  const MS = { S: S14, A: A14 };
  let cur = "S", T = 1.1;
  const f = fig2("cv5", H2, (P, c) => {
    const M = MS[cur], e = Mx.eig2(M), x = [Math.cos(T), Math.sin(T)], Mx_ = mv2(M, x);
    const sv = Mx.symEig(Mx.mm(M, Mx.T(M)));
    P.grid(1); P.axes({ ticks: 1, labels: t => t % 2 === 0 });
    [0, 1].forEach(i => { const v = Mx.col(sv.V, i), s = Math.sqrt(Math.max(0, sv.l[i])); P.seg(V2.mul(v, -s), V2.mul(v, s), { color: c.muted, lw: 1.6, dash: [6, 5] }); });
    P.line([0, 0], e.v[0], { color: c.miss, lw: 2, alpha: 0.85 }); P.line([0, 0], e.v[1], { color: c.ok, lw: 2, alpha: 0.85 });
    P.circle([0, 0], 1, { color: c.muted, lw: 1.4 });
    P.curve(t => mv2(M, [Math.cos(t), Math.sin(t)]), 0, 2 * Math.PI, { color: c.vio, lw: 2, n: 200 });
    const l1p = V2.mul(e.v[0], 3.6 * Math.sign(e.v[0][0] || 1)), l2p = V2.mul(e.v[1], 3.3 * Math.sign(e.v[1][1] || 1));
    P.label(l1p, "v₁ (λ = " + fx(e.l[0], 2) + ")", { color: c.miss, bold: true, dx: 6, dy: -6 });
    P.label(l2p, "v₂ (λ = " + fx(e.l[1], 2) + ")", { color: c.ok, bold: true, dx: 8, dy: 4 });
    P.arrow([0, 0], Mx_, { color: c.vio, lw: 2.6 }); P.label(Mx_, cur === "S" ? "Sx" : "Ax", { color: c.vio, bold: true, dx: 8, dy: -6 });
    P.arrow([0, 0], x, { color: c.ink, lw: 2.6 }); P.point(x, { r: 6, fill: c.ink, ring: true }); P.label(x, "x", { bold: true, dx: 8, dy: 16 });
  }, {
    xr: [-6.6, 6.6], yr: [-4.3, 4.3],
    pick: (x, y, f) => f.near([[Math.cos(T), Math.sin(T)]], x, y, 24),
    drag: (i, x, y) => { if (Math.hypot(x, y) > 0.05) T = Math.atan2(y, x); upd(); }
  });
  function upd() {
    const M = MS[cur], e = Mx.eig2(M), x = [Math.cos(T), Math.sin(T)], y = mv2(M, x);
    const sv = Mx.symEig(Mx.mm(M, Mx.T(M))), dt = V2.dot(e.v[0], e.v[1]), ang = Math.acos(clamp(Math.abs(dt), 0, 1)) * 180 / Math.PI;
    const angXY = Math.abs(Math.atan2(V2.cross(x, y), V2.dot(x, y))) * 180 / Math.PI;
    readMix("r5", [{ tex: (cur === "S" ? "S = " : "A = ") + texMat(M) + ",\\quad \\lambda = \\Co{" + fx(e.l[0], 2) + "},\\ \\Cg{" + fx(e.l[1], 2) + "}" }, { br: true },
      tr("eigenvector 사이의 각 " + abt(cur === "S" ? 90 : 180 - ang, 2) + fx(cur === "S" ? 90 : 180 - ang, 2) + "°, 타원의 semi-axis " + abt(Math.sqrt(sv.l[0]), 3) + fx(Math.sqrt(sv.l[0]), 3) + ", " + fx(Math.sqrt(sv.l[1]), 3) + (cur === "S" ? " (= eigenvalue, 축 = eigenvector)" : " (eigenvalue와 다르고, 축도 eigenvector가 아님)"),
        "Angle between the eigenvectors " + abt(cur === "S" ? 90 : 180 - ang, 2) + fx(cur === "S" ? 90 : 180 - ang, 2) + "°; ellipse semi-axes " + abt(Math.sqrt(sv.l[0]), 3) + fx(Math.sqrt(sv.l[0]), 3) + ", " + fx(Math.sqrt(sv.l[1]), 3) + (cur === "S" ? " (= the eigenvalues; axes = the eigenvectors)" : " (not the eigenvalues, and the axes are not the eigenvectors)")), { br: true },
      tr("x와 " + (cur === "S" ? "Sx" : "Ax") + " 사이의 각: " + abt(angXY, 1) + fx(angXY, 1) + "°", "Angle between x and " + (cur === "S" ? "Sx" : "Ax") + ": " + abt(angXY, 1) + fx(angXY, 1) + "°")]);
  }
  bindSeg("i5s", v => { cur = v; f.repaint(); upd(); });
  upd();
})();

/* ---------- §6 유도 띠 (단위원의 세 단계) / derivation strip (three stages of the unit circle) ---------- */
function ellStage(P, c, M, o = {}) {
  // M이 옮긴 단위원과 q₁, q₂ 지름, 표시 점 / the unit circle moved by M, with the q₁ and q₂ diameters and a marker point
  P.curve(t => mv2(M, [Math.cos(t), Math.sin(t)]), 0, 2 * Math.PI, { color: o.color || c.ink, lw: o.lw || 2, n: 160 });
  P.seg(mv2(M, V2.mul(QV1, -1)), mv2(M, QV1), { color: c.miss, lw: 2.4 });
  P.seg(mv2(M, V2.mul(QV2, -1)), mv2(M, QV2), { color: c.ok, lw: 2.4 });
  const m = V2.unit([1, 3]);   // x = (1, 3) 방향의 단위 vector (q 좌표로 45°) / the unit vector along x = (1, 3) (45° in q-coordinates)
  P.point(mv2(M, m), { r: o.r || 4.5, fill: c.ink });
  return mv2(M, m);
}
(function () {
  const opt = { xr: [-6.5, 6.5], yr: [-3.6, 3.6], hint: null };
  fig2("d6a", HS, (P, c) => {
    P.axes({ ticks: 0 }); P.line([0, 0], QV1, { color: c.miss, lw: 1, alpha: 0.5, dash: [5, 4] }); P.line([0, 0], QV2, { color: c.ok, lw: 1, alpha: 0.5, dash: [5, 4] });
    ellStage(P, c, Mx.I(2)); P.label(QV1, "q₁", { color: c.miss, bold: true, dx: 6, dy: -4 }); P.label(QV2, "q₂", { color: c.ok, bold: true, dx: -6, dy: -6, align: "right" });
    // q₁ → x축으로 −26.6° 도는 호 / the −26.6° arc taking q₁ onto the x axis
    P.curve(t => [1.32 * Math.cos(t), 1.32 * Math.sin(t)], TH, 0.02, { color: c.fa, lw: 1.8, n: 30 });
    P.arrow([1.32 * Math.cos(0.12), 1.32 * Math.sin(0.12)], [1.32, -0.01], { color: c.fa, lw: 1.8, head: 8 });
    P.label([1.32, 0.3], "−26.6°", { color: c.fa, dx: 6, dy: 0, size: 12 });
  }, { xr: [-1.7, 1.9], yr: [-1.5, 1.5], hint: null });
  fig2("d6b", HS, (P, c) => { P.axes({ ticks: 0 }); ellStage(P, c, Mx.mm([[6, 0], [0, 1]], rot(-TH))); P.label([6, 0], "×6", { color: c.miss, bold: true, dx: -4, dy: 18, align: "right" }); P.label([0, 1], "×1", { color: c.ok, bold: true, dx: 6, dy: -6 }); }, opt);
  fig2("d6c", HS, (P, c) => { P.axes({ ticks: 0 }); ellStage(P, c, S14, { color: c.vio }); P.label(V2.mul(QV1, 6), "6q₁", { color: c.miss, bold: true, dx: -4, dy: -8, align: "right" }); }, opt);
})();

/* ---------- §6 세 단계 animation / three-stage figure ---------- */
(function () {
  let S = 3;
  const mapAt = s => {
    const a = clamp(s, 0, 1), b = clamp(s - 1, 0, 1), g = clamp(s - 2, 0, 1);
    return Mx.mm(rot(TH * g), Mx.mm([[1 + 5 * b, 0], [0, 1]], rot(-TH * a)));
  };
  const f = fig2("cv6", H2, (P, c) => {
    const M = mapAt(S);
    P.grid(1); P.axes({ ticks: 1, labels: t => t % 2 === 0 });
    P.curve(t => mv2(S14, [Math.cos(t), Math.sin(t)]), 0, 2 * Math.PI, { color: c.vio, lw: 1.4, alpha: 0.35, dash: [6, 5], n: 160 });
    const xm = ellStage(P, c, M, { r: 6 });
    P.label(xm, S > 2.999 ? "Sx/|x|" : S < 0.001 ? "x/|x|" : "", { bold: true, dx: -8, dy: -10, align: "right" });
    const st = S < 1 ? tr("① Qᵀ: 돌리는 중", "① Qᵀ: turning") : S < 2 ? tr("② D: 늘이는 중", "② D: stretching") : S < 3 ? tr("③ Q: 되돌리는 중", "③ Q: turning back") : tr("끝: S = QDQᵀ", "done: S = QDQᵀ");
    P.text(14, 22, st, { color: c.ink, size: 13, w: "700" });
  }, { xr: [-6.6, 6.6], yr: [-4.3, 4.3], hint: null });
  function upd() {
    const parts = [];
    if (S <= 1) parts.push({ tex: "\\mathbf c = Q^T\\mathbf x = (\\Co{\\mathbf q_1\\cdot\\mathbf x},\\ \\Cg{\\mathbf q_2\\cdot\\mathbf x}) = (\\sqrt5,\\ \\sqrt5) \\approx (2.236,\\ 2.236)" });
    else if (S <= 2) parts.push({ tex: "D\\mathbf c = (\\Co{6}\\sqrt5,\\ \\Cg{1}\\sqrt5) \\approx (13.416,\\ 2.236)" });
    else parts.push({ tex: "Q(D\\mathbf c) = (11,\\ 8) = S\\mathbf x" });
    parts.push({ br: true }, tr("숫자는 x = (1, 3) (그림의 검은 화살표는 같은 방향의 길이 1 vector). 회전 각 θ ≈ 26.57°.", "Numbers for x = (1, 3) (the black arrow is the unit vector in the same direction). Rotation angle θ ≈ 26.57°."));
    readMix("r6", parts);
  }
  bindRange("i6s", "o6s", v => fx(v, 2), v => { S = v; f.repaint(); upd(); });
  upd();
})();

/* ---------- §7 spectral 분해 / spectral decomposition ---------- */
(function () {
  let X = [0.5, 1], mode = "both";
  const f = fig2("cv7", H2, (P, c) => {
    const p1 = V2.mul(QV1, V2.dot(QV1, X)), p2 = V2.mul(QV2, V2.dot(QV2, X)), s1 = V2.mul(p1, 6), Sx = V2.add(s1, p2);
    P.grid(1); P.axes({ ticks: 1, labels: t => t % 2 === 0 });
    P.line([0, 0], QV1, { color: c.miss, lw: 1.6, alpha: 0.7 }); P.line([0, 0], QV2, { color: c.ok, lw: 1.6, alpha: 0.7 });
    P.label(V2.mul(QV1, -3.6), "q₁ (λ = 6)", { color: c.miss, bold: true, dx: 8, dy: -8 });
    P.label(V2.mul(QV2, -2.2), "q₂ (λ = 1)", { color: c.ok, bold: true, dx: 8, dy: 4 });
    P.seg(X, p1, { color: c.miss, lw: 1.2, dash: [3, 3] }); P.seg(X, p2, { color: c.ok, lw: 1.2, dash: [3, 3] });
    P.arrow([0, 0], s1, { color: c.miss, lw: 2.2, dash: [7, 5] });
    if (mode === "both") P.arrow(s1, Sx, { color: c.ok, lw: 2.2, dash: [7, 5] });
    else { P.seg(s1, Sx, { color: c.fa, lw: 1.6, dash: [2, 3] }); P.label(V2.lerp(s1, Sx, 0.5), tr("오차 = p₂", "error = p₂"), { color: c.fa, dx: 8, dy: 4 }); }
    P.arrow([0, 0], p1, { color: c.miss, lw: 3 }); P.arrow([0, 0], p2, { color: c.ok, lw: 3 });
    P.label(p1, "p₁", { color: c.miss, bold: true, dx: 6, dy: 14 }); P.label(p2, "p₂", { color: c.ok, bold: true, dx: -8, dy: -4, align: "right" });
    const tip = mode === "both" ? Sx : s1;
    P.arrow([0, 0], tip, { color: c.vio, lw: 2.6 }); P.point(tip, { r: 5.5, fill: c.vio }); P.label(tip, mode === "both" ? "Sx" : "6p₁", { color: c.vio, bold: true, dx: 8, dy: -6 });
    P.point(X, { r: 6, fill: c.ink, ring: true }); P.label(X, "x", { bold: true, dx: 8, dy: -6 });
  }, {
    xr: [-3, 7.5], yr: [-2.5, 4.6],
    pick: (x, y, f) => f.near([X], x, y),
    drag: (i, x, y) => { X = [clamp(snap(x, 0.25), -1.5, 1.5), clamp(snap(y, 0.25), -1.5, 1.5)]; upd(); }
  });
  function upd() {
    const xq = X.map(v => Q.of(v)), d1 = Q.of(2).mul(xq[0]).add(xq[1]), d2 = xq[0].neg().add(Q.of(2).mul(xq[1]));   // √5(q·x)
    const p1 = [d1.mul(2).div(5), d1.div(5)], p2 = [d2.neg().div(5), d2.mul(2).div(5)], Sx = mv2(S14, X);
    readMix("r7", [{ tex: "\\Co{6\\,\\mathbf q_1\\mathbf q_1^T} = " + texMat([[new Q(24, 5), new Q(12, 5)], [new Q(12, 5), new Q(6, 5)]], { slash: true }) + ",\\quad \\Cg{1\\,\\mathbf q_2\\mathbf q_2^T} = " + texMat([[new Q(1, 5), new Q(-2, 5)], [new Q(-2, 5), new Q(4, 5)]], { slash: true }) }, { br: true },
      { tex: "\\Co{\\mathbf p_1} = " + vecTex(p1.map(Number)) + ",\\ \\Cg{\\mathbf p_2} = " + vecTex(p2.map(Number)) + ",\\quad S\\mathbf x = 6\\Co{\\mathbf p_1} + \\Cg{\\mathbf p_2} = \\Cv{" + vecTex(Sx) + "}" }, { br: true },
      mode === "both" ? tr("두 조각을 더하면 정확히 Sx.", "Both pieces together give exactly Sx.") : tr("큰 조각만: 6p₁ = " + ptS(V2.mul(p1.map(Number), 6)) + ", 오차는 p₂ = " + ptS(p2.map(Number)) + ".", "Largest piece only: 6p₁ = " + ptS(V2.mul(p1.map(Number), 6)) + "; the error is p₂ = " + ptS(p2.map(Number)) + ".")]);
  }
  bindSeg("i7s", v => { mode = v; f.repaint(); upd(); });
  upd();
})();
