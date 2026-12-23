/* 2장 matrix 연산: 그림 code (la.js, la3d.js, la2d.js 다음에 읽는다)
   Chapter 2, Matrix Operations: figure code (loaded after la.js, la3d.js and la2d.js)
   색 약속 / colour code: 1번째 column (과 x₁) = 주황 (c.miss), 2번째 = 초록 (c.ok), 3번째 = 파랑 (c.sig), b = 빨강 (c.fa), 옮겨진 모양·특별한 vector = 보라 (c.vio), 결과 = 검정 (c.ink) */
"use strict";

const H2 = w => Math.round(Math.min(480, Math.max(300, w * 0.62)));   // 평면 그림 높이 / plane-figure height
const HS = w => Math.round(Math.min(230, Math.max(180, w * 0.86)));   // 유도 띠 그림 높이 / derivation-strip picture height
const SUBN = ["₁", "₂", "₃"];
const snap = (v, st = 0.5) => Math.round(v / st) * st;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ptS = p => "(" + p.map(v => fx(v, 2)).join(", ") + ")";
const setOut = (id, v, d = 2) => { const el = document.getElementById(id); if (el) el.textContent = fx(v, d); };
const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
const setPressed = (id, v) => document.querySelectorAll("#" + id + " button[data-v]").forEach(b => b.setAttribute("aria-pressed", b.dataset.v === v ? "true" : "false"));
/* 글자 F (오른쪽 위 모서리가 (1, 2)) — 반사·회전이 보이도록 좌우 대칭이 아닌 모양
   The letter F (top-right corner at (1, 2)), not mirror-symmetric so reflections and turns show */
const FSHAPE = [[0, 0], [0, 2], [1, 2], [1, 1.6], [0.4, 1.6], [0.4, 1.2], [0.85, 1.2], [0.85, 0.8], [0.4, 0.8], [0.4, 0]];
const FCORNER = [1, 2];
const mapPts = (M, pts) => pts.map(p => Mx.mv(M, p));
/* matrix → coefficient에 색을 입힌 KaTeX (column 색) / matrix → KaTeX with coloured columns */
const colTex = (M, cols) => texMat(M, { col: cols || ["\\Co", "\\Cg", "\\Cb"] });
/* 표 하나 그리기 (canvas): 칸 위치를 돌려준다 / draw one table on a canvas; returns the cell boxes
   o: x, y, cw, ch, hlRow, hlCol, rowFill, colFill, cell ([i, j] 테두리 / outlined), colors (열마다 글자 색 / per-column text colour), dim, label */
function drawTable(ctx, c, M, o) {
  const m = M.length, n = M[0].length, { x, y, cw, ch } = o, boxes = [];
  ctx.save();
  if (o.hlRow !== undefined && o.hlRow !== null) { ctx.fillStyle = o.rowFill || c.sigwash; ctx.fillRect(x, y + o.hlRow * ch, n * cw, ch); }
  if (o.hlCol !== undefined && o.hlCol !== null) { ctx.fillStyle = o.colFill || c.okwash; ctx.globalAlpha = o.hlRow !== undefined && o.hlRow !== null ? 0.85 : 1; ctx.fillRect(x + o.hlCol * cw, y, cw, m * ch); ctx.globalAlpha = 1; }
  // 대괄호 / brackets
  ctx.strokeStyle = c.ink; ctx.lineWidth = 1.6; ctx.globalAlpha = o.dim ? 0.3 : 1;
  ctx.beginPath(); ctx.moveTo(x + 6, y - 3); ctx.lineTo(x - 1, y - 3); ctx.lineTo(x - 1, y + m * ch + 3); ctx.lineTo(x + 6, y + m * ch + 3);
  ctx.moveTo(x + n * cw - 6, y - 3); ctx.lineTo(x + n * cw + 1, y - 3); ctx.lineTo(x + n * cw + 1, y + m * ch + 3); ctx.lineTo(x + n * cw - 6, y + m * ch + 3); ctx.stroke();
  ctx.restore();
  for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) {
    const bx = x + j * cw, by = y + i * ch, v = M[i][j];
    const s = typeof v === "number" ? fx(v, 2) : String(v);
    txt(ctx, s, bx + cw / 2, by + ch / 2 + 5, { color: o.colors ? o.colors[j] : c.ink, size: o.fs || 15, align: "center", mono: true, w: o.bold && o.bold(i, j) ? "600" : "400" });
    if (o.dim) { ctx.save(); ctx.globalAlpha = 0.65; ctx.fillStyle = c.bg; ctx.fillRect(bx + 1, by + 1, cw - 2, ch - 2); ctx.restore(); }
    boxes.push({ x: bx, y: by, w: cw, h: ch, i, j });
  }
  if (o.cell) { ctx.save(); ctx.strokeStyle = o.cellColor || c.sig; ctx.lineWidth = 2.2; ctx.strokeRect(x + o.cell[1] * cw + 2, y + o.cell[0] * ch + 2, cw - 4, ch - 4); ctx.restore(); }
  if (o.label) txt(ctx, o.label, x + n * cw / 2, y - 12, { color: o.labelColor || c.ink, size: 14, align: "center", w: "700" });
  return boxes;
}
/* canvas를 누른 점 → 칸 / which box was clicked */
function onBoxClick(f, getBoxes, pick) {
  f.cv.addEventListener("pointerdown", ev => {
    const r = f.cv.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top;
    const hit = getBoxes().find(b => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
    if (hit) pick(hit);
  });
  f.cv.style.cursor = "pointer";
}

/* ---------- §1 표 / tables ---------- */
(function () {
  const A = [[1, 2, 0], [3, -1, 4]], B = [[2, 0, -1], [1, 5, 2]];
  let op = "sum", C = 2, sel = [1, 2], boxes = [];
  const res = () => A.map((r, i) => r.map((v, j) => op === "sum" ? v + B[i][j] : op === "diff" ? v - B[i][j] : C * v));
  const f = fig("cv1", w => (w < 520 ? 150 : 170), (ctx, w, h, c) => {
    const opw = Math.min(44, w * 0.07), cw = Math.min(54, (w - 2 * opw - 24) / 9), ch = Math.min(40, (h - 50) / 2);
    const tw = 3 * cw, total = 3 * tw + 2 * opw, x0 = (w - total) / 2, y0 = 40;
    const xs = [x0, x0 + tw + opw, x0 + 2 * (tw + opw)];
    const R = res(), opSym = op === "sum" ? "+" : op === "diff" ? "−" : "×";
    boxes = [];
    const common = { cw, ch, hlRow: sel[0], hlCol: sel[1], cell: sel, fs: cw < 42 ? 13 : 15 };
    boxes = boxes.concat(drawTable(ctx, c, A, { ...common, x: xs[0], y: y0, label: "A" }));
    if (op === "scale") {
      txt(ctx, "c = " + fx(C, 2), xs[1] + tw / 2, y0 + ch + 5, { color: c.ink, size: 15, align: "center", w: "600" });
      txt(ctx, "×", xs[1] - opw / 2, y0 + ch + 6, { color: c.muted, size: 18, align: "center" });
    } else boxes = boxes.concat(drawTable(ctx, c, B, { ...common, x: xs[1], y: y0, label: "B" }));
    if (op !== "scale") txt(ctx, opSym, xs[1] - opw / 2, y0 + ch + 6, { color: c.muted, size: 20, align: "center" });
    txt(ctx, "=", xs[2] - opw / 2, y0 + ch + 6, { color: c.muted, size: 20, align: "center" });
    boxes = boxes.concat(drawTable(ctx, c, R, { ...common, x: xs[2], y: y0, label: op === "sum" ? "A + B" : op === "diff" ? "A − B" : "cA", labelColor: c.vio }));
  });
  function upd() {
    const [i, j] = sel, ij = "_{" + (i + 1) + (j + 1) + "}", a = A[i][j], b = B[i][j], r = res()[i][j];
    const parts = [{ tex: "a" + ij + " = " + numTex(a) + (op === "scale" ? "" : ",\\quad b" + ij + " = " + numTex(b)) }, "  ", tr(`(row ${i + 1}, column ${j + 1})`, `(row ${i + 1}, column ${j + 1})`), { br: true }];
    if (op === "sum") parts.push({ tex: "(A + B)" + ij + " = " + numTex(a) + " + (" + numTex(b) + ") = " + numTex(r) });
    else if (op === "diff") parts.push({ tex: "(A - B)" + ij + " = " + numTex(a) + " - (" + numTex(b) + ") = " + numTex(r) });
    else parts.push({ tex: "(cA)" + ij + " = " + numTex(C) + "\\cdot(" + numTex(a) + ") = " + numTex(r) });
    readMix("r1", parts);
  }
  onBoxClick(f, () => boxes, b => { sel = [b.i, b.j]; paint(f); upd(); });
  bindSeg("i1s", v => { op = v; paint(f); upd(); });
  bindRange("i1c", "o1c", v => fx(v, 2), v => { C = v; paint(f); upd(); });
  upd();
})();

/* ---------- §2 2×3 column 섞기 / mixing three columns ---------- */
(function () {
  const cols = [[1, 2], [2, 0], [-1, 1]];
  let X = [2, 1, 1];
  const f = fig2("cv2", H2, (P, c) => {
    const C = [c.miss, c.ok, c.sig];
    P.grid(1); P.axes({ ticks: 1, labels: t => t % 2 === 0 });
    cols.forEach((a, j) => { P.arrow([0, 0], a, { color: C[j], lw: 1.6, alpha: 0.4 }); P.label(a, "a" + SUBN[j], { color: C[j], bold: true, dx: j === 2 ? -26 : 8, dy: j === 1 ? 16 : 6 }); });
    const end = Mx.mv([[1, 2, -1], [2, 0, 1]], X);
    let p = [0, 0];
    cols.forEach((a, j) => {
      const q = V2.add(p, V2.mul(a, X[j]));
      if (V2.len(V2.sub(q, p)) > 1e-9) {
        P.arrow(p, q, { color: C[j], lw: 3.2 });
        // 결과 쪽의 반대편 (화면 좌표) / the side away from the result (screen coordinates)
        const d = V2.sub(q, p), n = V2.unit([-d[1], d[0]]), side = V2.dot(n, V2.sub(end, p)) > 0 ? -1 : 1, m = V2.lerp(p, q, 0.36);
        P.label(m, "x" + SUBN[j] + "a" + SUBN[j], { color: C[j], size: 12, dx: side * n[0] * 16 - 10, dy: -side * n[1] * 16 + 4 });
      }
      p = q;
    });
    if (V2.len(p) > 1e-9) P.arrow([0, 0], p, { color: c.ink, lw: 1.8, dash: [6, 5] });
    P.point(p, { r: 6, fill: c.ink }); P.label(p, "Ax = " + ptS(p), { color: c.ink, dx: -12, dy: -12, align: "right" });
  }, { xr: [-4, 6], yr: [-2.5, 7] });
  function upd() {
    const y = Mx.mv([[1, 2, -1], [2, 0, 1]], X);
    readMix("r2", [{ tex: numTex(X[0]) + "\\Co{\\begin{bmatrix}1\\\\2\\end{bmatrix}} + (" + numTex(X[1]) + ")\\Cg{\\begin{bmatrix}2\\\\0\\end{bmatrix}} + (" + numTex(X[2]) + ")\\Cb{\\begin{bmatrix}-1\\\\1\\end{bmatrix}} = \\begin{bmatrix}" + numTex(y[0]) + "\\\\" + numTex(y[1]) + "\\end{bmatrix} = A\\mathbf x" },
      { br: true }, Math.abs(y[0]) < 1e-9 && Math.abs(y[1]) < 1e-9 && X.some(v => Math.abs(v) > 1e-9) ? tr("0이 아닌 x인데 Ax = 0: 세 column 사이의 관계 (4장 null space).", "A nonzero x with Ax = 0: a relation among the three columns (the null space of chapter 4).") : tr("(2 × 3)(3 × 1) = 2 × 1: 숫자 3개를 넣어 숫자 2개가 나옵니다.", "(2 × 3)(3 × 1) = 2 × 1: three numbers in, two numbers out.")]);
  }
  ["i2a", "i2b", "i2c"].forEach((id, j) => bindRange(id, "o2" + "abc"[j], v => fx(v, 2), v => { X[j] = v; paint(f); upd(); }));
  upd();
})();

/* ---------- §2 유도 띠 / derivation strip ---------- */
(function () {
  const A = [[2, -1], [1, 1]];
  // ① matrix × x, row마다 / matrix times x, row by row
  fig("d2a", HS, (ctx, w, h, c) => {
    const cw = Math.min(40, w / 7.5), ch = Math.min(38, h / 5.2), x0 = w / 2 - 2.6 * cw, y0 = h / 2 - ch;
    drawTable(ctx, c, A, { x: x0, y: y0, cw, ch, fs: 15 });
    drawTable(ctx, c, [[""], [""]], { x: x0 + 2 * cw + 14, y: y0, cw, ch, fs: 15 });
    txt(ctx, "2", x0 + 2 * cw + 14 + cw / 2, y0 + ch / 2 + 5, { color: c.miss, size: 15, align: "center", mono: true, w: "700" });
    txt(ctx, "1", x0 + 2 * cw + 14 + cw / 2, y0 + 1.5 * ch + 5, { color: c.ok, size: 15, align: "center", mono: true, w: "700" });
    [0, 1].forEach(i => {
      ctx.save(); ctx.fillStyle = c.sigwash; ctx.globalAlpha = 0.9; ctx.fillRect(x0 - 2, y0 + i * ch + 3, 2 * cw + 4, ch - 6); ctx.restore();
      txt(ctx, ["2", "1"][i], x0 + cw / 2, y0 + i * ch + ch / 2 + 5, { color: c.ink, size: 15, align: "center", mono: true });
      txt(ctx, ["−1", "1"][i], x0 + 1.5 * cw, y0 + i * ch + ch / 2 + 5, { color: c.ink, size: 15, align: "center", mono: true });
      txt(ctx, "→ 3", x0 + 3 * cw + 26, y0 + i * ch + ch / 2 + 5, { color: c.ink, size: 15, w: "600" });
    });
    txt(ctx, "A", x0 + cw, y0 - 12, { color: c.ink, size: 14, align: "center", w: "700" });
    txt(ctx, "x", x0 + 2 * cw + 14 + cw / 2, y0 - 12, { color: c.ink, size: 14, align: "center", bold: true });
  });
  // ② column으로 묶기 / grouping by column
  fig("d2b", HS, (ctx, w, h, c) => {
    const cw = Math.min(44, w / 6.5), ch = Math.min(38, h / 5.2), x0 = w / 2 - cw - 8, y0 = h / 2 - ch + 8;
    drawTable(ctx, c, A, { x: x0, y: y0, cw: cw + 16, ch, fs: 15, colors: [c.miss, c.ok] });
    [[c.miss, "× 2"], [c.ok, "× 1"]].forEach(([col, s], j) => {
      const bx = x0 + j * (cw + 16) + 4, bw = cw + 8;
      ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(bx, y0 - 4, bw, 2 * ch + 8, 7); else ctx.rect(bx, y0 - 4, bw, 2 * ch + 8);
      ctx.stroke(); ctx.restore();
      txt(ctx, s, bx + bw / 2, y0 - 14, { color: col, size: 14, align: "center", w: "700" });
      txt(ctx, "a" + SUBN[j], bx + bw / 2, y0 + 2 * ch + 26, { color: col, size: 14, align: "center", bold: true });
    });
  });
  // ③ 화살표 / arrows
  fig2("d2c", HS, (P, c) => {
    P.grid(1); P.axes({ ticks: 1, labels: false });
    P.arrow([0, 0], [2, 1], { color: c.miss, lw: 3 }); P.arrow([2, 1], [4, 2], { color: c.miss, lw: 3 });
    P.arrow([4, 2], [3, 3], { color: c.ok, lw: 3 });
    P.label([1, 0.5], "a₁", { color: c.miss, bold: true, dx: 2, dy: 16 }); P.label([3, 1.5], "a₁", { color: c.miss, bold: true, dx: 2, dy: 16 });
    P.label([3.5, 2.5], "a₂", { color: c.ok, bold: true, dx: 6, dy: -4 });
    P.point([3, 3], { r: 5.5, fill: c.ink }); P.label([3, 3], "(3, 3)", { color: c.ink, dx: -10, dy: -8, align: "right" });
  }, { xr: [-0.8, 4.8], yr: [-0.8, 3.8], hint: null });
})();

/* ---------- §3 row로: level line / by rows: level lines ---------- */
(function () {
  const r1 = [2, -1], r2 = [1, 1];
  let X = [2, 1];
  const f = fig2("cv3", H2, (P, c) => {
    const v1 = V2.dot(r1, X), v2 = V2.dot(r2, X);
    P.grid(1, { alpha: 0.45 }); P.axes({ ticks: 1, labels: false });
    for (let k = -14; k <= 14; k++) {
      P.lineEq(r1[0], r1[1], k, { color: c.miss, lw: 1, alpha: 0.38 });
      P.lineEq(r2[0], r2[1], k, { color: c.ok, lw: 1, alpha: 0.38 });
      // 선 번호 / line labels: 주황은 위쪽 가장자리, 초록은 오른쪽 가장자리 / orange on the top edge, green on the right edge
      const yt = P.y1 - 0.3, xt = (k + yt) / 2;
      if ((k % 2 === 0 || Math.abs(k - v1) < 1e-9) && xt > P.x0 + 0.3 && xt < P.x1 - 0.3) P.text(P.X(xt), P.Y(yt) + 4, String(k).replace("-", "−"), { color: c.miss, size: 11, align: "center", mono: true, w: Math.abs(k - v1) < 1e-9 ? "700" : "400" });
      const yb = P.y0 + 0.3, xb = k - yb;
      if ((k % 2 === 0 || Math.abs(k - v2) < 1e-9) && xb > P.x0 + 0.3 && xb < P.x1 - 0.3) P.text(P.X(xb), P.Y(yb) + 4, String(k).replace("-", "−"), { color: c.ok, size: 11, align: "center", mono: true, w: Math.abs(k - v2) < 1e-9 ? "700" : "400" });
    }
    P.lineEq(r1[0], r1[1], v1, { color: c.miss, lw: 3 });
    P.lineEq(r2[0], r2[1], v2, { color: c.ok, lw: 3 });
    P.point(X, { r: 6.5, fill: c.ink, ring: true });
    P.label(X, "x = " + ptS(X), { color: c.ink, dx: 14, dy: 5 });
  }, {
    xr: [-3, 5], yr: [-2, 5],
    pick: (x, y, f) => f.near([X], x, y),
    drag: (i, x, y) => { X = [clamp(snap(x), -3, 5), clamp(snap(y), -2, 5)]; upd(); }
  });
  function upd() {
    const v1 = V2.dot(r1, X), v2 = V2.dot(r2, X);
    readMix("r3", [{ tex: "\\Co{\\mathbf r_1\\cdot\\mathbf x} = 2(" + numTex(X[0]) + ") - (" + numTex(X[1]) + ") = \\Co{" + numTex(v1) + "},\\qquad \\Cg{\\mathbf r_2\\cdot\\mathbf x} = (" + numTex(X[0]) + ") + (" + numTex(X[1]) + ") = \\Cg{" + numTex(v2) + "}" }, { br: true },
      tr("그래서 ", "So "), { tex: "A\\mathbf x = (" + numTex(v1) + ",\\ " + numTex(v2) + ")" }, tr(". column 방식으로도: ", ". By columns too: "),
      { tex: numTex(X[0]) + "(2, 1) + (" + numTex(X[1]) + ")(-1, 1) = (" + numTex(v1) + ",\\ " + numTex(v2) + ")" }]);
  }
  upd();
})();

/* ---------- §4 유도 띠 / derivation strip ---------- */
(function () {
  const A = [[2, -1], [1, 1]], opt = { xr: [-1.6, 4.2], yr: [-0.8, 3.8], hint: null };
  fig2("d4a", HS, (P, c) => {
    P.grid(1); P.axes({ ticks: 1, labels: false });
    P.arrow([0, 0], [1, 0], { color: c.miss, lw: 3 }); P.arrow([1, 0], [2, 0], { color: c.miss, lw: 3 }); P.arrow([2, 0], [2, 1], { color: c.ok, lw: 3 });
    P.label([0.5, 0], "e₁", { color: c.miss, bold: true, dx: -6, dy: 18 }); P.label([2, 0.5], "e₂", { color: c.ok, bold: true, dx: 6, dy: 4 });
    P.point([2, 1], { r: 5.5, fill: c.ink }); P.label([2, 1], "x", { color: c.ink, bold: true, dx: 8, dy: -6 });
  }, opt);
  fig2("d4b", HS, (P, c) => {
    P.grid(1, { alpha: 0.45 }); P.tgrid(A, { color: c.vio, alpha: 0.45, n: 8 }); P.axes({ ticks: 0, labels: false });
    P.arrow([0, 0], [1, 0], { color: c.miss, lw: 1.4, alpha: 0.45 }); P.arrow([0, 0], [0, 1], { color: c.ok, lw: 1.4, alpha: 0.45 });
    P.arrow([0, 0], [2, 1], { color: c.miss, lw: 3 }); P.arrow([0, 0], [-1, 1], { color: c.ok, lw: 3 });
    P.label([2, 1], "a₁", { color: c.miss, bold: true, dx: 6, dy: -4 }); P.label([-1, 1], "a₂", { color: c.ok, bold: true, dx: -24, dy: -4 });
  }, opt);
  fig2("d4c", HS, (P, c) => {
    P.grid(1, { alpha: 0.45 }); P.tgrid(A, { color: c.vio, alpha: 0.45, n: 8 }); P.axes({ ticks: 0, labels: false });
    P.arrow([0, 0], [2, 1], { color: c.miss, lw: 3 }); P.arrow([2, 1], [4, 2], { color: c.miss, lw: 3 }); P.arrow([4, 2], [3, 3], { color: c.ok, lw: 3 });
    P.point([3, 3], { r: 5.5, fill: c.ink }); P.label([3, 3], "Ax", { color: c.ink, bold: true, dx: -10, dy: -8, align: "right" });
  }, opt);
})();

/* ---------- §4 평면 옮기기 / moving the plane ---------- */
(function () {
  const PRE = { A: [[2, -1], [1, 1]], rot: [[0, -1], [1, 0]], shear: [[1, 1], [0, 1]], stretch: [[2, 0], [0, 0.5]], refl: [[0, 1], [1, 0]], proj: [[1, 0], [0, 0]] };
  let M = PRE.A.map(r => r.slice());
  const cols = () => [[M[0][0], M[1][0]], [M[0][1], M[1][1]]];
  const f = fig2("cv4", H2, (P, c) => {
    P.grid(1, { alpha: 0.4 }); P.axes({ ticks: 1, labels: t => t % 2 === 0 });
    P.tgrid(M, { color: c.vio, alpha: 0.32 });
    P.poly([[0, 0], [1, 0], [1, 1], [0, 1]], { stroke: c.muted, lw: 1, dash: [3, 3] });
    P.poly(mapPts(M, [[0, 0], [1, 0], [1, 1], [0, 1]]), { fill: c.vio, alpha: 0.12, stroke: c.vio, lw: 1.2 });
    P.poly(FSHAPE, { stroke: c.muted, lw: 1.3, dash: [4, 4] });
    P.poly(mapPts(M, FSHAPE), { fill: c.vio, alpha: 0.32, stroke: c.vio, lw: 2 });
    const [a1, a2] = cols();
    P.arrow([0, 0], a1, { color: c.miss, lw: 3 }); P.arrow([0, 0], a2, { color: c.ok, lw: 3 });
    P.point(a1, { r: 5.5, fill: c.miss, ring: true }); P.point(a2, { r: 5.5, fill: c.ok, ring: true });
    P.label(a1, "Ae₁", { color: c.miss, bold: true, dx: 8, dy: -6 }); P.label(a2, "Ae₂", { color: c.ok, bold: true, dx: 8, dy: -6 });
    const fc = Mx.mv(M, FCORNER); P.point(fc, { r: 4, fill: c.vio });
  }, {
    xr: [-4, 5], yr: [-3, 4],
    pick: (x, y, f) => f.near(cols(), x, y),
    drag: (i, x, y) => { const p = [clamp(snap(x), -4, 5), clamp(snap(y), -3, 4)]; M[0][i] = p[0]; M[1][i] = p[1]; setPressed("i4s", ""); upd(); }
  });
  function upd() {
    const d = M[0][0] * M[1][1] - M[0][1] * M[1][0];
    const note = Math.abs(d) < 1e-9 ? tr(" 0: 평면 전체가 직선 (또는 점) 하나로 납작해졌습니다.", " 0: the whole plane is flattened onto a line (or a point).") : d < 0 ? tr(" 음수: 넓이는 " + fx(-d, 2) + "배, F가 거울상으로 뒤집혔습니다.", " negative: areas grow by " + fx(-d, 2) + " and F is flipped into its mirror image.") : tr(" (단위 정사각형 → 넓이 " + fx(d, 2) + "인 평행사변형)", " (unit square → a parallelogram of area " + fx(d, 2) + ")");
    readMix("r4", [{ tex: "A = " + colTex(M) + ",\\qquad A(1, 1) = " + "(" + numTex(M[0][0] + M[0][1]) + ",\\ " + numTex(M[1][0] + M[1][1]) + ")" }, { br: true },
      tr("넓이 배율 ", "Area factor "), { tex: "ad - bc = " + numTex(d) }, note]);
  }
  bindSeg("i4s", v => { M = PRE[v].map(r => r.slice()); paint(f); upd(); });
  upd();
})();

/* ---------- §5 유도 띠 / derivation strip ---------- */
(function () {
  const R = [[0, -1], [1, 0]], S = [[1, 1], [0, 1]], RS = Mx.mm(R, S), opt = { xr: [-2, 2.6], yr: [-0.8, 2.6], hint: null };
  fig2("d5a", HS, (P, c) => {
    P.grid(1, { alpha: 0.45 }); P.tgrid(S, { color: c.vio, alpha: 0.45, n: 8 }); P.axes({ ticks: 0, labels: false });
    P.arrow([0, 0], [1, 0], { color: c.miss, lw: 3 }); P.arrow([0, 0], [1, 1], { color: c.ok, lw: 3 });
    P.label([1, 0], "b₁", { color: c.miss, bold: true, dx: 6, dy: 16 }); P.label([1, 1], "b₂", { color: c.ok, bold: true, dx: 6, dy: -4 });
  }, opt);
  fig2("d5b", HS, (P, c) => {
    P.grid(1, { alpha: 0.45 }); P.axes({ ticks: 0, labels: false });
    P.arrow([0, 0], [1, 0], { color: c.miss, lw: 1.5, alpha: 0.4 }); P.arrow([0, 0], [1, 1], { color: c.ok, lw: 1.5, alpha: 0.4 });
    // 90° 돌아가는 호 / 90° turning arcs
    [[1, 0], [1, 1]].forEach((p, k) => P.curve(t => { const a = Math.atan2(p[1], p[0]) + t, r = V2.len(p) * 0.62; return [r * Math.cos(a), r * Math.sin(a)]; }, 0, Math.PI / 2 * 0.9, { color: k ? c.ok : c.miss, lw: 1.3, dash: [3, 3], n: 30 }));
    P.arrow([0, 0], [0, 1], { color: c.miss, lw: 3 }); P.arrow([0, 0], [-1, 1], { color: c.ok, lw: 3 });
    P.label([0, 1], "Ab₁", { color: c.miss, bold: true, dx: 6, dy: -4 }); P.label([-1, 1], "Ab₂", { color: c.ok, bold: true, dx: -34, dy: -4 });
  }, opt);
  fig2("d5c", HS, (P, c) => {
    P.grid(1, { alpha: 0.45 }); P.tgrid(RS, { color: c.vio, alpha: 0.45, n: 8 }); P.axes({ ticks: 0, labels: false });
    P.arrow([0, 0], [1, 0], { color: c.miss, lw: 1.4, alpha: 0.4 }); P.arrow([0, 0], [0, 1], { color: c.ok, lw: 1.4, alpha: 0.4 });
    P.arrow([0, 0], [0, 1], { color: c.miss, lw: 3 }); P.arrow([0, 0], [-1, 1], { color: c.ok, lw: 3 });
    P.label([0, 1], "ABe₁", { color: c.miss, bold: true, dx: 6, dy: -4 }); P.label([-1, 1], "ABe₂", { color: c.ok, bold: true, dx: -42, dy: -4 });
  }, opt);
})();

/* ---------- §5 세 칸: x → Bx → ABx / three panels ---------- */
(function () {
  const PRE = { rot: [[0, -1], [1, 0]], shear: [[1, 1], [0, 1]], stretch: [[2, 0], [0, 0.5]], flip: [[1, 0], [0, -1]] };
  const NAME = { rot: ["90° 회전", "rotate 90°"], shear: ["shear", "shear"], stretch: ["늘이기", "stretch"], flip: ["x축 반사", "reflect in x"] };
  let a = "rot", b = "shear", ord = "AB";
  const hf = w => (w >= 600 ? Math.round(Math.min(300, (w - 24) / 3) + 34) : 3 * 214);
  const f = fig("cv5", hf, (ctx, w, h, c) => {
    const A = PRE[a], B = PRE[b], first = ord === "AB" ? B : A, second = ord === "AB" ? A : B;
    const mats = [Mx.I(2), first, Mx.mm(second, first)];
    const titles = ord === "AB" ? ["x", "Bx", "A(Bx) = ABx"] : ["x", "Ax", "B(Ax) = BAx"];
    const side = w >= 600, gap = 14, head = 30;
    for (let k = 0; k < 3; k++) {
      const pw = side ? (w - 2 * gap) / 3 : w, ph = side ? h - head : (h - 3 * head) / 3;
      const px = side ? k * (pw + gap) : 0, py = side ? head : k * (ph + head) + head;
      ctx.save(); ctx.translate(px, py);
      ctx.fillStyle = c.bg; ctx.fillRect(0, 0, pw, ph); ctx.strokeStyle = c.line; ctx.lineWidth = 1; ctx.strokeRect(0.5, 0.5, pw - 1, ph - 1);
      ctx.beginPath(); ctx.rect(0, 0, pw, ph); ctx.clip();
      const P = new Plane(ctx, pw, ph, c, { xr: [-3, 3.4], yr: [-2.4, 3.6], pad: 6 });
      P.grid(1, { alpha: 0.4 }); P.axes({ ticks: 0, labels: false, names: ["", ""] });
      if (k) P.tgrid(mats[k], { color: c.vio, alpha: 0.3, n: 8 });
      P.poly(FSHAPE, { stroke: c.muted, lw: 1, dash: [3, 3] });
      P.poly(mapPts(mats[k], FSHAPE), { fill: c.vio, alpha: 0.32, stroke: c.vio, lw: 2 });
      P.arrow([0, 0], Mx.col(mats[k], 0), { color: c.miss, lw: 2.6 }); P.arrow([0, 0], Mx.col(mats[k], 1), { color: c.ok, lw: 2.6 });
      P.point(Mx.mv(mats[k], FCORNER), { r: 4.5, fill: c.ink });
      const fc = Mx.mv(mats[k], FCORNER), right = P.S(fc)[0] > pw - 70;
      P.label(fc, ptS(fc), { color: c.ink, size: 11.5, dx: right ? -8 : 7, dy: -8, align: right ? "right" : "left" });
      P.flush();
      ctx.restore();
      txt(ctx, titles[k], px + 8, py - 10, { color: k === 2 ? c.vio : c.ink, size: 14, w: "700" });
      if (k) {
        const nm = k === 1 ? (ord === "AB" ? "B" : "A") : (ord === "AB" ? "A" : "B");
        const key = nm === "A" ? a : b;
        txt(ctx, "← " + nm + ": " + tr(NAME[key][0], NAME[key][1]), px + pw - 8, py - 10, { color: c.muted, size: 12, align: "right" });
      }
    }
  });
  function upd() {
    const A = PRE[a], B = PRE[b], AB = Mx.mm(A, B), BA = Mx.mm(B, A), same = AB.every((r, i) => r.every((v, j) => Math.abs(v - BA[i][j]) < 1e-9));
    readMix("r5", [{ tex: "A = " + texMat(A) + ",\\quad B = " + texMat(B) + ",\\quad AB = " + texMat(AB) + ",\\quad BA = " + texMat(BA) }, { br: true },
      same ? tr("이 둘은 AB = BA: 순서를 바꿔도 같은 결과입니다 (드문 경우).", "Here AB = BA: either order gives the same result (a rare case).") : tr("AB ≠ BA: 순서를 바꾸면 F가 다른 곳에 놓입니다.", "AB ≠ BA: changing the order puts F somewhere else.")]);
  }
  bindSeg("i5a", v => { a = v; paint(f); upd(); });
  bindSeg("i5b", v => { b = v; paint(f); upd(); });
  bindSeg("i5o", v => { ord = v; paint(f); upd(); });
  upd();
})();

/* ---------- §6 row × column 칸 찾기 / entry finder ---------- */
(function () {
  const A = [[1, 0, 2], [-1, 3, 1]], B = [[3, 1], [2, 1], [1, 0]];
  let ord = "AB", sel = [1, 0], boxes = [];
  const f = fig("cv6", w => (w < 520 ? 190 : 200), (ctx, w, h, c) => {
    const L = ord === "AB" ? A : B, R = ord === "AB" ? B : A, Pm = Mx.mm(L, R);
    const nL = L[0].length, nR = R[0].length, nP = Pm[0].length, opw = Math.min(40, w * 0.07);
    const cw = Math.min(46, (w - 2 * opw - 20) / (nL + nR + nP)), ch = Math.min(38, (h - 48) / 3);
    const total = (nL + nR + nP) * cw + 2 * opw, x0 = (w - total) / 2, y0 = 36;
    const xL = x0, xR = xL + nL * cw + opw, xP = xR + nR * cw + opw;
    const mid = y => y0 + y * ch / 2 + 6;
    drawTable(ctx, c, L, { x: xL, y: y0, cw, ch, hlRow: sel[0], rowFill: c.sigwash, label: ord === "AB" ? "A" : "B", fs: 14 });
    drawTable(ctx, c, R, { x: xR, y: y0, cw, ch, hlCol: sel[1], colFill: c.okwash, label: ord === "AB" ? "B" : "A", fs: 14 });
    boxes = drawTable(ctx, c, Pm, { x: xP, y: y0, cw, ch, cell: sel, cellColor: c.ink, label: ord, labelColor: c.vio, fs: 14 });
    txt(ctx, "×", xR - opw / 2, mid(Math.max(L.length, R.length)), { color: c.muted, size: 18, align: "center" });
    txt(ctx, "=", xP - opw / 2, mid(Math.max(L.length, R.length)), { color: c.muted, size: 18, align: "center" });
    txt(ctx, L.length + " × " + nL, xL + nL * cw / 2, y0 + L.length * ch + 22, { color: c.muted, size: 12, align: "center", mono: true });
    txt(ctx, R.length + " × " + nR, xR + nR * cw / 2, y0 + R.length * ch + 22, { color: c.muted, size: 12, align: "center", mono: true });
    txt(ctx, Pm.length + " × " + nP, xP + nP * cw / 2, y0 + Pm.length * ch + 22, { color: c.vio, size: 12, align: "center", mono: true });
  });
  function upd() {
    const L = ord === "AB" ? A : B, R = ord === "AB" ? B : A, [i, j] = sel, n = L[0].length;
    const terms = [], ij = "_{" + (i + 1) + (j + 1) + "}";
    let s = 0;
    for (let k = 0; k < n; k++) { terms.push("\\Cb{" + (L[i][k] < 0 ? "(" + numTex(L[i][k]) + ")" : numTex(L[i][k])) + "}\\cdot\\Cg{" + (R[k][j] < 0 ? "(" + numTex(R[k][j]) + ")" : numTex(R[k][j])) + "}"); s += L[i][k] * R[k][j]; }
    readMix("r6", [{ tex: "(" + ord + ")" + ij + " = " + terms.join(" + ") + " = " + numTex(s) }, { br: true },
      tr(`${ord === "AB" ? "A" : "B"}의 ${i + 1}번째 row (파랑) · ${ord === "AB" ? "B" : "A"}의 ${j + 1}번째 column (초록). `, `Row ${i + 1} of ${ord === "AB" ? "A" : "B"} (blue) · column ${j + 1} of ${ord === "AB" ? "B" : "A"} (green). `) +
      (ord === "AB" ? tr("(2 × 3)(3 × 2) = 2 × 2", "(2 × 3)(3 × 2) = 2 × 2") : tr("(3 × 2)(2 × 3) = 3 × 3", "(3 × 2)(2 × 3) = 3 × 3"))]);
  }
  onBoxClick(f, () => boxes, bx => { sel = [bx.i, bx.j]; paint(f); upd(); });
  bindSeg("i6o", v => { ord = v; const m = v === "AB" ? 2 : 3; sel = [Math.min(sel[0], m - 1), Math.min(sel[1], m - 1)]; paint(f); upd(); });
  upd();
})();

/* ---------- §7 transpose animation / transpose animation ---------- */
(function () {
  const MATS = { gen: [[1, 2, 3], [4, 5, 6]], sym: [[2, 1, 0], [1, 3, 5], [0, 5, 4]], tri: [[1, 2, 3], [0, 4, 5], [0, 0, 6]], diag: [[2, 0, 0], [0, 5, 0], [0, 0, 3]] };
  let key = "gen", T = 0, raf = 0;
  const trans = A => A[0].map((_, j) => A.map(r => r[j]));
  const f = fig("cv7", w => Math.round(Math.min(250, Math.max(210, w * 0.3))), (ctx, w, h, c) => {
    const A = MATS[key], m = A.length, n = A[0].length, cs = Math.min(54, (h - 44) / 3.3), x0 = w / 2 - 1.5 * cs, y0 = 30;
    const lerp = (p, q) => p + (q - p) * T, C = [c.miss, c.ok, c.sig];
    // 대각선 / the diagonal
    ctx.save(); ctx.strokeStyle = c.muted; ctx.setLineDash([5, 5]); ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(x0 - 0.3 * cs, y0 - 0.3 * cs); ctx.lineTo(x0 + 3.4 * cs, y0 + 3.4 * cs); ctx.stroke(); ctx.restore();
    // 지금 크기의 대괄호 / brackets at the current size
    const bw = lerp(n, m) * cs, bh = lerp(m, n) * cs;
    ctx.save(); ctx.strokeStyle = c.ink; ctx.lineWidth = 1.6; ctx.beginPath();
    ctx.moveTo(x0 + 7, y0 - 3); ctx.lineTo(x0 - 1, y0 - 3); ctx.lineTo(x0 - 1, y0 + bh + 3); ctx.lineTo(x0 + 7, y0 + bh + 3);
    ctx.moveTo(x0 + bw - 7, y0 - 3); ctx.lineTo(x0 + bw + 1, y0 - 3); ctx.lineTo(x0 + bw + 1, y0 + bh + 3); ctx.lineTo(x0 + bw - 7, y0 + bh + 3); ctx.stroke(); ctx.restore();
    for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) {
      const x = x0 + (lerp(j, i) + 0.5) * cs, y = y0 + (lerp(i, j) + 0.5) * cs;
      txt(ctx, String(A[i][j]), x, y + 6, { color: C[j], size: 18, align: "center", mono: true, w: "600", halo: c.bg });
    }
    txt(ctx, T < 0.5 ? "A" : "Aᵀ", x0 - 18, y0 + 1.5 * cs + 6, { color: c.ink, size: 16, align: "right", w: "700" });
    txt(ctx, tr("색 = 원래 몇 번째 column", "colour = original column"), w - 10, h - 10, { color: c.muted, size: 11.5, align: "right" });
  });
  function upd() {
    const A = MATS[key], At = trans(A), same = JSON.stringify(A) === JSON.stringify(At);
    readMix("r7", [{ tex: "A = " + texMat(A) + ",\\qquad A^T = " + texMat(At) }, { br: true },
      same ? tr("뒤집어도 그대로: symmetric.", "Unchanged by the flip: symmetric.") : key === "tri" ? tr("위쪽 삼각형 (upper triangular)의 transpose는 아래쪽 삼각형 (lower triangular).", "The transpose of an upper triangular matrix is lower triangular.") : tr("2 × 3의 transpose는 3 × 2: row가 column이 됩니다.", "The transpose of a 2 × 3 matrix is 3 × 2: rows become columns.")]);
  }
  const setT = v => { T = v; setVal("i7t", v); setOut("o7t", v); paint(f); };
  bindSeg("i7s", v => { key = v; paint(f); upd(); });
  bindRange("i7t", "o7t", v => fx(v, 2), v => { T = v; paint(f); });
  document.getElementById("b7p").addEventListener("click", () => {
    cancelAnimationFrame(raf);
    const from = T < 0.5 ? 0 : 1, to = 1 - from, t0 = performance.now();
    const step = now => { const u = Math.min(1, (now - t0) / 1200), e = u * u * (3 - 2 * u); setT(from + (to - from) * e); if (u < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
  });
  upd();
})();

/* ---------- §8 인구 이동 / migration ---------- */
(function () {
  const M = [[0.95, 0.03], [0.05, 0.97]], X0 = { a: [600, 400], b: [1000, 0], c: [0, 1000] };
  let key = "a", K = 10;
  const series = () => { const out = [X0[key].slice()]; for (let k = 1; k <= 50; k++) out.push(Mx.mv(M, out[k - 1])); return out; };
  const f = fig("cv8", w => Math.round(Math.min(380, Math.max(260, w * 0.46))), (ctx, w, h, c) => {
    const S = series(), box = { l: 52, t: 26, w: w - 72, h: h - 66 };
    const { X, Y } = axes(ctx, c, box, [0, 50], [0, 1000], { xt: [0, 10, 20, 30, 40, 50], yt: [0, 250, 500, 750, 1000], xlabel: tr("년 k", "year k"), ylabel: tr("인구 (천 명)", "population (thousands)") });
    line(ctx, [[X(0), Y(375)], [X(50), Y(375)]], c.vio, 1.5, [6, 5]); line(ctx, [[X(0), Y(625)], [X(50), Y(625)]], c.vio, 1.5, [6, 5]);
    txt(ctx, "375", X(50) - 4, Y(375) - 6, { color: c.vio, size: 11, align: "right", mono: true, halo: c.bg }); txt(ctx, "625", X(50) - 4, Y(625) - 6, { color: c.vio, size: 11, align: "right", mono: true, halo: c.bg });
    line(ctx, S.map((p, k) => [X(k), Y(p[0])]), c.miss, 2.6); line(ctx, S.map((p, k) => [X(k), Y(p[1])]), c.ok, 2.6);
    line(ctx, [[X(K), box.t], [X(K), box.t + box.h]], c.muted, 1, [3, 3]);
    dot(ctx, X(K), Y(S[K][0]), 5.5, c.miss, c.bg); dot(ctx, X(K), Y(S[K][1]), 5.5, c.ok, c.bg);
    txt(ctx, tr("도시 ", "city ") + fx(S[K][0], 1), X(K) + 8, Y(S[K][0]) + (S[K][0] > S[K][1] ? -8 : 16), { color: c.miss, size: 12, w: "600", halo: c.bg });
    txt(ctx, tr("교외 ", "suburbs ") + fx(S[K][1], 1), X(K) + 8, Y(S[K][1]) + (S[K][1] > S[K][0] ? -8 : 16), { color: c.ok, size: 12, w: "600", halo: c.bg });
  });
  function upd() {
    const S = series(), x = S[K], c0 = X0[key][0], gap = c0 - 375;
    const ex2 = v => Math.abs(v * 100 - Math.round(v * 100)) < 1e-6;
    readMix("r8", [{ tex: "\\mathbf x_{" + K + "} = M^{" + K + "}\\mathbf x_0 " + (ex2(x[0]) && ex2(x[1]) ? "=" : "\\approx") + " (\\Co{" + numTex(x[0], 2) + "},\\ \\Cg{" + numTex(x[1], 2) + "}),\\qquad \\text{sum} = " + numTex(Math.round(x[0] + x[1])) }, { br: true },
      tr("식으로: ", "As a formula: "), { tex: "\\mathbf x_k = (375,\\ 625) + (" + numTex(gap) + ")\\,(0.92)^k\\,(1,\\ -1)" }, tr(" (0.92 = 1 − 0.05 − 0.03, 13장 eigenvalue)", " (0.92 = 1 − 0.05 − 0.03, an eigenvalue in chapter 13)")]);
  }
  bindSeg("i8s", v => { key = v; paint(f); upd(); });
  bindRange("i8k", "o8k", v => fx(v, 0), v => { K = v; paint(f); upd(); });
  upd();
})();
