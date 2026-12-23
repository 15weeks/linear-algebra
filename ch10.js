/* 10장 orthogonality와 Gram–Schmidt: 그림 code (la.js, la3d.js, la2d.js 다음에 읽는다)
   Chapter 10, Orthogonality and Gram–Schmidt: figure code (loaded after la.js, la3d.js and la2d.js)
   색 약속 / colour code: 1번째 basis vector = 주황 (c.miss), 2번째 = 초록 (c.ok), 3번째 = 파랑 (c.sig), b = 빨강 (c.fa), 그림자·오차·새 orthogonal vector = 보라 (c.vio) */
"use strict";

const H2 = w => Math.round(Math.min(460, Math.max(300, w * 0.6)));    // 평면 그림 높이 / plane-figure height
const H3 = w => Math.round(Math.min(470, Math.max(300, w * 0.64)));   // 3D 그림 높이 / 3D figure height
const HS = w => Math.round(Math.min(230, Math.max(180, w * 0.86)));   // 유도 띠 그림 높이 / derivation-strip picture height
const snap = (v, st = 0.5) => Math.round(v / st) * st;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// 반올림했으면 ≈, 아니면 = / '≈' when the shown value is rounded, '=' otherwise
const isRound = (v, d) => Math.abs(v * 10 ** d - Math.round(v * 10 ** d)) < 1e-6;
const eqs = (v, d) => (isRound(v, d) ? " = " : " \\approx ");
const eqT = (v, d) => (isRound(v, d) ? " = " : " ≈ ");
const eqsM = (M, d) => (M.flat().every(v => isRound(v, d)) ? " = " : " \\approx ");
const ptS = (p, d = 2) => "(" + p.map(v => fx(v, d)).join(", ") + ")";
const setOut = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = fx(v, 2); };
const O3 = [0, 0, 0];
/* 그림자 (projection) / shadows (projections) */
const proj2 = (b, u) => V2.mul(u, V2.dot(b, u) / V2.dot(u, u));
const proj3 = (b, u) => V3.mul(u, V3.dot(b, u) / V3.dot(u, u));
/* vector를 KaTeX 괄호 꼴로 (분수) / a vector as KaTeX parentheses (fractions) */
const qv = v => "(" + v.map(x => Q.of(x).tex()).join(",\\ ") + ")";
/* 3D 직각 표시 / 3D right-angle mark at q between directions u and v */
function mark3(S, c, q, u, v, s = 0.25, color) {
  const a = V3.unit(u), b = V3.unit(v);
  S.curve([V3.add(q, V3.mul(a, s)), V3.add(V3.add(q, V3.mul(a, s)), V3.mul(b, s)), V3.add(q, V3.mul(b, s))], { color: color || c.muted, lw: 1.4, bias: 0.06 });
}
/* 원점을 지나는 평면 조각 (중심 ctr) / a patch of a plane through the origin (centred at ctr) */
function wPlane(S, c, n, ctr, half, o = {}) {
  S.plane(ctr, n, half, { color: o.color || c.muted, alpha: o.alpha ?? 0.16, n: 8, edgeColor: o.edge || o.color || c.muted });
}
const vlab = (S, p, s, color, o = {}) => S.label(p, s, { color, bold: true, size: o.size || 14, dx: o.dx ?? 6, dy: o.dy ?? -6 });

/* ---------- §1 Cauchy–Schwarz ---------- */
(function () {
  let U = [3, 1], W = [1, 2];
  const f = fig2("cv1", H2, (P, c) => {
    P.grid(1); P.axes({ ticks: 1, labels: t => t % 2 === 0 });
    P.line([0, 0], U, { color: c.miss, lw: 1, dash: [5, 6], alpha: 0.55 });
    const s = proj2(W, U), d = V2.sub(W, s);
    const au = Math.atan2(U[1], U[0]); let da = Math.atan2(W[1], W[0]) - au;
    while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
    P.curve(t => [0.55 * Math.cos(t), 0.55 * Math.sin(t)], au, au + da, { color: c.muted, lw: 1.4 });
    P.label([0.85 * Math.cos(au + da / 2), 0.85 * Math.sin(au + da / 2)], "θ", { color: c.muted, size: 13, dx: -4, dy: 5, it: true });
    if (V2.len(d) > 0.05) { P.seg(W, s, { color: c.muted, lw: 1.3, dash: [4, 4] }); if (V2.len(s) > 0.25) P.rightMark(s, V2.mul(s, -1), d, 9); }
    if (V2.len(s) > 0.02) P.arrow([0, 0], s, { color: c.vio, lw: 5.5, head: 13, alpha: 0.7 });
    P.arrow([0, 0], U, { color: c.miss, lw: 2.8 }); P.arrow([0, 0], W, { color: c.ok, lw: 2.8 });
    P.point(U, { r: 5, fill: c.miss, ring: true }); P.point(W, { r: 5, fill: c.ok, ring: true });
    P.label(U, "u", { color: c.miss, bold: true, size: 15, dx: 10, dy: 5 }); P.label(W, "v", { color: c.ok, bold: true, size: 15, dx: 10, dy: -4 });
    if (V2.len(s) > 0.6) P.label(V2.mul(s, 0.55), tr("그림자", "shadow"), { color: c.vio, size: 12, dx: 4, dy: 18 });
  }, {
    xr: [-3, 5], yr: [-2.5, 4.5],
    pick: (x, y, f) => f.near([U, W], x, y),
    drag: (i, x, y) => { const p = [clamp(snap(x), -3, 5), clamp(snap(y), -2.5, 4.5)]; if (Math.hypot(p[0], p[1]) < 0.4) return; if (i === 0) U = p; else W = p; upd(); }
  });
  function upd() {
    const d = V2.dot(U, W), lu = V2.len(U), lw = V2.len(W), pr = lu * lw, cs = d / pr, ang = Math.acos(clamp(cs, -1, 1)) / DEG;
    const parts = [
      { tex: "\\Co{\\mathbf u}\\cdot\\Cg{\\mathbf v} = " + numTex(d) + ",\\qquad |\\Co{\\mathbf u}|" + eqs(lu, 3) + numTex(lu, 3) + ",\\ \\ |\\Cg{\\mathbf v}|" + eqs(lw, 3) + numTex(lw, 3) + ",\\ \\ |\\Co{\\mathbf u}|\\,|\\Cg{\\mathbf v}|" + eqs(pr, 3) + numTex(pr, 3) }, { br: true },
      { tex: "|\\mathbf u\\cdot\\mathbf v|" + eqs(Math.abs(d), 3) + numTex(Math.abs(d), 3) + " \\le " + numTex(pr, 3) + ",\\qquad \\cos\\theta" + eqs(cs, 4) + numTex(cs, 4) + ",\\ \\ \\theta" + eqs(ang, 2) + numTex(ang, 2) + "^\\circ" }, { br: true }];
    if (Math.abs(Math.abs(d) - pr) < 1e-9) parts.push(tr("두 vector가 평행: 등호가 성립합니다.", "The vectors are parallel: equality holds."));
    else if (Math.abs(d) < 1e-9) parts.push(tr("orthogonal: 그림자가 0이고 dot product도 0.", "Orthogonal: the shadow and the dot product are both 0."));
    else parts.push(tr("그림자 길이" + eqT(Math.abs(d) / lu, 3) + fx(Math.abs(d) / lu, 3) + " < |v|" + eqT(lw, 3) + fx(lw, 3) + ": 부등식이 성립합니다.", "Shadow length" + eqT(Math.abs(d) / lu, 3) + fx(Math.abs(d) / lu, 3) + " < |v|" + eqT(lw, 3) + fx(lw, 3) + ": the inequality holds."));
    readMix("r1", parts);
  }
  upd();
})();

/* ---------- §1 유도 띠: 그림자 → 넓이 → 큰 직사각형 / derivation strip: shadow → area → bigger rectangle ---------- */
(function () {
  const lu = Math.sqrt(10), lv = Math.sqrt(5), sh = lv * Math.SQRT1_2, Uh = [lu, 0], Vh = [sh, sh];
  const base = (P, c, faint) => {
    P.grid(1, { alpha: 0.5 });
    P.arrow([0, 0], Uh, { color: c.miss, lw: 2.6, alpha: faint ? 0.5 : 1 }); P.arrow([0, 0], Vh, { color: c.ok, lw: 2.6, alpha: faint ? 0.5 : 1 });
    P.label(Uh, "u", { color: c.miss, bold: true, size: 14, dx: 4, dy: -8 }); P.label(Vh, "v", { color: c.ok, bold: true, size: 14, dx: 6, dy: -4 });
  };
  const opt = { xr: [-0.5, 3.9], yr: [-2.6, 2.0], hint: null };
  fig2("d1a", HS, (P, c) => {
    base(P, c, false);
    P.seg(Vh, [sh, 0], { color: c.muted, lw: 1.3, dash: [4, 4] }); P.rightMark([sh, 0], [-1, 0], [0, 1], 8);
    P.curve(t => [0.5 * Math.cos(t), 0.5 * Math.sin(t)], 0, Math.PI / 4, { color: c.muted, lw: 1.3 });
    P.label([0.62, 0.22], "θ", { color: c.muted, size: 12, it: true, dx: 0, dy: 4 });
    P.arrow([0, 0], [sh, 0], { color: c.vio, lw: 5, head: 11, alpha: 0.8 });
    P.label([sh / 2, 0], "|v| cos θ", { color: c.vio, size: 12, dx: -26, dy: 18 });
  }, opt);
  fig2("d1b", HS, (P, c) => {
    base(P, c, true);
    P.poly([[0, 0], [lu, 0], [lu, -sh], [0, -sh]], { fill: c.vio, alpha: 0.25, stroke: c.vio, lw: 1.5 });
    P.seg([0, 0], [0, -sh], { color: c.vio, lw: 4 });
    P.label([lu / 2, -sh / 2], "u·v = 5", { color: c.vio, size: 13, dx: -22, dy: 5, w: "700" });
    P.label([0, -sh / 2], "|v| cos θ", { color: c.vio, size: 11.5, dx: 6, dy: 22 });
  }, opt);
  fig2("d1c", HS, (P, c) => {
    base(P, c, true);
    P.poly([[0, 0], [lu, 0], [lu, -lv], [0, -lv]], { stroke: c.ink, lw: 1.5, dash: [6, 4] });
    P.poly([[0, 0], [lu, 0], [lu, -sh], [0, -sh]], { fill: c.vio, alpha: 0.25, stroke: c.vio, lw: 1.5 });
    P.seg([0, 0], [0, -lv], { color: c.ok, lw: 3 });
    P.label([lu / 2, -lv], "|u||v| ≈ 7.07", { color: c.ink, size: 12, dx: -40, dy: -6 });
    P.label([lu / 2, -sh / 2], "5", { color: c.vio, size: 13, dx: -4, dy: 5, w: "700" });
  }, opt);
})();

/* ---------- §2 orthogonal basis의 좌표 / coordinates in an orthogonal basis ---------- */
(function () {
  let mode = "orth", U1 = [2, 1], U2s = [1, 2], B = [3, 4];
  const U2 = () => (mode === "orth" ? V2.perp(U1) : U2s);
  const f = fig2("cv2", H2, (P, c) => {
    const u1 = U1, u2 = U2(), s1 = proj2(B, u1), s2 = proj2(B, u2);
    P.grid(1); P.axes({ ticks: 1, labels: t => t % 2 === 0 });
    P.line([0, 0], u1, { color: c.miss, lw: 1, dash: [5, 6], alpha: 0.5 }); P.line([0, 0], u2, { color: c.ok, lw: 1, dash: [5, 6], alpha: 0.5 });
    P.seg(B, s1, { color: c.miss, lw: 1.2, dash: [3, 4] }); P.seg(B, s2, { color: c.ok, lw: 1.2, dash: [3, 4] });
    if (mode === "slant") {
      const det = V2.cross(u1, u2);
      if (Math.abs(det) > 1e-9) {
        const c1 = V2.cross(B, u2) / det, c2 = V2.cross(u1, B) / det;
        P.poly([[0, 0], V2.mul(u1, c1), B, V2.mul(u2, c2)], { stroke: c.muted, lw: 1.4, dash: [7, 4], fill: c.muted, alpha: 0.08 });
      }
      const sum = V2.add(s1, s2);
      P.seg(sum, B, { color: c.muted, lw: 1.6, dash: [5, 4] }); P.point(sum, { r: 5.5, fill: c.ink }); P.label(sum, tr("그림자의 합", "sum of shadows"), { color: c.ink, size: 12, dx: 9, dy: 15 });
    } else if (V2.len(u1) > 0.3) P.rightMark([0, 0], u1, u2, 9);
    P.arrow([0, 0], s1, { color: c.miss, lw: 6, head: 13, alpha: 0.45 }); P.arrow([0, 0], s2, { color: c.ok, lw: 6, head: 13, alpha: 0.45 });
    P.arrow([0, 0], u1, { color: c.miss, lw: 2.6 }); P.arrow([0, 0], u2, { color: c.ok, lw: 2.6 });
    P.arrow([0, 0], B, { color: c.fa, lw: 2.6 });
    P.point(u1, { r: 5, fill: c.miss, ring: true }); P.point(B, { r: 5, fill: c.fa, ring: true });
    if (mode === "slant") P.point(u2, { r: 5, fill: c.ok, ring: true });
    P.label(u1, "u₁", { color: c.miss, bold: true, size: 14, dx: 8, dy: 12 }); P.label(u2, "u₂", { color: c.ok, bold: true, size: 14, dx: -26, dy: -6 });
    P.label(B, "b", { color: c.fa, bold: true, size: 15, dx: 9, dy: -5 });
  }, {
    xr: [-3.5, 6.5], yr: [-2, 6],
    pick: (x, y, f) => f.near(mode === "orth" ? [U1, B] : [U1, B, U2s], x, y),
    drag: (i, x, y) => {
      const p = [clamp(snap(x), -3.5, 6.5), clamp(snap(y), -2, 6)]; if (Math.hypot(p[0], p[1]) < 0.4) return;
      if (i === 0) U1 = p; else if (i === 1) B = p; else U2s = p; upd();
    }
  });
  function upd() {
    const u1 = U1, u2 = U2(), d1 = Q.of(V2.dot(B, u1)), n1 = Q.of(V2.dot(u1, u1)), d2 = Q.of(V2.dot(B, u2)), n2 = Q.of(V2.dot(u2, u2));
    const c1 = d1.div(n1), c2 = d2.div(n2);
    const parts = [{ tex: "c_1 = \\frac{\\Cr{\\mathbf b}\\cdot\\Co{\\mathbf u_1}}{\\Co{\\mathbf u_1}\\cdot\\Co{\\mathbf u_1}} = \\frac{" + d1.tex() + "}{" + n1.tex() + "} = " + c1.tex() + ",\\qquad c_2 = \\frac{\\Cr{\\mathbf b}\\cdot\\Cg{\\mathbf u_2}}{\\Cg{\\mathbf u_2}\\cdot\\Cg{\\mathbf u_2}} = \\frac{" + d2.tex() + "}{" + n2.tex() + "} = " + c2.tex() }, { br: true }];
    const sum = V2.add(V2.mul(u1, +c1), V2.mul(u2, +c2));
    const lin = (k1, k2) => k1.tex() + "\\,\\Co{\\mathbf u_1} " + (k2.n < 0 ? "- " + k2.neg().tex() : "+ " + k2.tex()) + "\\,\\Cg{\\mathbf u_2}";
    if (mode === "orth") parts.push({ tex: lin(c1, c2) + " = " + qv(sum) + " = \\Cr{\\mathbf b}" }, tr("  orthogonal이라서 그림자를 더하면 바로 b.", "  Orthogonal, so the shadows add up to b."));
    else {
      const det = Q.of(V2.cross(u1, u2));
      parts.push(tr("그림자의 합 ", "Sum of the shadows "), { tex: qv(sum) }, tr(" ≠ b. ", " ≠ b. "));
      if (!det.zero) parts.push(tr("연립방정식으로 구한 진짜 좌표: ", "True coordinates from the system: "), { tex: "(" + Q.of(V2.cross(B, u2)).div(det).tex() + ",\\ " + Q.of(V2.cross(u1, B)).div(det).tex() + ")" });
      else parts.push(tr("두 vector가 평행해 basis가 아닙니다.", "The two vectors are parallel, so they are not a basis."));
    }
    readMix("r2", parts);
  }
  bindSeg("i2s", v => { mode = v; f.repaint(); upd(); });
  upd();
})();

/* ---------- §3 평면 위로 projection / projection onto a plane ---------- */
const W_U1 = [1, 1, 0], W_U2 = [1, -1, 1];
function projParts(B) { const p1 = proj3(B, W_U1), p2 = proj3(B, W_U2), p = V3.add(p1, p2); return { p1, p2, p, e: V3.sub(B, p) }; }
function drawProjScene(S, c, B, stage) {
  const { p1, p2, p, e } = projParts(B), n = V3.cross(W_U1, W_U2);
  S.axes({ x: [-1.2, 4.6], y: [-2.4, 2.4], z: [-1, 4.6], ticks: 0, labels: false });
  wPlane(S, c, n, V3.mul(V3.add(p, [0.6, 0, 0.3]), 0.5), Math.max(2.5, V3.len(p) * 0.5 + 1.3));
  if (stage >= 2) {
    S.seg(B, p1, { color: c.miss, lw: 1.1, dash: [3, 4] }); S.seg(B, p2, { color: c.ok, lw: 1.1, dash: [3, 4] });
    S.arrow(O3, p1, { color: c.miss, lw: 2.4, alpha: 0.85 }); S.arrow(O3, p2, { color: c.ok, lw: 2.4, alpha: 0.85 });
    vlab(S, p1, "p₁", c.miss, { size: 13, dx: 6, dy: 14 }); vlab(S, p2, "p₂", c.ok, { size: 13, dx: -24, dy: 12 });
  }
  if (stage >= 3) {
    S.seg(p1, p, { color: c.ok, lw: 1.3, dash: [5, 4] }); S.seg(p2, p, { color: c.miss, lw: 1.3, dash: [5, 4] });
    S.arrow(O3, p, { color: c.vio, lw: 3.4 }); vlab(S, p, "p", c.vio, { dx: 8, dy: 14 });
    if (V3.len(e) > 0.05) { S.seg(p, B, { color: c.vio, lw: 2.4, dash: [6, 4], bias: 0.05 }); mark3(S, c, p, e, W_U1, 0.3); vlab(S, V3.lerp(p, B, 0.5), "e", c.vio, { dx: 8, dy: 0 }); }
  }
  S.arrow(O3, W_U1, { color: c.miss, lw: 3.2 }); S.arrow(O3, W_U2, { color: c.ok, lw: 3.2 });
  vlab(S, W_U1, "u₁", c.miss, { dx: 6, dy: 14 }); vlab(S, W_U2, "u₂", c.ok, { dx: -22, dy: -4 });
  S.arrow(O3, B, { color: c.fa, lw: 3 }); vlab(S, B, "b", c.fa, { dx: 8, dy: -4 });
}
(function () {
  let B = [3, 1, 4];
  const f = fig3("cv3", H3, (S, c) => drawProjScene(S, c, B, 3), { az: -147, el: 40, range: 4.1, center: [1.6, 0.2, 1.6] });
  function upd() {
    const { p1, p2, p, e } = projParts(B), d1 = Q.of(V3.dot(B, W_U1)), d2 = Q.of(V3.dot(B, W_U2));
    readMix("r3", [
      { tex: "\\Co{\\mathbf p_1} = \\tfrac{" + d1.tex() + "}{2}\\Co{\\mathbf u_1} = " + qv(p1) + ",\\quad \\Cg{\\mathbf p_2} = \\tfrac{" + d2.tex() + "}{3}\\Cg{\\mathbf u_2} = " + qv(p2) }, { br: true },
      { tex: "\\Cv{\\mathbf p} = " + qv(p) + ",\\quad \\Cv{\\mathbf e} = \\mathbf b - \\mathbf p = " + qv(e) + ",\\quad |\\mathbf e|" + eqs(V3.len(e), 3) + numTex(V3.len(e), 3) }, { br: true },
      { tex: "\\mathbf e\\cdot\\mathbf u_1 = " + numTex(V3.dot(e, W_U1)) + ",\\ \\ \\mathbf e\\cdot\\mathbf u_2 = " + numTex(V3.dot(e, W_U2)) },
      V3.len(e) < 1e-9 ? tr("  b가 W 위에 있어 p = b.", "  b lies in W, so p = b.") : tr("  e는 W와 수직: p가 W에서 b와 가장 가까운 점.", "  e is perpendicular to W: p is the point of W closest to b.")
    ]);
  }
  const setB = j => v => { B = B.slice(); B[j] = v; f.repaint(); upd(); };
  bindRange("i3a", "o3a", v => fx(v, 2), setB(0));
  bindRange("i3b", "o3b", v => fx(v, 2), setB(1));
  bindRange("i3c", "o3c", v => fx(v, 2), setB(2));
  upd();
})();
/* §3 유도 띠 (3D, 같이 돌기) / derivation strip (3D, rotating together) */
(function () {
  const figs = ["d3a", "d3b", "d3c"].map((id, k) => fig3(id, HS, (S, c) => drawProjScene(S, c, [3, 1, 4], k + 1), { az: -147, el: 40, range: 4.3, center: [1.6, 0.2, 1.6], hint: k === 0 }));
  link3(figs);
})();

/* ---------- §4 orthogonal complement ---------- */
(function () {
  let mode = "plane";
  const B = [3, 1, 4], A = [1, 2, 2], N = V3.cross(W_U1, W_U2);
  const f = fig3("cv4", H3, (S, c) => {
    S.axes({ x: [-2.6, 4.2], y: [-2.6, 3.2], z: [-2.6, 4.4], ticks: 0, labels: false });
    const n = V3.unit(N), a = V3.unit(A);
    if (mode === "plane") {
      const { p, e } = projParts(B);
      wPlane(S, c, N, V3.mul(p, 0.4), 3);
      S.curve([V3.mul(n, -3.6), V3.mul(n, 3.6)], { color: c.vio, lw: 3, alpha: 0.85, bias: 0.03 });
      S.label(V3.mul(n, -3.4), "W⊥", { color: c.vio, size: 14, w: "700", dx: 8, dy: 4 });
      S.label(V3.add(V3.mul(p, 0.4), V3.add(V3.mul(V3.unit(W_U1), 2.3), V3.mul(V3.unit(W_U2), -2.3))), "W", { color: c.muted, size: 15, w: "700" });
      mark3(S, c, O3, n, W_U1, 0.35);
      S.arrow(O3, p, { color: c.ink, lw: 3 }); vlab(S, p, "p", c.ink, { dx: 8, dy: 14 });
      S.arrow(O3, e, { color: c.vio, lw: 3.2 }); vlab(S, e, "e", c.vio, { dx: -18, dy: -6 });
      S.seg(p, B, { color: c.vio, lw: 1.6, dash: [6, 4] }); S.seg(e, B, { color: c.ink, lw: 1.2, dash: [4, 4] });
    } else {
      const k = V3.dot(B, A) / V3.dot(A, A), p = V3.mul(A, k), e = V3.sub(B, p);
      wPlane(S, c, A, O3, 3, { color: c.vio, alpha: 0.18 });
      S.curve([V3.mul(a, -3), V3.mul(a, 4.4)], { color: c.ink, lw: 2.4, alpha: 0.75, bias: 0.03 });
      S.label(V3.mul(a, 4.2), "W", { color: c.ink, size: 15, w: "700", dx: 6, dy: -4 });
      S.label(V3.add(V3.mul(inPlane(A, 0), 2.6), V3.mul(inPlane(A, 1), 2.6)), "W⊥", { color: c.vio, size: 14, w: "700" });
      mark3(S, c, O3, a, e, 0.35);
      S.arrow(O3, p, { color: c.ink, lw: 3 }); vlab(S, p, "p", c.ink, { dx: 8, dy: 14 });
      S.arrow(O3, e, { color: c.vio, lw: 3.2 }); vlab(S, e, "e", c.vio, { dx: 8, dy: 12 });
      S.seg(p, B, { color: c.vio, lw: 1.6, dash: [6, 4] }); S.seg(e, B, { color: c.ink, lw: 1.2, dash: [4, 4] });
    }
    S.arrow(O3, B, { color: c.fa, lw: 3 }); vlab(S, B, "b", c.fa, { dx: 8, dy: -4 });
  }, { az: -147, el: 40, range: 4.3, center: [0.8, 0.2, 1.2] });
  // 평면 안의 두 방향 (la3d.js plane()과 같은 규칙) / two in-plane directions (same rule as plane() in la3d.js)
  function inPlane(n0, k) { const n = V3.unit(n0), a = V3.unit(Math.abs(n[2]) < 0.9 ? V3.cross(n, [0, 0, 1]) : V3.cross(n, [1, 0, 0])); return k === 0 ? a : V3.cross(n, a); }
  function upd() {
    if (mode === "plane") {
      const { p, e } = projParts(B);
      readMix("r4", [{ tex: "W^{\\perp} = \\operatorname{Nul}\\begin{bmatrix} 1 & 1 & 0 \\\\ 1 & -1 & 1 \\end{bmatrix} = \\operatorname{span}\\{(1,\\ -1,\\ -2)\\},\\qquad \\dim W + \\dim W^{\\perp} = 2 + 1 = 3" }, { br: true },
        { tex: "\\Cr{\\mathbf b} = \\mathbf p + \\Cv{\\mathbf e} = " + qv(p) + " + " + qv(e) }, tr("  (e는 W⊥ 직선 위)", "  (e lies on the line W⊥)")]);
    } else {
      const k = Q.of(V3.dot(B, A)).div(9), p = A.map(x => k.mul(x)), e = B.map((x, i) => Q.of(x).sub(p[i]));
      readMix("r4", [{ tex: "W^{\\perp} = \\operatorname{Nul}\\begin{bmatrix} 1 & 2 & 2 \\end{bmatrix} = \\operatorname{span}\\{(-2,\\ 1,\\ 0),\\ (-2,\\ 0,\\ 1)\\},\\qquad \\dim W + \\dim W^{\\perp} = 1 + 2 = 3" }, { br: true },
        { tex: "\\Cr{\\mathbf b} = \\mathbf p + \\Cv{\\mathbf e} = (" + p.map(q => q.tex()).join(",\\ ") + ") + (" + e.map(q => q.tex()).join(",\\ ") + ")" }, tr("  (e는 W⊥ 평면 위)", "  (e lies in the plane W⊥)")]);
    }
  }
  bindSeg("i4s", v => { mode = v; f.repaint(); upd(); });
  upd();
})();

/* ---------- §5 Gram–Schmidt ---------- */
const GS_V = [[1, 1, 0], [1, 0, 1], [0, 1, 1]];
const GS = (() => {
  const u1 = GS_V[0], sh2 = proj3(GS_V[1], u1), u2 = V3.sub(GS_V[1], sh2);
  const sh3a = proj3(GS_V[2], u1), sh3b = proj3(GS_V[2], u2), p3 = V3.add(sh3a, sh3b), u3 = V3.sub(GS_V[2], p3);
  return { u1, sh2, u2, p3, u3, q: [V3.unit(u1), V3.unit(u2), V3.unit(u3)] };
})();
function drawGS(S, c, k, o = {}) {
  const IDXC = [c.miss, c.ok, c.sig], V = GS_V, g = GS;
  S.axes({ x: [-1.1, 1.6], y: [-1.1, 1.6], z: [-0.6, 1.6], ticks: 0, labels: false });
  if (k === 0) { V.forEach((v, i) => { S.arrow(O3, v, { color: IDXC[i], lw: 3 }); vlab(S, v, "v" + "₁₂₃"[i], IDXC[i]); }); return; }
  if (k >= 4) {
    [0, 1, 2].forEach(i => { const a = g.q[i], b = g.q[(i + 1) % 3]; const pts = []; for (let t = 0; t <= 48; t++) { const th = t / 48 * 2 * Math.PI; pts.push(V3.add(V3.mul(a, Math.cos(th)), V3.mul(b, Math.sin(th)))); } S.curve(pts, { color: c.muted, lw: 1, alpha: 0.55 }); });
    g.q.forEach((q, i) => { S.arrow(O3, q, { color: IDXC[i], lw: 3.2 }); vlab(S, q, "q" + "₁₂₃"[i], IDXC[i]); });
    mark3(S, c, O3, g.q[0], g.q[1], 0.16); mark3(S, c, O3, g.q[0], g.q[2], 0.16); mark3(S, c, O3, g.q[1], g.q[2], 0.16);
    return;
  }
  // 1–3단계 / steps 1–3
  S.arrow(O3, g.u1, { color: c.vio, lw: 3.2 }); vlab(S, g.u1, k === 1 ? "u₁ = v₁" : "u₁", c.vio, { dx: 6, dy: 14 });
  if (k === 1) { S.arrow(O3, V[1], { color: c.ok, lw: 2.2, alpha: 0.4 }); S.arrow(O3, V[2], { color: c.sig, lw: 2.2, alpha: 0.4 }); vlab(S, V[1], "v₂", c.ok); vlab(S, V[2], "v₃", c.sig); }
  if (k === 2) {
    S.arrow(O3, V[1], { color: c.ok, lw: 2.6 }); vlab(S, V[1], "v₂", c.ok, { dx: 8, dy: 4 });
    S.arrow(O3, g.sh2, { color: c.miss, lw: 2.4, dash: [5, 4] });
    S.seg(V[1], g.sh2, { color: c.muted, lw: 1.3, dash: [4, 4] }); S.seg(g.sh2, V[1], { color: c.vio, lw: 1.6, dash: [6, 4], alpha: 0.6 });
    S.arrow(O3, g.u2, { color: c.vio, lw: 3.2 }); vlab(S, g.u2, "u₂", c.vio, { dx: -22, dy: -6 });
    mark3(S, c, O3, g.u1, g.u2, 0.18);
    if (!o.short) S.arrow(O3, V[2], { color: c.sig, lw: 2.2, alpha: 0.35 });
  }
  if (k === 3) {
    S.arrow(O3, g.u2, { color: c.vio, lw: 3.2 }); vlab(S, g.u2, "u₂", c.vio, { dx: -22, dy: -6 });
    wPlane(S, c, V3.cross(g.u1, g.u2), O3, 1.25, { color: c.vio, alpha: 0.12 });
    S.arrow(O3, V[2], { color: c.sig, lw: 2.6 }); vlab(S, V[2], "v₃", c.sig, { dx: 8, dy: -2 });
    S.seg(V[2], g.p3, { color: c.muted, lw: 1.3, dash: [4, 4] }); S.point(g.p3, { r: 3.5, fill: c.sig });
    S.arrow(O3, g.u3, { color: c.vio, lw: 3.2 }); vlab(S, g.u3, "u₃", c.vio, { dx: -24, dy: -6 });
    mark3(S, c, O3, g.u3, g.u1, 0.18); mark3(S, c, O3, g.u3, g.u2, 0.18);
  }
}
(function () {
  let k = 0;
  const f = fig3("cv5", H3, (S, c) => drawGS(S, c, k), { az: -9, el: 12, range: 1.7, center: [0.2, 0.3, 0.5] });
  const OPS = [["처음 basis", "the starting basis"], ["u₁ = v₁", "u₁ = v₁"], ["u₂ = v₂ − 그림자", "u₂ = v₂ − shadow"], ["u₃ = v₃ − 그림자 둘", "u₃ = v₃ − two shadows"], ["q = u / |u|", "q = u / |u|"]];
  const SAY = [
    [{ tex: "\\Co{\\mathbf v_1} = (1, 1, 0),\\ \\Cg{\\mathbf v_2} = (1, 0, 1),\\ \\Cb{\\mathbf v_3} = (0, 1, 1)" }, tr("  서로 orthogonal이 아닙니다 (dot product가 모두 1).", "  Not orthogonal (every dot product is 1).")],
    [{ tex: "\\Cv{\\mathbf u_1} = \\mathbf v_1 = (1, 1, 0)" }, tr("  첫 vector는 그대로 둡니다.", "  The first vector is kept as it is.")],
    [{ tex: "\\Cv{\\mathbf u_2} = \\mathbf v_2 - \\tfrac{\\mathbf v_2\\cdot\\mathbf u_1}{\\mathbf u_1\\cdot\\mathbf u_1}\\mathbf u_1 = (1, 0, 1) - \\tfrac12(1, 1, 0) = (\\tfrac12, -\\tfrac12, 1)" }, tr("  u₁·u₂ = 0 (직각 표시).", "  u₁·u₂ = 0 (right-angle mark).")],
    [{ tex: "\\Cv{\\mathbf u_3} = \\mathbf v_3 - \\tfrac12\\mathbf u_1 - \\tfrac13\\mathbf u_2 = (-\\tfrac23, \\tfrac23, \\tfrac23)" }, tr("  u₁, u₂ 평면 (보라) 위의 그림자를 빼서 평면과 수직.", "  Subtracting the shadow on the u₁, u₂ plane (violet) leaves a vector perpendicular to it.")],
    [{ tex: "\\Co{\\mathbf q_1} = \\tfrac{1}{\\sqrt2}(1, 1, 0),\\ \\ \\Cg{\\mathbf q_2} = \\tfrac{1}{\\sqrt6}(1, -1, 2),\\ \\ \\Cb{\\mathbf q_3} = \\tfrac{1}{\\sqrt3}(-1, 1, 1)" }, tr("  길이 1, 서로 수직: orthonormal basis.", "  Length 1 and mutually perpendicular: an orthonormal basis.")]
  ];
  stepper({ reset: "b5r", back: "b5b", next: "b5n", label: "l5" }, 5, kk => {
    k = kk; document.getElementById("o5").textContent = tr(OPS[k][0], OPS[k][1]); readMix("r5", SAY[k]); f.repaint();
  });
})();
(function () {
  const figs = ["d5a", "d5b", "d5c"].map((id, j) => fig3(id, HS, (S, c) => {
    if (j === 0) {  // u₁ = v₁과 v₂의 그림자 / u₁ = v₁ and the shadow of v₂
      S.axes({ x: [-1.1, 1.6], y: [-1.1, 1.6], z: [-0.6, 1.6], ticks: 0, labels: false });
      S.arrow(O3, GS.u1, { color: c.vio, lw: 3.2 }); vlab(S, GS.u1, "u₁", c.vio, { dx: 6, dy: 14 });
      S.arrow(O3, GS_V[1], { color: c.ok, lw: 2.6 }); vlab(S, GS_V[1], "v₂", c.ok, { dx: 8, dy: 4 });
      S.arrow(O3, GS.sh2, { color: c.miss, lw: 2.4, dash: [5, 4] }); S.seg(GS_V[1], GS.sh2, { color: c.muted, lw: 1.3, dash: [4, 4] });
    } else drawGS(S, c, j + 1, { short: true });
  }, { az: -9, el: 12, range: 1.8, center: [0.2, 0.3, 0.5], hint: j === 0 }));
  link3(figs);
})();

/* ---------- §6 QR (2D) ---------- */
function qr2(a1, a2) {
  const r11 = V2.len(a1), q1 = V2.mul(a1, 1 / r11), r12 = V2.dot(q1, a2), w = V2.sub(a2, V2.mul(q1, r12)), r22 = V2.len(w);
  return { q1, q2: r22 > 1e-9 ? V2.mul(w, 1 / r22) : V2.perp(q1), r11, r12, r22 };
}
(function () {
  let A1 = [3, 4], A2 = [2, 1];
  const f = fig2("cv6", H2, (P, c) => {
    const { q1, q2, r12, r22 } = qr2(A1, A2), foot = V2.mul(q1, r12);
    P.grid(1); P.axes({ ticks: 1, labels: t => t % 2 === 0 });
    P.circle([0, 0], 1, { color: c.muted, lw: 1, dash: [4, 4] });
    P.line([0, 0], q1, { color: c.vio, lw: 1, dash: [5, 6], alpha: 0.45 });
    if (Math.abs(r12) > 0.02) P.arrow([0, 0], foot, { color: c.vio, lw: 6, head: 12, alpha: 0.4 });
    if (r22 > 0.02) { P.seg(foot, A2, { color: c.ok, lw: 1.8, dash: [5, 4] }); if (Math.abs(r12) > 0.2) P.rightMark(foot, V2.mul(q1, -Math.sign(r12)), q2, 8); }
    P.arrow([0, 0], A1, { color: c.miss, lw: 2.6 }); P.arrow([0, 0], A2, { color: c.ok, lw: 2.6 });
    P.arrow([0, 0], q1, { color: c.vio, lw: 3.2, head: 11 }); P.arrow([0, 0], q2, { color: c.vio, lw: 3.2, head: 11 });
    P.point(A1, { r: 5, fill: c.miss, ring: true }); P.point(A2, { r: 5, fill: c.ok, ring: true });
    P.label(A1, "a₁", { color: c.miss, bold: true, size: 14, dx: 8, dy: -4 }); P.label(A2, "a₂", { color: c.ok, bold: true, size: 14, dx: 8, dy: 12 });
    P.label(q1, "q₁", { color: c.vio, bold: true, size: 13, dx: -26, dy: -2 }); P.label(q2, "q₂", { color: c.vio, bold: true, size: 13, dx: 6, dy: 14 });
  }, {
    xr: [-2, 5], yr: [-2, 5],
    pick: (x, y, f) => f.near([A1, A2], x, y),
    drag: (i, x, y) => { const p = [clamp(snap(x), -2, 5), clamp(snap(y), -2, 5)]; if (Math.hypot(p[0], p[1]) < 0.5) return; if (i === 0) A1 = p; else A2 = p; upd(); }
  });
  function upd() {
    const { q1, q2, r11, r12, r22 } = qr2(A1, A2), Qm = [[q1[0], q2[0]], [q1[1], q2[1]]], Rm = [[r11, r12], [0, r22]], QR = Mx.mm(Qm, Rm);
    const parts = [{ tex: "Q = " + texMat(Qm, { d: 3 }) + ",\\quad R = " + texMat(Rm, { d: 3, col: null, cell: (s, i, j) => (i <= j ? "\\Cv{" + s + "}" : s) }) + ",\\quad QR = " + texMat(QR, { d: 3 }) }, { br: true }];
    parts.push(r22 < 1e-6 ? tr("a₂가 a₁과 평행: r₂₂ = 0이라 column이 dependent, QR이 깨집니다.", "a₂ is parallel to a₁: r₂₂ = 0, the columns are dependent and QR breaks down.") : tr("QR = A (= [a₁ a₂]). R의 왼쪽 아래는 늘 0.", "QR = A (= [a₁ a₂]); the lower-left entry of R is always 0."));
    readMix("r6", parts);
  }
  upd();
})();
/* §6 유도 띠 / derivation strip */
(function () {
  const a1 = [3, 4], a2 = [2, 1], { q1, q2 } = qr2(a1, a2);
  const opt = { xr: [-1.2, 4.6], yr: [-1.4, 4.8], hint: null };
  const base = (P, c) => { P.grid(1, { alpha: 0.5 }); P.axes({ ticks: 0, labels: false }); };
  fig2("d6a", HS, (P, c) => {
    base(P, c); P.circle([0, 0], 1, { color: c.muted, lw: 1, dash: [4, 4] });
    P.arrow([0, 0], a1, { color: c.miss, lw: 2.6 }); P.arrow([0, 0], q1, { color: c.vio, lw: 3.4, head: 11 });
    P.label(a1, "a₁", { color: c.miss, bold: true, dx: 6, dy: 0 }); P.label(q1, "q₁", { color: c.vio, bold: true, dx: 8, dy: 10 });
    P.label(V2.mul(a1, 0.6), "r₁₁ = 5", { color: c.vio, size: 12, dx: 8, dy: 8 });
  }, opt);
  fig2("d6b", HS, (P, c) => {
    base(P, c);
    P.arrow([0, 0], V2.mul(q1, 2), { color: c.vio, lw: 5, head: 11, alpha: 0.55 }); P.seg(V2.mul(q1, 2), a2, { color: c.ok, lw: 1.8, dash: [5, 4] });
    P.rightMark(V2.mul(q1, 2), V2.mul(q1, -1), q2, 7);
    P.arrow([0, 0], a2, { color: c.ok, lw: 2.6 }); P.label(a2, "a₂", { color: c.ok, bold: true, dx: 8, dy: 10 });
    P.arrow([0, 0], q1, { color: c.vio, lw: 3, head: 10 }); P.arrow([0, 0], q2, { color: c.vio, lw: 3, head: 10 });
    P.label(q1, "q₁", { color: c.vio, bold: true, dx: -24, dy: 4 }); P.label(q2, "q₂", { color: c.vio, bold: true, dx: -4, dy: 16 });
    P.label(V2.mul(q1, 2), "r₁₂ = 2", { color: c.vio, size: 12, dx: -10, dy: -10, align: "right" }); P.label(V2.lerp(V2.mul(q1, 2), a2, 0.5), "r₂₂ = 1", { color: c.ok, size: 12, dx: 12, dy: -4 });
  }, opt);
  fig2("d6c", HS, (P, c) => {
    P.tgrid([[q1[0], q2[0]], [q1[1], q2[1]]], { color: c.vio, alpha: 0.28, n: 10 });
    P.arrow([0, 0], a1, { color: c.miss, lw: 2.6 }); P.arrow([0, 0], a2, { color: c.ok, lw: 2.6 });
    P.label(a1, "(5, 0)", { color: c.vio, size: 12, dx: -44, dy: -4 }); P.label(a2, "(2, 1)", { color: c.vio, size: 12, dx: 6, dy: 14 });
    P.label(V2.mul(q1, 2.2), "q₁", { color: c.vio, bold: true, size: 12, dx: 6, dy: 12 });
  }, opt);
})();

/* ---------- §7 orthogonal matrix ---------- */
(function () {
  let mode = "rot", TH = 53;
  const X = [2, 1], Y = [-0.5, 1.5];
  const mat = () => {
    const t = TH * DEG;
    if (mode === "rot") return [[Math.cos(t), -Math.sin(t)], [Math.sin(t), Math.cos(t)]];
    if (mode === "ref") return [[Math.cos(t), Math.sin(t)], [Math.sin(t), -Math.cos(t)]];
    return [[1, TH / 60], [0, 1]];
  };
  const f = fig2("cv7", H2, (P, c) => {
    const M = mat(), MX = Mx.mv(M, X), MY = Mx.mv(M, Y), nm = mode === "shear" ? "S" : "Q";
    P.grid(1); P.axes({ ticks: 1, labels: t => t % 2 === 0 });
    P.circle([0, 0], 1, { color: c.muted, lw: 1.2, dash: [4, 4] });
    P.curve(t => Mx.mv(M, [Math.cos(t), Math.sin(t)]), 0, 2 * Math.PI, { color: c.vio, lw: 2, n: 160 });
    if (mode === "ref") P.line([0, 0], [Math.cos(TH * DEG / 2), Math.sin(TH * DEG / 2)], { color: c.vio, lw: 1.4, dash: [7, 5], alpha: 0.8 });
    P.arrow([0, 0], X, { color: c.miss, lw: 2, dash: [5, 4], alpha: 0.5 }); P.arrow([0, 0], Y, { color: c.ok, lw: 2, dash: [5, 4], alpha: 0.5 });
    P.label(X, "x", { color: c.miss, bold: true, size: 13, dx: 8, dy: 4 }); P.label(Y, "y", { color: c.ok, bold: true, size: 13, dx: -16, dy: -4 });
    P.arrow([0, 0], MX, { color: c.miss, lw: 3 }); P.arrow([0, 0], MY, { color: c.ok, lw: 3 });
    P.label(MX, nm + "x", { color: c.miss, bold: true, size: 14, dx: 8, dy: -6 }); P.label(MY, nm + "y", { color: c.ok, bold: true, size: 14, dx: 8, dy: -6 });
  }, { xr: [-3, 3.6], yr: [-2.6, 3.2] });
  function upd() {
    const M = mat(), nm = mode === "shear" ? "S" : "Q", MX = Mx.mv(M, X), MY = Mx.mv(M, Y), MtM = Mx.mm(Mx.T(M), M);
    const ang = (u, v) => Math.acos(clamp(V2.dot(u, v) / (V2.len(u) * V2.len(v)), -1, 1)) / DEG;
    readMix("r7", [
      { tex: nm + eqsM(M, 3) + texMat(M, { d: 3 }) + ",\\quad " + nm + "^{T}" + nm + eqsM(MtM, 3) + texMat(MtM, { d: 3 }) + ",\\quad \\det " + nm + eqs(Mx.det(M), 3) + numTex(Mx.det(M), 3) }, { br: true },
      { tex: "|\\mathbf x|" + eqs(V2.len(X), 3) + numTex(V2.len(X), 3) + " \\to |" + nm + "\\mathbf x|" + eqs(V2.len(MX), 3) + numTex(V2.len(MX), 3) + ",\\qquad \\angle(\\mathbf x, \\mathbf y)" + eqs(ang(X, Y), 1) + numTex(ang(X, Y), 1) + "^\\circ \\to " + numTex(ang(MX, MY), 1) + "^\\circ" }, { br: true },
      mode === "shear" ? tr("orthogonal이 아니라 길이와 각이 바뀝니다 (단위원 → 타원).", "Not orthogonal: lengths and angles change (unit circle → ellipse).") : (mode === "rot" ? tr("회전: QᵀQ = I, det = 1. 길이와 각이 그대로.", "Rotation: QᵀQ = I, det = 1; lengths and angles stay.") : tr("반사: QᵀQ = I, det = −1. 길이와 각은 그대로, 방향이 뒤집힘.", "Reflection: QᵀQ = I, det = −1; lengths and angles stay, orientation flips."))
    ]);
  }
  bindSeg("i7s", v => { mode = v; f.repaint(); upd(); });
  bindRange("i7t", "o7t", v => fx(v, 0) + "°", v => { TH = v; f.repaint(); upd(); });
  upd();
})();
