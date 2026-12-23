/* 9장 row space와 rank: 그림 code (la.js, la3d.js, la2d.js 다음에 읽는다)
   Chapter 9, Row Space and Rank: figure code (loaded after la.js, la3d.js and la2d.js)
   색 약속 / colour code: 1·2·3번째 row (또는 column) = 주황·초록·파랑; Row A = 파랑 평면, Nul A = 보라 직선, Col A = 초록 평면, Nul Aᵀ = 주황 직선, b = 빨강
   rows (or columns) 1, 2, 3 = orange, green, blue; Row A = blue plane, Nul A = violet line, Col A = green plane, Nul Aᵀ = orange line, b = red */
"use strict";

const H3 = w => Math.round(Math.min(470, Math.max(300, w * 0.64)));   // 3D 그림 높이 / 3D figure height
const H3h = w => Math.round(Math.min(400, Math.max(280, w * 0.82)));  // 나란한 두 3D 그림 / two 3D figures side by side
const HS = w => Math.round(Math.min(230, Math.max(180, w * 0.86)));   // 유도 띠 그림 높이 / derivation-strip picture height
const IDX = c => [c.miss, c.ok, c.sig, c.ink];
const IDXT = ["\\Co", "\\Cg", "\\Cb", ""];
const SUBN = ["₁", "₂", "₃", "₄", "₅"];
const O3 = [0, 0, 0];
const A3 = [[1, 2, 1], [2, 4, 3], [3, 6, 4]];                          // 1절의 matrix / the matrix of section 1
// 반올림했으면 ≈, 아니면 = / '≈' when the shown value is rounded, '=' otherwise
const eqs = (v, d) => (Math.abs(v * 10 ** d - Math.round(v * 10 ** d)) < 1e-6 ? " = " : " \\approx ");
const ptS = p => "(" + p.map(v => fx(v, 2)).join(", ") + ")";

const rrefOf = A => { const st = rowSteps(A, { rref: true }); return st[st.length - 1]; };
function nullBasis(R, piv, n) {
  const pc = piv.map(p => p[1]);
  return [...Array(n).keys()].filter(j => !pc.includes(j)).map(f => {
    const v = Array.from({ length: n }, () => Q.of(0)); v[f] = Q.of(1);
    piv.forEach(([r, cc]) => { v[cc] = R[r][f].neg(); });
    return v;
  });
}
function intVec(v) {
  const qs = v.map(x => Q.of(x)); let L = 1;
  qs.forEach(q => { L = L / gcdI(L, q.d) * q.d; });
  let iv = qs.map(q => q.n * (L / q.d)), g = 0;
  iv.forEach(x => { g = g === 0 ? Math.abs(x) : gcdI(g, x); }); g = g || 1;
  iv = iv.map(x => x / g);
  const first = iv.find(x => x !== 0);
  return first < 0 ? iv.map(x => -x) : iv;
}
const tvec = v => "(" + v.map(x => Q.of(x).tex()).join(",\\ ") + ")";
/* 직각 표시 (3D) / right-angle mark in 3D at q between unit directions u, v */
function rightMark3(S, q, u, v, s, color) {
  S.curve([V3.add(q, V3.mul(u, s)), V3.add(V3.add(q, V3.mul(u, s)), V3.mul(v, s)), V3.add(q, V3.mul(v, s))], { color, lw: 1.6, bias: 0.06 });
}
/* 세 vector의 parallelepiped / the parallelepiped of three vectors */
function box3(S, c, a, b, d) {
  const P = (i, j, k) => V3.add(V3.add(V3.mul(a, i), V3.mul(b, j)), V3.mul(d, k));
  [[P(0, 0, 0), P(1, 0, 0), P(1, 1, 0), P(0, 1, 0)], [P(0, 0, 1), P(1, 0, 1), P(1, 1, 1), P(0, 1, 1)],
   [P(0, 0, 0), P(1, 0, 0), P(1, 0, 1), P(0, 0, 1)], [P(0, 1, 0), P(1, 1, 0), P(1, 1, 1), P(0, 1, 1)],
   [P(0, 0, 0), P(0, 1, 0), P(0, 1, 1), P(0, 0, 1)], [P(1, 0, 0), P(1, 1, 0), P(1, 1, 1), P(1, 0, 1)]]
    .forEach(q => S.poly(q, { fill: c.vio, alpha: 0.13, stroke: c.vio, lw: 1, salpha: 0.5, shade: false }));
}
/* 원점을 지나는 평면 조각: normal n, 가운데 p0 / a patch of the plane through 0 with normal n, centred at p0 */
function subPlane(S, n, p0, half, color, alpha = 0.2) {
  const k = V3.dot(n, p0) / V3.dot(n, n);
  S.plane(V3.sub(p0, V3.mul(n, k)), n, half, { color, alpha, n: 8 });
}
/* 원점을 지나는 직선 / a line through 0 */
function subLine(S, d, L, color, lw = 3.2) { const u = V3.unit(d); S.curve([V3.mul(u, -L), V3.mul(u, L)], { color, lw, bias: 0.06 }); }

/* ---------- §1 row space ---------- */
(function () {
  let mode = "row";
  const nul = [-2, 1, 0];
  const f = fig3("cv1", H3, (S, c) => {
    S.axes({ x: [-2.4, 3.6], y: [-0.5, 6.6], z: [-0.5, 4.6], ticks: 1, labels: t => t > 0 && t % 2 === 0 });
    subPlane(S, [2, -1, 0], [1.2, 2.4, 1.9], 2.7, c.sig, 0.18);
    S.label([0.4, 0.8, 4.3], "Row A", { color: c.sig, size: 13, w: "700", dx: 8 });
    A3.forEach((r, i) => { S.arrow(O3, r, { color: IDX(c)[i], lw: 3 }); S.label(r, "r" + SUBN[i], { color: IDX(c)[i], bold: true, dx: 8, dy: i === 1 ? 12 : -4 }); });
    if (mode === "nul") {
      const u = V3.unit(nul);
      subLine(S, nul, 3, c.vio); S.label(V3.mul(u, 2.7), "Nul A", { color: c.vio, size: 13, w: "700", dx: 4, dy: 16 });
      rightMark3(S, O3, u, V3.unit([1, 2, 0]), 0.45, c.vio); rightMark3(S, O3, u, [0, 0, 1], 0.45, c.vio);
    }
  }, { az: -55, el: 16, range: 4.3, center: [0.8, 2.4, 1.8] });
  function upd() {
    const R = rrefOf(A3);
    const parts = [{ tex: texMat(A3, { cell: (s, i) => IDXT[i] + "{" + s + "}" }) + " \\to " + texMat(R.M, { piv: R.piv }) }, { br: true },
      tr("Row A의 basis (RREF의 0 아닌 row): ", "Basis of Row A (nonzero rows of the RREF): "), { tex: "(1, 2, 0),\\ (0, 0, 1)" }, tr(" · dim Row A = 2", " · dim Row A = 2")];
    if (mode === "nul") parts.push({ br: true }, tr("Nul A = span", "Nul A = span"), { tex: "\\{\\Cv{(-2, 1, 0)}\\}" }, tr(": 세 row와의 dot product가 모두 0", ": its dot products with all three rows are 0"), { tex: "\\ (-2 + 2 + 0 = 0,\\ -4 + 4 + 0 = 0,\\ -6 + 6 + 0 = 0)" });
    readMix("r1", parts);
  }
  bindSeg("i1s", v => { mode = v; f.repaint(); upd(); });
  upd();
})();

/* ---------- §2 유도 띠 (3D, 같이 돌기) / derivation strip (3D, rotating together) ---------- */
(function () {
  const r1 = [1, 2, 1], r2 = [2, 4, 3];
  const base = (S, c) => { S.axes({ x: [-0.5, 2.6], y: [-0.5, 4.8], z: [-0.5, 3.4], ticks: 0, labels: false }); subPlane(S, [2, -1, 0], [1, 2, 1.5], 2, c.sig, 0.18); };
  const opt = k => ({ az: 22, el: 16, range: 3, center: [0.9, 2, 1.5], hint: k === 0 });
  const figs = [
    fig3("d2a", HS, (S, c) => { base(S, c); S.arrow(O3, r1, { color: c.miss, lw: 3 }); S.label(r1, "r₁", { color: c.miss, bold: true, dx: 8, dy: 10 }); S.arrow(O3, r2, { color: c.ok, lw: 3 }); S.label(r2, "r₂", { color: c.ok, bold: true, dx: 8 }); }, opt(0)),
    fig3("d2b", HS, (S, c) => {
      base(S, c);
      S.arrow(O3, r1, { color: c.miss, lw: 2, alpha: 0.5 }); S.arrow(O3, r2, { color: c.ok, lw: 2, alpha: 0.5 });
      S.arrow(r2, [0, 0, 1], { color: c.miss, lw: 1.8, dash: [6, 4] }); S.label(V3.lerp(r2, [0, 0, 1], 0.5), "−2r₁", { color: c.miss, bold: true, dx: 6, dy: -6 });
      S.arrow(O3, [0, 0, 1], { color: c.vio, lw: 3.2 }); S.label([0, 0, 1], "(0, 0, 1)", { color: c.vio, dx: -70, dy: -6 });
    }, opt(1)),
    fig3("d2c", HS, (S, c) => {
      base(S, c);
      S.arrow(O3, [1, 2, 0], { color: c.vio, lw: 3.2 }); S.label([1, 2, 0], "(1, 2, 0)", { color: c.vio, dx: 6, dy: 14 });
      S.arrow(O3, [0, 0, 1], { color: c.vio, lw: 3.2 }); S.label([0, 0, 1], "(0, 0, 1)", { color: c.vio, dx: -70, dy: -6 });
    }, opt(2))
  ];
  link3(figs);
})();

/* ---------- §2 row operation 전후의 row space와 column space / row space and column space through row operations ---------- */
(function () {
  const steps = rowSteps(A3, { rref: true });
  let k = 0;
  const rowsOf = M => M.map(r => r.map(Number)), colsOf = M => [0, 1, 2].map(j => M.map(r => Number(r[j])));
  const fa = fig3("cv2a", H3h, (S, c) => {
    const rows = rowsOf(steps[k].M), op = steps[k].op;
    S.axes({ x: [-0.5, 3.4], y: [-0.5, 6.4], z: [-0.5, 4.4], ticks: 0, labels: false });
    subPlane(S, [2, -1, 0], [1.2, 2.4, 1.8], 2.6, c.sig, 0.18);
    S.text2d(10, 18, tr("row (Rⁿ): Row A", "rows (Rⁿ): Row A"), { color: c.sig, size: 12.5, w: "700", halo: true });
    rows.forEach((r, i) => { if (V3.len(r) < 1e-9) return; const hi = op && op.i === i; S.arrow(O3, r, { color: IDX(c)[i], lw: hi ? 3.6 : 2.6 }); S.label(r, "r" + SUBN[i], { color: IDX(c)[i], bold: true, dx: 7, dy: i === 1 ? 12 : -4 }); });
  }, { az: 24, el: 16, range: 3.9, center: [0.8, 2.4, 1.7] });
  const fb = fig3("cv2b", H3h, (S, c) => {
    const cols = colsOf(steps[k].M), n = V3.cross(cols[0], cols[2]);
    S.axes({ x: [-0.5, 3.4], y: [-0.5, 6.4], z: [-0.5, 4.4], ticks: 0, labels: false });
    if (V3.len(n) > 1e-9) subPlane(S, n, V3.mul(V3.add(V3.add(cols[0], cols[1]), cols[2]), 1 / 3), 2.6, c.ok, 0.2);
    S.text2d(10, 18, tr("column (Rᵐ): Col", "columns (Rᵐ): Col"), { color: c.ok, size: 12.5, w: "700", halo: true });
    cols.forEach((v, j) => { if (V3.len(v) < 1e-9) return; S.arrow(O3, v, { color: IDX(c)[j], lw: 2.6 }); S.label(v, "a" + SUBN[j], { color: IDX(c)[j], bold: true, dx: 7, dy: j === 1 ? 12 : -4 }); });
  }, { az: 24, el: 16, range: 3.9, center: [0.8, 2.4, 1.7] });
  link3([fa, fb]);
  stepper({ reset: "b2r", back: "b2b", next: "b2n", label: "l2" }, steps.length, kk => {
    k = kk; const st = steps[k], op = st.op, oEl = document.getElementById("o2");
    if (!op) oEl.textContent = tr("처음 matrix A", "the matrix A");
    else if (op.t === "mark") oEl.textContent = tr("echelon form", "echelon form");
    else setTex(oEl, opTex(op));
    setTex("m2", texMat(st.M, { piv: op ? st.piv : [], hl: op && op.i !== undefined ? op.i : undefined }), true);
    const cols = colsOf(st.M), n = intVec(V3.cross(cols[0], cols[2]).map(x => Math.round(x * 1e6) / 1e6));
    readMix("r2", [tr("Row A: 늘 같은 평면 ", "Row A: always the same plane "), { tex: "2x - y = 0" }, tr(" · column space: normal ", " · column space: normal "), { tex: tvec(n) }, tr(", 평면 ", ", the plane "), { tex: eqLhs(n, ["x", "y", "z"]) + " = 0" },
      k === steps.length - 1 ? tr(" (RREF: 바닥). dimension은 양쪽 모두 2.", " (RREF: the floor). Both dimensions stay 2.") : ""]);
    fa.repaint(); fb.repaint();
  });
})();

/* ---------- §3 rank: 직선 · 평면 · 상자 / rank: line, plane, box ---------- */
(function () {
  let be = 1, ga = 0;
  const rows = () => [[1, 2, 1], [2, 4, 2 + be], [3 + 2 * ga, 6 - ga, 3 + be]];
  const f = fig3("cv3", H3, (S, c) => {
    const R = rows(), rk = rrefOf(R).piv.length;
    S.axes({ x: [-0.5, 6.2], y: [-0.5, 6.6], z: [-0.5, 4.8], ticks: 1, labels: t => t > 0 && t % 2 === 0 });
    if (rk === 1) subLine(S, R[0], 6, c.sig, 2.4);
    else if (rk === 2) {
      let n = V3.cross(R[0], R[1]); if (V3.len(n) < 1e-9) n = V3.cross(R[0], R[2]);
      subPlane(S, n, V3.mul(V3.add(V3.add(R[0], R[1]), R[2]), 1 / 3), 3, c.sig, 0.18);
    } else box3(S, c, R[0], R[1], R[2]);
    R.forEach((r, i) => { S.arrow(O3, r, { color: IDX(c)[i], lw: 3 }); S.label(r, "r" + SUBN[i], { color: IDX(c)[i], bold: true, dx: 8, dy: i === 1 ? 12 : -4 }); });
    S.text2d(10, 18, rk === 1 ? tr("rank 1: 직선", "rank 1: a line") : rk === 2 ? tr("rank 2: 평면", "rank 2: a plane") : tr("rank 3: R³ 전체 (상자에 부피)", "rank 3: all of R³ (the box has volume)"), { color: rk === 3 ? c.vio : c.sig, size: 13, w: "700", halo: true });
  }, { az: 26, el: 16, range: 4.6, center: [1.8, 2.6, 2] });
  function upd() {
    const R = rows(), rr = rrefOf(R), rk = rr.piv.length;
    readMix("r3", [{ tex: texMat(R, { cell: (s, i) => IDXT[i] + "{" + s + "}" }) + " \\to " + texMat(rr.M, { piv: rr.piv }) }, { br: true },
      { tex: "\\operatorname{rank} = " + rk + " = \\dim\\text{Row } A = \\dim\\text{Col } A,\\qquad \\det = 5\\beta\\gamma" + eqs(5 * be * ga, 2) + numTex(5 * be * ga) }]);
  }
  bindRange("i3b", "o3b", v => fx(v, 2), v => { be = v; f.repaint(); upd(); });
  bindRange("i3g", "o3g", v => fx(v, 2), v => { ga = v; f.repaint(); upd(); });
  upd();
})();

/* ---------- §4 rank–nullity: 판 그리기 / drawing the boards ---------- */
/* 숫자 판 하나 / one board of numbers. o: M (matrix), x0, y0, cw, rh, colStyle(j) → {box, faint}, hiCell(i, j) → 색 / colour */
function board(ctx, c, o) {
  const m = o.M.length, n = o.M[0].length;
  for (let j = 0; j < n; j++) {
    const st = o.colStyle ? o.colStyle(j) : {}, x = o.x0 + j * o.cw;
    if (st.box) { ctx.save(); ctx.strokeStyle = st.box; ctx.lineWidth = 2; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x + 3, o.y0 - 4, o.cw - 6, m * o.rh + 8, 6); else ctx.rect(x + 3, o.y0 - 4, o.cw - 6, m * o.rh + 8); ctx.stroke(); ctx.restore(); }
    for (let i = 0; i < m; i++) {
      const hc = o.hiCell ? o.hiCell(i, j) : null;
      if (hc) { ctx.save(); ctx.fillStyle = hc; ctx.globalAlpha = 0.22; ctx.fillRect(x + 5, o.y0 + i * o.rh + 1, o.cw - 10, o.rh - 2); ctx.restore(); }
      txt(ctx, String(o.M[i][j]), x + o.cw / 2, o.y0 + (i + 0.5) * o.rh + 5, { color: st.faint ? c.muted : c.ink, size: o.fs || 14, align: "center", mono: true });
    }
    if (o.tags) txt(ctx, o.tags[j][0], x + o.cw / 2, o.y0 - 12, { color: o.tags[j][1], size: 11, align: "center", w: "700" });
  }
}
/* pivot·free 막대 / the pivot-free bar */
function rnBar(ctx, c, x0, y, cw, piv, n, o = {}) {
  for (let j = 0; j < n; j++) {
    const p = piv.includes(j), show = o.only ? o.only === (p ? "P" : "F") : true, col = p ? c.sig : c.vio;
    ctx.save(); ctx.globalAlpha = show ? 0.85 : 0.18; ctx.fillStyle = col; ctx.fillRect(x0 + j * cw + 3, y, cw - 6, 16); ctx.restore();
  }
}
const RN_EX = [
  [[1, 2, 0, 1], [2, 4, 1, 4], [3, 6, 1, 5]],
  [[1, 2, 0, 1, 0], [0, 0, 1, 1, 0], [2, 4, 1, 3, 1]],
  [[1, 2, 3], [2, 4, 6]],
  [[1, 0, 1], [0, 1, 1], [1, 1, 0], [1, 1, 1]]
];
(function () {
  const A = RN_EX[0], R = rrefOf(A), piv = R.piv.map(p => p[1]), n = 4, nb = nullBasis(R.M, R.piv, n);
  const layout = (w, h) => { const cw = Math.min(44, (w - 40) / (n + 1)), rh = Math.min(28, (h - 90) / 4); return { cw, rh, x0: (w - n * cw) / 2, y0: 34 }; };
  const tags = c => [0, 1, 2, 3].map(j => (piv.includes(j) ? ["pivot", c.sig] : ["free", c.vio]));
  fig("d4a", HS, (ctx, w, h, c) => {
    const L = layout(w, h);
    board(ctx, c, { M: R.M.map(r => r.map(String)), ...L, tags: tags(c), colStyle: j => ({ box: piv.includes(j) ? c.sig : c.vio }) });
    rnBar(ctx, c, L.x0, L.y0 + 3 * L.rh + 18, L.cw, piv, n);
    txt(ctx, "n = 4 = 2 + 2", w / 2, L.y0 + 3 * L.rh + 54, { color: c.ink, size: 13, align: "center", w: "600" });
  });
  fig("d4b", HS, (ctx, w, h, c) => {
    const L = layout(w, h);
    board(ctx, c, { M: A.map(r => r.map(String)), ...L, tags: tags(c), colStyle: j => (piv.includes(j) ? { box: c.sig } : { faint: true }) });
    rnBar(ctx, c, L.x0, L.y0 + 3 * L.rh + 18, L.cw, piv, n, { only: "P" });
    txt(ctx, tr("A의 pivot column → rank 2", "A's pivot columns → rank 2"), w / 2, L.y0 + 3 * L.rh + 54, { color: c.sig, size: 12.5, align: "center", w: "700" });
  });
  fig("d4c", HS, (ctx, w, h, c) => {
    const cw = Math.min(44, (w - 60) / 3), rh = Math.min(26, (h - 80) / 4.4), x0 = (w - 2 * cw) / 2 + 10, y0 = 28;
    const S = [0, 1, 2, 3].map(i => nb.map(v => String(v[i])));
    board(ctx, c, { M: S, x0, y0, cw, rh, fs: 13.5, colStyle: () => ({ box: c.vio }), hiCell: (i, j) => ((i === 1 && j === 0) || (i === 3 && j === 1) ? c.vio : null) });
    ["s₁", "s₂"].forEach((s, j) => txt(ctx, s, x0 + j * cw + cw / 2, y0 - 10, { color: c.vio, size: 13, align: "center", bold: true }));
    ["x₁", "x₂", "x₃", "x₄"].forEach((s, i) => txt(ctx, s, x0 - 8, y0 + (i + 0.5) * rh + 5, { color: c.muted, size: 12, align: "right", it: true }));
    rnBar(ctx, c, (w - 4 * 30) / 2, y0 + 4 * rh + 14, 30, piv, n, { only: "F" });
    txt(ctx, tr("free → nullity 2", "free → nullity 2"), w / 2, y0 + 4 * rh + 48, { color: c.vio, size: 12.5, align: "center", w: "700" });
  });
})();

/* ---------- §4 rank–nullity 막대 / the rank–nullity bar ---------- */
(function () {
  let cur = 0;
  const H4 = w => Math.round(Math.min(270, Math.max(230, w * 0.32)));
  const f = fig("cv4", H4, (ctx, w, h, c) => {
    const A = RN_EX[cur], R = rrefOf(A), piv = R.piv.map(p => p[1]), m = A.length, n = A[0].length;
    const cw = Math.min(56, (w - 60) / (n + 1)), rh = Math.min(32, (h - 110) / m), x0 = (w - n * cw) / 2, y0 = 36;
    board(ctx, c, { M: R.M.map(r => r.map(String)), x0, y0, cw, rh, fs: 15, tags: [...Array(n).keys()].map(j => (piv.includes(j) ? ["pivot", c.sig] : ["free", c.vio])), colStyle: j => ({ box: piv.includes(j) ? c.sig : c.vio }) });
    const yb = y0 + m * rh + 20;
    rnBar(ctx, c, x0, yb, cw, piv, n);
    txt(ctx, tr("rank " + piv.length + " (파랑) + nullity " + (n - piv.length) + " (보라) = n = " + n, "rank " + piv.length + " (blue) + nullity " + (n - piv.length) + " (violet) = n = " + n), w / 2, yb + 40, { color: c.ink, size: 14, align: "center", w: "600" });
  });
  function upd() {
    const A = RN_EX[cur], R = rrefOf(A), piv = R.piv.map(p => p[1]), n = A[0].length, nb = nullBasis(R.M, R.piv, n);
    const colB = piv.map(j => texVec(A.map(r => r[j]))).join(",\\ ");
    readMix("r4", [{ tex: "A = " + texMat(A) }, { br: true }, tr("Col A의 basis (A의 pivot column): ", "Basis of Col A (pivot columns of A): "), { tex: colB }, { br: true },
      tr("Nul A의 basis (special solution): ", "Basis of Nul A (special solutions): "), nb.length ? { tex: nb.map(v => "\\Cv{" + texVec(v) + "}").join(",\\ ") } : tr("없음 (Nul A = {0})", "none (Nul A = {0})")]);
  }
  bindSeg("i4s", v => { cur = +v; paint(f); upd(); });
  upd();
})();

/* ---------- §5 유도 띠: Row ⟂ Nul (3D, 같이 돌기) / derivation strip: Row ⟂ Nul (3D, rotating together) ---------- */
(function () {
  const r1 = [1, 2, 1], r2 = [2, 4, 3], nul = [-2, 1, 0], u = V3.unit(nul);
  const base = (S, c) => { S.axes({ x: [-2.2, 2.6], y: [-0.5, 4.8], z: [-0.5, 3.4], ticks: 0, labels: false }); subPlane(S, [2, -1, 0], [0.8, 1.6, 1.4], 2, c.sig, 0.18); S.arrow(O3, r1, { color: c.miss, lw: 2.8 }); S.arrow(O3, r2, { color: c.ok, lw: 2.8 }); S.label(r1, "r₁", { color: c.miss, bold: true, dx: -10, dy: 18 }); S.label(r2, "r₂", { color: c.ok, bold: true, dx: 8 }); };
  const opt = k => ({ az: -60, el: 18, range: 3, center: [0.2, 1.4, 1.2], hint: k === 0 });
  const figs = [
    fig3("d5a", HS, (S, c) => base(S, c), opt(0)),
    fig3("d5b", HS, (S, c) => {
      base(S, c); const x = V3.mul(u, 2.2);
      S.arrow(O3, x, { color: c.vio, lw: 3 }); S.label(x, "x", { color: c.vio, bold: true, dx: -14, dy: -6, size: 14 });
      rightMark3(S, O3, u, V3.unit(r1), 0.6, c.miss); rightMark3(S, O3, u, V3.unit(r2), 0.85, c.ok);
    }, opt(1)),
    fig3("d5c", HS, (S, c) => {
      base(S, c); subLine(S, nul, 2.4, c.vio); S.label(V3.mul(u, 2.2), "Nul A", { color: c.vio, size: 12.5, w: "700", dx: -20, dy: 18 });
      rightMark3(S, O3, u, V3.unit([1, 2, 0]), 0.45, c.vio); rightMark3(S, O3, u, [0, 0, 1], 0.45, c.vio);
      S.label([0.3, 0.6, 3], "Row A", { color: c.sig, size: 12.5, w: "700", dx: 8 });
    }, opt(2))
  ];
  link3(figs);
})();

/* ---------- §5 큰 그림 / the big picture ---------- */
const BP_EX = [A3, RN_EX[0], RN_EX[2], RN_EX[3]];
(function () {
  let cur = 0;
  const HB = w => Math.round(Math.min(330, Math.max(260, w * 0.4)));
  const f = fig("cv5", HB, (ctx, w, h, c) => {
    const A = BP_EX[cur], m = A.length, n = A[0].length, r = rrefOf(A).piv.length;
    const bw = Math.min(260, w * 0.36), top = 34, bh = h - top - 20, xl = w * 0.5 - bw - Math.min(70, w * 0.08), xr = w * 0.5 + Math.min(70, w * 0.08);
    const split = (x, dimTop, dimBot, tot, cols, names) => {
      const hTop = Math.max(26, bh * dimTop / tot), hBot = Math.max(26, bh - hTop);
      const parts = [[top, hTop, cols[0], names[0], dimTop], [top + hTop, hBot, cols[1], names[1], dimBot]];
      parts.forEach(([y, hh, col, nm, d]) => {
        ctx.save(); ctx.fillStyle = col; ctx.globalAlpha = d ? 0.2 : 0.06; ctx.fillRect(x, y, bw, hh); ctx.globalAlpha = 1; ctx.strokeStyle = col; ctx.lineWidth = 1.6; ctx.strokeRect(x + 0.5, y + 0.5, bw - 1, hh - 1); ctx.restore();
        txt(ctx, nm, x + 10, y + 20, { color: col, size: 13.5, w: "700" });
        txt(ctx, "dim " + d + (d ? "" : tr(" (= {0})", " (= {0})")), x + 10, y + 38, { color: c.ink, size: 12.5, mono: true });
      });
      txt(ctx, "⟂", x + bw - 16, top + hTop + 5, { color: c.ink, size: 16, w: "700", align: "center", halo: c.bg });
      return top + hTop;
    };
    txt(ctx, "Rⁿ (n = " + n + ")", xl + bw / 2, 20, { color: c.ink, size: 14, w: "700", align: "center" });
    txt(ctx, "Rᵐ (m = " + m + ")", xr + bw / 2, 20, { color: c.ink, size: 14, w: "700", align: "center" });
    const yl = split(xl, r, n - r, n, [c.sig, c.vio], ["Row A", "Nul A"]);
    const yr = split(xr, r, m - r, m, [c.ok, c.miss], ["Col A", "Nul Aᵀ"]);
    arrow(ctx, xl + bw + 4, top + (yl - top) / 2, xr - 4, top + (yr - top) / 2, c.ink, 2, 10);
    txt(ctx, "A", (xl + bw + xr) / 2, top + (Math.min(yl, yr) - top) / 2 - 10, { color: c.ink, size: 14, w: "700", align: "center", it: true, halo: c.bg });
    const zy = yr; dot(ctx, xr - 2, zy, 5, c.ink, c.bg);
    txt(ctx, "0", xr - 12, zy + 16, { color: c.ink, size: 12.5, w: "700", align: "right" });
    arrow(ctx, xl + bw + 4, yl + (top + bh - yl) / 2, xr - 8, zy + 2, c.vio, 1.6, 9);
    txt(ctx, tr("A: Nul A → 0", "A: Nul A → 0"), (xl + bw + xr) / 2, yl + (top + bh - yl) / 2 + 20, { color: c.vio, size: 12, align: "center", halo: c.bg });
  });
  function upd() {
    const A = BP_EX[cur], m = A.length, n = A[0].length, R = rrefOf(A), piv = R.piv.map(p => p[1]), r = piv.length;
    const At = A[0].map((_, j) => A.map(row => row[j])), Rt = rrefOf(At);
    const rowB = R.M.slice(0, r).map(row => tvec(row)).join(",\\ "), colB = piv.map(j => tvec(A.map(row => row[j]))).join(",\\ ");
    const nulB = nullBasis(R.M, R.piv, n).map(v => tvec(v)).join(",\\ ") || "\\{\\mathbf 0\\}", lnB = nullBasis(Rt.M, Rt.piv, m).map(v => tvec(v)).join(",\\ ") || "\\{\\mathbf 0\\}";
    readMix("r5", [{ tex: "A = " + texMat(A) + ",\\quad m = " + m + ",\\ n = " + n + ",\\ r = " + r }, { br: true },
      { tex: "\\text{Row}: " + rowB + "\\qquad \\Cv{\\text{Nul}}: " + nulB }, { br: true },
      { tex: "\\Cg{\\text{Col}}: " + colB + "\\qquad \\Co{\\text{Nul } A^T}: " + lnB }, { br: true },
      { tex: r + " + " + (n - r) + " = " + n + " = n,\\qquad " + r + " + " + (m - r) + " = " + m + " = m" }]);
  }
  bindSeg("i5s", v => { cur = +v; paint(f); upd(); });
  upd();
})();

/* ---------- §5 입력과 출력: A는 null component를 지운다 / input and output: A erases the null part ---------- */
(function () {
  let s = 0.2, t = 0.5;
  const nul = [-2, 1, 0];
  const xOf = () => V3.add(V3.add(V3.mul([1, 2, 0], s), [0, 0, 1]), V3.mul(nul, t)), xr = () => V3.add(V3.mul([1, 2, 0], s), [0, 0, 1]);
  const Ax = () => Mx.mv(A3, xOf());
  const fd = fig3("cv5d", H3h, (S, c) => {
    S.axes({ x: [-2.6, 2.6], y: [-2, 2.6], z: [-0.4, 2.2], ticks: 0, labels: false });
    subPlane(S, [2, -1, 0], [0, 0, 0.9], 1.9, c.sig, 0.18); S.label([0.7, 1.4, 1.9], "Row A", { color: c.sig, size: 12.5, w: "700" });
    subLine(S, nul, 2.6, c.vio, 2.4); S.label(V3.mul(V3.unit(nul), 2.4), "Nul A", { color: c.vio, size: 12.5, w: "700", dx: -10, dy: 18 });
    const p = xr(), x = xOf();
    S.point(p, { r: 5, fill: c.sig }); S.arrow(p, x, { color: c.vio, lw: 2.6 });
    S.point(x, { r: 6, fill: c.ink }); S.label(x, "x", { color: c.ink, bold: true, dx: 8, dy: -8, size: 14 });
    S.text2d(10, 18, tr("입력 Rⁿ", "input Rⁿ"), { color: c.muted, size: 12.5, w: "700", halo: true });
  }, { az: 30, el: 20, range: 2.7, center: [0, 0.3, 0.8] });
  const fc = fig3("cv5c", H3h, (S, c) => {
    S.axes({ x: [-1.5, 3.5], y: [-1.5, 7.5], z: [-2.5, 10.5], ticks: 0, labels: false });
    subPlane(S, [-1, -1, 1], [1, 3, 4], 4.5, c.ok, 0.18); S.label([3.2, 6, 9.2], "Col A", { color: c.ok, size: 12.5, w: "700" });
    subLine(S, [-1, -1, 1], 4, c.miss, 2.4); S.label(V3.mul(V3.unit([-1, -1, 1]), 3.8), "Nul Aᵀ", { color: c.miss, size: 12.5, w: "700", dx: 6 });
    const y = Ax(); S.arrow(O3, y, { color: c.ink, lw: 2.6 }); S.point(y, { r: 6, fill: c.ink }); S.label(y, "Ax", { color: c.ink, bold: true, dx: 8, dy: -8, size: 14 });
    S.text2d(10, 18, tr("출력 Rᵐ", "output Rᵐ"), { color: c.muted, size: 12.5, w: "700", halo: true });
  }, { az: 30, el: 20, range: 6.4, center: [1, 3, 4] });
  link3([fd, fc]);
  function upd() {
    const dvec = v => "(" + v.map(x => numTex(x, 2)).join(",\\ ") + ")";
    readMix("r5b", [{ tex: "\\mathbf x = " + numTex(s) + "\\,(1, 2, 0) + (0, 0, 1) + (" + numTex(t) + ")\\,\\Cv{(-2, 1, 0)} = " + dvec(xOf()) }, { br: true },
      { tex: "A\\mathbf x = " + dvec(Ax()) }, tr("   t를 바꿔도 그대로: A는 Nul A component를 지웁니다.", "   unchanged when t changes: A erases the Nul A part.")]);
  }
  bindRange("i5a", "o5a", v => fx(v, 2), v => { s = v; fd.repaint(); fc.repaint(); upd(); });
  bindRange("i5t", "o5t", v => fx(v, 2), v => { t = v; fd.repaint(); fc.repaint(); upd(); });
  upd();
})();

/* ---------- §6 rank와 해의 수 / rank and the number of solutions ---------- */
(function () {
  let h = 0;
  const nn = [-1, -1, 1], b0 = [2, 5, 7];   // b0 = a₁ + a₃
  const bOf = () => V3.add(b0, V3.mul(nn, h));
  const f = fig3("cv6", H3, (S, c) => {
    S.axes({ x: [-1.5, 3], y: [-0.5, 6], z: [-0.5, 8.4], ticks: 1, labels: t => t > 0 && t % 2 === 0 });
    subPlane(S, nn, [1.2, 2.8, 4], 3.6, c.ok, 0.18); S.label([3.6, 4.4, 8], "Col A", { color: c.ok, size: 13, w: "700" });
    subLine(S, nn, 2.6, c.miss, 2); S.label(V3.mul(V3.unit(nn), 2.4), "Nul Aᵀ", { color: c.miss, size: 12.5, w: "700", dx: -70, dy: -6 });
    A3[0].forEach((_, j) => { const a = A3.map(r => r[j]); if (j !== 1) { S.arrow(O3, a, { color: IDX(c)[j], lw: 2.2, alpha: 0.7 }); S.label(a, "a" + SUBN[j], { color: IDX(c)[j], bold: true, size: 12, dx: 6, dy: 12 }); } });
    const b = bOf();
    S.arrow(O3, b, { color: c.fa, lw: 3.2 }); S.label(b, "b", { color: c.fa, bold: true, size: 15, dx: 8, dy: -6 });
    if (Math.abs(h) > 1e-9) { S.curve([b, b0], { color: c.fa, lw: 1.8, dash: [5, 4], bias: 0.05 }); S.point(b0, { r: 4, fill: c.ok }); }
  }, { az: 28, el: 16, range: 5, center: [1, 2.6, 3.6] });
  function upd() {
    const b = bOf(), Ab = A3.map((r, i) => [...r, b[i]]), rA = 2, rAb = rrefOf(Ab).piv.length;
    const parts = [{ tex: "\\Cr{\\mathbf b} = " + tvec(b) + ",\\quad \\operatorname{rank} A = " + rA + ",\\quad \\operatorname{rank}[A \\mid \\Cr{\\mathbf b}] = " + rAb }, { br: true }];
    if (rAb === rA) parts.push(tr("같으므로 b ∈ Col A: 해가 있고, nullity 1이라 무수히 많습니다: ", "Equal, so b ∈ Col A: solutions exist, infinitely many since the nullity is 1: "), { tex: "\\mathbf x = (1, 0, 1) + t\\,\\Cv{(-2, 1, 0)}" });
    else parts.push(tr("b가 Col A 밖 (평면까지 거리 ", "b lies outside Col A (distance to the plane "), { tex: "|h|\\sqrt3 \\approx " + numTex(Math.abs(h) * Math.sqrt(3), 3) }, tr("): 해 없음.", "): no solution."));
    readMix("r6", parts);
  }
  bindRange("i6h", "o6h", v => fx(v, 2), v => { h = v; f.repaint(); upd(); });
  upd();
})();

/* ---------- §7 rank 1 무늬 / rank-one patterns ---------- */
const VEC12 = {
  wave: Array.from({ length: 12 }, (_, i) => Math.sin(2 * Math.PI * (i + 0.5) / 12)),
  ramp: Array.from({ length: 12 }, (_, i) => -1 + 2 * i / 11),
  step: Array.from({ length: 12 }, (_, i) => (i < 4 ? 1 : i < 8 ? 0 : -1))
};
/* 양수 파랑, 음수 빨강, 0 바탕 (diverging) / positive blue, negative red, zero = background (diverging) */
const divCol = (c, v) => (v >= 0 ? mixc(c.bg, c.sig, Math.min(1, v)) : mixc(c.bg, c.fa, Math.min(1, -v)));
(function () {
  let uk = "wave", vk = "ramp";
  const H7 = w => Math.round(Math.min(380, Math.max(280, w * 0.5)));
  const f = fig("cv7a", H7, (ctx, w, h, c) => {
    const u = VEC12[uk], v = VEC12[vk], size = Math.min(h - 80, w - 120), cell = size / 12, x0 = (w - size) / 2 + 24, y0 = 44;
    for (let i = 0; i < 12; i++) {
      ctx.fillStyle = divCol(c, u[i]); ctx.fillRect(x0 - cell - 10, y0 + i * cell + 1, cell - 2, cell - 2);
      ctx.fillStyle = divCol(c, v[i]); ctx.fillRect(x0 + i * cell + 1, y0 - cell - 8, cell - 2, cell - 2);
      for (let j = 0; j < 12; j++) { ctx.fillStyle = divCol(c, u[i] * v[j]); ctx.fillRect(x0 + j * cell + 1, y0 + i * cell + 1, cell - 2, cell - 2); }
    }
    ctx.save(); ctx.strokeStyle = c.line; ctx.strokeRect(x0 + 0.5, y0 + 0.5, size, size); ctx.restore();
    txt(ctx, "u", x0 - cell / 2 - 10, y0 + size + 18, { color: c.ink, size: 14, align: "center", bold: true });
    txt(ctx, "vᵀ", x0 + size + 8, y0 - cell / 2 - 3, { color: c.ink, size: 14, bold: true });
    txt(ctx, "u vᵀ", x0 + size / 2, y0 + size + 18, { color: c.ink, size: 14, align: "center", bold: true });
  });
  const upd = () => readMix("r7a", [tr("rank 1: 모든 row가 vᵀ의 배수 (가로 무늬가 같음), 모든 column이 u의 배수. 144칸 = 숫자 12 + 12 = 24개.", "Rank one: every row is a multiple of vᵀ (the same horizontal pattern), every column a multiple of u. 144 cells = 12 + 12 = 24 numbers.")]);
  bindSeg("i7u", x => { uk = x; paint(f); });
  bindSeg("i7v", x => { vk = x; paint(f); });
  upd();
})();

/* ---------- §7 그림 압축 / image compression ---------- */
(function () {
  const N = 32, A = [];
  for (let i = 0; i < N; i++) {
    A.push([]);
    for (let j = 0; j < N; j++) {
      let v = i < 22 ? 0.15 : 0.45;                                        // 하늘 / 땅 · sky / ground
      if (i >= 14 && i <= 27 && j >= 5 && j <= 20) v = 0.85;               // 집 / house body
      if (i >= 5 && i <= 13 && j >= 12 - (i - 5) && j <= 13 + (i - 5)) v = 0.6;  // 지붕 / roof
      if (i >= 20 && i <= 27 && j >= 11 && j <= 14) v = 0.35;              // 문 / door
      if (i >= 16 && i <= 19 && ((j >= 7 && j <= 9) || (j >= 16 && j <= 18))) v = 0.35;  // 창문 / windows
      if ((i - 6) ** 2 + (j - 26) ** 2 <= 12.25) v = 0.95;                 // 해 / sun
      A[i].push(v);
    }
  }
  // AᵀA의 eigen → 오른쪽 singular vector와 σ² (ch09_numbers.py의 SVD와 같은 값) / eigen of AᵀA → right singular vectors and σ² (same as the SVD in ch09_numbers.py)
  const E = Mx.symEig(Mx.mm(Mx.T(A), A)), lam = E.l.map(x => Math.max(0, x)), tot = lam.reduce((a, b) => a + b, 0);
  const vs = [...Array(N).keys()].map(p => E.V.map(r => r[p])), avs = vs.map(v => Mx.mv(A, v));   // A v_p = σ_p u_p
  let k = 4;
  const approx = kk => { const B = Array.from({ length: N }, () => new Array(N).fill(0)); for (let p = 0; p < kk; p++) for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) B[i][j] += avs[p][i] * vs[p][j]; return B; };
  const errOf = kk => Math.sqrt(Math.max(0, lam.slice(kk).reduce((a, b) => a + b, 0)) / tot);
  const H7b = w => (w >= 560 ? Math.round(Math.min(400, (w - 30) / 2 + 40)) : Math.round(Math.min(780, 2 * (w - 20) + 70)));
  const f = fig("cv7b", H7b, (ctx, w, h, c) => {
    const side = w >= 560, pw = side ? (w - 30) / 2 : w - 20, size = Math.min(pw, side ? h - 40 : (h - 70) / 2), B = approx(k);
    const draw = (M, x0, y0, cap) => {
      const cs = size / N;
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const g = Math.round(255 * Math.max(0, Math.min(1, M[i][j]))); ctx.fillStyle = `rgb(${g},${g},${g})`; ctx.fillRect(x0 + j * cs, y0 + i * cs, cs + 0.5, cs + 0.5); }
      txt(ctx, cap, x0 + size / 2, y0 + size + 18, { color: c.ink, size: 13, align: "center", w: "600" });
    };
    if (side) { const g = (w - 2 * size) / 3; draw(A, g, 8, tr("원래 (숫자 1024개)", "original (1024 numbers)")); draw(B, 2 * g + size, 8, tr("rank " + k + " (숫자 " + 65 * k + "개)", "rank " + k + " (" + 65 * k + " numbers)")); }
    else { const x0 = (w - size) / 2; draw(A, x0, 6, tr("원래 (숫자 1024개)", "original (1024 numbers)")); draw(B, x0, size + 40, tr("rank " + k + " (숫자 " + 65 * k + "개)", "rank " + k + " (" + 65 * k + " numbers)")); }
  });
  const upd = () => readMix("r7b", [{ tex: "k = " + k + ":\\quad \\frac{\\|A - A_k\\|_F}{\\|A\\|_F}" + eqs(100 * errOf(k), 1) + numTex(100 * errOf(k), 1) + "\\%" }, tr("   ·   숫자 " + 65 * k + "개 = 1024개의 약 " + fx(100 * 65 * k / 1024, 1) + "%", "   ·   " + 65 * k + " numbers ≈ " + fx(100 * 65 * k / 1024, 1) + "% of 1024")]);
  bindRange("i7k", "o7k", v => String(v), v => { k = v; paint(f); upd(); });
  upd();
})();
