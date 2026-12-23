/* 15장 응용 (differential equation, quadratic form, 수치 계산): 그림 code (la.js, la3d.js, la2d.js 다음에 읽는다)
   Chapter 15, Applications (differential equations, quadratic forms, numerics): figure code (loaded after la.js, la3d.js and la2d.js)
   색 약속 / colour code: 첫째 eigenvector·첫째 식 = 주황 (c.miss), 둘째 = 초록 (c.ok), trajectory·특별한 vector = 보라 (c.vio), 출발점 = 검정 (c.ink) */
"use strict";

const H2 = w => Math.round(Math.min(480, Math.max(300, w * 0.62)));   // 평면 그림 높이 / plane-figure height
const HS = w => Math.round(Math.min(230, Math.max(180, w * 0.86)));   // 유도 띠 그림 높이 / derivation-strip picture height
const HT = w => Math.round(Math.min(360, Math.max(240, w * 0.42)));   // 납작한 그림 / short figure
const H3 = w => Math.round(Math.min(470, Math.max(320, w * 0.62)));   // 3D 그림 / 3D figure
const snap = (v, st = 0.5) => Math.round(v / st) * st;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ptS = (p, d = 2) => "(" + p.map(v => fx(v, d)).join(", ") + ")";
// 반올림했으면 ≈, 아니면 = / '≈' when the shown value is rounded, '=' otherwise
const isRound = (v, d) => Math.abs(v * 10 ** d - Math.round(v * 10 ** d)) < 1e-6;
const eqV = (vs, d) => ([vs].flat(2).every(v => isRound(v, d)) ? " = " : " \\approx ");
const abt = (v, d) => (isRound(v, d) ? "" : tr("약 ", "about "));
const setOut = (id, s) => { const el = document.getElementById(id); if (el) el.textContent = s; };
const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
const qTex = v => Q.of(v).tex();
const vecTex = (v, f = qTex) => "(" + v.map(f).join(",\\ ") + ")";
const mv2 = (A, v) => [A[0][0] * v[0] + A[0][1] * v[1], A[1][0] * v[0] + A[1][1] * v[1]];
const RT5 = Math.sqrt(5);
const AO = [[-2, 1], [1, -2]];               // §1의 A: λ −1 (1, 1), −3 (1, −1) / the A of §1
const S15 = [[5, 2], [2, 2]];                // §3의 S: λ 6, 1 / the S of §3
const QV1 = [2 / RT5, 1 / RT5], QV2 = [-1 / RT5, 2 / RT5];
const SUPD = { "-": "⁻", "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹" };
const sup = n => String(n).split("").map(ch => SUPD[ch] || ch).join("");
const sci = v => { if (v === 0) return "0"; const [m, e] = v.toExponential(2).split("e"); return +e === 0 ? m : m + "×10" + sup(+e); };

/* ---------- §1 x′ = Ax ---------- */
(function () {
  let X0 = [3, 1], T = 0.5;
  const cOf = x => [(x[0] + x[1]) / 2, (x[0] - x[1]) / 2];           // v₁ = (1, 1), v₂ = (1, −1)의 좌표 / coordinates in v₁, v₂
  const xAt = (x0, t) => { const [c1, c2] = cOf(x0), e1 = Math.exp(-t), e3 = Math.exp(-3 * t); return [c1 * e1 + c2 * e3, c1 * e1 - c2 * e3]; };
  const f = fig2("cv1", H2, (P, c) => {
    P.grid(1); P.axes({ ticks: 1, labels: t => t % 2 === 0 });
    for (let x = Math.ceil(P.x0 * 2) / 2; x <= P.x1; x += 0.5) for (let y = Math.ceil(P.y0 * 2) / 2; y <= P.y1; y += 0.5) {
      const v = mv2(AO, [x, y]), L = Math.hypot(v[0], v[1]); if (L < 1e-9) continue;
      const u = V2.mul(v, 0.19 / L); P.arrow([x - u[0] / 2, y - u[1] / 2], [x + u[0] / 2, y + u[1] / 2], { color: c.muted, lw: 1, head: 5, alpha: 0.5 });
    }
    P.line([0, 0], [1, 1], { color: c.miss, lw: 1.8, alpha: 0.8 }); P.line([0, 0], [1, -1], { color: c.ok, lw: 1.8, alpha: 0.8 });
    P.label([-2.7, -2.7], "v₁ (λ₁ = −1)", { color: c.miss, bold: true, dx: 8, dy: 4 });
    P.label([-2.5, 2.5], "v₂ (λ₂ = −3)", { color: c.ok, bold: true, dx: 8, dy: 4 });
    P.curve(t => xAt(X0, t), 0, 6, { color: c.vio, lw: 2.2, n: 240 });
    const [c1] = cOf(X0), a = V2.mul([1, 1], c1 * Math.exp(-T)), p = xAt(X0, T);
    P.arrow([0, 0], a, { color: c.miss, lw: 2.8 }); P.arrow(a, p, { color: c.ok, lw: 2.8 });
    P.point(p, { r: 6.5, fill: c.vio }); P.label(p, "x(t)", { color: c.vio, bold: true, dx: 8, dy: -8 });
    P.point(X0, { r: 6, fill: c.ink, ring: true }); P.label(X0, "x₀", { bold: true, dx: 8, dy: 16 });
  }, {
    xr: [-3.6, 3.6], yr: [-3, 3],
    pick: (x, y, f) => f.near([X0], x, y),
    drag: (i, x, y) => { X0 = [clamp(snap(x), -3.5, 3.5), clamp(snap(y), -3, 3)]; T = 0; syncT(); stat(); dyn(); }
  });
  function syncT() { setVal("i1t", T); setOut("o1t", fx(T, 2)); }
  function stat() {
    const [c1, c2] = cOf(X0);
    readMix("r1", [{ tex: "\\mathbf x_0 = " + vecTex(X0) + " = \\Co{" + qTex(c1) + "}\\,\\mathbf v_1 + \\Cg{" + qTex(c2) + "}\\,\\mathbf v_2,\\qquad \\mathbf x(t) = \\Co{" + qTex(c1) + "\\,e^{-t}}\\,\\mathbf v_1 + \\Cg{" + qTex(c2) + "\\,e^{-3t}}\\,\\mathbf v_2" }, { br: true }]);
    const sp = document.createElement("span"); sp.id = "r1d"; document.getElementById("r1").append(sp);
  }
  function dyn() {
    const el = document.getElementById("r1d"); if (!el) return;
    const [c1, c2] = cOf(X0), p = xAt(X0, T);
    el.textContent = "t = " + fx(T, 2) + ": x(t)" + eqV(p, 4).replace("\\approx", "≈") + ptS(p, 4) + tr(" · 주황 부분 ", " · orange part ") + fx(c1 * Math.exp(-T), 4) + tr(", 초록 부분 ", ", green part ") + fx(c2 * Math.exp(-3 * T), 4);
  }
  const an = anim(f, dt => { T += dt * 0.7; if (T > 4) T = 0; syncT(); dyn(); return true; });
  const btn = document.getElementById("b1p");
  const setBtn = () => { btn.textContent = an.playing ? tr("⏸ 멈춤", "⏸ pause") : tr("▶ 재생", "▶ play"); };
  btn.addEventListener("click", () => { if (an.playing) an.pause(); else an.play(); setBtn(); });
  document.getElementById("b1r").addEventListener("click", () => { an.pause(); T = 0; syncT(); setBtn(); f.repaint(); dyn(); });
  bindRange("i1t", "o1t", v => fx(v, 2), v => { an.pause(); setBtn(); T = v; f.repaint(); dyn(); });
  stat(); dyn();
})();

/* ---------- §1 유도 띠 / derivation strip ---------- */
(function () {
  const lines = (P, c) => { P.line([0, 0], [1, 1], { color: c.miss, lw: 1.3, alpha: 0.6 }); P.line([0, 0], [1, -1], { color: c.ok, lw: 1.3, alpha: 0.6 }); };
  const opt = { xr: [-0.5, 3.6], yr: [-1.1, 2.7], hint: null };
  fig2("d1a", HS, (P, c) => {
    P.grid(1); P.axes({ ticks: 0 }); lines(P, c);
    P.arrow([2.18, 1.82], [0.42, 0.06], { color: c.miss, lw: 1.5, dash: [5, 4], head: 8 });
    [0, 0.5, 1, 1.5, 2].forEach((t, i) => { const s = 2 * Math.exp(-t); P.point([s, s], { r: i === 0 ? 5.5 : 4.2, fill: c.miss, stroke: c.bg }); });
    P.label([2, 2], "t = 0", { color: c.miss, dx: -8, dy: -6, align: "right" }); P.label([2 * Math.exp(-2), 2 * Math.exp(-2)], "t = 2", { color: c.miss, dx: -8, dy: -6, align: "right" });
  }, opt);
  fig2("d1b", HS, (P, c) => {
    P.grid(1); P.axes({ ticks: 0 }); lines(P, c);
    P.arrow([0, 0], [2, 2], { color: c.miss, lw: 2.6 }); P.arrow([2, 2], [3, 1], { color: c.ok, lw: 2.6 });
    P.label([1, 1], "2v₁", { color: c.miss, bold: true, dx: -8, dy: -4, align: "right" }); P.label([2.5, 1.5], "v₂", { color: c.ok, bold: true, dx: 7, dy: 2 });
    P.point([3, 1], { r: 5.5, fill: c.ink }); P.label([3, 1], "x₀", { bold: true, dx: 4, dy: 18 });
  }, opt);
  fig2("d1c", HS, (P, c) => {
    P.grid(1); P.axes({ ticks: 0 }); lines(P, c);
    P.curve(t => [2 * Math.exp(-t) + Math.exp(-3 * t), 2 * Math.exp(-t) - Math.exp(-3 * t)], 0, 5, { color: c.vio, lw: 2.4 });
    const t = 0.4, a = [2 * Math.exp(-t), 2 * Math.exp(-t)], p = [a[0] + Math.exp(-3 * t), a[1] - Math.exp(-3 * t)];
    P.arrow([0, 0], a, { color: c.miss, lw: 2.4 }); P.arrow(a, p, { color: c.ok, lw: 2.4 });
    P.point(p, { r: 5, fill: c.vio }); P.label(p, "x(0.4)", { color: c.vio, bold: true, dx: 6, dy: 16 });
    P.point([3, 1], { r: 4.5, fill: c.ink }); P.label([3, 1], "x₀", { bold: true, dx: 4, dy: 18 });
  }, opt);
})();

/* ---------- §2 phase 그림 / phase portraits ---------- */
(function () {
  const PRE = { saddle: [0.5, -2], sink: [-3, 1.5], source: [3, 1.5], spiral: [-1, 3], center: [0, 2] };
  let TD = PRE.spiral.slice();
  const Aof = ([T, D]) => [[T / 2, 1], [T * T / 4 - D, T / 2]];   // trace T, det D인 matrix / a matrix with trace T and det D
  const kind = ([T, D]) => {
    const disc = T * T / 4 - D, e = 1e-9;
    if (D < -e) return "saddle";
    if (Math.abs(D) <= e) return "zero";
    if (Math.abs(disc) <= e) return T < 0 ? "degsink" : "degsource";
    if (disc > 0) return T < 0 ? "sink" : "source";
    if (Math.abs(T) <= e) return "center";
    return T < 0 ? "spiralsink" : "spiralsource";
  };
  const NAME = {
    saddle: ["saddle: 한 방향은 들어오고 한 방향은 나감", "saddle: in along one direction, out along the other"],
    sink: ["node, sink: 모두 원점으로 (안정)", "node, sink: everything flows in (stable)"],
    source: ["node, source: 모두 밖으로 (불안정)", "node, source: everything flows out (unstable)"],
    spiralsink: ["spiral sink: 돌며 원점으로 (안정)", "spiral sink: winding into the origin (stable)"],
    spiralsource: ["spiral source: 돌며 밖으로 (불안정)", "spiral source: winding outward (unstable)"],
    center: ["center: 닫힌 trajectory", "center: closed trajectories"],
    degsink: ["경계 (포물선 위): λ가 겹침, sink", "boundary (on the parabola): a repeated λ, sink"],
    degsource: ["경계 (포물선 위): λ가 겹침, source", "boundary (on the parabola): a repeated λ, source"],
    zero: ["경계 (Δ = 0): λ = 0, 평형점이 직선 전체", "boundary (Δ = 0): λ = 0, a whole line of equilibria"]
  };
  // RK4로 trajectory / a path by RK4. dir = +1 앞으로, −1 뒤로 / forward or backward in time
  function traj(A, p0, dir, B) {
    const out = [p0], h = 0.02 * dir; let p = p0;
    for (let i = 0; i < 420; i++) {
      const k1 = mv2(A, p), k2 = mv2(A, V2.add(p, V2.mul(k1, h / 2))), k3 = mv2(A, V2.add(p, V2.mul(k2, h / 2))), k4 = mv2(A, V2.add(p, V2.mul(k3, h)));
      p = V2.add(p, V2.mul(V2.add(V2.add(k1, V2.mul(k2, 2)), V2.add(V2.mul(k3, 2), k4)), h / 6));
      out.push(p);
      if (!isFinite(p[0]) || p[0] < B[0] || p[0] > B[1] || p[1] < B[2] || p[1] > B[3] || Math.hypot(p[0], p[1]) < 0.01) break;
    }
    return out;
  }
  const fa = fig2("cv2a", HT, (P, c) => {
    P.grid(1); P.axes({ ticks: 1, labels: t => t % 2 === 0, names: ["τ", "Δ"] });
    P.curve(t => [t, t * t / 4], -5, 5, { color: c.muted, lw: 1.8 });
    const L = (p, s, o = {}) => P.label(p, s, { color: c.muted, size: 11.5, w: "500", ...o });
    L([2.6, -1.6], "saddle (Δ < 0)", { dx: 0 }); L([-3.9, 2], "node (sink)", { dx: 0 }); L([3.9, 2], "node (source)", { align: "right", dx: 0 });
    L([-1.7, 4.6], "spiral sink", { align: "right", dx: -4 }); L([1.7, 4.6], "spiral source", { dx: 4 }); L([0, 5.3], "center", { dx: 8, dy: 4, color: c.ink });
    P.point(TD, { r: 7, fill: c.vio, ring: true }); P.label(TD, "(" + fx(TD[0], 2) + ", " + fx(TD[1], 2) + ")", { color: c.vio, dx: 10, dy: -8 });
  }, {
    xr: [-4.6, 4.6], yr: [-3.4, 5.6],
    pick: (x, y, f) => f.near([TD], x, y, 22),
    drag: (i, x, y) => { TD = [clamp(snap(x, 0.25), -4.5, 4.5), clamp(snap(y, 0.25), -3.25, 5.5)]; document.querySelectorAll("#i2s button[data-v]").forEach(b => b.setAttribute("aria-pressed", "false")); fb.repaint(); upd(); }
  });
  const fb = fig2("cv2b", H2, (P, c) => {
    const A = Aof(TD), e = Mx.eig2(A);
    P.grid(1); P.axes({ ticks: 1, labels: t => t % 2 === 0 });
    for (let x = Math.ceil(P.x0 * 2) / 2; x <= P.x1; x += 0.5) for (let y = Math.ceil(P.y0 * 2) / 2; y <= P.y1; y += 0.5) {
      const v = mv2(A, [x, y]), Lv = Math.hypot(v[0], v[1]); if (Lv < 1e-9) continue;
      const u = V2.mul(v, 0.18 / Lv); P.arrow([x - u[0] / 2, y - u[1] / 2], [x + u[0] / 2, y + u[1] / 2], { color: c.muted, lw: 1, head: 5, alpha: 0.45 });
    }
    if (e.real && e.v[0] && e.v[1] && Math.abs(e.l[0] - e.l[1]) > 1e-9) { P.line([0, 0], e.v[0], { color: c.miss, lw: 2, alpha: 0.85 }); P.line([0, 0], e.v[1], { color: c.ok, lw: 2, alpha: 0.85 }); }
    const seeds = [];
    for (let k = 0; k < 8; k++) { const a = (k + 0.5) * Math.PI / 4; seeds.push([2.6 * Math.cos(a), 2.6 * Math.sin(a)]); }
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.4; seeds.push([0.3 * Math.cos(a), 0.3 * Math.sin(a)]); }
    const B = [P.x0 - 0.3, P.x1 + 0.3, P.y0 - 0.3, P.y1 + 0.3];
    seeds.forEach(s => {
      const fw = traj(A, s, 1, B), bw = traj(A, s, -1, B), pts = bw.slice().reverse().concat(fw.slice(1));
      P.path(pts, { color: c.vio, lw: 1.5, alpha: 0.85 });
      const i = Math.floor(fw.length / 3);
      if (fw.length > 8 && Math.abs(fw[i][1]) < P.y1 - 0.2) P.arrow(fw[i], fw[Math.min(i + 4, fw.length - 1)], { color: c.vio, lw: 1.5, head: 8 });
    });
    P.point([0, 0], { r: 4, fill: c.ink });
  }, { xr: [-3, 3], yr: [-3, 3], hint: null });
  function upd() {
    const A = Aof(TD), [T, D] = TD, disc = T * T / 4 - D, k = kind(TD);
    const lam = disc >= 0 ? "\\lambda" + eqV([T / 2 + Math.sqrt(disc), T / 2 - Math.sqrt(disc)], 2) + numTex(T / 2 + Math.sqrt(disc)) + ",\\ " + numTex(T / 2 - Math.sqrt(disc)) : "\\lambda" + eqV([T / 2, Math.sqrt(-disc)], 2) + numTex(T / 2) + " \\pm " + numTex(Math.sqrt(-disc)) + "\\,i";
    readMix("r2", [{ tex: "A" + eqV(A, 3) + texMat(A, { d: 3 }) + ",\\quad \\tau" + eqV(T, 2) + numTex(T) + ",\\ \\Delta" + eqV(D, 2) + numTex(D) + ",\\quad " + lam }, { br: true }, tr(NAME[k][0], NAME[k][1])]);
  }
  bindSeg("i2s", v => { TD = PRE[v].slice(); fa.repaint(); fb.repaint(); upd(); });
  upd();
})();

/* ---------- §3 principal axes / principal axes ---------- */
function ellipseQ(P, c, cv, o = {}) {
  // f(x) = xᵀSx = cv인 타원: q₁ 방향 반지름 √(cv/6), q₂ 방향 √(cv/1) / the ellipse f = cv: semi-axes √(cv/6) along q₁, √cv along q₂
  P.curve(t => V2.add(V2.mul(QV1, Math.sqrt(cv / 6) * Math.cos(t)), V2.mul(QV2, Math.sqrt(cv) * Math.sin(t))), 0, 2 * Math.PI, { color: o.color || c.muted, lw: o.lw || 1.4, n: 160 });
}
(function () {
  let TH = 0;
  const f = fig2("cv3", H2, (P, c) => {
    P.grid(1); P.axes({ ticks: 1, labels: t => true });
    [1, 3].forEach(v => ellipseQ(P, c, v)); ellipseQ(P, c, 6, { color: c.vio, lw: 2.2 });
    P.label(V2.mul(QV2, Math.sqrt(6)), "f = 6", { color: c.vio, dx: 6, dy: -6 });
    const r = TH * Math.PI / 180, u1 = [Math.cos(r), Math.sin(r)], u2 = [-Math.sin(r), Math.cos(r)];
    P.line([0, 0], u1, { color: c.miss, lw: 2.2, dash: [9, 6] }); P.line([0, 0], u2, { color: c.ok, lw: 2.2, dash: [9, 6] });
    P.label(V2.mul(u1, 2.75), "y₁", { color: c.miss, bold: true, size: 15, dx: -4, dy: -8, align: "right" });
    P.label(V2.mul(u2, 2.5), "y₂", { color: c.ok, bold: true, size: 15, dx: 8, dy: 0 });
  }, { xr: [-3, 3], yr: [-2.8, 2.8], hint: null });
  function upd() {
    const r = TH * Math.PI / 180, R = [[Math.cos(r), -Math.sin(r)], [Math.sin(r), Math.cos(r)]], Sp = Mx.mm(Mx.mm(Mx.T(R), S15), R);
    const a = Sp[0][0], b = 2 * Sp[0][1], cc = Sp[1][1], zero = Math.abs(b) < 0.005;
    readMix("r3", [{ tex: "R^TSR" + eqV(Sp, 3) + texMat(Sp, { d: 3 }) + ",\\qquad f" + eqV([a, b, cc], 3) + numTex(a, 3) + "\\,y_1^2 " + (b < 0 ? "-" : "+") + " " + (zero ? "\\Cv{" : "") + numTex(Math.abs(b), 3) + "\\,y_1y_2" + (zero ? "}" : "") + " + " + numTex(cc, 3) + "\\,y_2^2" }, { br: true },
      zero ? tr("cross term 0: y₁, y₂가 principal axes (eigenvector)이고, 남은 coefficient 6과 1이 eigenvalue입니다.", "Cross term 0: y₁, y₂ are the principal axes (eigenvectors), and the remaining coefficients 6 and 1 are the eigenvalues.") : tr("θ = " + fx(TH, 2) + "°: cross term coefficient " + abt(b, 3) + fx(b, 3) + ". 0이 되는 각을 찾아보세요.", "θ = " + fx(TH, 2) + "°: cross-term coefficient " + abt(b, 3) + fx(b, 3) + ". Find the angle that makes it 0.")]);
  }
  bindRange("i3t", "o3t", v => fx(v, 1) + "°", v => { TH = v; f.repaint(); upd(); });
  document.getElementById("b3a").addEventListener("click", () => { TH = Math.atan(0.5) * 180 / Math.PI; setVal("i3t", TH); setOut("o3t", fx(TH, 2) + "°"); f.repaint(); upd(); });
  upd();
})();

/* ---------- §3 유도 띠 / derivation strip ---------- */
(function () {
  const opt = { xr: [-2.8, 2.8], yr: [-2.7, 2.7], hint: null };
  fig2("d3a", HS, (P, c) => { P.grid(1); P.axes({ ticks: 0 }); ellipseQ(P, c, 6, { color: c.vio, lw: 2.4 }); }, opt);
  fig2("d3b", HS, (P, c) => {
    P.grid(1); P.axes({ ticks: 0 }); ellipseQ(P, c, 6, { color: c.vio, lw: 2.4 });
    P.line([0, 0], QV1, { color: c.miss, lw: 2 }); P.line([0, 0], QV2, { color: c.ok, lw: 2 });
    P.label(V2.mul(QV1, 2.4), "q₁", { color: c.miss, bold: true, dx: -4, dy: -8, align: "right" }); P.label(V2.mul(QV2, 2.3), "q₂", { color: c.ok, bold: true, dx: 8, dy: 0 });
  }, opt);
  fig2("d3c", HS, (P, c) => {
    P.grid(1); P.axes({ ticks: 0, names: ["y₁", "y₂"] });
    P.seg([-2.8, 0], [2.8, 0], { color: c.miss, lw: 2 }); P.seg([0, -2.7], [0, 2.7], { color: c.ok, lw: 2 });
    P.curve(t => [Math.cos(t), Math.sqrt(6) * Math.sin(t)], 0, 2 * Math.PI, { color: c.vio, lw: 2.4, n: 160 });
    P.label([1, 0], "1", { color: c.miss, bold: true, dx: 4, dy: 16 }); P.label([0, Math.sqrt(6)], "√6", { color: c.ok, bold: true, dx: 6, dy: 12 });
  }, opt);
})();

/* ---------- §4 definiteness (3D) ---------- */
(function () {
  const PRE = { pd: [[5, 2], [2, 2]], ind: [[1, 2], [2, -2]], semi: [[1, 2], [2, 4]], nd: [[-3, 1], [1, -2]] };
  const SAY = {
    pd: ["positive definite: 모든 λ > 0, 그릇. xᵀSx = 1은 타원.", "Positive definite: all λ > 0, a bowl; xᵀSx = 1 is an ellipse."],
    ind: ["indefinite: λ의 부호가 섞임, 말안장. xᵀSx = 1은 쌍곡선.", "Indefinite: mixed signs, a saddle; xᵀSx = 1 is a hyperbola."],
    semi: ["positive semidefinite: λ = 5, 0, 골짜기. xᵀSx = 1은 평행선 두 개 (x + 2y = ±1).", "Positive semidefinite: λ = 5, 0, a trough; xᵀSx = 1 is two parallel lines (x + 2y = ±1)."],
    nd: ["negative definite: 모든 λ < 0, 뒤집힌 그릇. xᵀSx = 1인 점은 없음.", "Negative definite: all λ < 0, an upside-down bowl; no point has xᵀSx = 1."]
  };
  let cur = "pd";
  const R = 1.4;
  const f = fig3("cv4", H3, (S, c) => {
    const M = PRE[cur], Qf = (x, y) => M[0][0] * x * x + 2 * M[0][1] * x * y + M[1][1] * y * y;
    let zm = 0; for (let i = 0; i <= 20; i++) for (let j = 0; j <= 20; j++) zm = Math.max(zm, Math.abs(Qf(-R + 2 * R * i / 20, -R + 2 * R * j / 20)));
    const k = 1.9 / zm, E = Mx.symEig(M), v1 = Mx.col(E.V, 0), v2 = Mx.col(E.V, 1);
    let zlo = 0; for (let i = 0; i <= 20; i++) for (let j = 0; j <= 20; j++) zlo = Math.min(zlo, k * Qf(-R + 2 * R * i / 20, -R + 2 * R * j / 20));
    const FL = zlo - 0.4, CR = [-1.7, 1.7];   // 바닥은 곡면 바로 아래 / the floor just under the surface
    S.v.center = [0, 0, (FL + 2.0) / 2];       // 보이는 높이의 가운데를 화면 가운데로 / centre the visible height
    S.axes({ x: [-1.75, 1.75], y: [-1.75, 1.75], z: [FL, 2.3], ticks: 0 });
    S.contour(Qf, [-4, -2, -0.5, 0.5, 2, 4], CR, CR, { n: 48, z: FL, color: c.muted, lw: 1.2 });
    S.contour(Qf, [1], CR, CR, { n: 64, z: FL, color: c.vio, lw: 2.6 });
    S.seg([-R * v1[0], -R * v1[1], FL], [R * v1[0], R * v1[1], FL], { color: c.miss, lw: 2.4, bias: 0.02 });
    S.seg([-R * v2[0], -R * v2[1], FL], [R * v2[0], R * v2[1], FL], { color: c.ok, lw: 2.4, bias: 0.02 });
    S.surface((x, y) => k * Qf(x, y), [-R, R], [-R, R], { n: 22, color: c.sig, colorBy: "z", alpha: 0.82, mesh: 4 });
    S.label([R * v1[0] * 1.08, R * v1[1] * 1.08, FL], "λ = " + fx(E.l[0], 2), { color: c.miss, size: 12 });
    S.label([R * v2[0] * 1.08, R * v2[1] * 1.08, FL], "λ = " + fx(E.l[1], 2), { color: c.ok, size: 12 });
  }, { az: 35, el: 24, range: 2.5 });
  function upd() {
    const M = PRE[cur], E = Mx.symEig(M), det = M[0][0] * M[1][1] - M[0][1] * M[1][0];
    readMix("r4", [{ tex: "S = " + texMat(M) + ",\\quad \\lambda" + eqV([E.l[0], E.l[1]], 3) + "\\Co{" + numTex(E.l[0], 3) + "},\\ \\Cg{" + numTex(E.l[1], 3) + "},\\quad a = " + M[0][0] + ",\\ \\det S = " + numTex(det) }, { br: true }, tr(SAY[cur][0], SAY[cur][1])]);
  }
  bindSeg("i4s", v => { cur = v; f.view.range = v === "ind" || v === "nd" ? 3.1 : 2.5; f.repaint(); upd(); });   // 아래로 내려가는 곡면은 더 넓게 / wider view for surfaces that dip below 0
  upd();
})();

/* ---------- §5 partial pivoting ---------- */
(function () {
  let K = 5, D = 4;
  const rnd = (v, d) => (v === 0 ? 0 : Number(v.toPrecision(d)));   // 유효숫자 d자리 / d significant digits
  const solve = (k, d) => {
    const e = Math.pow(10, -k), ex1 = 1 / (1 - e);
    const m = rnd(1 / e, d), u22 = rnd(1 - rnd(m, d), d), y2 = rnd(2 - rnd(m, d), d), x2 = rnd(y2 / u22, d), x1 = rnd(rnd(1 - x2, d) / e, d);
    const mp = rnd(e, d), u22p = rnd(1 - rnd(mp, d), d), y2p = rnd(1 - rnd(2 * mp, d), d), x2p = rnd(y2p / u22p, d), x1p = rnd(2 - x2p, d);
    return { e, ex1, no: { m, u22, x1, x2, err: Math.abs(x1 - ex1) }, pv: { m: mp, u22: u22p, x1: x1p, x2: x2p, err: Math.abs(x1p - ex1) } };
  };
  const lg = v => Math.log10(Math.max(v, 1e-16));
  const f = fig("cv5", HT, (ctx, w, h, c) => {
    const bx = { l: 64, t: 28, w: w - 84, h: h - 74 };
    const { X, Y } = axes(ctx, c, bx, [0.5, 10.5], [-16.5, 1], { xt: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(k => [k, String(k)]), yt: [[0, "1"], [-4, "10⁻⁴"], [-8, "10⁻⁸"], [-12, "10⁻¹²"], [-16, "10⁻¹⁶"]], xlabel: "k   (ε = 10⁻ᵏ)", ylabel: tr("x₁의 오차", "error in x₁") });
    line(ctx, [[X(K), Y(1)], [X(K), Y(-16.5)]], c.muted, 1.2, [4, 4]);
    const P1 = [], P2 = [];
    for (let k = 1; k <= 10; k++) { const s = solve(k, D); P1.push([X(k), Y(lg(s.no.err))]); P2.push([X(k), Y(lg(s.pv.err))]); }
    line(ctx, P1, c.fa, 1.4); line(ctx, P2, c.ok, 1.4);
    P1.forEach(p => dot(ctx, p[0], p[1], 5, c.bg, c.fa));
    P2.forEach(p => { ctx.save(); ctx.fillStyle = c.bg; ctx.strokeStyle = c.ok; ctx.lineWidth = 1.6; ctx.fillRect(p[0] - 4.5, p[1] - 4.5, 9, 9); ctx.strokeRect(p[0] - 4.5, p[1] - 4.5, 9, 9); ctx.restore(); });
    const lx = bx.l + 12, ly = bx.t + bx.h - 30;
    txt(ctx, tr("○ pivoting 없이 (ε가 pivot)", "○ no pivoting (ε as pivot)"), lx, ly, { color: c.fa, size: 12, w: "600", halo: c.bg });
    txt(ctx, tr("□ partial pivoting (1이 pivot)", "□ partial pivoting (1 as pivot)"), lx, ly + 18, { color: c.ok, size: 12, w: "600", halo: c.bg });
  });
  function upd() {
    const s = solve(K, D), g = v => String(v).replace("-", "−");
    readMix("r5", [tr("ε = 10" + sup(-K) + ", 유효숫자 " + D + "자리, 참값 x₁ ≈ " + s.ex1.toPrecision(10) + ".", "ε = 10" + sup(-K) + ", " + D + " significant digits, true x₁ ≈ " + s.ex1.toPrecision(10) + "."), { br: true },
      tr("pivoting 없이: multiplier ", "No pivoting: multiplier ") + g(s.no.m) + ", u₂₂ = " + g(s.no.u22) + ", x = (" + g(s.no.x1) + ", " + g(s.no.x2) + tr("), x₁ 오차 ", "), error in x₁ ") + sci(s.no.err), { br: true },
      tr("partial pivoting: multiplier ", "Partial pivoting: multiplier ") + g(s.pv.m) + ", u₂₂ = " + g(s.pv.u22) + ", x = (" + g(s.pv.x1) + ", " + g(s.pv.x2) + tr("), x₁ 오차 ", "), error in x₁ ") + sci(s.pv.err)]);
  }
  bindRange("i5k", "o5k", v => String(v), v => { K = v; paint(f); upd(); });
  bindRange("i5d", "o5d", v => String(v), v => { D = v; paint(f); upd(); });
  upd();
})();

/* ---------- §6 Jacobi, Gauss–Seidel ---------- */
(function () {
  let S0 = [0, 0], N = 4, mode = "both";
  const jac = p => [(7 + p[1]) / 4, (5 - p[0]) / 3];
  const runJ = () => { const out = [S0]; let p = S0; for (let k = 0; k < N; k++) { p = jac(p); out.push(p); } return out; };
  const runG = () => { const out = [S0]; let p = S0; for (let k = 0; k < N; k++) { const x = (7 + p[1]) / 4; p = [x, (5 - x) / 3]; out.push(p); } return out; };
  const f = fig2("cv6", H2, (P, c) => {
    P.grid(0.5, { alpha: 0.5 }); P.grid(1); P.axes({ ticks: 1, labels: t => true });
    P.lineEq(4, -1, 7, { color: c.miss, lw: 2.4 }); P.lineEq(1, 3, 5, { color: c.ok, lw: 2.4 });
    P.label([2.4, 2.6], "4x − y = 7", { color: c.miss, bold: true, dx: 8, dy: 0 });
    P.label([-1.6, 2.2], "x + 3y = 5", { color: c.ok, bold: true, dx: 0, dy: -10 });
    if (mode !== "g") { const J = runJ(); P.path(J, { color: c.ink, lw: 1.6, dash: [5, 4] }); J.slice(1).forEach(q => P.point(q, { r: 3.6, fill: c.ink, stroke: c.bg })); }
    if (mode !== "j") {
      const G = runG(), st = [G[0]];
      for (let k = 1; k < G.length; k++) { st.push([G[k][0], G[k - 1][1]]); st.push(G[k]); }
      P.path(st, { color: c.vio, lw: 2.4 }); G.slice(1).forEach(q => P.point(q, { r: 3.6, fill: c.vio, stroke: c.bg }));
    }
    P.point([2, 1], { r: 6.5, fill: c.vio, stroke: c.bg }); P.label([2, 1], "(2, 1)", { color: c.vio, bold: true, dx: 10, dy: 18 });
    P.point(S0, { r: 6, fill: c.ink, ring: true }); P.label(S0, "x₀", { bold: true, dx: -8, dy: 16, align: "right" });
  }, {
    xr: [-0.9, 3.9], yr: [-0.9, 2.9],
    pick: (x, y, f) => f.near([S0], x, y),
    drag: (i, x, y) => { S0 = [clamp(snap(x, 0.25), -0.75, 3.75), clamp(snap(y, 0.25), -0.75, 2.75)]; upd(); }
  });
  function upd() {
    const J = runJ(), G = runG(), err = p => Math.hypot(p[0] - 2, p[1] - 1), parts = [];
    for (let k = 0; k <= N; k++) {
      let s = "k = " + k + ": ";
      if (mode !== "g") s += "Jacobi " + ptS(J[k], 4) + tr(" 오차 ", " err ") + fx(err(J[k]), 4) + (mode === "both" ? "   ·   " : "");
      if (mode !== "j") s += "Gauss–Seidel " + ptS(G[k], 4) + tr(" 오차 ", " err ") + fx(err(G[k]), 4);
      parts.push(s); if (k < N) parts.push({ br: true });
    }
    readMix("r6", parts);
  }
  bindSeg("i6s", v => { mode = v; f.repaint(); upd(); });
  bindRange("i6n", "o6n", v => String(v), v => { N = v; f.repaint(); upd(); });
  upd();
})();

/* ---------- §7 power method ---------- */
(function () {
  const MS = {
    A: { M: [[4, 1], [2, 3]], v1: V2.unit([1, 1]), v2: V2.unit([1, -2]), l: [5, 2] },
    B: { M: [[4.75, 0.25], [0.25, 4.75]], v1: V2.unit([1, 1]), v2: V2.unit([1, -1]), l: [5, 4.5] }
  };
  let cur = "A", K = 6, T0 = 0;
  const iters = () => { const m = MS[cur]; let x = [Math.cos(T0), Math.sin(T0)]; const out = [x]; for (let k = 0; k < 12; k++) { x = V2.unit(mv2(m.M, x)); out.push(x); } return out; };
  const angTo = (x, v) => Math.acos(clamp(Math.abs(V2.dot(x, v)), 0, 1)) * 180 / Math.PI;
  const f = fig2("cv7", H2, (P, c) => {
    const m = MS[cur], xs = iters();
    P.axes({ ticks: 0 }); P.circle([0, 0], 1, { color: c.muted, lw: 1.2 });
    P.line([0, 0], m.v1, { color: c.miss, lw: 2.2 }); P.line([0, 0], m.v2, { color: c.ok, lw: 2.2 });
    P.label(V2.mul(m.v1, 1.32), "v₁ (λ = " + m.l[0] + ")", { color: c.miss, bold: true, dx: 6, dy: -4 });
    P.label(V2.mul(m.v2, 1.3), "v₂ (λ = " + m.l[1] + ")", { color: c.ok, bold: true, dx: 8, dy: 6 });
    for (let k = 1; k <= K; k++) {
      P.ctx.save(); P.ctx.globalAlpha = k === K ? 1 : 0.35 + 0.5 * k / K; P.point(xs[k], { r: k === K ? 6.5 : 4.5, fill: c.vio, stroke: c.bg }); P.ctx.restore();
      if (k <= 2) P.label(V2.mul(xs[k], 1.14), "x" + "₀₁₂"[k], { color: c.vio, size: 12, dx: 0, dy: 5, align: "center" });
    }
    P.arrow([0, 0], xs[K], { color: c.vio, lw: 2.4 });
    P.point(xs[0], { r: 6, fill: c.ink, ring: true }); P.label(xs[0], "x₀", { bold: true, dx: 10, dy: 16 });
  }, {
    xr: [-1.5, 1.5], yr: [-1.3, 1.3],
    pick: (x, y, f) => f.near([[Math.cos(T0), Math.sin(T0)]], x, y, 24),
    drag: (i, x, y) => { if (Math.hypot(x, y) > 0.05) T0 = Math.round(Math.atan2(y, x) * 180 / Math.PI) * Math.PI / 180; paint(g); upd(); }
  });
  const g = fig("cv7g", HT, (ctx, w, h, c) => {
    const m = MS[cur], xs = iters(), bx = { l: 64, t: 26, w: w - 84, h: h - 72 };
    const { X, Y } = axes(ctx, c, bx, [-0.5, 12.5], [-4.2, 2.2], { xt: [0, 2, 4, 6, 8, 10, 12], yt: [[2, "100°"], [1, "10°"], [0, "1°"], [-2, "0.01°"], [-4, "10⁻⁴°"]], xlabel: "k", ylabel: tr("v₁과의 각", "angle to v₁") });
    const lg = k => Math.log10(Math.max(angTo(xs[k], m.v1), 1e-5));
    const pts = xs.map((x, k) => [X(k), Y(lg(k))]);
    const r = m.l[1] / m.l[0], a0 = lg(0);
    line(ctx, [[X(0), Y(a0)], [X(12), Y(a0 + 12 * Math.log10(r))]], c.muted, 1.2, [5, 4]);
    line(ctx, pts, c.vio, 1.6);
    pts.forEach((p, k) => dot(ctx, p[0], p[1], k === K ? 6 : 3.6, c.vio, c.bg));
    txt(ctx, "|λ₂/λ₁| = " + fx(r, 2), bx.l + bx.w - 6, bx.t + 14, { color: c.muted, size: 12, align: "right", halo: c.bg });
  });
  function upd() {
    const m = MS[cur], xs = iters(), x = xs[K], ray = V2.dot(x, mv2(m.M, x));
    readMix("r7", [{ tex: "\\mathbf x_{" + K + "}" + eqV(x, 4) + vecTex(x, v => numTex(v, 4)) + ",\\quad \\mathbf x_{" + K + "}^TA\\,\\mathbf x_{" + K + "}" + eqV(ray, 4) + numTex(ray, 4) }, { br: true },
      tr("v₁과의 각 " + abt(angTo(x, m.v1), 3) + fx(angTo(x, m.v1), 3) + "°, 한 번에 약 " + fx(m.l[1] / m.l[0], 2) + "배로 줄어듭니다.", "Angle to v₁: " + abt(angTo(x, m.v1), 3) + fx(angTo(x, m.v1), 3) + "°, shrinking about " + fx(m.l[1] / m.l[0], 2) + " times per step.")]);
  }
  bindSeg("i7s", v => { cur = v; f.repaint(); paint(g); upd(); });
  bindRange("i7k", "o7k", v => String(v), v => { K = v; f.repaint(); paint(g); upd(); });
  upd();
})();

/* ---------- §7 유도 띠 / derivation strip ---------- */
(function () {
  const v1 = [1, 1], v2 = [1, -2];
  fig2("d7a", HS, (P, c) => {
    P.grid(0.5, { alpha: 0.6 }); P.axes({ ticks: 0 });
    P.line([0, 0], v1, { color: c.miss, lw: 1.3, alpha: 0.6 }); P.line([0, 0], v2, { color: c.ok, lw: 1.3, alpha: 0.6 });
    P.arrow([0, 0], [2 / 3, 2 / 3], { color: c.miss, lw: 2.6 }); P.arrow([2 / 3, 2 / 3], [1, 0], { color: c.ok, lw: 2.6 });
    P.label([1 / 3, 1 / 3], "⅔v₁", { color: c.miss, bold: true, dx: -8, dy: -4, align: "right" }); P.label([5 / 6, 1 / 3], "⅓v₂", { color: c.ok, bold: true, dx: 7, dy: 2 });
    P.point([1, 0], { r: 5.5, fill: c.ink }); P.label([1, 0], "x₀", { bold: true, dx: 4, dy: 18 });
  }, { xr: [-0.4, 1.4], yr: [-0.9, 1.1], hint: null });
  fig("d7b", HS, (ctx, w, h, c) => {
    const bx = { l: 44, t: 16, w: w - 56, h: h - 50 };
    const { X, Y } = axes(ctx, c, bx, [-0.4, 5.4], [-0.8, 3.6], { xt: [0, 1, 2, 3, 4, 5], yt: [[0, "1"], [1, "10"], [2, "100"], [3, "1000"]], xlabel: "k", grid: false });
    const A1 = [], B1 = [];
    for (let k = 0; k <= 5; k++) { A1.push([X(k), Y(Math.log10(2 / 3 * Math.pow(5, k)))]); B1.push([X(k), Y(Math.log10(1 / 3 * Math.pow(2, k)))]); }
    line(ctx, A1, c.miss, 2.2); line(ctx, B1, c.ok, 2.2);
    A1.forEach(p => dot(ctx, p[0], p[1], 4, c.miss, c.bg)); B1.forEach(p => dot(ctx, p[0], p[1], 4, c.ok, c.bg));
    txt(ctx, "×5", A1[3][0] - 6, A1[3][1] - 6, { color: c.miss, size: 12, align: "right", w: "700", halo: c.bg });
    txt(ctx, "×2", B1[4][0], B1[4][1] + 18, { color: c.ok, size: 12, align: "center", w: "700", halo: c.bg });
  });
  fig2("d7c", HS, (P, c) => {
    P.axes({ ticks: 0 });
    P.curve(t => [Math.cos(t), Math.sin(t)], -0.15, Math.PI / 2 + 0.1, { color: c.line, lw: 1 });
    P.line([0, 0], v1, { color: c.miss, lw: 1.8, alpha: 0.85 });
    let x = [1, 0];
    for (let k = 0; k <= 5; k++) { P.arrow([0, 0], x, { color: c.vio, lw: k === 5 ? 2.6 : 1.6, alpha: 0.35 + 0.13 * k }); if (k <= 2) P.label(x, "x" + "₀₁₂"[k], { color: c.vio, bold: true, dx: 6, dy: k === 0 ? 14 : 2 }); x = V2.unit(mv2([[4, 1], [2, 3]], x)); }
    P.label(V2.mul(V2.unit(v1), 1.08), "v₁", { color: c.miss, bold: true, dx: -6, dy: -6, align: "right" });
  }, { xr: [-0.25, 1.35], yr: [-0.25, 1.2], hint: null });
})();
