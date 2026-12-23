/* 8장 linear independence, basis, dimension: 그림 code (la.js, la3d.js, la2d.js 다음에 읽는다)
   Chapter 8, Independence, Basis, Dimension: figure code (loaded after la.js, la3d.js and la2d.js)
   색 약속 / colour code: 1번째 vector = 주황 (c.miss), 2번째 = 초록 (c.ok), 3번째 = 파랑 (c.sig), 목표 x = 빨강 (c.fa), dependency relation·부피 = 보라 (c.vio) */
"use strict";

const H2 = w => Math.round(Math.min(480, Math.max(300, w * 0.62)));   // 평면 그림 높이 / plane-figure height
const H3 = w => Math.round(Math.min(470, Math.max(300, w * 0.64)));   // 3D 그림 높이 / 3D figure height
const HS = w => Math.round(Math.min(230, Math.max(180, w * 0.86)));   // 유도 띠 그림 높이 / derivation-strip picture height
const IDX = c => [c.miss, c.ok, c.sig, c.ink];                         // 몇 번째 → 색 / index → colour
const IDXT = ["\\Co", "\\Cg", "\\Cb", ""];                              // 몇 번째 → KaTeX 색 / index → KaTeX colour
const SUBN = ["₁", "₂", "₃", "₄", "₅"];
const O3 = [0, 0, 0];
const snap = (v, st = 0.5) => Math.round(v / st) * st;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ptS = p => "(" + p.map(v => fx(v, 2)).join(", ") + ")";
const setOut = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = fx(v, 2); };

/* RREF와 pivot (분수로) / RREF and pivots (exact) */
const rrefOf = A => { const st = rowSteps(A, { rref: true }); return st[st.length - 1]; };
/* free variable마다 special solution 하나 / one special solution per free variable */
function nullBasis(R, piv, n) {
  const pc = piv.map(p => p[1]);
  return [...Array(n).keys()].filter(j => !pc.includes(j)).map(f => {
    const v = Array.from({ length: n }, () => Q.of(0)); v[f] = Q.of(1);
    piv.forEach(([r, cc]) => { v[cc] = R[r][f].neg(); });
    return v;
  });
}
/* 분수 vector → 정수 vector (첫 0 아닌 수가 양수) / fraction vector → integer vector (first nonzero entry positive) */
function intVec(v) {
  const qs = v.map(x => Q.of(x)); let L = 1;
  qs.forEach(q => { L = L / gcdI(L, q.d) * q.d; });
  let iv = qs.map(q => q.n * (L / q.d)), g = 0;
  iv.forEach(x => { g = g === 0 ? Math.abs(x) : gcdI(g, x); }); g = g || 1;
  iv = iv.map(x => x / g);
  const first = iv.find(x => x !== 0);
  return first < 0 ? iv.map(x => -x) : iv;
}
/* dependency relation를 KaTeX로 / a dependency relation in KaTeX: c₁v₁ + c₂v₂ + … = 0 */
function relTex(cs, name = "v") {
  let s = "";
  cs.forEach((k, i) => {
    if (!k) return;
    const a = Math.abs(k), term = (a === 1 ? "" : a) + (IDXT[i] ? IDXT[i] + "{\\mathbf " + name + "_" + (i + 1) + "}" : "\\mathbf " + name + "_" + (i + 1));
    s += (s ? (k < 0 ? " - " : " + ") : (k < 0 ? "-" : "")) + term;
  });
  return (s || "0") + " = \\mathbf 0";
}
/* 숫자 표를 column으로 묶어 보이기 / a table of numbers grouped by column
   o: nums (row의 배열, 글자 / rows of strings), cols (column 색), names, mult (column 위 글자 / labels above), bar (막대 앞 column 번호 / bar before this column), rhs */
function colTable(ctx, w, h, c, o) {
  const nC = o.nums[0].length, nR = o.nums.length, gapB = o.bar !== undefined ? 18 : 0;
  const cw = Math.min(54, (w - 70) / (nC + 0.6)), rh = Math.min(38, (h - 80) / nR);
  const tot = nC * cw + gapB + (o.rhs ? 40 : 0), x0 = (w - tot) / 2, y0 = (h - nR * rh) / 2 - 2;
  const X = j => x0 + j * cw + (o.bar !== undefined && j >= o.bar ? gapB : 0);
  o.cols.forEach((col, j) => {
    ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.beginPath();
    const rx = X(j) + 5, ry = y0 - 6, rw = cw - 10, rhh = nR * rh + 12;
    if (ctx.roundRect) ctx.roundRect(rx, ry, rw, rhh, 8); else ctx.rect(rx, ry, rw, rhh);
    ctx.stroke(); ctx.restore();
    o.nums.forEach((r, i) => txt(ctx, r[j], X(j) + cw / 2, y0 + (i + 0.5) * rh + 6, { color: c.ink, size: 16, align: "center", mono: true }));
    if (o.names) txt(ctx, o.names[j], X(j) + cw / 2, y0 + nR * rh + 26, { color: col, size: 14, align: "center", bold: true });
    if (o.mult) txt(ctx, o.mult[j], X(j) + cw / 2, y0 - 16, { color: c.muted, size: 14, align: "center", it: o.mult[j] !== "=" });
  });
  if (o.bar !== undefined) { ctx.save(); ctx.strokeStyle = c.muted; ctx.lineWidth = 1.5; ctx.beginPath(); const bx = X(o.bar) - gapB / 2; ctx.moveTo(bx, y0 - 4); ctx.lineTo(bx, y0 + nR * rh + 4); ctx.stroke(); ctx.restore(); }
  if (o.rhs) txt(ctx, o.rhs, X(nC - 1) + cw + 6, y0 + nR * rh / 2 + 6, { color: c.ink, size: 16, w: "600" });
}
/* 세 vector의 parallelepiped / the parallelepiped of three vectors */
function box3(S, c, a, b, d, o = {}) {
  const P = (i, j, k) => V3.add(V3.add(V3.mul(a, i), V3.mul(b, j)), V3.mul(d, k));
  [[P(0, 0, 0), P(1, 0, 0), P(1, 1, 0), P(0, 1, 0)], [P(0, 0, 1), P(1, 0, 1), P(1, 1, 1), P(0, 1, 1)],
   [P(0, 0, 0), P(1, 0, 0), P(1, 0, 1), P(0, 0, 1)], [P(0, 1, 0), P(1, 1, 0), P(1, 1, 1), P(0, 1, 1)],
   [P(0, 0, 0), P(0, 1, 0), P(0, 1, 1), P(0, 0, 1)], [P(1, 0, 0), P(1, 1, 0), P(1, 1, 1), P(1, 0, 1)]]
    .forEach(q => S.poly(q, { fill: o.color || c.vio, alpha: o.alpha ?? 0.13, stroke: o.color || c.vio, lw: 1, salpha: 0.5, shade: false }));
}
/* 2D 격자 matrix: column = 두 vector / the 2×2 grid matrix whose columns are two vectors */
const M2 = (p, q) => [[p[0], q[0]], [p[1], q[1]]];

/* ---------- §1 셋째 vector와 평면 / the third vector and the plane ---------- */
(function () {
  let h = 4.5;
  const v1 = [1, 0, 1], v2 = [0, 1, 1];
  const f = fig3("cv1", H3, (S, c) => {
    const v3 = [1, 2, h], foot = [1, 2, 3];
    S.axes({ x: [-0.5, 2.6], y: [-0.5, 3.4], z: [-0.5, 5.6], ticks: 1, labels: t => t > 0 && t < 5 });
    S.plane([0.6, 1.1, 1.7], [-1, -1, 1], 2.1, { color: c.muted, alpha: 0.2, n: 8 });
    box3(S, c, v1, v2, v3);
    S.arrow(O3, v1, { color: c.miss, lw: 3.2 }); S.label(v1, "v₁", { color: c.miss, bold: true, dx: 8, dy: 4 });
    S.arrow(O3, v2, { color: c.ok, lw: 3.2 }); S.label(v2, "v₂", { color: c.ok, bold: true, dx: 8, dy: 4 });
    S.arrow(O3, v3, { color: c.sig, lw: 3.2 }); S.label(v3, "v₃", { color: c.sig, bold: true, dx: 8, dy: -4 });
    if (Math.abs(h - 3) > 1e-9) { S.curve([v3, foot], { color: c.vio, lw: 2, dash: [5, 4], bias: 0.05 }); S.label(V3.lerp(v3, foot, 0.5), "h − 3", { color: c.vio, size: 12, dx: 8, dy: 4 }); }
    S.point(foot, { r: 4, fill: c.vio });
    S.text2d(12, 20, tr("회색 = span{v₁, v₂}", "grey = span{v₁, v₂}"), { color: c.muted, size: 12, halo: true });
  }, { az: 30, el: 18, range: 3.5, center: [0.8, 1.3, 2.3] });
  function upd() {
    const d = h - 3, parts = [{ tex: "\\det[\\Co{\\mathbf v_1}\\ \\Cg{\\mathbf v_2}\\ \\Cb{\\mathbf v_3}] = h - 3 = " + numTex(d) }, { br: true }];
    if (Math.abs(d) < 1e-9) parts.push(tr("dependent: v₃가 평면 안에 들어와 상자가 납작해졌습니다. ", "Dependent: v₃ has dropped into the plane and the box is flat. "), { tex: "\\Cb{\\mathbf v_3} = \\Co{\\mathbf v_1} + 2\\Cg{\\mathbf v_2}" });
    else parts.push(tr("independent: v₃의 끝이 평면에서 z 방향으로 " + fx(Math.abs(d), 2) + "만큼 " + (d > 0 ? "위" : "아래") + "에 있어 상자의 부피가 |h − 3| = " + fx(Math.abs(d), 2) + "입니다.", "Independent: v₃'s tip sits " + fx(Math.abs(d), 2) + (d > 0 ? " above" : " below") + " the plane in the z direction, so the box has volume |h − 3| = " + fx(Math.abs(d), 2) + "."));
    readMix("r1", parts);
  }
  bindRange("i1h", "o1h", v => fx(v, 2), v => { h = v; f.repaint(); upd(); });
  upd();
})();

/* ---------- §2 유도 띠 / derivation strip ---------- */
(function () {
  const v = [[2, 1], [1, 3], [4, 7]];
  fig2("d2a", HS, (P, c) => {
    P.grid(1); P.axes({ ticks: 1, labels: false });
    v.forEach((p, i) => { P.arrow([0, 0], p, { color: IDX(c)[i], lw: 2.8 }); P.label(p, "v" + SUBN[i], { color: IDX(c)[i], bold: true, dx: [8, -26, 6][i], dy: [14, -2, 0][i] }); });
  }, { xr: [-1, 5], yr: [-1, 7.6], hint: null });
  fig("d2b", HS, (ctx, w, h, c) => colTable(ctx, w, h, c, { nums: [["2", "1", "4"], ["1", "3", "7"]], cols: IDX(c).slice(0, 3), names: ["v₁", "v₂", "v₃"], mult: ["c₁", "c₂", "c₃"], rhs: "= 0" }));
  fig2("d2c", HS, (P, c) => {
    P.grid(1); P.axes({ ticks: 1, labels: false });
    const a = [-2, -1], b = [-4, -7];
    P.arrow([0, 0], a, { color: c.miss, lw: 2.8 }); P.label(V2.mul(a, 0.5), "−v₁", { color: c.miss, bold: true, dx: -8, dy: 18 });
    P.arrow(a, b, { color: c.ok, lw: 2.8 }); P.label(V2.lerp(a, b, 0.5), "−2v₂", { color: c.ok, bold: true, dx: -44, dy: 4 });
    P.arrow(b, [0, 0], { color: c.sig, lw: 2.8 }); P.label(V2.lerp(b, [0, 0], 0.5), "+v₃", { color: c.sig, bold: true, dx: 8, dy: 6 });
    P.circle([0, 0], 0.35, { color: c.vio, lw: 2.4 }); P.label([0, 0], "0", { color: c.vio, dx: 10, dy: -8, size: 14 });
  }, { xr: [-5, 1.4], yr: [-7.6, 1], hint: null });
})();

/* ---------- §2 판정 / the test ---------- */
(function () {
  const SETS = {
    A: [[1, 0, 1], [0, 1, 1], [1, 1, 0]],
    B: [[1, 0, 1], [0, 1, 1], [1, 2, 3]],
    C: [[1, 2, 0], [2, 4, 0]],
    D: [[1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 1]]
  };
  let cur = "A";
  const solve = () => {
    const vs = SETS[cur], A = vs[0].map((_, i) => vs.map(v => v[i])), R = rrefOf(A), nb = nullBasis(R.M, R.piv, vs.length);
    return { vs, A, R, rel: nb.length ? intVec(nb[0]) : null };
  };
  const f = fig3("cv2", H3, (S, c) => {
    const st = solve(), cols = IDX(c);
    const mx = [0, 1, 2].map(k => Math.max(1, ...st.vs.map(v => v[k])));
    S.axes({ x: [-0.3, mx[0] + 0.6], y: [-0.3, mx[1] + 0.6], z: [-0.3, mx[2] + 0.6], ticks: 1, labels: t => t > 0 && t < 4 });
    st.vs.forEach((v, i) => { S.arrow(O3, v, { color: cols[i], lw: 3 }); S.label(v, "v" + SUBN[i], { color: cols[i], bold: true, dx: 8, dy: i % 2 ? 12 : -6 }); });
    if (st.rel) {
      let p = O3;
      st.rel.forEach((k, i) => { if (!k) return; const q = V3.add(p, V3.mul(st.vs[i], k)); S.arrow(p, q, { color: c.vio, lw: 2, dash: [6, 4], head: 9, bias: 0.08 }); p = q; });
      S.point(O3, { r: 5, fill: c.vio });
    }
  }, { az: 32, el: 20, range: 2.2, center: [0.6, 0.8, 0.8] });
  function upd() {
    const st = solve(), n = st.vs.length;
    const parts = [{ tex: texMat(st.A, { col: IDXT.slice(0, n).map(x => x || null) }) + " \\to " + texMat(st.R.M, { piv: st.R.piv }) }, { br: true }];
    if (!st.rel) parts.push(tr("모든 column에 pivot: Ac = 0의 해는 c = 0뿐이라 independent입니다.", "A pivot in every column: c = 0 is the only solution of Ac = 0, so the vectors are independent."));
    else parts.push(tr("pivot 없는 column이 있어 dependent. 보라 사슬: ", "A column without a pivot, so dependent. The violet chain: "), { tex: relTex(st.rel) });
    readMix("r2", parts);
  }
  const zoom = () => { const m = Math.max(...SETS[cur].flat()); f.view.range = Math.max(1.9, 0.62 * m + 0.6); f.view.center = [0.6, m > 3 ? 1.4 : 0.8, 0.8]; };
  bindSeg("i2s", v => { cur = v; zoom(); f.repaint(); upd(); });
  zoom();
  upd();
})();

/* ---------- §3 basis ---------- */
(function () {
  let b1 = [2, 1], b2 = [1, 2], v3 = [-1, 1.5], mode = "2";
  const f = fig2("cv3", H2, (P, c) => {
    P.grid(1, { alpha: 0.5 }); P.axes({ ticks: 1, labels: t => t % 2 === 0 });
    P.tgrid(M2(b1, b2), { color: c.sig, alpha: 0.32, n: 16 });
    const det = V2.cross(b1, b2);
    if (mode === "3") {
      P.arrow([0, 0], v3, { color: c.sig, lw: 3 }); P.point(v3, { r: 5, fill: c.sig, ring: true }); P.label(v3, "v₃", { color: c.sig, bold: true, dx: -26, dy: -6 });
      if (Math.abs(det) > 1e-9) {   // v3 = a b1 + b b2 (보라 점선) / v3 as a combination (violet dashed)
        const a = V2.cross(v3, b2) / det, bb = V2.cross(b1, v3) / det, p = V2.mul(b1, a);
        P.arrow([0, 0], p, { color: c.vio, lw: 1.8, dash: [6, 4] }); P.arrow(p, v3, { color: c.vio, lw: 1.8, dash: [6, 4] });
      }
    }
    P.arrow([0, 0], b1, { color: c.miss, lw: 3.2 }); P.point(b1, { r: 5.5, fill: c.miss, ring: true }); P.label(b1, "b₁", { color: c.miss, bold: true, dx: 9, dy: 4 });
    P.arrow([0, 0], b2, { color: c.ok, lw: 3.2 }); P.point(b2, { r: 5.5, fill: c.ok, ring: true }); P.label(b2, "b₂", { color: c.ok, bold: true, dx: 9, dy: -4 });
  }, {
    xr: [-4, 5], yr: [-3, 4.5],
    pick: (x, y, f) => f.near(mode === "3" ? [b1, b2, v3] : [b1, b2], x, y),
    drag: (i, x, y) => { const p = [clamp(snap(x), -4, 5), clamp(snap(y), -3, 4.5)]; if (!p[0] && !p[1]) return; if (i === 0) b1 = p; else if (i === 1) b2 = p; else v3 = p; upd(); }
  });
  function upd() {
    const det = V2.cross(b1, b2), parts = [{ tex: "\\det[\\Co{\\mathbf b_1}\\ \\Cg{\\mathbf b_2}] = " + Q.of(det).tex() }, "   "];
    if (mode === "2") parts.push(Math.abs(det) > 1e-9 ? tr("independent이고 평면 전체를 덮습니다: R²의 basis.", "Independent and covering the whole plane: a basis of R².") : tr("평행: 격자가 직선 하나로 납작해져 R²를 span하지 못합니다. basis가 아님.", "Parallel: the grid collapses onto one line and cannot span R². Not a basis."));
    else if (Math.abs(det) > 1e-9) {
      const a = Q.of(V2.cross(v3, b2)).div(Q.of(det)), b = Q.of(V2.cross(b1, v3)).div(Q.of(det));
      parts.push(tr("평면을 덮지만 셋은 dependent (보라 점선): ", "They cover the plane, but the three are dependent (violet dashed): "), { tex: "\\Cb{\\mathbf v_3} = " + a.tex() + "\\,\\Co{\\mathbf b_1} + (" + b.tex() + ")\\,\\Cg{\\mathbf b_2}" }, tr(". 하나를 빼야 basis.", ". Drop one to get a basis."));
    } else parts.push(tr("b₁ ∥ b₂라 b₁, b₂로는 부족하고, 셋을 합쳐도 R²의 vector 셋이라 dependent입니다. basis가 아님.", "b₁ ∥ b₂ is not enough on its own, and three vectors in R² are dependent anyway. Not a basis."));
    readMix("r3", parts);
  }
  bindSeg("i3s", v => { mode = v; f.repaint(); upd(); });
  upd();
})();

/* ---------- §4 유도 띠 / derivation strip ---------- */
(function () {
  const b1 = [2, 1], b2 = [-1, 1], x = [4, 5], opt = { xr: [-2.5, 6.5], yr: [-1, 6.5], hint: null };
  const base = (P, c) => { P.tgrid(M2(b1, b2), { color: c.sig, alpha: 0.3, n: 10 }); P.axes({ ticks: 0, labels: false }); };
  fig2("d4a", HS, (P, c) => {
    base(P, c);
    P.arrow([0, 0], b1, { color: c.miss, lw: 3 }); P.label(b1, "b₁", { color: c.miss, bold: true, dx: 6, dy: 12 });
    P.arrow([0, 0], b2, { color: c.ok, lw: 3 }); P.label(b2, "b₂", { color: c.ok, bold: true, dx: -22, dy: -4 });
    P.point(x, { r: 6, fill: c.fa }); P.label(x, "x", { color: c.fa, bold: true, dx: 9, dy: -6, size: 15 });
  }, opt);
  fig2("d4b", HS, (P, c) => {
    base(P, c);
    for (let k = 0; k < 3; k++) P.arrow(V2.mul(b1, k), V2.mul(b1, k + 1), { color: c.miss, lw: 3, head: 8 });
    for (let k = 0; k < 2; k++) P.arrow(V2.add([6, 3], V2.mul(b2, k)), V2.add([6, 3], V2.mul(b2, k + 1)), { color: c.ok, lw: 3, head: 8 });
    P.label([3, 1.5], "3b₁", { color: c.miss, bold: true, dx: 4, dy: 16 }); P.label([5, 4], "2b₂", { color: c.ok, bold: true, dx: 12, dy: 16 });
    P.point(x, { r: 6, fill: c.fa }); P.label(x, "x", { color: c.fa, bold: true, dx: -18, dy: -6, size: 15 });
  }, opt);
  fig("d4c", HS, (ctx, w, h, c) => colTable(ctx, w, h, c, { nums: [["2", "−1", "4"], ["1", "1", "5"]], cols: [c.miss, c.ok, c.fa], names: ["b₁", "b₂", "x"], mult: ["c₁", "c₂", "="], bar: 2 }));
})();

/* ---------- §4 좌표 / coordinates ---------- */
(function () {
  let b1 = [2, 1], b2 = [-1, 1], x = [4, 5];
  const f = fig2("cv4", H2, (P, c) => {
    P.grid(1, { alpha: 0.45 }); P.axes({ ticks: 1, labels: t => t % 2 === 0 });
    const det = V2.cross(b1, b2);
    P.tgrid(M2(b1, b2), { color: c.sig, alpha: 0.34, n: 18 });
    if (Math.abs(det) > 1e-9) {
      const c1 = V2.cross(x, b2) / det, c2 = V2.cross(b1, x) / det, p = V2.mul(b1, c1);
      P.arrow([0, 0], p, { color: c.miss, lw: 3.4 }); P.arrow(p, x, { color: c.ok, lw: 3.4 });
      P.label(V2.mul(p, 0.5), "c₁b₁", { color: c.miss, bold: true, dx: 6, dy: 16 }); P.label(V2.lerp(p, x, 0.5), "c₂b₂", { color: c.ok, bold: true, dx: 8, dy: 0 });
    }
    P.arrow([0, 0], b1, { color: c.miss, lw: 2, alpha: 0.6 }); P.point(b1, { r: 5.5, fill: c.miss, ring: true }); P.label(b1, "b₁", { color: c.miss, bold: true, dx: 8, dy: 14 });
    P.arrow([0, 0], b2, { color: c.ok, lw: 2, alpha: 0.6 }); P.point(b2, { r: 5.5, fill: c.ok, ring: true }); P.label(b2, "b₂", { color: c.ok, bold: true, dx: -24, dy: -4 });
    P.point(x, { r: 6.5, fill: c.fa, ring: true }); P.label(x, "x " + ptS(x), { color: c.fa, bold: true, dx: 10, dy: -8 });
  }, {
    xr: [-4, 7], yr: [-2, 7],
    pick: (xx, yy, f) => f.near([x, b1, b2], xx, yy),
    drag: (i, xx, yy) => { const p = [clamp(snap(xx), -4, 7), clamp(snap(yy), -2, 7)]; if (i === 0) x = p; else { if (!p[0] && !p[1]) return; if (i === 1) b1 = p; else b2 = p; } upd(); }
  });
  function upd() {
    const det = V2.cross(b1, b2);
    if (Math.abs(det) < 1e-9) { readMix("r4", [tr("b₁ ∥ b₂: basis가 아니라 주소를 정할 수 없습니다.", "b₁ ∥ b₂: not a basis, so no address can be fixed.")]); return; }
    const c1 = Q.of(V2.cross(x, b2)).div(Q.of(det)), c2 = Q.of(V2.cross(b1, x)).div(Q.of(det));
    readMix("r4", [{ tex: "[\\Cr{\\mathbf x}]_B = \\Cv{(" + c1.tex() + ",\\ " + c2.tex() + ")}" }, tr("   확인: ", "   check: "), { tex: c1.tex() + "\\Co{\\begin{bmatrix}" + numTex(b1[0]) + "\\\\" + numTex(b1[1]) + "\\end{bmatrix}} + (" + c2.tex() + ")\\Cg{\\begin{bmatrix}" + numTex(b2[0]) + "\\\\" + numTex(b2[1]) + "\\end{bmatrix}} = \\Cr{\\begin{bmatrix}" + numTex(x[0]) + "\\\\" + numTex(x[1]) + "\\end{bmatrix}}" }]);
  }
  upd();
})();

/* ---------- §5 유도 띠 / derivation strip ---------- */
(function () {
  const v = [[2, 1], [1, 3], [-1, 2]];
  fig2("d5a", HS, (P, c) => {
    P.grid(1); P.axes({ ticks: 1, labels: false });
    v.forEach((p, i) => P.arrow([0, 0], p, { color: IDX(c)[i], lw: 1.6, alpha: 0.45 }));
    P.arrow([0, 0], [2, 1], { color: c.miss, lw: 2.8 }); P.arrow([2, 1], [1, -2], { color: c.ok, lw: 2.8 }); P.arrow([1, -2], [0, 0], { color: c.sig, lw: 2.8 });
    P.label([1, 0.5], "v₁", { color: c.miss, bold: true, dx: -4, dy: -10 }); P.label([1.5, -0.5], "−v₂", { color: c.ok, bold: true, dx: 8, dy: 6 }); P.label([0.5, -1], "+v₃", { color: c.sig, bold: true, dx: -34, dy: 6 });
    P.circle([0, 0], 0.28, { color: c.vio, lw: 2.4 });
  }, { xr: [-1.6, 3.2], yr: [-2.6, 3.4], hint: null });
  fig3("d5b", HS, (S, c) => {
    S.axes({ x: [-0.3, 2.4], y: [-1.4, 1.8], z: [-0.3, 3.4], ticks: 0, labels: false });
    S.plane([0.9, 0.2, 1.1], [-1, -1, 1], 1.9, { color: c.muted, alpha: 0.22, n: 6 });
    S.arrow(O3, [1, 0, 1], { color: c.muted, lw: 1.6, dash: [5, 4] }); S.label([1, 0, 1], "b₁", { color: c.muted, size: 12, dx: -20, dy: 10 });
    S.arrow(O3, [0, 1, 1], { color: c.muted, lw: 1.6, dash: [5, 4] }); S.label([0, 1, 1], "b₂", { color: c.muted, size: 12, dx: 6, dy: -4 });
    [[1, 1, 2], [1, -1, 0], [2, 1, 3]].forEach((w, i) => { S.arrow(O3, w, { color: IDX(c)[i], lw: 2.8 }); S.label(w, "w" + SUBN[i], { color: IDX(c)[i], bold: true, dx: 7, dy: i === 1 ? 12 : -4 }); });
  }, { az: 28, el: 18, range: 2.6, center: [0.9, 0.2, 1.4], hint: false });
  fig2("d5c", HS, (P, c) => {
    P.tgrid([[1, 0], [0, 1]], { color: c.miss, alpha: 0.32, n: 8 });
    P.tgrid(M2([1, 1], [-1, 0.5]), { color: c.sig, alpha: 0.38, n: 8 });
    P.arrow([0, 0], [1, 0], { color: c.miss, lw: 2.8 }); P.arrow([0, 0], [0, 1], { color: c.miss, lw: 2.8 });
    P.arrow([0, 0], [1, 1], { color: c.sig, lw: 2.8 }); P.arrow([0, 0], [-1, 0.5], { color: c.sig, lw: 2.8 });
    P.text(P.w - 8, 18, tr("B: vector 2개", "B: 2 vectors"), { color: c.miss, size: 12.5, w: "700", align: "right" });
    P.text(P.w - 8, 36, tr("C: vector 2개", "C: 2 vectors"), { color: c.sig, size: 12.5, w: "700", align: "right" });
  }, { xr: [-2.6, 2.6], yr: [-2, 2.6], hint: null });
})();

/* ---------- §5 평면의 vector 셋 / three vectors in the plane ---------- */
(function () {
  const vs = [[2, 1], [1, 3], [-1, 2]];
  const rel = () => {
    const A = [[vs[0][0], vs[1][0], vs[2][0]], [vs[0][1], vs[1][1], vs[2][1]]], R = rrefOf(A), nb = nullBasis(R.M, R.piv, 3);
    return { A, R, c: nb.length ? intVec(nb[0]) : null };
  };
  const f = fig2("cv5", H2, (P, c) => {
    const st = rel(), cols = IDX(c);
    P.grid(1, { alpha: 0.5 }); P.axes({ ticks: 1, labels: t => t % 2 === 0 });
    if (st.c) {
      let p = [0, 0];
      st.c.forEach((k, i) => { if (!k) return; const q = V2.add(p, V2.mul(vs[i], k)); P.arrow(p, q, { color: c.vio, lw: 2, dash: [6, 4] }); P.label(V2.lerp(p, q, 0.5), (k === 1 ? "" : k === -1 ? "−" : fx(k, 0)) + "v" + SUBN[i], { color: c.vio, size: 12, dx: 6, dy: -6 }); p = q; });
      P.circle([0, 0], 0.3, { color: c.vio, lw: 2.4 });
    }
    vs.forEach((v, i) => { P.arrow([0, 0], v, { color: cols[i], lw: 3 }); P.point(v, { r: 5.5, fill: cols[i], ring: true }); P.label(v, "v" + SUBN[i], { color: cols[i], bold: true, dx: 9, dy: -6 }); });
  }, {
    xr: [-5, 5], yr: [-4, 5],
    pick: (x, y, f) => f.near(vs, x, y),
    drag: (i, x, y) => { const p = [clamp(snap(x), -5, 5), clamp(snap(y), -4, 5)]; if (!p[0] && !p[1]) return; vs[i] = p; upd(); }
  });
  function upd() {
    const st = rel();
    readMix("r5", [{ tex: texMat(st.A, { col: ["\\Co", "\\Cg", "\\Cb"] }) + " \\to " + texMat(st.R.M, { piv: st.R.piv }) }, "   rank " + st.R.piv.length + "  ", { br: true },
      tr("관계 (보라 사슬): ", "Relation (the violet chain): "), { tex: relTex(st.c) }, st.R.piv.length < 2 ? tr("  · 셋이 한 직선 위: 관계가 둘 (이 그림은 그중 하나).", "  · all three on one line: two relations (the picture shows one).") : ""]);
  }
  upd();
})();

/* ---------- §6 Col A, Nul A ---------- */
(function () {
  const A = [[1, 2, 0, 1], [2, 4, 1, 4], [3, 6, 1, 5]];
  const R = rrefOf(A), cols = [0, 1, 2, 3].map(j => A.map(r => r[j])), rc = [0, 1, 2, 3].map(j => R.M.map(r => Number(r[j])));
  const piv = R.piv.map(p => p[1]);
  let mode = "A";
  const f = fig3("cv6", H3, (S, c) => {
    const cl = IDX(c);
    S.axes({ x: [-0.3, 2.6], y: [-0.3, 4.6], z: [-0.3, 6.4], ticks: 1, labels: t => t > 0 && t < 6 && t % 2 === 0 });
    if (mode === "A") {
      S.plane([0.9, 2, 2.9], [-1, -1, 1], 2.6, { color: c.ok, alpha: 0.2, n: 8 });
      S.label([0.9 + 1.6, 2 - 1.2, 2.9 + 0.4], "Col A", { color: c.ok, size: 13, w: "700" });
      cols.forEach((v, j) => { const p = piv.includes(j); S.arrow(O3, v, { color: cl[j], lw: p ? 3.4 : 1.8, dash: p ? null : [6, 4] }); S.label(v, "a" + SUBN[j], { color: cl[j], bold: true, dx: 8, dy: j === 3 ? 12 : -4 }); });
    } else {
      S.plane([1, 1, 0], [0, 0, 1], 2.2, { color: c.fa, alpha: 0.16, n: 8 });
      S.label([2.6, 0, 0], "Col R ≠ Col A", { color: c.fa, size: 13, w: "700", dx: 4, dy: 18 });
      rc.forEach((v, j) => { const p = piv.includes(j); S.arrow(O3, v, { color: cl[j], lw: p ? 3.4 : 1.8, dash: p ? null : [6, 4] }); S.label(v, "r" + SUBN[j], { color: cl[j], bold: true, dx: 8, dy: j === 1 ? 14 : -4 }); });
      S.plane([0.9, 2, 2.9], [-1, -1, 1], 2.6, { color: c.ok, alpha: 0.08, n: 4 });
    }
  }, { az: 36, el: 18, range: 4, center: [0.9, 2, 2.6] });
  function upd() {
    const nb = nullBasis(R.M, R.piv, 4).map(v => texVec(v));
    const parts = [{ tex: texMat(A, { col: ["\\Co", "\\Cg", "\\Cb", null] }) + " \\to " + texMat(R.M, { piv: R.piv }) }, { br: true },
      tr("Col A의 basis = A의 pivot column ", "Basis of Col A = the pivot columns of A "), { tex: "\\Co{\\mathbf a_1} = (1, 2, 3),\\ \\Cb{\\mathbf a_3} = (0, 1, 1)" }, { br: true },
      tr("Nul A의 basis (special solution): ", "Basis of Nul A (special solutions): "), { tex: "\\Cv{" + nb.join("},\\ \\Cv{") + "}" }];
    if (mode === "R") parts.push({ br: true }, tr("RREF의 column은 바닥 z = 0을 span합니다: Col A와 다른 평면. 그래서 basis는 A에서 가져옵니다.", "The RREF's columns span the floor z = 0, a different plane from Col A; that is why the basis comes from A."));
    readMix("r6", parts);
  }
  bindSeg("i6s", v => { mode = v; f.repaint(); upd(); });
  upd();
})();

/* ---------- §7 좌표 바꾸기 / changing coordinates ---------- */
(function () {
  const b1 = [1, 0], b2 = [1, 2], c1 = [1, 1], c2 = [-1, 1];
  let x = [3, 4], walk = "B";
  const coords = (p, q, v) => { const d = V2.cross(p, q); return [Q.of(V2.cross(v, q)).div(Q.of(d)), Q.of(V2.cross(p, v)).div(Q.of(d))]; };
  const f = fig2("cv7", H2, (P, c) => {
    P.axes({ ticks: 1, labels: t => t % 2 === 0 });
    P.tgrid(M2(b1, b2), { color: c.miss, alpha: 0.3, n: 12 });
    P.tgrid(M2(c1, c2), { color: c.sig, alpha: 0.3, n: 12 });
    const [p1, p2] = walk === "B" ? [b1, b2] : [c1, c2], [k1, k2] = coords(p1, p2, x), col = walk === "B" ? c.miss : c.sig, mid = V2.mul(p1, +k1);
    P.arrow([0, 0], mid, { color: col, lw: 3.4 }); P.arrow(mid, x, { color: col, lw: 3.4, dash: [8, 5] });
    P.label(V2.mul(mid, 0.5), k1.toString() + (walk === "B" ? "·b₁" : "·c₁"), { color: col, bold: true, dx: 4, dy: 22 });
    P.label(V2.lerp(mid, x, 0.5), k2.toString() + (walk === "B" ? "·b₂" : "·c₂"), { color: col, bold: true, dx: 8, dy: -4 });
    [[b1, "b₁", c.miss], [b2, "b₂", c.miss], [c1, "c₁", c.sig], [c2, "c₂", c.sig]].forEach(([v, s, cc]) => { P.arrow([0, 0], v, { color: cc, lw: 2.4 }); P.label(v, s, { color: cc, bold: true, dx: s === "c₂" ? -24 : 6, dy: -8 }); });
    P.point(x, { r: 6.5, fill: c.fa, ring: true }); P.label(x, "x " + ptS(x), { color: c.fa, bold: true, dx: 10, dy: -8 });
  }, {
    xr: [-4, 6], yr: [-2.5, 6],
    pick: (xx, yy, f) => f.near([x], xx, yy),
    drag: (i, xx, yy) => { x = [clamp(snap(xx), -4, 6), clamp(snap(yy), -2.5, 6)]; upd(); }
  });
  function upd() {
    const xb = coords(b1, b2, x), xc = coords(c1, c2, x);
    const P = [[new Q(1, 2), new Q(3, 2)], [new Q(-1, 2), new Q(1, 2)]];  // C⁻¹B (ch08_numbers.py)
    const Px = [P[0][0].mul(xb[0]).add(P[0][1].mul(xb[1])), P[1][0].mul(xb[0]).add(P[1][1].mul(xb[1]))];
    readMix("r7", [{ tex: "[\\Cr{\\mathbf x}]_B = (" + xb[0].tex() + ",\\ " + xb[1].tex() + "),\\qquad [\\Cr{\\mathbf x}]_C = (" + xc[0].tex() + ",\\ " + xc[1].tex() + ")" }, { br: true },
      { tex: "P_{C\\leftarrow B} = C^{-1}B = " + texMat(P, { slash: true }) + ",\\quad P\\,[\\mathbf x]_B = (" + Px[0].tex() + ",\\ " + Px[1].tex() + ")" }, "  ", Px[0].eq(xc[0]) && Px[1].eq(xc[1]) ? tr("= C-주소 ✓", "= the C-address ✓") : ""]);
  }
  bindSeg("i7s", v => { walk = v; f.repaint(); });
  upd();
})();
