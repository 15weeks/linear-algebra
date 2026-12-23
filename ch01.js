/* 1장 연립방정식과 elimination: 그림 code (la.js, la3d.js, la2d.js 다음에 읽는다)
   Chapter 1, Linear Systems and Elimination: figure code (loaded after la.js, la3d.js and la2d.js)
   색 약속 / colour code: 1번째 식·column = 주황 (c.miss), 2번째 = 초록 (c.ok), 3번째 = 파랑 (c.sig), b = 빨강 (c.fa), 해 = 보라 (c.vio) */
"use strict";

const H2 = w => Math.round(Math.min(480, Math.max(300, w * 0.62)));   // 평면 그림 높이 / plane-figure height
const H3 = w => Math.round(Math.min(470, Math.max(300, w * 0.64)));   // 3D 그림 높이 / 3D figure height
const HS = w => Math.round(Math.min(230, Math.max(180, w * 0.86)));   // 유도 띠 그림 높이 / derivation-strip picture height
const IDX = c => [c.miss, c.ok, c.sig];                                // 몇 번째 → 색 / index → colour
const CIRC = ["①", "②", "③", "④"];
const XYZ = ["x", "y", "z"];
const ROWCOL = ["\\Co", "\\Cg", "\\Cb"];
const S3 = [[1, 1, 1, 6], [2, 1, -1, 1], [1, -1, 2, 5]];               // 3절의 연립방정식 / the system of section 3
const SOL3 = [1, 2, 3];
const snap = (v, st = 0.5) => Math.round(v / st) * st;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ptS = p => "(" + p.map(v => fx(v, 2)).join(", ") + ")";
const setOut = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = fx(v, 2); };
const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };

/* ---------- 3D 평면 도구 / 3D plane helpers ---------- */
const VIEW3 = { az: -24, el: 22, range: 3.7, center: [1.2, 1.9, 2.2] };
function axes3(S, o = {}) {
  S.axes({ x: o.x || [-0.6, 3.8], y: o.y || [-0.6, 4.6], z: o.z || [-0.6, 5.2], ticks: 1, labels: o.labels === false ? false : (t => t > 0 && t < 5) });
}
/* 평면 n·p = d 위에서 기준점 R에 가장 가까운 점 / the point of the plane n·p = d nearest to R */
function planeCenter(n, d, R) { const k = (V3.dot(n, R) - d) / V3.dot(n, n); return V3.sub(R, V3.mul(n, k)); }
/* 평면 안의 방향 하나 (la3d.js의 plane()과 같은 규칙) / one in-plane direction (same rule as plane() in la3d.js) */
function inPlaneDir(n) { const u = V3.unit(n); return V3.unit(Math.abs(u[2]) < 0.9 ? V3.cross(u, [0, 0, 1]) : V3.cross(u, [1, 0, 0])); }
/* row마다 평면 하나 / one plane per row [a, b, c, d] (coefficient가 모두 0인 row는 건너뜀 / all-zero coefficient rows skipped)
   o: R (가운데 기준점 / centre reference), half, hi ([강조할 row / rows to emphasise]), rule (빠진 미지수 방향의 선 / lines along each missing unknown), colors, labels */
function drawPlanes(S, c, M, o = {}) {
  const R = o.R || SOL3, half = o.half || 1.8, cols = o.colors || IDX(c);
  M.forEach((row0, i) => {
    const row = row0.map(Number), n = row.slice(0, 3), d = row[3], col = cols[i % cols.length];
    if (V3.len(n) < 1e-9) return;
    const p0 = planeCenter(n, d, R);
    const al = o.hi && o.hi.length ? (o.hi.includes(i) ? 0.56 : 0.22) : (o.alpha ?? 0.38);
    S.plane(p0, n, half, { color: col, alpha: al, n: o.sub || 8, edgeColor: col });
    if (o.rule) {
      // coefficient가 0인 미지수의 축과 나란한 선 = '이 평면은 그 축과 나란하다' / lines along each axis whose coefficient is 0 = 'this plane is parallel to that axis'
      [0, 1, 2].forEach(j => {
        if (Math.abs(n[j]) > 1e-9) return;
        const e = [0, 0, 0]; e[j] = 1;
        const w = V3.unit(V3.cross(n, e));
        [-0.55, 0, 0.55].forEach(s => S.seg(V3.add(V3.add(p0, V3.mul(w, s * half)), V3.mul(e, -half)), V3.add(V3.add(p0, V3.mul(w, s * half)), V3.mul(e, half)), { color: col, lw: 1.4, alpha: 0.85, bias: 0.02 }));
      });
    }
    if (o.labels !== false) {
      const a = inPlaneDir(n), b = V3.cross(V3.unit(n), a);
      const sg = [[1, 1], [-1, 1], [1, -1]][i % 3];
      S.label(V3.add(p0, V3.add(V3.mul(a, sg[0] * half * 0.88), V3.mul(b, sg[1] * half * 0.88))), o.names ? o.names[i] : CIRC[i], { color: col, size: 14, w: "700" });
    }
  });
}
function solPoint(S, c, p, o = {}) {
  S.point(p, { r: o.r || 6.5, fill: c.vio });
  if (o.label !== false) S.label(p, ptS(p), { color: c.vio, size: 12.5, dx: 9, dy: -9 });
}
/* 평면 두 장씩의 line of intersection (점선) / the pairwise lines of intersection (dashed) */
function pairLines(S, c, M, R = SOL3) {
  for (let i = 0; i < M.length; i++) for (let j = i + 1; j < M.length; j++) {
    const n1 = M[i].slice(0, 3), n2 = M[j].slice(0, 3), d = V3.cross(n1, n2);
    if (V3.len(d) < 1e-9) continue;
    const p = Mx.solve([n1, n2, d], [M[i][3], M[j][3], V3.dot(d, R)]); if (!p) continue;
    const u = V3.unit(d);
    S.curve([V3.add(p, V3.mul(u, -2.4)), V3.add(p, V3.mul(u, 2.4))], { color: c.muted, lw: 1.8, dash: [6, 5], bias: 0.04 });
  }
}
/* 한 row가 그리는 평면을 글로 / describe the plane of one row in words */
function describeRow(row, i) {
  const a = row.slice(0, 3).map(v => Q.of(v)), r = Q.of(row[3]), nz = [0, 1, 2].filter(j => !a[j].zero);
  if (nz.length === 0) return r.zero ? tr(` ${i + 1}번째 식은 0 = 0이 되어 사라졌습니다.`, ` Equation ${i + 1} became 0 = 0 and drops out.`) : tr(` ${i + 1}번째 식은 0 = ${r}: 거짓, 해 없음.`, ` Equation ${i + 1} reads 0 = ${r}: false, no solution.`);
  if (nz.length === 1) {
    const v = nz[0], val = r.div(a[v]);
    return tr(` 평면 ${CIRC[i]}: ${XYZ[v]} = ${val}, ${XYZ[v]}축에 수직인 ${v === 2 ? "수평면" : "벽"}입니다.`, ` Plane ${CIRC[i]}: ${XYZ[v]} = ${val}, ${v === 2 ? "a horizontal plane" : "a wall"} perpendicular to the ${XYZ[v]} axis.`);
  }
  if (nz.length === 2) { const m = [0, 1, 2].find(j => a[j].zero); return tr(` 평면 ${CIRC[i]}: ${XYZ[m]}축과 나란합니다 (그림의 나란한 선).`, ` Plane ${CIRC[i]} is parallel to the ${XYZ[m]} axis (see the parallel lines drawn on it).`); }
  return "";
}

/* ---------- §1 두 직선 / two lines ---------- */
(function () {
  const PRE = {
    one: [[[0, 2], [4, 0]], [[1, -2], [3, 4]]],
    par: [[[0, 2], [4, 0]], [[1.5, 0], [-0.5, 1]]],
    same: [[[0, 2], [4, 0]], [[-2, 3], [2, 1]]]
  };
  let L = JSON.parse(JSON.stringify(PRE.one));
  // 두 점 → a x + b y = c (정수, 첫 계수 양수) / two points → a x + b y = c (integers, first coefficient positive)
  const lineOf = ([p, q]) => {
    let v = [q[1] - p[1], p[0] - q[0], 0]; v[2] = v[0] * p[0] + v[1] * p[1];
    v = v.map(x => Math.round(x * 4));
    let g = 0; v.forEach(x => { g = g === 0 ? Math.abs(x) : gcdI(g, x); }); g = g || 1;
    v = v.map(x => x / g);
    if (v[0] < 0 || (v[0] === 0 && v[1] < 0)) v = v.map(x => -x);
    return v;
  };
  const state = () => {
    const E = L.map(lineOf), [a1, b1, c1] = E[0], [a2, b2, c2] = E[1], det = a1 * b2 - a2 * b1;
    if (det !== 0) return { E, kind: "one", sol: [(c1 * b2 - c2 * b1) / det, (a1 * c2 - a2 * c1) / det] };
    return { E, kind: (a1 * c2 - a2 * c1 === 0 && c1 * b2 - c2 * b1 === 0) ? "same" : "par" };
  };
  const f = fig2("cv1", H2, (P, c) => {
    const st = state(), cols = [c.miss, c.ok];
    P.grid(1); P.axes({ ticks: 1, labels: t => t % 2 === 0 });
    st.E.forEach((e, i) => P.lineEq(e[0], e[1], e[2], { color: cols[i], lw: i === 1 && st.kind === "same" ? 2.2 : 2.8, dash: i === 1 && st.kind === "same" ? [10, 8] : null }));
    L.forEach((seg, i) => { seg.forEach(p => P.point(p, { r: 5.5, fill: cols[i], ring: true })); P.label(seg[0], CIRC[i], { color: cols[i], size: 15, w: "700", dx: -20, dy: -10 }); });
    if (st.sol) { P.point(st.sol, { r: 6.5, fill: c.vio }); P.label(st.sol, ptS(st.sol), { color: c.vio, dx: -12, dy: 5, align: "right" }); }
  }, {
    xr: [-4, 6], yr: [-4, 5],
    pick: (x, y, f) => f.near(L.flat(), x, y),
    drag: (i, x, y) => {
      const li = i >> 1, e = i & 1, p = [clamp(snap(x), -4, 6), clamp(snap(y), -4, 5)], o = L[li][1 - e];
      if (p[0] === o[0] && p[1] === o[1]) return;
      L[li][e] = p;
      document.querySelectorAll("#i1s button[data-v]").forEach(b => b.setAttribute("aria-pressed", "false"));
      upd();
    }
  });
  function upd() {
    const st = state(), eqs = st.E.map(e => eqLhs([e[0], e[1]], ["x", "y"]) + " = " + e[2]);
    const parts = [{ tex: "\\Co{" + eqs[0] + "} \\qquad \\Cg{" + eqs[1] + "}" }, { br: true }];
    if (st.kind === "one") parts.push(tr("두 직선이 한 점에서 만납니다: 해 하나 ", "The lines cross at one point: one solution "), { tex: "(x, y) = \\Cv{(" + Q.of(st.sol[0]).tex() + ",\\ " + Q.of(st.sol[1]).tex() + ")}" });
    else if (st.kind === "par") parts.push(tr("기울기는 같고 만나지 않습니다 (평행): 해 없음.", "Same slope, no meeting point (parallel): no solution."));
    else parts.push(tr("한 식이 다른 식의 배수, 같은 직선입니다: 해가 무수히 많음.", "One equation is a multiple of the other, the same line: infinitely many solutions."));
    readMix("r1", parts);
  }
  bindSeg("i1s", v => { L = JSON.parse(JSON.stringify(PRE[v])); f.repaint(); upd(); });
  upd();
})();

/* ---------- §2 column 그림 / the column picture ---------- */
(function () {
  const a1 = [1, 3], a2 = [2, -1];
  let B = [4, 5], X = 1, Y = 0.5;
  const solFor = b => [Q.of(b[0] + 2 * b[1]).div(7), Q.of(3 * b[0] - b[1]).div(7)];  // det = −7 (5장 Cramer) / det = −7 (Cramer, chapter 5)
  const f = fig2("cv2", H2, (P, c) => {
    P.grid(1); P.axes({ ticks: 1, labels: t => t % 2 === 0 });
    P.arrow([0, 0], a1, { color: c.miss, lw: 1.6, alpha: 0.45 }); P.label(a1, "a₁", { color: c.miss, dx: -24, dy: -4, bold: true });
    P.arrow([0, 0], a2, { color: c.ok, lw: 1.6, alpha: 0.45 }); P.label(a2, "a₂", { color: c.ok, dx: 6, dy: 14, bold: true });
    const t1 = V2.mul(a1, X), s = V2.add(t1, V2.mul(a2, Y));
    P.arrow([0, 0], B, { color: c.fa, lw: 2.4, alpha: 0.9 }); P.point(B, { r: 5.5, fill: c.fa, ring: true }); P.label(B, "b", { color: c.fa, size: 15, bold: true, dx: 9, dy: -6 });
    P.arrow([0, 0], t1, { color: c.miss, lw: 3.2 });
    P.arrow(t1, s, { color: c.ok, lw: 3.2 });
    P.label(V2.mul(t1, 0.5), "x a₁", { color: c.miss, dx: -12, dy: 4, align: "right" });
    P.label(V2.lerp(t1, s, 0.5), "y a₂", { color: c.ok, dx: 6, dy: -8 });
    if (V2.len(V2.sub(s, B)) > 0.02) P.seg(s, B, { color: c.muted, lw: 1.2, dash: [4, 4] });
    P.point(s, { r: 5.5, fill: c.ink });
  }, {
    xr: [-2, 7], yr: [-1.8, 7],
    pick: (x, y, f) => f.near([B], x, y),
    drag: (i, x, y) => { B = [clamp(snap(x), -2, 7), clamp(snap(y), -3, 7)]; upd(); }
  });
  function upd() {
    const s = V2.add(V2.mul(a1, X), V2.mul(a2, Y)), gap = V2.len(V2.sub(s, B)), [sx, sy] = solFor(B);
    const parts = [{ tex: numTex(X) + "\\Co{\\begin{bmatrix}1\\\\3\\end{bmatrix}} + " + "(" + numTex(Y) + ")\\Cg{\\begin{bmatrix}2\\\\-1\\end{bmatrix}} = \\begin{bmatrix}" + numTex(s[0]) + "\\\\" + numTex(s[1]) + "\\end{bmatrix}, \\quad \\Cr{\\mathbf b} = \\Cr{\\begin{bmatrix}" + numTex(B[0]) + "\\\\" + numTex(B[1]) + "\\end{bmatrix}}" }, { br: true }];
    if (gap < 0.02) parts.push(tr("b에 닿았습니다. 이 배수가 해입니다: ", "You reached b. These multiples are the solution: "));
    else parts.push(tr("b까지 거리 " + fx(gap, 2) + ". 정확한 해: ", "Distance to b " + fx(gap, 2) + ". Exact solution: "));
    parts.push({ tex: "x = \\Cv{" + sx.tex() + "},\\ y = \\Cv{" + sy.tex() + "}" });
    readMix("r2", parts);
  }
  bindRange("i2x", "o2x", v => fx(v, 2), v => { X = v; f.repaint(); upd(); });
  bindRange("i2y", "o2y", v => fx(v, 2), v => { Y = v; f.repaint(); upd(); });
  document.getElementById("b2s").addEventListener("click", () => {
    const [sx, sy] = solFor(B); X = +sx; Y = +sy;
    setVal("i2x", X); setVal("i2y", Y); setOut("o2x", X); setOut("o2y", Y); f.repaint(); upd();
  });
  upd();
})();

/* ---------- §2 유도 띠 / derivation strip ---------- */
(function () {
  fig2("d2a", HS, (P, c) => {
    P.grid(1); P.axes({ ticks: 1, labels: false });
    P.lineEq(1, 2, 4, { color: c.miss, lw: 2.6 }); P.lineEq(3, -1, 5, { color: c.ok, lw: 2.6 });
    P.label([-2, 3], "①", { color: c.miss, size: 14, w: "700", dx: -4, dy: -8 }); P.label([0.5, -3.5], "②", { color: c.ok, size: 14, w: "700", dx: 8, dy: 4 });
    P.point([2, 1], { r: 6, fill: c.vio }); P.label([2, 1], "(2, 1)", { color: c.vio, dx: -12, dy: 5, align: "right" });
  }, { xr: [-3, 5], yr: [-3.5, 4.5], hint: null });
  fig("d2b", HS, (ctx, w, h, c) => {
    const cw = Math.min(56, (w - 70) / 3.3), rh = Math.min(40, h / 5), gapB = 18, x0 = (w - (3 * cw + gapB + 30)) / 2 + 30, y0 = h / 2 - rh + 4;  // 왼쪽 30 px = row 번호 / left 30 px = row numbers
    const nums = [["1", "2", "4"], ["3", "−1", "5"]], cols = [c.miss, c.ok, c.fa], names = ["a₁", "a₂", "b"], mult = ["x", "y", "="];
    const X = j => x0 + j * cw + (j === 2 ? gapB : 0);
    ctx.save(); ctx.strokeStyle = c.line; ctx.lineWidth = 1;
    [0, 1].forEach(i => { ctx.beginPath(); ctx.moveTo(x0 - 18, y0 + (i + 0.5) * rh); ctx.lineTo(x0 - 6, y0 + (i + 0.5) * rh); ctx.stroke(); });
    ctx.restore();
    [0, 1].forEach(i => txt(ctx, CIRC[i], x0 - 24, y0 + (i + 0.5) * rh + 5, { color: c.muted, size: 13, align: "right", w: "700" }));
    cols.forEach((col, j) => {
      ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(X(j) + 5, y0 - 6, cw - 10, 2 * rh + 12, 8); else ctx.rect(X(j) + 5, y0 - 6, cw - 10, 2 * rh + 12);
      ctx.stroke(); ctx.restore();
      nums.forEach((r, i) => txt(ctx, r[j], X(j) + cw / 2, y0 + (i + 0.5) * rh + 6, { color: c.ink, size: 17, align: "center", mono: true }));
      txt(ctx, names[j], X(j) + cw / 2, y0 + 2 * rh + 28, { color: col, size: 14, align: "center", w: "700" });
      txt(ctx, mult[j], X(j) + cw / 2, y0 - 16, { color: c.muted, size: 14, align: "center", it: j < 2 });
    });
    ctx.save(); ctx.strokeStyle = c.muted; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(X(2) - gapB / 2, y0 - 4); ctx.lineTo(X(2) - gapB / 2, y0 + 2 * rh + 4); ctx.stroke(); ctx.restore();
  });
  fig2("d2c", HS, (P, c) => {
    P.grid(1); P.axes({ ticks: 1, labels: false });
    P.arrow([0, 0], [4, 5], { color: c.fa, lw: 2.4 }); P.label([4, 5], "b", { color: c.fa, size: 15, bold: true, dx: 8, dy: 2 });
    P.arrow([0, 0], [1, 3], { color: c.miss, lw: 3 }); P.arrow([1, 3], [2, 6], { color: c.miss, lw: 3 });
    P.label([0.5, 1.5], "a₁", { color: c.miss, dx: -26, dy: 0, bold: true }); P.label([1.5, 4.5], "a₁", { color: c.miss, dx: -26, dy: 0, bold: true });
    P.arrow([2, 6], [4, 5], { color: c.ok, lw: 3 }); P.label([3, 5.5], "a₂", { color: c.ok, dx: 2, dy: -8, bold: true });
    P.point([4, 5], { r: 5, fill: c.ink });
  }, { xr: [-1, 5.5], yr: [-1, 7], hint: null });
})();

/* ---------- §3 평면 세 장 / three planes ---------- */
(function () {
  const CASES = {
    point: { M: S3, point: SOL3 },
    line: { M: [[1, 1, 1, 6], [2, 1, -1, 1], [3, 2, 0, 7]], line: [SOL3, [2, -3, 1]] },
    par: { M: [[1, 1, 1, 6], [2, 1, -1, 1], [1, 1, 1, 2]], pairs: true },
    prism: { M: [[1, 1, 1, 6], [2, 1, -1, 1], [3, 2, 0, 9]], pairs: true }
  };
  const SAY = {
    point: ["세 평면이 한 점 (1, 2, 3)에서만 만납니다: 해 하나.", "The three planes meet only at (1, 2, 3): one solution."],
    line: ["셋째 식 = 첫째 + 둘째. 세 평면이 보라 직선 하나를 함께 품습니다: 해가 무수히 많음.", "Third equation = first + second. All three planes contain the violet line: infinitely many solutions."],
    par: ["평면 ①과 ③은 coefficient가 같고 오른쪽만 달라 평행합니다: 셋이 함께 지나는 점이 없어 해 없음.", "Planes ① and ③ have the same coefficients but different right sides, so they are parallel: no common point, no solution."],
    prism: ["어느 두 평면도 평행하지 않지만, 두 장씩의 line of intersection (회색 점선) 셋이 서로 평행합니다: 삼각기둥, 해 없음.", "No two planes are parallel, but the three pairwise lines (grey dashed) are parallel to each other: a triangular prism, no solution."]
  };
  let cur = "point";
  const f = fig3("cv3", H3, (S, c) => {
    const C = CASES[cur];
    axes3(S);
    drawPlanes(S, c, C.M);
    if (C.pairs) pairLines(S, c, C.M);
    if (C.line) { const [p, d] = C.line, u = V3.unit(d); S.curve([V3.add(p, V3.mul(u, -2.6)), V3.add(p, V3.mul(u, 2.6))], { color: c.vio, lw: 3.4, bias: 0.06 }); }
    if (C.point) solPoint(S, c, C.point);
  }, VIEW3);
  const upd = () => readMix("r3", [{ tex: sysTex(CASES[cur].M, XYZ, { col: ROWCOL }) }, { br: true }, tr(SAY[cur][0], SAY[cur][1])]);
  bindSeg("i3s", v => { cur = v; f.repaint(); upd(); });
  upd();
})();

/* ---------- §4 직선 묶음 / the family of lines ---------- */
(function () {
  let K = -1;
  const f = fig2("cv4", H2, (P, c) => {
    P.grid(1); P.axes({ ticks: 1, labels: t => t % 2 === 0 });
    P.lineEq(1, 2, 4, { color: c.miss, lw: 2.4 });
    P.lineEq(3, -1, 5, { color: c.ok, lw: 1.6, dash: [6, 5] });
    P.lineEq(3 + K, -1 + 2 * K, 5 + 4 * K, { color: c.ok, lw: 3.2 });
    P.label([-2, 3], "①", { color: c.miss, size: 14, w: "700", dx: -4, dy: -8 });
    P.point([2, 1], { r: 6.5, fill: c.vio }); P.label([2, 1], "P(2, 1)", { color: c.vio, dx: -4, dy: -14, align: "right" });
  }, { xr: [-3, 6], yr: [-3, 5] });
  function upd() {
    const a = 3 + K, b = -1 + 2 * K, cc = 5 + 4 * K, k = numTex(K);
    const parts = [{ tex: "\\Cg{(3x - y)} + (" + k + ")\\,\\Co{(x + 2y)} = \\Cg{5} + (" + k + ")\\cdot\\Co{4} \\;\\Longrightarrow\\; " + eqLhs([a, b], ["x", "y"]) + " = " + Q.of(cc).tex() }, { br: true }];
    if (Math.abs(a) < 1e-9) parts.push(tr("x가 사라졌습니다: 수평선 y = 1. 바로 y를 읽습니다.", "x is gone: the horizontal line y = 1, so y can be read off."));
    else if (Math.abs(b) < 1e-9) parts.push(tr("y가 사라졌습니다: 수직선 x = 2.", "y is gone: the vertical line x = 2."));
    else parts.push(tr("P(2, 1)을 넣으면 왼쪽 = " + fx(2 * a + b, 2) + " = 오른쪽: 이 직선도 P를 지납니다.", "Putting in P(2, 1): left side = " + fx(2 * a + b, 2) + " = right side, so this line passes through P too."));
    readMix("r4", parts);
  }
  const set = v => { K = v; setVal("i4k", v); setOut("o4k", v); f.repaint(); upd(); };
  bindRange("i4k", "o4k", v => fx(v, 2), v => { K = v; f.repaint(); upd(); });
  document.getElementById("b4x").addEventListener("click", () => set(-3));
  document.getElementById("b4y").addEventListener("click", () => set(0.5));
  upd();
})();

/* ---------- §4 유도 띠 / derivation strip ---------- */
(function () {
  const base = (P, c) => { P.grid(1); P.axes({ ticks: 1, labels: false }); P.lineEq(1, 2, 4, { color: c.miss, lw: 2.4 }); };
  const opt = { xr: [-3, 5], yr: [-3, 4.5], hint: null };
  fig2("d4a", HS, (P, c) => { base(P, c); P.lineEq(3, -1, 5, { color: c.ok, lw: 2.4 }); P.point([2, 1], { r: 6, fill: c.vio }); P.label([2, 1], "P", { color: c.vio, dx: -6, dy: -12, size: 14, align: "right" }); }, opt);
  fig2("d4b", HS, (P, c) => {
    base(P, c);
    [-2, -1, -0.5, 0, 1, 2].forEach((k, i) => P.lineEq(3 + k, -1 + 2 * k, 5 + 4 * k, { color: c.ok, lw: k === 0 ? 2.4 : 1.5, alpha: k === 0 ? 1 : 0.55 }));
    P.point([2, 1], { r: 6, fill: c.vio }); P.label([2, 1], "P", { color: c.vio, dx: -6, dy: -12, size: 14, align: "right" });
  }, opt);
  fig2("d4c", HS, (P, c) => {
    base(P, c); P.lineEq(0, 1, 1, { color: c.ok, lw: 3 }); P.label([-2.6, 1], "y = 1", { color: c.ok, dx: 0, dy: -8, size: 13 });
    P.point([2, 1], { r: 6, fill: c.vio }); P.label([2, 1], "P", { color: c.vio, dx: -6, dy: -12, size: 14, align: "right" });
  }, opt);
})();

/* ---------- §5 유도 띠 (3D, 같이 돌기) / derivation strip (3D, rotating together) ---------- */
(function () {
  const Ms = [S3, [[1, 1, 1, 6], [0, -1, -3, -11], [0, -2, 1, -1]], [[1, 1, 1, 6], [0, -1, -3, -11], [0, 0, 7, 21]]];
  const HI = [[], [1, 2], [2]];
  const figs = ["d5a", "d5b", "d5c"].map((id, k) => fig3(id, HS, (S, c) => {
    const M = Ms[k];
    axes3(S, { labels: false });
    drawPlanes(S, c, M, { half: 1.6, hi: HI[k], rule: true });
    solPoint(S, c, SOL3, { label: false, r: 5.5 });
  }, { az: 32, el: 18, range: 4.3, center: [1.3, 1.9, 2.4], hint: k === 0 }));
  link3(figs);
})();

/* ---------- §5, §6 elimination 기계 / elimination machines ---------- */
function narrate(st, steps, k, mode) {
  const op = st.op, M = st.M;
  if (!op) return [tr("처음 연립방정식입니다. 첫 column의 pivot은 1 (파란 테두리). 그 아래의 2와 1을 0으로 만듭니다.", "The starting system. The pivot of the first column is 1 (blue box); the 2 and the 1 below it are to become 0.")];
  if (op.t === "mark") {
    if (mode === "back") return [tr("5절의 echelon form에서 출발합니다. 이번에는 아래에서 위로: pivot을 1로 만들고 그 위를 0으로.", "Starting from the echelon form of section 5. This time bottom-up: make each pivot 1, then clear the entries above it.")];
    const pv = st.piv.map(([r, c]) => String(M[r][c])).join(", ");
    return [tr("Echelon form 완성 (pivot " + pv + "). Back substitution: ", "Echelon form reached (pivots " + pv + "). Back substitution: "), { tex: "7z = 21 \\Rightarrow z = 3,\\ \\ -y - 9 = -11 \\Rightarrow y = 2,\\ \\ x + 2 + 3 = 6 \\Rightarrow x = 1" }];
  }
  if (op.t === "swap") return [tr(`${op.i + 1}번째와 ${op.j + 1}번째 식의 자리만 바뀝니다. 평면은 그대로.`, `Equations ${op.i + 1} and ${op.j + 1} only trade places; the planes stay.`)];
  if (op.t === "scale") return [tr(`${op.i + 1}번째 식에 ${op.k}를 곱해 pivot을 1로. 같은 식의 배수라 평면은 움직이지 않습니다.`, `Multiply equation ${op.i + 1} by ${op.k} to make its pivot 1; a multiple of the same equation, so the plane does not move.`) + describeRow(M[op.i], op.i)];
  const pc = st.piv.find(p => p[0] === op.j)[1];
  const done = k === steps.length - 1 && mode === "back";
  return [tr(`${op.i + 1}번째 식에서 ${XYZ[pc]}가 사라졌습니다.`, `${XYZ[pc]} has left equation ${op.i + 1}.`) + describeRow(M[op.i], op.i) +
    (done ? tr(" RREF = [I | x]: 세 평면이 x = 1, y = 2, z = 3, 좌표축에 수직인 벽 셋이 되었습니다. 막대 오른쪽 column이 해입니다.", " RREF = [I | x]: the three planes are x = 1, y = 2, z = 3, three walls perpendicular to the axes. The column after the bar is the solution.") : "")];
}
function machine(pre, steps, mode) {
  let k = 0;
  const cvId = "cv" + pre;  // cv5, cv6
  const f = fig3(cvId, H3, (S, c) => {
    const st = steps[k], op = st.op;
    axes3(S);
    drawPlanes(S, c, st.M, { hi: op && op.i !== undefined ? [op.i] : [], rule: true });
    solPoint(S, c, SOL3);
  }, VIEW3);
  stepper({ reset: "b" + pre + "r", back: "b" + pre + "b", next: "b" + pre + "n", label: "l" + pre }, steps.length, kk => {
    k = kk; const st = steps[k], op = st.op;
    const oEl = document.getElementById("o" + pre);
    if (!op) oEl.textContent = tr("처음 연립방정식", "the starting system");
    else if (op.t === "mark") oEl.textContent = mode === "back" ? tr("5절의 echelon form", "the echelon form of section 5") : tr("echelon form 완성", "echelon form reached");
    else setTex(oEl, opTex(op));
    const piv = op ? st.piv : [[0, 0]];
    setTex("m" + pre, texMat(st.M, { aug: 1, piv, hl: op && op.i !== undefined ? op.i : undefined }), true);
    setTex("s" + pre + "x", sysTex(st.M, XYZ, { col: ROWCOL }), true);
    readMix("r" + pre, narrate(st, steps, k, mode));
    f.repaint();
  });
}
(function () {
  machine("5", rowSteps(S3, { aug: 1 }), "forward");
  const full = rowSteps(S3, { aug: 1, rref: true }), at = full.findIndex(s => s.op && s.op.t === "mark");
  machine("6", full.slice(at), "back");
})();

/* ---------- §7 free variable ---------- */
(function () {
  const CASES = {
    line: { M: [[1, 2, -1, 3], [2, 4, 1, 9]] },
    plane: { M: [[1, 2, -1, 3], [2, 4, -2, 6]] },
    none: { M: [[1, 2, -1, 3], [2, 4, -2, 4]] }
  };
  let cur = "line", T = 1, U = 1;
  const R = [2, 1, 1];
  const ptOf = () => (cur === "line" ? [4 - 2 * T, T, 1] : cur === "plane" ? [3 - 2 * T + U, T, U] : null);
  const f = fig3("cv7", H3, (S, c) => {
    axes3(S, { x: [-0.6, 4.6], y: [-0.6, 3.4], z: [-0.6, 3.4] });
    const M = CASES[cur].M;
    if (cur === "plane") drawPlanes(S, c, [M[0]], { R, half: 2.1, colors: [c.vio], alpha: 0.3, names: ["① = ②"] });
    else drawPlanes(S, c, M, { R, half: 2.1 });
    if (cur === "line") S.curve([[5, -0.5, 1], [-1, 2.5, 1]], { color: c.vio, lw: 3.4, bias: 0.06 });
    const p = ptOf();
    if (p) { S.point(p, { r: 6.5, fill: c.vio }); S.label(p, ptS(p), { color: c.vio, size: 12.5, dx: 9, dy: -9 }); }
  }, { az: 34, el: 22, range: 3.8, center: [2, 1.2, 1.3] });
  function upd() {
    const M = CASES[cur].M, Rr = rowSteps(M, { aug: 1, rref: true, full: true }).pop();
    const parts = [{ tex: "\\text{RREF: }" + texMat(Rr.M, { aug: 1, piv: Rr.piv }) }, { br: true }];
    if (cur === "line") parts.push({ tex: "\\begin{bmatrix}x\\\\y\\\\z\\end{bmatrix} = \\begin{bmatrix}4\\\\0\\\\1\\end{bmatrix} + t\\,\\Cv{\\begin{bmatrix}-2\\\\1\\\\0\\end{bmatrix}},\\quad t = " + numTex(T) }, { br: true }, tr("y가 free variable (column 2에 pivot 없음): 해는 직선.", "y is the free variable (no pivot in column 2): the solutions form a line."));
    else if (cur === "plane") parts.push({ tex: "\\begin{bmatrix}x\\\\y\\\\z\\end{bmatrix} = \\begin{bmatrix}3\\\\0\\\\0\\end{bmatrix} + t\\,\\Cv{\\begin{bmatrix}-2\\\\1\\\\0\\end{bmatrix}} + s\\,\\Cv{\\begin{bmatrix}1\\\\0\\\\1\\end{bmatrix}},\\quad t = " + numTex(T) + ",\\ s = " + numTex(U) }, { br: true }, tr("둘째 식이 첫째의 2배라 RREF에 zero row. free variable 둘 (y, z): 해는 평면.", "The second equation is twice the first, so the RREF has a zero row; two free variables (y, z): the solutions form a plane."));
    else parts.push(tr("마지막 row [0 0 0 | 1]은 0 = 1: 거짓이라 해 없음. 두 평면은 평행합니다.", "The last row [0 0 0 | 1] says 0 = 1: false, so there is no solution. The two planes are parallel."));
    readMix("r7", parts);
    document.getElementById("i7u").disabled = cur !== "plane";
    document.getElementById("i7t").disabled = cur === "none";
  }
  bindSeg("i7s", v => { cur = v; f.repaint(); upd(); });
  bindRange("i7t", "o7t", v => fx(v, 2), v => { T = v; f.repaint(); upd(); });
  bindRange("i7u", "o7u", v => fx(v, 2), v => { U = v; f.repaint(); upd(); });
  upd();
})();

/* ---------- §8 세 점을 지나는 포물선 / a parabola through three points ---------- */
(function () {
  let pts = [[1, 2], [2, 3], [3, 6]];
  const solve = () => {
    const V = pts.map(([x, y]) => [1, x, x * x, y]), R = rowSteps(V, { aug: 1, rref: true, full: true }).pop();
    const augPiv = R.piv.some(p => p[1] === 3);
    if (augPiv) return { V, kind: "none" };
    if (R.piv.length < 3) return { V, kind: "many" };
    return { V, kind: "one", coef: R.M.map(r => r[3]) };
  };
  const polyTex = ([a, b, c]) => {
    let s = "";
    [[a, ""], [b, "x"], [c, "x^2"]].forEach(([q, v]) => {
      if (q.zero) return; const m = q.n < 0 ? q.neg() : q;
      s += (s ? (q.n < 0 ? " - " : " + ") : (q.n < 0 ? "-" : "")) + (m.one && v ? "" : m.tex()) + v;
    });
    return s || "0";
  };
  const f = fig2("cv8", H2, (P, c) => {
    const st = solve();
    P.grid(1); P.axes({ ticks: 1, labels: t => t % 2 === 0 });
    if (st.kind === "one") { const [a, b, cc] = st.coef.map(Number); P.curve(x => [x, a + b * x + cc * x * x], P.x0, P.x1, { color: c.vio, lw: 2.8, n: 200 }); }
    pts.forEach(p => { P.point(p, { r: 6, fill: c.fa, ring: true }); P.label(p, ptS(p), { color: c.fa, size: 12, dx: 9, dy: 16 }); });
  }, {
    xr: [-1.5, 5.5], yr: [-1.5, 8],
    pick: (x, y, f) => f.near(pts, x, y),
    drag: (i, x, y) => { pts[i] = [clamp(snap(x), -1, 5), clamp(snap(y), -1, 7.5)]; upd(); }
  });
  function upd() {
    const st = solve(), parts = [{ tex: texMat(st.V, { aug: 1 }) }, " → "];
    if (st.kind === "one") parts.push({ tex: "y = \\Cv{" + polyTex(st.coef) + "}" }, st.coef[2].zero ? tr("  (c = 0: 세 점이 한 직선 위)", "  (c = 0: the three points are on one line)") : "");
    else if (st.kind === "none") parts.push(tr("해 없음: x가 같은 두 점의 y가 다릅니다 (함수 그래프는 한 x에 y 하나).", "No solution: two points share an x but not a y (a function's graph has one y per x)."));
    else parts.push(tr("해가 무수히 많음: 같은 점이 두 번 있어 실제로는 점이 둘뿐입니다.", "Infinitely many: the same point appears twice, so there are really only two points."));
    readMix("r8", parts);
  }
  upd();
})();
