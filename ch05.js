/* 5장 determinant: 그림 code (la.js, la3d.js, la2d.js 다음에 읽는다)
   Chapter 5, Determinants: figure code (loaded after la.js, la3d.js and la2d.js)
   색 약속 / colour code: 1·2·3번째 column (row) = 주황·초록·파랑 (c.miss, c.ok, c.sig), 넓이·부피 + = 보라 (c.vio), − = 빨강 (c.fa), b = 빨강 */
"use strict";

const H2 = w => Math.round(Math.min(480, Math.max(300, w * 0.62)));   // 평면 그림 높이 / plane-figure height
const H3 = w => Math.round(Math.min(470, Math.max(300, w * 0.64)));   // 3D 그림 높이 / 3D figure height
const HS = w => Math.round(Math.min(230, Math.max(180, w * 0.86)));   // 유도 띠 그림 높이 / derivation-strip picture height
const snap = (v, st = 0.5) => Math.round(v / st) * st;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ptS = (p, d = 2) => "(" + p.map(v => fx(v, d)).join(", ") + ")";
const setOut = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = fx(v, 2); };
const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
const qTex = v => Q.of(v).tex();
const det2 = (u, v) => u[0] * v[1] - u[1] * v[0];
const sgnCol = (c, d) => (d > 1e-9 ? c.vio : d < -1e-9 ? c.fa : c.muted);   // 부호 있는 넓이의 색 / colour of a signed area
const mat2Tex = (u, v, o = {}) => "\\begin{bmatrix}" + (o.c1 || "") + "{" + qTex(u[0]) + "} & " + (o.c2 || "") + "{" + qTex(v[0]) + "}\\\\ " + (o.c1 || "") + "{" + qTex(u[1]) + "} & " + (o.c2 || "") + "{" + qTex(v[1]) + "}\\end{bmatrix}";

/* 화살촉 (화면 좌표) / an arrowhead in screen coordinates */
function headAt(ctx, tip, dir, size, col) {
  const L = Math.hypot(dir[0], dir[1]) || 1, ux = dir[0] / L, uy = dir[1] / L;
  ctx.save(); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(tip[0], tip[1]);
  ctx.lineTo(tip[0] - size * ux - size * 0.45 * uy, tip[1] - size * uy + size * 0.45 * ux);
  ctx.lineTo(tip[0] - size * ux + size * 0.45 * uy, tip[1] - size * uy - size * 0.45 * ux);
  ctx.closePath(); ctx.fill(); ctx.restore();
}
/* u에서 v로 도는 짧은 호 (부호 = 방향) / the short arc from u to v (its turning direction = the sign) */
function orientArc(P, u, v, col, r = 30) {
  const cr = det2(u, v); if (Math.abs(cr) < 1e-9 || V2.len(u) < 1e-9 || V2.len(v) < 1e-9) return;
  const o = P.S([0, 0]), t1 = Math.atan2(-u[1], u[0]), t2 = Math.atan2(-v[1], v[0]), ccw = cr > 0, ctx = P.ctx;
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(o[0], o[1], r, t1, t2, ccw); ctx.stroke(); ctx.restore();
  const tip = [o[0] + r * Math.cos(t2), o[1] + r * Math.sin(t2)], dir = ccw ? [Math.sin(t2), -Math.cos(t2)] : [-Math.sin(t2), Math.cos(t2)];
  headAt(ctx, tip, dir, 9, col);
}
/* 평행사변형 (0, u, u + v, v) / the parallelogram (0, u, u + v, v) */
function para(P, u, v, o = {}) {
  P.poly([[0, 0], u, V2.add(u, v), v], { fill: o.fill, alpha: o.alpha ?? 0.28, stroke: o.stroke || o.fill, lw: o.lw || 1.6, dash: o.dash });
}

/* ---------- §1 2×2: 넓이 배율 / the area factor ---------- */
(function () {
  const PRE = { ex: [[3, 1], [1, 2]], swap: [[1, 2], [3, 1]], flat: [[2, 1], [4, 2]] };
  let a1 = PRE.ex[0].slice(), a2 = PRE.ex[1].slice();
  const f = fig2("cv1", H2, (P, c) => {
    const A = [[a1[0], a2[0]], [a1[1], a2[1]]], d = det2(a1, a2), col = sgnCol(c, d);
    P.grid(1, { alpha: 0.45 }); P.axes({ ticks: 1, labels: t => t % 2 === 0 });
    P.tgrid(A, { color: c.sig, alpha: 0.22, n: 8 });
    P.poly([[0, 0], [1, 0], [1, 1], [0, 1]], { stroke: c.muted, lw: 1.4, dash: [5, 4] });
    P.label([1, 1], tr("넓이 1", "area 1"), { color: c.muted, size: 11.5, dx: 4, dy: 14 });
    para(P, a1, a2, { fill: col, alpha: 0.3, lw: 2 });
    orientArc(P, a1, a2, col);
    P.arrow([0, 0], a1, { color: c.miss, lw: 3 }); P.arrow([0, 0], a2, { color: c.ok, lw: 3 });
    P.point(a1, { r: 5.5, fill: c.miss, ring: true }); P.point(a2, { r: 5.5, fill: c.ok, ring: true });
    P.label(a1, "a₁", { color: c.miss, bold: true, size: 14, dx: 9, dy: 4 }); P.label(a2, "a₂", { color: c.ok, bold: true, size: 14, dx: -24, dy: -6 });
    const ctr = V2.mul(V2.add(a1, a2), 0.5);
    P.label(ctr, "det = " + fx(d, 2), { color: col, size: 14, w: "700", dx: -30, dy: 5 });
  }, {
    xr: [-3, 5], yr: [-2.5, 4.5],
    pick: (x, y, f) => f.near([a1, a2], x, y),
    drag: (i, x, y) => {
      const p = [clamp(snap(x), -3, 5), clamp(snap(y), -2.5, 4.5)];
      if (p[0] === 0 && p[1] === 0) return;
      if (i === 0) a1 = p; else a2 = p;
      document.querySelectorAll("#i1s button[data-v]").forEach(b => b.setAttribute("aria-pressed", "false"));
      upd();
    }
  });
  function upd() {
    const d = det2(a1, a2);
    const say = Math.abs(d) < 1e-9 ? tr("두 column이 한 직선 위: 넓이 0, 평면 전체가 직선 위로 납작 (singular).", "The two columns lie on one line: area 0, the whole plane is flattened onto a line (singular).")
      : d > 0 ? tr(`모든 넓이가 ${fx(d, 2)}배. a₁ → a₂가 반시계라 방향 그대로 (+).`, `Every area is multiplied by ${fx(d, 2)}. a₁ → a₂ turns counterclockwise, so orientation is kept (+).`)
      : tr(`모든 넓이가 ${fx(-d, 2)}배. a₁ → a₂가 시계 방향이라 거울상으로 뒤집힘 (−).`, `Every area is multiplied by ${fx(-d, 2)}. a₁ → a₂ turns clockwise, so the plane is mirrored (−).`);
    readMix("r1", [{ tex: "\\det" + mat2Tex(a1, a2, { c1: "\\Co", c2: "\\Cg" }) + " = (" + numTex(a1[0]) + ")(" + numTex(a2[1]) + ") - (" + numTex(a2[0]) + ")(" + numTex(a1[1]) + ") = " + numTex(d) }, { br: true }, say]);
  }
  bindSeg("i1s", v => { a1 = PRE[v][0].slice(); a2 = PRE[v][1].slice(); f.repaint(); upd(); });
  upd();
})();

/* ---------- §2 ad − bc: 둘러싼 직사각형에서 조각 빼기 / bounding box minus pieces ---------- */
function boxPieces(P, c, a, b, cc, d, mode) {
  const W = a + b, Hh = cc + d, A1 = [a, cc], A2 = [b, d], C = [a + b, cc + d];
  P.grid(1, { alpha: 0.4 }); P.axes({ ticks: 1, labels: false });
  P.poly([[0, 0], [W, 0], [W, Hh], [0, Hh]], { stroke: c.ink, lw: 1.4, dash: mode === 1 ? [5, 4] : null });
  if (mode === 2) {
    // a₁ 쪽 삼각형 (주황) / triangles along a₁ (orange)
    P.poly([[0, 0], [a, 0], A1], { fill: c.miss, alpha: 0.45, stroke: c.miss, lw: 1 });
    P.poly([A2, C, [b, Hh]], { fill: c.miss, alpha: 0.45, stroke: c.miss, lw: 1 });
    // a₂ 쪽 삼각형 (초록) / triangles along a₂ (green)
    P.poly([A1, [W, cc], C], { fill: c.ok, alpha: 0.45, stroke: c.ok, lw: 1 });
    P.poly([[0, 0], A2, [0, d]], { fill: c.ok, alpha: 0.45, stroke: c.ok, lw: 1 });
    // 모서리 직사각형 (회색) / corner rectangles (grey)
    P.poly([[a, 0], [W, 0], [W, cc], A1], { fill: c.muted, alpha: 0.35, stroke: c.muted, lw: 1 });
    P.poly([[0, d], A2, [b, Hh], [0, Hh]], { fill: c.muted, alpha: 0.35, stroke: c.muted, lw: 1 });
  }
  para(P, A1, A2, { fill: mode === 2 ? null : c.vio, alpha: mode === 3 ? 0.4 : 0.22, stroke: c.vio, lw: 2 });
  P.arrow([0, 0], A1, { color: c.miss, lw: 2.6 }); P.arrow([0, 0], A2, { color: c.ok, lw: 2.6 });
  if (mode === 3) P.label(V2.mul(C, 0.5), "ad − bc", { color: c.vio, size: 13, w: "700", dx: -24, dy: 5 });
}
(function () {
  const opt = { xr: [-0.6, 4.6], yr: [-0.6, 3.6], hint: null };
  fig2("d2a", HS, (P, c) => { boxPieces(P, c, 3, 1, 1, 2, 1); P.label([4, 0], "a + b", { color: c.muted, size: 11.5, dx: -36, dy: 16 }); P.label([4, 3], "c + d", { color: c.muted, size: 11.5, dx: 6, dy: 14 }); }, opt);
  fig2("d2b", HS, (P, c) => boxPieces(P, c, 3, 1, 1, 2, 2), opt);
  fig2("d2c", HS, (P, c) => boxPieces(P, c, 3, 1, 1, 2, 3), opt);
})();
(function () {
  let a = 3, b = 1, cc = 1, d = 2;
  const f = fig2("cv2", H2, (P, c) => {
    boxPieces(P, c, a, b, cc, d, 2);
    P.label([a, 0], "a", { color: c.miss, dx: -8, dy: 16, size: 13, it: true }); P.label([0, d], "d", { color: c.ok, dx: -16, dy: 4, size: 13, it: true });
  }, { xr: [-0.6, 5.8], yr: [-0.6, 5.8] });
  function upd() {
    const box = (a + b) * (cc + d), pieces = a * cc + b * d + 2 * b * cc;
    readMix("r2", [{ tex: "(a + b)(c + d) - \\Co{ac} - \\Cg{bd} - 2bc = " + numTex(box) + " - " + numTex(a * cc) + " - " + numTex(b * d) + " - " + numTex(2 * b * cc) + " = " + numTex(box - pieces) }, "   ",
      { tex: "ad - bc = " + numTex(a * d) + " - " + numTex(b * cc) + " = " + numTex(a * d - b * cc) }]);
  }
  [["i2a", "o2a", v => { a = v; }], ["i2b", "o2b", v => { b = v; }], ["i2c", "o2c", v => { cc = v; }], ["i2d", "o2d", v => { d = v; }]].forEach(([id, out, set]) => bindRange(id, out, v => fx(v, 2), v => { set(v); f.repaint(); upd(); }));
  upd();
})();

/* ---------- §3 3×3: parallelepiped / the parallelepiped ---------- */
function ppiped(S, c, a, b, e, o = {}) {
  const d = Mx.det([[a[0], b[0], e[0]], [a[1], b[1], e[1]], [a[2], b[2], e[2]]]), col = o.color || sgnCol(c, d);
  const O = [0, 0, 0], ab = V3.add(a, b), ae = V3.add(a, e), be = V3.add(b, e), abe = V3.add(ab, e);
  [[O, a, ab, b], [e, ae, abe, be], [O, a, ae, e], [b, ab, abe, be], [O, b, be, e], [a, ab, abe, ae]].forEach(F => S.poly(F, { fill: col, alpha: o.alpha ?? 0.2, stroke: col, lw: 1.2, salpha: 0.8 }));
  return d;
}
function cubeEdges(S, c) {
  const P = (i, j, k) => [i, j, k];
  for (let j = 0; j < 2; j++) for (let k = 0; k < 2; k++) S.seg(P(0, j, k), P(1, j, k), { color: c.muted, lw: 1, dash: [3, 3], alpha: 0.7 });
  for (let i = 0; i < 2; i++) for (let k = 0; k < 2; k++) S.seg(P(i, 0, k), P(i, 1, k), { color: c.muted, lw: 1, dash: [3, 3], alpha: 0.7 });
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) S.seg(P(i, j, 0), P(i, j, 1), { color: c.muted, lw: 1, dash: [3, 3], alpha: 0.7 });
}
(function () {
  let h = 1.5;
  const A1 = [2, 0, 0], A2 = [1, 1.5, 0];
  const f = fig3("cv3", H3, (S, c) => {
    const A3 = [0.5, 0.5, h];
    S.axes({ x: [-0.5, 3.6], y: [-0.5, 2.6], z: [-1.8, 2.3], ticks: 1, labels: false });
    cubeEdges(S, c);
    S.poly([[0, 0, 0], A1, V3.add(A1, A2), A2], { fill: c.miss, alpha: 0.16, shade: false });
    ppiped(S, c, A1, A2, A3);
    S.arrow([0, 0, 0], A1, { color: c.miss, lw: 3, bias: 0.1 }); S.arrow([0, 0, 0], A2, { color: c.ok, lw: 3, bias: 0.1 }); S.arrow([0, 0, 0], A3, { color: c.sig, lw: 3, bias: 0.1 });
    S.label(A1, "a₁", { color: c.miss, bold: true }); S.label(A2, "a₂", { color: c.ok, bold: true }); S.label(A3, "a₃", { color: c.sig, bold: true });
    if (Math.abs(h) > 0.05) { const foot = [A3[0], A3[1], 0]; S.seg(A3, foot, { color: c.ink, lw: 1.6, dash: [4, 3], bias: 0.12 }); S.label(V3.lerp(A3, foot, 0.5), "h", { it: true, size: 14, dx: 8, dy: 4 }); }
  }, { az: 32, el: 20, range: 3, center: [1.3, 0.9, 0.5] });
  function upd() {
    const d = 3 * h;
    readMix("r3", [{ tex: "\\det A = \\underbrace{3}_{\\text{base}} \\times \\underbrace{" + numTex(h) + "}_{\\text{height}} = " + numTex(d) }, "   ",
      Math.abs(d) < 1e-9 ? tr("a₃가 밑면 위에 누워 부피 0: 납작 (singular).", "a₃ lies in the base: volume 0, flattened (singular).")
        : d > 0 ? tr("부피 " + fx(d, 2) + ", 오른손 순서 (+).", "Volume " + fx(d, 2) + ", right-handed order (+).")
        : tr("부피 " + fx(-d, 2) + ", a₃가 밑면 아래라 방향이 뒤집힘 (−).", "Volume " + fx(-d, 2) + "; a₃ is below the base, so orientation flips (−).")]);
  }
  bindRange("i3h", "o3h", v => fx(v, 2), v => { h = v; f.repaint(); upd(); });
  upd();
})();

/* ---------- §4 row operation과 det (row 두 개의 평행사변형) / row operations and det (the parallelogram of two rows) ---------- */
const R1 = [3, 1], R2 = [1, 2];
(function () {
  const opt = { xr: [-1, 7.6], yr: [-1, 4.6], hint: null };
  const base = (P, c) => { P.grid(1, { alpha: 0.4 }); P.axes({ ticks: 1, labels: false }); para(P, R1, R2, { stroke: c.muted, lw: 1.4, dash: [5, 4] }); };
  fig2("d4a", HS, (P, c) => {
    base(P, c); const r2 = V2.add(R2, R1);
    para(P, R1, r2, { fill: c.vio, alpha: 0.3, lw: 2 });
    P.line(R2, R1, { color: c.muted, lw: 1, dash: [2, 4] });
    P.arrow(R2, r2, { color: c.ok, lw: 1.6, dash: [4, 3] });
    P.arrow([0, 0], R1, { color: c.miss, lw: 2.6 }); P.arrow([0, 0], r2, { color: c.ok, lw: 2.6 });
    P.label(R1, "r₁", { color: c.miss, bold: true }); P.label(r2, "r₂ + r₁", { color: c.ok, bold: true, dx: -10, dy: -8, align: "right" });
  }, opt);
  fig2("d4b", HS, (P, c) => {
    base(P, c); para(P, R2, R1, { fill: c.fa, alpha: 0.28, lw: 2 }); orientArc(P, R2, R1, c.fa, 26);
    P.arrow([0, 0], R1, { color: c.miss, lw: 2.6 }); P.arrow([0, 0], R2, { color: c.ok, lw: 2.6 });
    P.label(R1, tr("둘째 row", "row 2"), { color: c.miss, size: 12 }); P.label(R2, tr("첫째 row", "row 1"), { color: c.ok, size: 12, dx: -8, align: "right" });
  }, opt);
  fig2("d4c", HS, (P, c) => {
    base(P, c); const r1 = V2.mul(R1, 2);
    para(P, r1, R2, { fill: c.vio, alpha: 0.3, lw: 2 });
    P.arrow([0, 0], r1, { color: c.miss, lw: 2.6 }); P.arrow([0, 0], R2, { color: c.ok, lw: 2.6 });
    P.label(r1, "2r₁", { color: c.miss, bold: true, dx: -12, dy: 16 }); P.label(R2, "r₂", { color: c.ok, bold: true });
  }, opt);
})();
(function () {
  let k = 0.5, cs = 1, sw = false;
  const rows = () => { const r1 = V2.mul(R1, cs), r2 = V2.add(R2, V2.mul(r1, k)); return sw ? [r2, r1] : [r1, r2]; };
  const f = fig2("cv4", H2, (P, c) => {
    const [u, v] = rows(), d = det2(u, v), col = sgnCol(c, d);
    P.grid(1, { alpha: 0.45 }); P.axes({ ticks: 1, labels: t => t % 2 === 0 });
    para(P, R1, R2, { stroke: c.muted, lw: 1.4, dash: [5, 4] });
    const r1 = V2.mul(R1, cs); P.line(R2, r1.every(x => x === 0) ? [1, 0] : r1, { color: c.muted, lw: 1, dash: [2, 4] });
    para(P, u, v, { fill: col, alpha: 0.3, lw: 2 }); orientArc(P, u, v, col);
    const lab = sw ? ["r₂ + k r₁", "c r₁"] : ["c r₁", "r₂ + k r₁"];
    P.arrow([0, 0], u, { color: sw ? c.ok : c.miss, lw: 3 }); P.arrow([0, 0], v, { color: sw ? c.miss : c.ok, lw: 3 });
    P.label(u, tr("row 1: ", "row 1: ") + lab[0], { color: sw ? c.ok : c.miss, size: 12.5 });
    P.label(v, tr("row 2: ", "row 2: ") + lab[1], { color: sw ? c.miss : c.ok, size: 12.5, dx: -8, dy: -8, align: "right" });
  }, { xr: [-6, 8], yr: [-3.5, 6.5] });
  function upd() {
    const [u, v] = rows(), d = det2(u, v);
    readMix("r4", [{ tex: "\\det = " + (sw ? "-" : "") + numTex(cs) + "\\times 5 = " + numTex(d) }, "   ",
      tr(`k를 바꿔도 det는 그대로 (shear), c는 ${fx(cs, 2)}배, row 바꾸기는 ${sw ? "부호 −" : "하지 않음"}.`, `Changing k leaves det alone (a shear); c multiplies it by ${fx(cs, 2)}; the swap is ${sw ? "on (sign −)" : "off"}.`)]);
  }
  bindRange("i4k", "o4k", v => fx(v, 2), v => { k = v; f.repaint(); upd(); });
  bindRange("i4c", "o4c", v => fx(v, 2), v => { cs = v; f.repaint(); upd(); });
  document.getElementById("b4s").addEventListener("click", () => { sw = !sw; f.repaint(); upd(); });
  upd();
})();

/* ---------- §5 elimination과 det: row 셋의 parallelepiped / elimination and det: the parallelepiped of the rows ---------- */
(function () {
  const A5 = [[0, 2, 1], [1, 1, 1], [2, 1, 3]], steps = rowSteps(A5);
  let k = 0;
  const cvId = "cv5";
  const f = fig3(cvId, H3, (S, c) => {
    const st = steps[k], M = st.M.map(r => r.map(Number)), op = st.op;
    S.axes({ x: [-0.5, 2.6], y: [-1.4, 2.6], z: [-0.5, 3.4], ticks: 1, labels: false });
    ppiped(S, c, M[0], M[1], M[2]);
    const cols = [c.miss, c.ok, c.sig], hi = op && op.i !== undefined ? (op.t === "swap" ? [op.i, op.j] : [op.i]) : [];
    M.forEach((r, i) => { S.arrow([0, 0, 0], r, { color: cols[i], lw: hi.includes(i) ? 4 : 2.6, bias: 0.12 }); S.label(r, "r" + "₁₂₃"[i], { color: cols[i], bold: true }); });
  }, { az: 30, el: 22, range: 2.9, center: [1, 0.8, 1.4] });
  let swaps = 0;
  stepper({ reset: "b5r", back: "b5b", next: "b5n", label: "l5" }, steps.length, kk => {
    k = kk; const st = steps[k], op = st.op;
    swaps = steps.slice(1, k + 1).filter(s => s.op && s.op.t === "swap").length;
    const oEl = document.getElementById("o5");
    if (!op) oEl.textContent = tr("처음 matrix", "the starting matrix"); else if (op.t === "mark") oEl.textContent = tr("upper triangular 모양 완성", "upper triangular shape reached"); else setTex(oEl, opTex(op));
    setTex("m5", texMat(st.M, { piv: st.piv, hl: op && op.i !== undefined ? op.i : undefined }), true);
    const dCur = Q.of(Math.round(Mx.det(st.M.map(r => r.map(Number))) * 1e6) / 1e6);
    const parts = [{ tex: "\\det(\\text{current}) = " + dCur.tex() + " = (-1)^{" + swaps + "}\\det A" }, "   "];
    if (!op) parts.push(tr("첫 pivot 자리가 0이라 row를 바꿔야 합니다.", "The first pivot position holds 0, so a row swap is needed."));
    else if (op.t === "swap") parts.push(tr("swap: 부피는 그대로, 부호만 바뀜.", "Swap: same volume, only the sign changes."));
    else if (op.t === "add") parts.push(tr("replacement: parallelepiped가 기울기만 하고 det는 그대로.", "Replacement: the parallelepiped only tilts; det is unchanged."));
    else parts.push(tr("triangular 모양: det(현재) = pivot의 곱 1 · 2 · 3/2 = 3, swap 1번이라 det A = −3.", "Triangular: det(current) = the product of the pivots 1 · 2 · 3/2 = 3; one swap, so det A = −3."));
    readMix("r5", parts);
    f.repaint();
  });
})();

/* ---------- §6 cofactor expansion ---------- */
(function () {
  const A6 = [[2, 1, 3], [0, 4, 1], [1, 0, 2]];
  const minor = (i, j) => { const m = A6.filter((_, r) => r !== i).map(row => row.filter((_, cI) => cI !== j)); return m[0][0] * m[1][1] - m[0][1] * m[1][0]; };
  let line = "r0", k = 0;
  const cells = () => { const n = +line[1]; return [0, 1, 2].map(t => (line[0] === "r" ? [n, t] : [t, n])); };
  const f = fig("cv6", w => Math.round(Math.min(330, Math.max(250, w * 0.36))), (ctx, w, h, c) => {
    const cell = Math.min(62, (w - 200) / 3.4, (h - 60) / 3.3), x0 = Math.max(20, (w - 3 * cell - 170) / 2), y0 = (h - 3 * cell) / 2 + 6;
    const cl = cells(), cur = k < 3 ? cl[k] : null;
    // 펼칠 줄 띠 / the band of the expansion line
    cl.forEach(([i, j]) => { ctx.save(); ctx.globalAlpha = 0.14; ctx.fillStyle = c.sig; ctx.fillRect(x0 + j * cell + 2, y0 + i * cell + 2, cell - 4, cell - 4); ctx.restore(); });
    if (cur) {
      const [ci, cj] = cur;
      // minor 칸 (보라 테두리) / minor cells (violet outline)
      const rs = [0, 1, 2].filter(r => r !== ci), cs = [0, 1, 2].filter(q => q !== cj);
      rs.forEach(r => cs.forEach(q => { ctx.save(); ctx.globalAlpha = 0.16; ctx.fillStyle = c.vio; ctx.fillRect(x0 + q * cell + 3, y0 + r * cell + 3, cell - 6, cell - 6); ctx.restore(); }));
    }
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
      const dim = cur && (i === cur[0] || j === cur[1]) && !(i === cur[0] && j === cur[1]);
      txt(ctx, String(A6[i][j]), x0 + (j + 0.5) * cell, y0 + (i + 0.5) * cell + 7, { color: dim ? c.muted : c.ink, size: 21, align: "center", mono: true });
    }
    // 괄호 / brackets
    ctx.save(); ctx.strokeStyle = c.ink; ctx.lineWidth = 1.6; ctx.beginPath();
    ctx.moveTo(x0 + 8, y0); ctx.lineTo(x0, y0); ctx.lineTo(x0, y0 + 3 * cell); ctx.lineTo(x0 + 8, y0 + 3 * cell);
    ctx.moveTo(x0 + 3 * cell - 8, y0); ctx.lineTo(x0 + 3 * cell, y0); ctx.lineTo(x0 + 3 * cell, y0 + 3 * cell); ctx.lineTo(x0 + 3 * cell - 8, y0 + 3 * cell); ctx.stroke(); ctx.restore();
    if (cur) {
      const [ci, cj] = cur;
      ctx.save(); ctx.strokeStyle = c.fa; ctx.lineWidth = 2; ctx.globalAlpha = 0.85; ctx.beginPath();
      ctx.moveTo(x0 + 4, y0 + (ci + 0.5) * cell); ctx.lineTo(x0 + 3 * cell - 4, y0 + (ci + 0.5) * cell);
      ctx.moveTo(x0 + (cj + 0.5) * cell, y0 + 4); ctx.lineTo(x0 + (cj + 0.5) * cell, y0 + 3 * cell - 4); ctx.stroke(); ctx.restore();
      ctx.save(); ctx.strokeStyle = c.sig; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(x0 + (cj + 0.5) * cell, y0 + (ci + 0.5) * cell, cell * 0.33, 0, 2 * Math.PI); ctx.stroke(); ctx.restore();
    }
    // 부호 체스판 / the sign checkerboard
    const bx = x0 + 3 * cell + 46, bc = Math.min(34, cell * 0.6), by = y0 + (3 * cell - 3 * bc) / 2;
    txt(ctx, tr("부호", "signs"), bx + 1.5 * bc, by - 10, { color: c.muted, size: 12, align: "center" });
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
      const on = cur && cur[0] === i && cur[1] === j, plus = (i + j) % 2 === 0;
      ctx.save(); ctx.fillStyle = on ? (plus ? c.vio : c.fa) : c.wash; ctx.fillRect(bx + j * bc + 1, by + i * bc + 1, bc - 2, bc - 2); ctx.restore();
      txt(ctx, plus ? "+" : "−", bx + (j + 0.5) * bc, by + (i + 0.5) * bc + 6, { color: on ? c.bg : c.ink, size: 16, align: "center", w: "700" });
    }
  });
  function upd() {
    const cl = cells(), terms = cl.map(([i, j]) => ({ i, j, a: A6[i][j], s: (i + j) % 2 === 0 ? 1 : -1, m: minor(i, j) }));
    const shown = terms.slice(0, Math.min(k + 1, 3));
    const piece = t => { const C = t.s * t.m; return t.a + "\\cdot" + (C < 0 ? "(" + C + ")" : C); };
    const parts = [{ tex: "\\det A = " + shown.map(piece).join(" + ") + (k >= 3 ? " = " + terms.reduce((sum, t) => sum + t.a * t.s * t.m, 0) : " + \\cdots") }, { br: true }];
    if (k < 3) {
      const t = terms[k];
      parts.push({ tex: "a_{" + (t.i + 1) + (t.j + 1) + "} = " + t.a + ",\\ \\ M_{" + (t.i + 1) + (t.j + 1) + "} = " + t.m + ",\\ \\ C_{" + (t.i + 1) + (t.j + 1) + "} = (-1)^{" + (t.i + 1) + "+" + (t.j + 1) + "}M_{" + (t.i + 1) + (t.j + 1) + "} = " + (t.s * t.m) }, t.a === 0 ? tr("   이 항은 0 (계산할 필요 없음).", "   This term is 0 (nothing to compute).") : "");
    } else parts.push(tr("어느 줄로 펼쳐도 det A = 5.", "Every line gives det A = 5."));
    readMix("r6", parts);
  }
  const sp = stepper({ reset: "b6r", back: "b6b", next: "b6n", label: "l6" }, 4, kk => { k = kk; paint(f); upd(); });
  bindSeg("i6s", v => { line = v; sp.go(0); });
})();

/* ---------- §7 det(AB): 세 칸 / three panels ---------- */
(function () {
  const A7 = [[1.5, 0.5], [0, 2]];
  const BS = { turn: [[1, -1], [1, 1]], shear: [[1, 1], [0, 1]], flip: [[0, 1], [1, 0]], squash: [[1, 2], [0.5, 1]] };
  let bk = "turn";
  const hf = w => (w >= 640 ? Math.round(Math.min(300, w * 0.32)) : Math.round(Math.min(900, w * 2.3)));
  const f = fig("cv7", hf, (ctx, w, h, c) => {
    const B = BS[bk], AB = Mx.mm(A7, B), pr = panels(w, h, 3, 14, 200);
    const sq = [[0, 0], [1, 0], [1, 1], [0, 1]], tr2 = (M, p) => Mx.mv(M, p);
    const panes = [[Mx.I(2), tr("단위 정사각형", "unit square"), 1], [B, "B", Mx.det(B)], [AB, "AB", Mx.det(AB)]];
    panes.forEach(([M, name, d], k) => {
      const r = pr[k];
      ctx.save(); ctx.translate(r.x, r.y); ctx.beginPath(); ctx.rect(0, 0, r.w, r.h); ctx.clip();
      const P = new Plane(ctx, r.w, r.h, c, { xr: [-2.2, 3.4], yr: [-1.4, 4.6], pad: 10 });
      P.grid(1, { alpha: 0.4 }); P.axes({ ticks: 1, labels: false });
      const col = sgnCol(c, d), pts = sq.map(p => tr2(M, p));
      P.poly(pts, { fill: col, alpha: 0.3, stroke: col, lw: 2 });
      P.arrow([0, 0], tr2(M, [1, 0]), { color: c.miss, lw: 2.4 }); P.arrow([0, 0], tr2(M, [0, 1]), { color: c.ok, lw: 2.4 });
      P.text(10, 20, name, { color: c.ink, size: 13, w: "700" });
      P.text(10, r.h - 12, tr("넓이 ", "area ") + (k === 0 ? "1" : "det " + name + " = " + fx(d, 2)), { color: col, size: 12.5, w: "600" });
      P.flush(); ctx.restore();
      ctx.save(); ctx.strokeStyle = c.line; ctx.strokeRect(r.x + 0.5, r.y + 0.5, r.w - 1, r.h - 1); ctx.restore();
    });
  });
  function upd() {
    const B = BS[bk], dB = Mx.det(B), AB = Mx.mm(A7, B), dAB = Mx.det(AB);
    readMix("r7", [{ tex: "\\det A = 3,\\quad \\det B = " + numTex(dB) + ",\\quad \\det(AB) = \\det" + texMat(AB.map(r => r.map(v => Q.of(v)))) + " = " + numTex(dAB) + " = 3\\times(" + numTex(dB) + ")" }]);
  }
  bindSeg("i7s", v => { bk = v; paint(f); upd(); });
  upd();
})();

/* ---------- §8 Cramer's rule ---------- */
const CA1 = [1, 3], CA2 = [2, -1];
function cramerPic(P, c, b, which, o = {}) {
  const dA = det2(CA1, CA2), x1 = det2(b, CA2) / dA, x2 = det2(CA1, b) / dA;
  P.grid(1, { alpha: 0.4 }); P.axes({ ticks: 1, labels: false });
  para(P, CA1, CA2, { fill: c.vio, alpha: 0.18, stroke: c.vio, lw: 1.8 });
  if (which === "x1") para(P, b, CA2, { fill: c.miss, alpha: 0.28, stroke: c.miss, lw: 2 });
  if (which === "x2") para(P, CA1, b, { fill: c.ok, alpha: 0.28, stroke: c.ok, lw: 2 });
  if (which === "x1s") { para(P, V2.mul(CA1, x1), CA2, { stroke: c.miss, lw: 1.6, dash: [5, 4] }); para(P, b, CA2, { fill: c.miss, alpha: 0.28, stroke: c.miss, lw: 2 }); P.arrow(V2.mul(CA1, x1), b, { color: c.ok, lw: 1.6, dash: [4, 3] }); }
  if (o.chain) { const t = V2.mul(CA1, x1); P.path([[0, 0], t, b], { color: c.ink, lw: 1.4, dash: [4, 4] }); }
  P.arrow([0, 0], CA1, { color: c.miss, lw: 2.6 }); P.arrow([0, 0], CA2, { color: c.ok, lw: 2.6 }); P.arrow([0, 0], b, { color: c.fa, lw: 2.6 });
  P.label(CA1, "a₁", { color: c.miss, bold: true, dx: -24, dy: 0 }); P.label(CA2, "a₂", { color: c.ok, bold: true, dx: 6, dy: 14 }); P.label(b, "b", { color: c.fa, bold: true, size: 15 });
  return { dA, x1, x2 };
}
(function () {
  const opt = { xr: [-1.5, 5.5], yr: [-2, 7], hint: null };
  fig2("d8a", HS, (P, c) => cramerPic(P, c, [4, 5], "none", { chain: true }), opt);
  fig2("d8b", HS, (P, c) => cramerPic(P, c, [4, 5], "x1s"), opt);
  fig2("d8c", HS, (P, c) => { cramerPic(P, c, [4, 5], "x1"); P.text(P.w - 8, P.h - 10, "−14 / −7 = 2", { color: c.ink, size: 13, w: "700", align: "right" }); }, opt);
})();
(function () {
  let b = [4, 5], which = "x1";
  const f = fig2("cv8", H2, (P, c) => {
    cramerPic(P, c, b, which, { chain: true });
    P.point(b, { r: 5.5, fill: c.fa, ring: true });
  }, {
    xr: [-3, 6], yr: [-3, 7.5],
    pick: (x, y, f) => f.near([b], x, y),
    drag: (i, x, y) => { b = [clamp(snap(x), -3, 6), clamp(snap(y), -3, 7.5)]; upd(); }
  });
  function upd() {
    const dA = det2(CA1, CA2), d1 = det2(b, CA2), d2 = det2(CA1, b);
    const x1 = Q.of(d1).div(dA), x2 = Q.of(d2).div(dA);
    readMix("r8", [{ tex: which === "x1" ? "x_1 = \\dfrac{\\det[\\,\\Cr{\\mathbf b}\\ \\ \\Cg{\\mathbf a_2}\\,]}{\\det A} = \\frac{" + numTex(d1) + "}{" + numTex(dA) + "} = \\Co{" + x1.tex() + "}" : "x_2 = \\dfrac{\\det[\\,\\Co{\\mathbf a_1}\\ \\ \\Cr{\\mathbf b}\\,]}{\\det A} = \\frac{" + numTex(d2) + "}{" + numTex(dA) + "} = \\Cg{" + x2.tex() + "}" }, "   ",
      { tex: "\\Cr{\\mathbf b} = (" + x1.tex() + ")\\Co{\\mathbf a_1} + (" + x2.tex() + ")\\Cg{\\mathbf a_2}" }]);
  }
  bindSeg("i8s", v => { which = v; f.repaint(); upd(); });
  upd();
})();
