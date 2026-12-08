/* 6장 Dot product와 projection: 그림 code (la.js, la3d.js, la2d.js 다음에 읽는다)
   Chapter 6, Dot Products and Projections: figure code (loaded after la.js, la3d.js and la2d.js)
   색 약속 / colour code: 1–2절 component x, y, z = 주황 (c.miss), 초록 (c.ok), 파랑 (c.sig);
   3절부터 a = 주황 (c.miss), b = 빨강 (c.fa), 그림자 p = 보라 (c.vio), 오차 e = 초록 (c.ok), normal n = 파랑 (c.sig)
   from section 3: a = orange, b = red, shadow p = violet, error e = green, normal n = blue */
"use strict";

const H2 = w => Math.round(Math.min(480, Math.max(300, w * 0.62)));   // 평면 그림 높이 / plane-figure height
const H3 = w => Math.round(Math.min(470, Math.max(300, w * 0.64)));   // 3D 그림 높이 / 3D figure height
const HS = w => Math.round(Math.min(230, Math.max(180, w * 0.86)));   // 유도 띠 그림 높이 / derivation-strip picture height
const HH = w => Math.round(Math.min(380, Math.max(240, w * 0.86)));   // 반폭 그림 높이 / half-width figure height
const snap = (v, st = 0.5) => Math.round(v / st) * st;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ptS = p => "(" + p.map(v => fx(v, 2)).join(", ") + ")";
const setOut = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = fx(v, 2); };
const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
const vT = v => "(" + v.map(x => numTex(x, 2)).join(",\\ ") + ")";                 // vector → KaTeX (점 꼴 / point form)
const qT = v => "(" + v.map(x => Q.of(x).tex()).join(",\\ ") + ")";               // 분수 vector / fraction vector
const DEG6 = 180 / Math.PI;

/* 2D 각 호: 원점에서 u 방향부터 v 방향까지 (짧은 쪽) / 2D angle arc at the origin from direction u to v (the shorter way) */
function arc2(P, c, u, v, r, color, label) {
  const a1 = Math.atan2(u[1], u[0]); let d = Math.atan2(v[1], v[0]) - a1;
  while (d > Math.PI) d -= 2 * Math.PI; while (d <= -Math.PI) d += 2 * Math.PI;
  const o = P.S([0, 0]), ctx = P.ctx;
  ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(o[0], o[1], r, -a1, -(a1 + d), d > 0); ctx.stroke(); ctx.restore();
  if (label) { const m = a1 + d / 2, q = [o[0] + (r + 12) * Math.cos(m), o[1] - (r + 12) * Math.sin(m)]; P.text(q[0], q[1] + 4, label, { color, size: 13, align: "center", it: true, w: "700" }); }
}
/* 3D 좌표축 (작게) / compact 3D axes */
function axes3(S, R = 3.4, o = {}) { S.axes({ x: [-R * 0.3, R], y: [-R * 0.3, R], z: [-R * 0.3, R], ticks: 1, labels: o.labels === false ? false : (t => t > 0 && t % 2 === 0) }); }
/* 3D 직각 표시 / 3D right-angle mark at q between unit directions u, v */
function rightMark3(S, c, q, u, v, s, color) {
  S.curve([V3.add(q, V3.mul(u, s)), V3.add(V3.add(q, V3.mul(u, s)), V3.mul(v, s)), V3.add(q, V3.mul(v, s))], { color: color || c.muted, lw: 1.3, bias: 0.05 });
}
/* 평면 안의 단위 방향 두 개 / two in-plane unit directions */
function planeBasis(n) {
  const u = V3.unit(n), a = V3.unit(Math.abs(u[2]) < 0.9 ? V3.cross(u, [0, 0, 1]) : V3.cross(u, [1, 0, 0]));
  return [a, V3.cross(u, a)];
}

/* ---------- §1 화살표와 숫자 목록 / arrows and lists ---------- */
(function () {
  let P = [1, 1], Qp = [4, 3], mode = "ends", grab = null;
  const f = fig2("cv1", H2, (Pl, c) => {
    Pl.grid(1); Pl.axes({ ticks: 1, labels: t => t % 2 === 0 });
    const v = V2.sub(Qp, P), mid = [Qp[0], P[1]];
    if (Math.abs(v[0]) > 1e-9) Pl.arrow(P, mid, { color: c.miss, lw: 2.6 });
    if (Math.abs(v[1]) > 1e-9) Pl.arrow(mid, Qp, { color: c.ok, lw: 2.6 });
    Pl.arrow([0, 0], v, { color: c.ink, lw: 2, dash: [6, 5], alpha: 0.75 });
    Pl.point(v, { r: 4, fill: c.bg, stroke: c.ink }); Pl.label(v, ptS(v), { color: c.ink, size: 12, dx: 8, dy: 16 });
    Pl.arrow(P, Qp, { color: c.ink, lw: 3.2 });
    Pl.label(V2.lerp(P, Qp, 0.5), "v", { color: c.ink, size: 15, bold: true, dx: -16, dy: -8 });
    Pl.label(V2.lerp(P, mid, 0.5), "Δx = " + fx(v[0], 1), { color: c.miss, size: 12, dx: -18, dy: 18 });
    Pl.label(V2.lerp(mid, Qp, 0.5), "Δy = " + fx(v[1], 1), { color: c.ok, size: 12, dx: 8, dy: 4 });
    Pl.point(P, { r: 5.5, fill: c.ink, ring: true }); Pl.label(P, "P", { color: c.ink, size: 14, dx: -18, dy: -6 });
    Pl.point(Qp, { r: 5.5, fill: c.ink, ring: true }); Pl.label(Qp, "Q", { color: c.ink, size: 14, dx: 8, dy: -8 });
  }, {
    xr: [-4, 7], yr: [-3, 6],
    pick: (x, y, f) => { const i = f.near([P, Qp], x, y); if (i !== null) grab = { i, at: [snap(x), snap(y)], P0: P.slice(), Q0: Qp.slice() }; return i; },
    drag: (i, x, y) => {
      const p = [clamp(snap(x), -4, 7), clamp(snap(y), -3, 6)];
      if (mode === "whole" && grab) {
        const d = V2.sub(p, grab.at), nP = V2.add(grab.P0, d), nQ = V2.add(grab.Q0, d);
        if ([nP, nQ].every(q => q[0] >= -4 && q[0] <= 7 && q[1] >= -3 && q[1] <= 6)) { P = nP; Qp = nQ; }
      } else {
        const other = i === 0 ? Qp : P; if (p[0] === other[0] && p[1] === other[1]) return;
        if (i === 0) P = p; else Qp = p;
      }
      upd();
    }
  });
  function upd() {
    const v = V2.sub(Qp, P);
    readMix("r1", [{ tex: "\\overrightarrow{PQ} = Q - P = " + vT(Qp) + " - " + vT(P) + " = (\\Co{" + numTex(v[0]) + "},\\ \\Cg{" + numTex(v[1]) + "})" }, { br: true },
      tr("원점에서 그리면 끝점이 바로 " + ptS(v) + ". 길이 " + fx(V2.len(v), 3) + ".", "Drawn from the origin it ends at " + ptS(v) + ". Length " + fx(V2.len(v), 3) + ".")]);
  }
  bindSeg("i1s", v => { mode = v; });
  upd();
})();

/* ---------- §2 길이와 unit vector (3D) / length and unit vector (3D) ---------- */
(function () {
  let v = [2, -1, 2];
  const f = fig3("cv2", H3, (S, c) => {
    axes3(S, 3.4);
    // 단위구의 큰 원 셋 / three great circles of the unit sphere
    const N = 64;
    [[0, 1], [1, 2], [0, 2]].forEach(([i, j]) => S.curve(Array.from({ length: N + 1 }, (_, k) => { const p = [0, 0, 0]; p[i] = Math.cos(2 * Math.PI * k / N); p[j] = Math.sin(2 * Math.PI * k / N); return p; }), { color: c.muted, lw: 1, alpha: 0.6 }));
    const a = [v[0], 0, 0], b = [v[0], v[1], 0];
    if (Math.abs(v[0]) > 1e-9) S.arrow([0, 0, 0], a, { color: c.miss, lw: 2.6, head: 9 });
    if (Math.abs(v[1]) > 1e-9) S.arrow(a, b, { color: c.ok, lw: 2.6, head: 9 });
    if (Math.abs(v[2]) > 1e-9) S.arrow(b, v, { color: c.sig, lw: 2.6, head: 9 });
    if (V3.len(b) > 1e-9) S.seg([0, 0, 0], b, { color: c.muted, lw: 1.4, dash: [5, 4] });
    const L = V3.len(v);
    if (L > 1e-9) {
      S.arrow([0, 0, 0], v, { color: c.ink, lw: 3 }); S.label(v, "v", { color: c.ink, size: 15, bold: true });
      const u = V3.mul(v, 1 / L); S.arrow([0, 0, 0], u, { color: c.vio, lw: 3.4, head: 10, bias: 0.05 }); S.label(u, "u", { color: c.vio, size: 15, bold: true, dx: -18, dy: -4 });
    }
  }, { az: 32, el: 22, range: 2.9, center: [0.9, -0.1, 1] });
  function upd() {
    const s2 = v[0] * v[0] + v[1] * v[1] + v[2] * v[2], L = Math.sqrt(s2);
    if (L < 1e-9) { readMix("r2", [tr("0 vector: 길이 0, 방향이 없어 unit vector를 만들 수 없습니다.", "The zero vector: length 0, no direction, so there is no unit vector.")]); return; }
    readMix("r2", [{ tex: "|\\mathbf v| = \\sqrt{\\Co{" + numTex(v[0] * v[0]) + "} + \\Cg{" + numTex(v[1] * v[1]) + "} + \\Cb{" + numTex(v[2] * v[2]) + "}} = \\sqrt{" + numTex(s2) + "} \\approx " + numTex(L, 3) }, { br: true },
      { tex: "\\Cv{\\mathbf u} = \\mathbf v / |\\mathbf v| \\approx " + vT(v.map(x => +(x / L).toFixed(3))) }, tr(",  길이 1", ",  length 1")]);
  }
  bindRange("i2a", "o2a", x => fx(x, 1), x => { v[0] = x; f.repaint(); upd(); });
  bindRange("i2b", "o2b", x => fx(x, 1), x => { v[1] = x; f.repaint(); upd(); });
  bindRange("i2c", "o2c", x => fx(x, 1), x => { v[2] = x; f.repaint(); upd(); });
  upd();
})();

/* ---------- §3 유도 띠 / derivation strip ---------- */
(function () {
  const A = [3, 1], B = [1, 2], opt = { xr: [-0.6, 3.7], yr: [-0.5, 2.7], hint: null };
  const base = (P, c) => { P.grid(1); P.axes({ ticks: 1, labels: false }); };
  fig2("d3a", HS, (P, c) => {
    base(P, c);
    P.seg(A, B, { color: c.ok, lw: 2.4, dash: [6, 4] }); P.label(V2.lerp(A, B, 0.5), "b − a", { color: c.ok, size: 12.5, dx: 4, dy: -6, bold: true });
    P.arrow([0, 0], A, { color: c.miss, lw: 2.8 }); P.label(A, "a", { color: c.miss, size: 15, bold: true, dx: 4, dy: 14 });
    P.arrow([0, 0], B, { color: c.fa, lw: 2.8 }); P.label(B, "b", { color: c.fa, size: 15, bold: true, dx: -14, dy: -6 });
    arc2(P, c, A, B, 30, c.vio, "θ");
  }, opt);
  fig2("d3b", HS, (P, c) => {
    base(P, c);
    P.arrow([0, 0], A, { color: c.miss, lw: 1.6, alpha: 0.4 }); P.arrow([0, 0], B, { color: c.fa, lw: 1.6, alpha: 0.4 });
    const M = [B[0], A[1]];
    P.seg(A, M, { color: c.muted, lw: 1.8, dash: [4, 3] }); P.seg(M, B, { color: c.muted, lw: 1.8, dash: [4, 3] });
    P.rightMark(M, [1, 0], [0, 1], 8);
    P.arrow(A, B, { color: c.ok, lw: 3 });
    P.label(V2.lerp(A, M, 0.5), "b₁ − a₁", { color: c.muted, size: 11.5, dx: -24, dy: -6 });
    P.label(V2.lerp(M, B, 0.5), "b₂ − a₂", { color: c.muted, size: 11.5, dx: 6, dy: 4 });
  }, opt);
  fig2("d3c", HS, (P, c) => {
    base(P, c);
    P.arrow([0, 0], A, { color: c.miss, lw: 2.8 }); P.label(A, "a", { color: c.miss, size: 15, bold: true, dx: 4, dy: 14 });
    P.arrow([0, 0], B, { color: c.fa, lw: 2.8 }); P.label(B, "b", { color: c.fa, size: 15, bold: true, dx: -14, dy: -6 });
    arc2(P, c, A, B, 34, c.vio, "45°");
    P.text(P.w - 8, 18, "a·b = 5", { color: c.ink, size: 13, align: "right", w: "600" });
  }, opt);
})();

/* ---------- §3 두 얼굴 / the two faces ---------- */
(function () {
  let A = [3, 1], B = [1, 2];
  const f = fig2("cv3", H2, (P, c) => {
    P.grid(1); P.axes({ ticks: 1, labels: t => t % 2 === 0 });
    P.seg(A, B, { color: c.ok, lw: 2, dash: [6, 4] });
    P.arrow([0, 0], A, { color: c.miss, lw: 3 }); P.point(A, { r: 5, fill: c.miss, ring: true }); P.label(A, "a", { color: c.miss, size: 15, bold: true, dx: 8, dy: 14 });
    P.arrow([0, 0], B, { color: c.fa, lw: 3 }); P.point(B, { r: 5, fill: c.fa, ring: true }); P.label(B, "b", { color: c.fa, size: 15, bold: true, dx: 8, dy: -8 });
    arc2(P, c, A, B, 34, c.vio, "θ");
  }, {
    xr: [-4, 4.5], yr: [-3, 4],
    pick: (x, y, f) => f.near([A, B], x, y),
    drag: (i, x, y) => { const p = [clamp(snap(x), -4, 4.5), clamp(snap(y), -3, 4)]; if (Math.hypot(p[0], p[1]) < 1e-9) return; if (i === 0) A = p; else B = p; upd(); }
  });
  function upd() {
    const d = V2.dot(A, B), la = V2.len(A), lb = V2.len(B), th = Math.acos(clamp(d / (la * lb), -1, 1)) * DEG6;
    readMix("r3", [{ tex: "\\Co{\\mathbf a}\\cdot\\Cr{\\mathbf b} = (\\Co{" + numTex(A[0]) + "})(\\Cr{" + numTex(B[0]) + "}) + (\\Co{" + numTex(A[1]) + "})(\\Cr{" + numTex(B[1]) + "}) = " + numTex(d, 2) }, { br: true },
      { tex: "\\Co{|\\mathbf a|}\\,\\Cr{|\\mathbf b|}\\cos\\Cv{\\theta} = " + numTex(la, 3) + "\\cdot " + numTex(lb, 3) + "\\cdot\\cos(" + numTex(th, 2) + "^\\circ) = " + numTex(la * lb * Math.cos(th / DEG6), 2) },
      tr("  ← 같은 수", "  ← the same number")]);
  }
  upd();
})();

/* ---------- §4 각과 orthogonality / angles and orthogonality ---------- */
(function () {
  let A = [3, 1], B = [-1, 3];
  const th = () => Math.acos(clamp(V2.dot(A, B) / (V2.len(A) * V2.len(B)), -1, 1)) * DEG6;
  const f = fig2("cv4", HH, (P, c) => {
    const u = V2.unit(A), w = V2.perp(u), R = 40;
    P.poly([V2.mul(w, R), V2.add(V2.mul(w, R), V2.mul(u, R)), V2.add(V2.mul(w, -R), V2.mul(u, R)), V2.mul(w, -R)], { fill: c.miss, alpha: 0.1 });
    P.grid(1); P.axes({ ticks: 1, labels: false });
    P.line([0, 0], w, { color: c.muted, lw: 1.6, dash: [6, 5] });
    P.arrow([0, 0], A, { color: c.miss, lw: 3 }); P.point(A, { r: 5, fill: c.miss, ring: true }); P.label(A, "a", { color: c.miss, size: 15, bold: true, dx: 8, dy: 14 });
    P.arrow([0, 0], B, { color: c.fa, lw: 3 }); P.point(B, { r: 5, fill: c.fa, ring: true }); P.label(B, "b", { color: c.fa, size: 15, bold: true, dx: 8, dy: -8 });
    arc2(P, c, A, B, 28, c.vio, "θ");
    P.text(10, 18, tr("연한 주황: a·b > 0", "light orange: a·b > 0"), { color: c.miss, size: 11.5 });
    P.text(10, 34, tr("점선: a·b = 0", "dashed: a·b = 0"), { color: c.muted, size: 11.5 });
  }, {
    xr: [-4, 4], yr: [-4, 4],
    pick: (x, y, f) => f.near([A, B], x, y),
    drag: (i, x, y) => { const p = [clamp(snap(x), -4, 4), clamp(snap(y), -4, 4)]; if (Math.hypot(p[0], p[1]) < 1e-9) return; if (i === 0) A = p; else B = p; g.repaint(); upd(); }
  });
  const g = fig("cv4g", HH, (ctx, w, h, c) => {
    const box = { l: 44, t: 26, w: w - 60, h: h - 70 };
    const { X, Y } = axes(ctx, c, box, [0, 180], [-1.1, 1.1], { xt: [[0, "0°"], [45, "45°"], [90, "90°"], [135, "135°"], [180, "180°"]], yt: [-1, 0, 1], xlabel: "θ", xit: true, title: "cos θ" });
    ctx.save(); ctx.fillStyle = c.miss; ctx.globalAlpha = 0.1; ctx.fillRect(X(0), Y(1.1), X(90) - X(0), Y(0) - Y(1.1)); ctx.restore();
    line(ctx, [[X(0), Y(0)], [X(180), Y(0)]], c.muted, 1);
    line(ctx, [[X(90), Y(1.1)], [X(90), Y(-1.1)]], c.muted, 1.2, [5, 4]);
    const pts = []; for (let k = 0; k <= 90; k++) pts.push([X(2 * k), Y(Math.cos(2 * k / DEG6))]); line(ctx, pts, c.vio, 2.4);
    const t = th(); dot(ctx, X(t), Y(Math.cos(t / DEG6)), 6, c.vio, c.bg);
    txt(ctx, fx(t, 1) + "°", X(t) + 8, Y(Math.cos(t / DEG6)) - 8, { color: c.vio, size: 12, w: "700", halo: c.bg });
    txt(ctx, tr("예각 (θ < 90°)", "acute (θ < 90°)"), X(45), Y(-0.6), { color: c.miss, size: 12, align: "center", w: "600" });
    txt(ctx, tr("둔각 (θ > 90°)", "obtuse (θ > 90°)"), X(135), Y(0.6), { color: c.muted, size: 12, align: "center", w: "600" });
  });
  function upd() {
    const d = V2.dot(A, B), t = th();
    const verdict = Math.abs(d) < 1e-9 ? tr("→ 수직", "→ perpendicular") : d > 0 ? tr("→ 양수: 예각", "→ positive: acute") : tr("→ 음수: 둔각", "→ negative: obtuse");
    readMix("r4", [{ tex: "\\Co{\\mathbf a}\\cdot\\Cr{\\mathbf b} = " + numTex(d, 2) + ",\\qquad \\Cv{\\theta} \\approx " + numTex(t, 1) + "^\\circ" }, "   ", verdict]);
  }
  upd();
})();

/* ---------- §5 유도 띠 / derivation strip ---------- */
(function () {
  const A = [3, 1], B = [1, 3], cs = 0.6, opt = { xr: [-0.5, 4.3], yr: [-0.5, 3.4], hint: null };
  const base = (P, c) => {
    P.grid(1); P.axes({ ticks: 1, labels: false });
    P.line([0, 0], A, { color: c.muted, lw: 1.2, dash: [3, 4] });
    P.arrow([0, 0], A, { color: c.miss, lw: 2.6 }); P.label(A, "a", { color: c.miss, size: 14, bold: true, dx: -6, dy: 16 });
    P.arrow([0, 0], B, { color: c.fa, lw: 2.6 }); P.label(B, "b", { color: c.fa, size: 14, bold: true, dx: -16, dy: -4 });
  };
  fig2("d5a", HS, (P, c) => {
    base(P, c); const q = V2.mul(A, 1.2);
    P.point(q, { r: 4.5, fill: c.ink }); P.label(q, "1.2 a", { color: c.ink, size: 12, dx: -4, dy: 16 });
    P.seg(q, B, { color: c.ok, lw: 2.2, dash: [5, 4] }); P.label(V2.lerp(q, B, 0.5), "e", { color: c.ok, size: 14, bold: true, dx: 6, dy: -2 });
  }, opt);
  fig2("d5b", HS, (P, c) => {
    base(P, c); const p = V2.mul(A, cs);
    P.arrow([0, 0], p, { color: c.vio, lw: 3.4 }); P.label(p, "p", { color: c.vio, size: 14, bold: true, dx: 2, dy: 16 });
    P.seg(p, B, { color: c.ok, lw: 2.6 }); P.label(V2.lerp(p, B, 0.5), "e", { color: c.ok, size: 14, bold: true, dx: 6, dy: 0 });
    P.rightMark(p, A, V2.sub(B, p), 9);
  }, opt);
  fig2("d5c", HS, (P, c) => {
    base(P, c); const p = V2.mul(A, cs), r = V2.len(V2.sub(B, p));
    P.circle(B, r, { color: c.muted, lw: 1.2, dash: [3, 3] });
    P.arrow([0, 0], p, { color: c.vio, lw: 3.4 }); P.label(p, "p = 0.6 a", { color: c.vio, size: 12.5, dx: 4, dy: 18 });
    P.seg(p, B, { color: c.ok, lw: 2.6 });
    P.rightMark(p, A, V2.sub(B, p), 9);
  }, opt);
})();

/* ---------- §5 projection ---------- */
(function () {
  let A = [3, 1], B = [1, 3], C = 1.2;
  const best = () => V2.dot(A, B) / V2.dot(A, A);
  const f = fig2("cv5", H2, (P, c) => {
    P.grid(1); P.axes({ ticks: 1, labels: t => t % 2 === 0 });
    const cb = best(), p = V2.mul(A, cb), e = V2.sub(B, p), q = V2.mul(A, C);
    P.line([0, 0], A, { color: c.muted, lw: 1.3, dash: [3, 4] });
    if (V2.len(e) > 1e-6) P.circle(B, V2.len(e), { color: c.muted, lw: 1, dash: [3, 3] });
    P.seg(q, B, { color: c.ok, lw: 1.6, dash: [5, 4] });
    P.arrow([0, 0], A, { color: c.miss, lw: 2.8 }); P.point(A, { r: 5, fill: c.miss, ring: true }); P.label(A, "a", { color: c.miss, size: 15, bold: true, dx: 8, dy: 16 });
    P.arrow([0, 0], B, { color: c.fa, lw: 2.8 }); P.point(B, { r: 5, fill: c.fa, ring: true }); P.label(B, "b", { color: c.fa, size: 15, bold: true, dx: 8, dy: -8 });
    if (V2.len(p) > 1e-6) P.arrow([0, 0], p, { color: c.vio, lw: 3.6, alpha: 0.95 });
    P.label(p, "p", { color: c.vio, size: 15, bold: true, dx: -4, dy: 20 });
    if (V2.len(e) > 1e-6) { P.seg(p, B, { color: c.ok, lw: 2.8 }); P.rightMark(p, A, e, 9); P.label(V2.lerp(p, B, 0.55), "e", { color: c.ok, size: 15, bold: true, dx: 8, dy: 0 }); }
    P.point(q, { r: 5, fill: c.ink }); P.label(q, "c a", { color: c.ink, size: 12.5, dx: 8, dy: 18 });
  }, {
    xr: [-3, 5], yr: [-2, 4.5],
    pick: (x, y, f) => f.near([A, B], x, y),
    drag: (i, x, y) => { const p = [clamp(snap(x), -3, 5), clamp(snap(y), -2, 4.5)]; if (i === 0 && Math.hypot(p[0], p[1]) < 1e-9) return; if (i === 0) A = p; else B = p; upd(); }
  });
  function upd() {
    const ab = V2.dot(A, B), aa = V2.dot(A, A), cb = ab / aa, p = V2.mul(A, cb), e = V2.sub(B, p), ce = V2.len(V2.sub(B, V2.mul(A, C)));
    readMix("r5", [{ tex: "c^{*} = \\frac{\\Co{\\mathbf a}\\cdot\\Cr{\\mathbf b}}{\\Co{\\mathbf a}\\cdot\\Co{\\mathbf a}} = \\frac{" + numTex(ab) + "}{" + numTex(aa) + "} = " + Q.of(+(cb).toFixed(6)).tex() + ",\\quad \\Cv{\\mathbf p} = " + qT(p.map(x => +x.toFixed(6))) + ",\\quad \\Cg{\\mathbf e} = " + qT(e.map(x => +x.toFixed(6))) + ",\\quad \\Co{\\mathbf a}\\cdot\\Cg{\\mathbf e} = " + numTex(V2.dot(A, e), 3) }, { br: true },
      tr("거리 |e| ≈ " + fx(V2.len(e), 3) + "; 지금의 c = " + fx(C, 2) + "이면 |b − c a| ≈ " + fx(ce, 3) + (ce - V2.len(e) < 1e-3 ? " (가장 짧음)" : " (더 김)"), "Distance |e| ≈ " + fx(V2.len(e), 3) + "; with the current c = " + fx(C, 2) + ", |b − c a| ≈ " + fx(ce, 3) + (ce - V2.len(e) < 1e-3 ? " (the shortest)" : " (longer)"))]);
  }
  bindRange("i5c", "o5c", v => fx(v, 2), v => { C = v; f.repaint(); upd(); });
  document.getElementById("b5c").addEventListener("click", () => { C = best(); setVal("i5c", C); setOut("o5c", C); f.repaint(); upd(); });
  upd();
})();

/* ---------- §6 normal과 평면 / normals and planes ---------- */
(function () {
  const P0 = [1, 2, 1];
  let n = [2, -1, 3], s = 1, t = 0.5;
  const f = fig3("cv6", H3, (S, c) => {
    axes3(S, 3.4);
    if (V3.len(n) < 1e-9) return;
    const [a, b] = planeBasis(n), X = V3.add(P0, V3.add(V3.mul(a, s), V3.mul(b, t))), u = V3.unit(n);
    S.plane(P0, n, 2.25, { color: c.sig, alpha: 0.22, n: 8 });
    S.arrow(P0, V3.add(P0, V3.mul(u, 1.6)), { color: c.sig, lw: 3, bias: 0.05 }); S.label(V3.add(P0, V3.mul(u, 1.6)), "n", { color: c.sig, size: 15, bold: true });
    const d = V3.sub(X, P0);
    if (V3.len(d) > 1e-6) { S.arrow(P0, X, { color: c.ok, lw: 2.8, bias: 0.04 }); rightMark3(S, c, P0, u, V3.unit(d), 0.3, c.muted); }
    S.point(P0, { r: 5.5, fill: c.ink }); S.label(P0, "P₀", { color: c.ink, size: 13, dx: 8, dy: 16 });
    S.point(X, { r: 5.5, fill: c.ink }); S.label(X, "X", { color: c.ink, size: 13, dx: 8, dy: -10 });
  }, { az: 35, el: 22, range: 2.7, center: [1, 1.8, 1.1] });
  function upd() {
    if (V3.len(n) < 1e-9) { readMix("r6", [tr("n = 0이면 방향이 없어 평면이 정해지지 않습니다. component 하나를 0이 아니게 바꾸세요.", "With n = 0 there is no direction and no plane; make one component nonzero.")]); return; }
    const [a, b] = planeBasis(n), X = V3.add(P0, V3.add(V3.mul(a, s), V3.mul(b, t))), dd = V3.dot(n, P0);
    readMix("r6", [{ tex: eqLhs(n, ["x", "y", "z"]) + " = " + numTex(dd) }, "   ", tr("(coefficient = n)", "(coefficients = n)"), { br: true },
      { tex: "\\Cb{\\mathbf n}\\cdot(X - P_0) = " + vT(n) + "\\cdot" + vT(V3.sub(X, P0).map(x => +x.toFixed(2))) + " = " + numTex(V3.dot(n, V3.sub(X, P0)), 3) }]);
  }
  bindRange("i6a", "o6a", x => fx(x, 0), x => { n[0] = x; f.repaint(); upd(); });
  bindRange("i6b", "o6b", x => fx(x, 0), x => { n[1] = x; f.repaint(); upd(); });
  bindRange("i6c", "o6c", x => fx(x, 0), x => { n[2] = x; f.repaint(); upd(); });
  bindRange("i6s", "o6s", x => fx(x, 2), x => { s = x; f.repaint(); upd(); });
  bindRange("i6t", "o6t", x => fx(x, 2), x => { t = x; f.repaint(); upd(); });
  upd();
})();

/* ---------- §7 cross product ---------- */
(function () {
  const A = [2, 1, 0];
  let B = [0, 1, 2], order = "ab";
  const f = fig3("cv7", H3, (S, c) => {
    axes3(S, 3.2);
    const X = order === "ab" ? V3.cross(A, B) : V3.cross(B, A), L = V3.len(X);
    S.poly([[0, 0, 0], A, V3.add(A, B), B], { fill: c.sig, alpha: 0.2, stroke: c.sig, lw: 1, shade: false });
    S.arrow([0, 0, 0], A, { color: c.miss, lw: 3 }); S.label(A, "a", { color: c.miss, size: 15, bold: true });
    if (V3.len(B) > 1e-9) { S.arrow([0, 0, 0], B, { color: c.fa, lw: 3 }); S.label(B, "b", { color: c.fa, size: 15, bold: true }); }
    if (L > 1e-9) {
      const sc = Math.min(1, 3 / L), tip = V3.mul(X, sc);
      S.arrow([0, 0, 0], tip, { color: c.vio, lw: 3.4, bias: 0.05 }); S.label(tip, order === "ab" ? "a × b" : "b × a", { color: c.vio, size: 14, bold: true });
      rightMark3(S, c, [0, 0, 0], V3.unit(X), V3.unit(A), 0.28, c.muted);
      if (V3.len(B) > 1e-9) rightMark3(S, c, [0, 0, 0], V3.unit(X), V3.unit(B), 0.28, c.muted);
      if (sc < 0.999) S.text2d(10, 18, tr("보라 화살표는 길이를 줄여 그림 (" + fx(sc, 2) + "배)", "violet arrow drawn shortened (× " + fx(sc, 2) + ")"), { color: c.vio, size: 11.5 });
    }
  }, { az: 0, el: 28, range: 3.4, center: [0.6, 0.2, 1.1] });
  function upd() {
    const X = order === "ab" ? V3.cross(A, B) : V3.cross(B, A), L = V3.len(X), name = order === "ab" ? "\\Co{\\mathbf a}\\times\\Cr{\\mathbf b}" : "\\Cr{\\mathbf b}\\times\\Co{\\mathbf a}";
    readMix("r7", [{ tex: name + " = " + vT(X) + ",\\qquad |" + name + "| = " + numTex(L, 3) }, "  ", tr("= 평행사변형 넓이", "= the parallelogram's area"), { br: true },
      { tex: "\\Co{\\mathbf a}\\cdot(" + name + ") = " + numTex(V3.dot(A, X), 3) + ",\\quad \\Cr{\\mathbf b}\\cdot(" + name + ") = " + numTex(V3.dot(B, X), 3) }, L < 1e-9 ? tr("  (a와 b가 나란해 넓이 0)", "  (a and b are parallel, area 0)") : ""]);
  }
  bindSeg("i7s", v => { order = v; f.repaint(); upd(); });
  bindRange("i7a", "o7a", x => fx(x, 1), x => { B[0] = x; f.repaint(); upd(); });
  bindRange("i7b", "o7b", x => fx(x, 1), x => { B[1] = x; f.repaint(); upd(); });
  bindRange("i7c", "o7c", x => fx(x, 1), x => { B[2] = x; f.repaint(); upd(); });
  upd();
})();

/* ---------- §8 유도 띠: 점에서 평면까지 (3D, 같이 돌기) / derivation strip: point to plane (3D, linked) ---------- */
(function () {
  const n = [1, 2, 2], B = [2, 4, 4], P0 = [2, 0, 2], F = [2 / 3, 4 / 3, 4 / 3];
  const w = V3.sub(B, P0), k = V3.dot(n, w) / V3.dot(n, n), Z = V3.add(P0, V3.mul(n, k)), u = V3.unit(n);
  const base = (S, c) => {
    S.axes({ x: [-0.5, 3.5], y: [-0.5, 4.5], z: [-0.5, 4.8], ticks: 0, labels: false });
    S.plane(F, n, 2.5, { color: c.sig, alpha: 0.24, n: 8 });
    S.point(P0, { r: 5, fill: c.ink }); S.label(P0, "P₀", { color: c.ink, size: 13, dx: -22, dy: 14 });
    S.point(B, { r: 5.5, fill: c.fa }); S.label(B, "B", { color: c.fa, size: 14, w: "700" });
  };
  const Pn = [-2 / 3, 8 / 3, 2 / 3];  // n을 그릴 평면 위의 다른 점 (P₀의 맞은편) / another point of the plane to draw n at (opposite P₀)
  const figs = ["d8a", "d8b", "d8c"].map((id, s) => fig3(id, HS, (S, c) => {
    base(S, c);
    if (s < 2) { S.arrow(P0, B, { color: c.fa, lw: 2.8, bias: 0.04 }); S.label(V3.lerp(P0, B, 0.62), "w", { color: c.fa, size: 14, bold: true, dx: 2, dy: 16 }); }
    if (s === 1) {
      S.arrow(Pn, V3.add(Pn, V3.mul(u, 1.4)), { color: c.sig, lw: 2.6, bias: 0.05 }); S.label(V3.add(Pn, V3.mul(u, 1.4)), "n", { color: c.sig, size: 14, bold: true });
      S.seg(P0, Z, { color: c.vio, lw: 3.4, bias: 0.06 }); S.seg(Z, B, { color: c.muted, lw: 1.4, dash: [4, 4] });
      S.label(V3.lerp(P0, Z, 0.55), "D = 4", { color: c.vio, size: 13, w: "700", dx: -58, dy: 0 });
    }
    if (s === 2) {
      S.seg(F, B, { color: c.vio, lw: 3.4, bias: 0.06 }); S.point(F, { r: 5, fill: c.vio });
      S.label(F, "F", { color: c.vio, size: 13, w: "700", dx: -16, dy: 14 }); S.label(V3.lerp(F, B, 0.5), "D = 4", { color: c.vio, size: 13, w: "700" });
      rightMark3(S, c, F, u, V3.unit(V3.sub(P0, F)), 0.35, c.muted);
    }
  }, { az: 0, el: 12, range: 3.7, center: [1, 2, 2.4], hint: s === 0 }));
  link3(figs);
})();

/* ---------- §8 일 / work ---------- */
(function () {
  const D = { flat: [5, 0], slope: [4, 3] };
  let mode = "flat", F = [6, 8];
  const f = fig2("cv8", H2, (P, c) => {
    const d = D[mode], u = V2.unit(d), w = V2.perp(u);
    P.grid(1); P.axes({ ticks: 1, labels: t => t % 2 === 0 });
    P.line([0, 0], d, { color: c.ink, lw: 2.2, alpha: 0.55 });
    P.poly([V2.add(V2.mul(u, -0.5), [0, 0]), V2.mul(u, 0.5), V2.add(V2.mul(u, 0.5), V2.mul(w, 0.9)), V2.add(V2.mul(u, -0.5), V2.mul(w, 0.9))], { fill: c.muted, alpha: 0.35, stroke: c.muted, lw: 1.2 });
    const off = V2.mul(w, -0.8);  // 변위는 바닥 아래에 따로 (힘과 단위가 다름) / the displacement drawn below the floor (different units from force)
    P.arrow(off, V2.add(off, d), { color: c.ink, lw: 2.4, dash: [7, 4] }); P.label(V2.add(off, d), tr("d (m)", "d (m)"), { color: c.ink, size: 13, bold: true, dx: 6, dy: 14 });
    const pr = V2.mul(u, V2.dot(F, u));
    P.seg(pr, F, { color: c.ok, lw: 2, dash: [6, 4] });
    P.label(V2.lerp(pr, F, 0.5), "F⊥", { color: c.ok, size: 13, w: "700", dx: 8, dy: 4 });
    if (V2.len(pr) > 1e-6) { P.arrow([0, 0], pr, { color: c.vio, lw: 4, alpha: 0.95 }); P.rightMark(pr, u, V2.sub(F, pr), 8); P.label(pr, "F∥", { color: c.vio, size: 13, w: "700", dx: 6, dy: -10 }); }
    P.arrow([0, 0], F, { color: c.fa, lw: 3 }); P.point(F, { r: 5.5, fill: c.fa, ring: true }); P.label(F, "F (N)", { color: c.fa, size: 14, bold: true, dx: 8, dy: -6 });
    arc2(P, c, d, F, 30, c.vio, "α");
  }, {
    xr: [-2, 7], yr: [-2, 8.5],
    pick: (x, y, f) => f.near([F], x, y),
    drag: (i, x, y) => { const p = [clamp(snap(x), -2, 7), clamp(snap(y), -2, 8.5)]; if (Math.hypot(p[0], p[1]) < 1e-9) return; F = p; upd(); }
  });
  function upd() {
    const d = D[mode], W = V2.dot(F, d), al = Math.acos(clamp(W / (V2.len(F) * V2.len(d)), -1, 1)) * DEG6;
    readMix("r8", [{ tex: "W = \\Cr{\\mathbf F}\\cdot\\mathbf d = " + vT(F) + "\\cdot" + vT(d) + " = " + numTex(W, 2) + "\\ \\text{J}" }, { br: true },
      { tex: "|\\Cr{\\mathbf F}|\\,|\\mathbf d|\\cos\\alpha = " + numTex(V2.len(F), 3) + "\\cdot " + numTex(V2.len(d), 2) + "\\cdot\\cos(" + numTex(al, 2) + "^\\circ) = " + numTex(V2.len(F) * V2.len(d) * Math.cos(al / DEG6), 2) },
      Math.abs(W) < 1e-9 ? tr("  F ⟂ d: 일 0", "  F ⟂ d: no work") : W < 0 ? tr("  음수: 움직임을 거스르는 힘", "  negative: the force opposes the motion") : ""]);
  }
  bindSeg("i8s", v => { mode = v; f.repaint(); upd(); });
  upd();
})();
