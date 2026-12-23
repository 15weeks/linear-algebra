/* 3장 inverse: 그림 code (la.js, la3d.js, la2d.js 다음에 읽는다)
   Chapter 3, The Inverse Matrix: figure code (loaded after la.js, la3d.js and la2d.js)
   색 약속 / colour code: 1번째 column = 주황 (c.miss), 2번째 = 초록 (c.ok), 3번째 = 파랑 (c.sig), b = 빨강 (c.fa), 옮겨진 모양 = 보라 (c.vio), 결과 = 검정 (c.ink) */
"use strict";

const H2 = w => Math.round(Math.min(480, Math.max(300, w * 0.62)));   // 평면 그림 높이 / plane-figure height
const HS = w => Math.round(Math.min(230, Math.max(180, w * 0.86)));   // 유도 띠 그림 높이 / derivation-strip picture height
const snap = (v, st = 0.5) => Math.round(v / st) * st;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ptS = p => "(" + p.map(v => fx(v, 2)).join(", ") + ")";
const setOut = (id, v, d = 2) => { const el = document.getElementById(id); if (el) el.textContent = fx(v, d); };
const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
const FSHAPE = [[0, 0], [0, 2], [1, 2], [1, 1.6], [0.4, 1.6], [0.4, 1.2], [0.85, 1.2], [0.85, 0.8], [0.4, 0.8], [0.4, 0]];  // 글자 F, 모서리 (1, 2) / the letter F, corner (1, 2)
const FCORNER = [1, 2];
const mapPts = (M, pts) => pts.map(p => Mx.mv(M, p));
const A0 = [[2, 1], [1, 1]], A0INV = [[1, -1], [-1, 2]];
const lerpM = (P, Qm, t) => P.map((r, i) => r.map((v, j) => v + (Qm[i][j] - v) * t));
const det2 = M => M[0][0] * M[1][1] - M[0][1] * M[1][0];
const inv2 = M => { const d = det2(M); return Math.abs(d) < 1e-12 ? null : [[M[1][1] / d, -M[0][1] / d], [-M[1][0] / d, M[0][0] / d]]; };
const qTex = M => texMat(M.map(r => r.map(v => Q.of(v))));
/* 평면에 F와 격자를 그린다 / draw F and the grid moved by M on a plane */
function drawMoved(P, c, M, o = {}) {
  P.tgrid(M, { color: c.vio, alpha: o.alpha ?? 0.32, n: o.n || 14 });
  P.poly(FSHAPE, { stroke: c.muted, lw: 1.2, dash: [4, 4] });
  if (o.ghost) P.poly(mapPts(o.ghost, FSHAPE), { stroke: c.vio, lw: 1.3, dash: [5, 4] });
  P.poly(mapPts(M, FSHAPE), { fill: c.vio, alpha: 0.32, stroke: c.vio, lw: 2 });
}
/* 표 하나 그리기 (canvas) / draw one table on a canvas (copied from ch02.js, smaller options)
   o: x, y, cw, ch, fs, hlRow, rowFill, cellFill ({"i,j": colour}), textColor ({"i,j": colour}), label */
function drawTable(ctx, c, M, o) {
  const m = M.length, n = M[0].length, { x, y, cw, ch } = o;
  ctx.save();
  if (o.hlRow !== undefined && o.hlRow !== null) { ctx.fillStyle = o.rowFill || c.sigwash; ctx.fillRect(x, y + o.hlRow * ch, n * cw, ch); }
  if (o.cellFill) Object.entries(o.cellFill).forEach(([k, col]) => { const [i, j] = k.split(",").map(Number); ctx.fillStyle = col; ctx.globalAlpha = 0.22; ctx.fillRect(x + j * cw + 1, y + i * ch + 1, cw - 2, ch - 2); ctx.globalAlpha = 1; });
  ctx.strokeStyle = c.ink; ctx.lineWidth = 1.5; ctx.beginPath();
  ctx.moveTo(x + 5, y - 2); ctx.lineTo(x - 1, y - 2); ctx.lineTo(x - 1, y + m * ch + 2); ctx.lineTo(x + 5, y + m * ch + 2);
  ctx.moveTo(x + n * cw - 5, y - 2); ctx.lineTo(x + n * cw + 1, y - 2); ctx.lineTo(x + n * cw + 1, y + m * ch + 2); ctx.lineTo(x + n * cw - 5, y + m * ch + 2); ctx.stroke();
  ctx.restore();
  for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) {
    const v = M[i][j], s = v instanceof Q ? String(v) : typeof v === "number" ? fx(v, 2) : String(v);
    const tc = o.textColor && o.textColor[i + "," + j];
    txt(ctx, s, x + j * cw + cw / 2, y + i * ch + ch / 2 + (o.fs || 14) * 0.36, { color: tc || c.ink, size: o.fs || 14, align: "center", mono: true, w: tc ? "700" : "400" });
  }
  if (o.label) txt(ctx, o.label, x + n * cw / 2, y - 10, { color: o.labelColor || c.ink, size: 13, align: "center", w: "700" });
}

/* ---------- §1 되돌리기 animation / undo animation ---------- */
(function () {
  let T = 1, raf = 0;
  const MT = t => (t <= 1 ? lerpM(Mx.I(2), A0, t) : Mx.mm(lerpM(Mx.I(2), A0INV, t - 1), A0));
  const f = fig2("cv1", H2, (P, c) => {
    const M = MT(T);
    P.grid(1, { alpha: 0.4 }); P.axes({ ticks: 1, labels: t => t % 2 === 0 });
    drawMoved(P, c, M);
    // x = (1, 2)의 길 / the path of x = (1, 2)
    const path = []; for (let k = 0; k <= 40; k++) path.push(Mx.mv(MT(k / 20), [1, 2]));
    P.path(path, { color: c.muted, lw: 1.2, dash: [3, 4] });
    const p = Mx.mv(M, [1, 2]);
    P.point(p, { r: 6, fill: c.ink }); P.label(p, "x → " + ptS(p), { color: c.ink, dx: 10, dy: -8 });
  }, { xr: [-2.5, 5.5], yr: [-1.5, 4.5] });
  function upd() {
    const M = MT(T), phase = T < 1e-9 ? tr("처음: I", "start: I") : T <= 1 ? tr("A를 적용하는 중", "applying A") : T < 2 - 1e-9 ? tr("A⁻¹로 되돌리는 중", "undoing with A⁻¹") : tr("끝: A⁻¹A = I", "end: A⁻¹A = I");
    readMix("r1", [phase + "  ", { tex: "M(t) = " + texMat(M, { d: 2 }) }, { br: true }, { tex: "A = " + texMat(A0) + ",\\quad A^{-1} = " + texMat(A0INV) + ",\\quad A^{-1}A = I" }]);
  }
  const setT = v => { T = v; setVal("i1t", v); setOut("o1t", v); paint(f); upd(); };
  bindRange("i1t", "o1t", v => fx(v, 2), v => { T = v; paint(f); upd(); });
  document.getElementById("b1p").addEventListener("click", () => {
    cancelAnimationFrame(raf); const t0 = performance.now();
    const step = now => { const u = Math.min(1, (now - t0) / 3200); setT(2 * u); if (u < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
  });
  upd();
})();

/* ---------- §2 유도 띠 / derivation strip ---------- */
(function () {
  const r1 = [2, 1], r2 = [1, 1], u = [1, -1], v = [-1, 2], opt = { xr: [-2, 2.6], yr: [-1.6, 2.6], hint: null };
  fig2("d2a", HS, (P, c) => {
    P.grid(1, { alpha: 0.5 }); P.axes({ ticks: 0, labels: false });
    P.arrow([0, 0], r1, { color: c.muted, lw: 1.6 }); P.arrow([0, 0], r2, { color: c.muted, lw: 1.6 });
    P.label(r1, "r₁", { color: c.muted, bold: true, dx: 6, dy: 2 }); P.label(r2, "r₂", { color: c.muted, bold: true, dx: -20, dy: -4 });
    P.lineEq(r2[0], r2[1], 0, { color: c.ok, lw: 1.6, dash: [6, 5] });
    P.lineEq(r1[0], r1[1], 1, { color: c.sig, lw: 1.6 });
    P.rightMark([0, 0], r2, u, 9);
    P.arrow([0, 0], u, { color: c.miss, lw: 3 }); P.point(u, { r: 5, fill: c.miss });
    P.label(u, "u", { color: c.miss, bold: true, dx: -18, dy: 10 });
    P.text(P.X(-1.6), P.Y(2.3), "r₂ · u = 0", { color: c.ok, size: 11.5 });
    P.text(P.X(1.45), P.Y(-1.2), "r₁ · u = 1", { color: c.sig, size: 11.5 });
  }, opt);
  fig2("d2b", HS, (P, c) => {
    P.grid(1, { alpha: 0.5 }); P.axes({ ticks: 0, labels: false });
    P.lineEq(r2[0], r2[1], 0, { color: c.ok, lw: 1.6, dash: [6, 5] });
    [0.5, 1, 1.5].forEach(k => P.lineEq(r1[0], r1[1], k, { color: c.sig, lw: k === 1 ? 2.2 : 1, alpha: k === 1 ? 1 : 0.5 }));
    [0.5, 1, 1.5].forEach(t => { const p = V2.mul(u, t); P.point(p, { r: t === 1 ? 5.5 : 4, fill: t === 1 ? c.miss : c.bg, stroke: c.miss }); P.label(p, "t = " + fx(t, 1), { color: c.miss, size: 11, dx: 8, dy: t === 1 ? 14 : 4 }); });
  }, opt);
  fig2("d2c", HS, (P, c) => {
    P.grid(1, { alpha: 0.5 }); P.tgrid(A0INV, { color: c.vio, alpha: 0.4, n: 8 }); P.axes({ ticks: 0, labels: false });
    P.arrow([0, 0], u, { color: c.miss, lw: 3 }); P.arrow([0, 0], v, { color: c.ok, lw: 3 });
    P.label(u, "u", { color: c.miss, bold: true, dx: 8, dy: 8 }); P.label(v, "v", { color: c.ok, bold: true, dx: 8, dy: -4 });
  }, { xr: [-1.6, 2], yr: [-1.6, 2.4], hint: null });
})();

/* ---------- §2 A의 column을 끌면 A⁻¹의 column이 따라옴 / drag A's columns, A⁻¹'s columns follow ---------- */
(function () {
  let M = A0.map(r => r.slice());
  const cols = () => [[M[0][0], M[1][0]], [M[0][1], M[1][1]]];
  const f = fig2("cv2", H2, (P, c) => {
    P.grid(1, { alpha: 0.4 }); P.axes({ ticks: 1, labels: t => t % 2 === 0 });
    P.tgrid(M, { color: c.vio, alpha: 0.3 });
    const [a1, a2] = cols(), Mi = inv2(M);
    P.arrow([0, 0], a1, { color: c.miss, lw: 3 }); P.arrow([0, 0], a2, { color: c.ok, lw: 3 });
    P.point(a1, { r: 5.5, fill: c.miss, ring: true }); P.point(a2, { r: 5.5, fill: c.ok, ring: true });
    P.label(a1, "a₁", { color: c.miss, bold: true, dx: 8, dy: -6 }); P.label(a2, "a₂", { color: c.ok, bold: true, dx: 8, dy: -6 });
    P.point([1, 0], { r: 4, fill: c.miss }); P.point([0, 1], { r: 4, fill: c.ok });
    P.label([1, 0], "e₁", { color: c.miss, bold: true, dx: 4, dy: 18 }); P.label([0, 1], "e₂", { color: c.ok, bold: true, dx: -22, dy: -4 });
    if (Mi) {
      const u = [Mi[0][0], Mi[1][0]], v = [Mi[0][1], Mi[1][1]];
      P.arrow([0, 0], u, { color: c.miss, lw: 2.4, dash: [6, 4] }); P.arrow([0, 0], v, { color: c.ok, lw: 2.4, dash: [6, 4] });
      P.label(u, "u", { color: c.miss, bold: true, dx: 8, dy: 14 }); P.label(v, "v", { color: c.ok, bold: true, dx: 8, dy: 14 });
    }
  }, {
    xr: [-4, 5], yr: [-3, 4],
    pick: (x, y, f) => f.near(cols(), x, y),
    drag: (i, x, y) => { const p = [clamp(snap(x), -4, 5), clamp(snap(y), -3, 4)]; M[0][i] = p[0]; M[1][i] = p[1]; upd(); }
  });
  function upd() {
    const d = det2(M), Mi = inv2(M);
    const parts = [{ tex: "A = " + texMat(M, { col: ["\\Co", "\\Cg"] }) + ",\\quad ad - bc = " + numTex(d) }, { br: true }];
    if (!Mi) parts.push(tr("ad − bc = 0: 두 column이 한 직선 위, inverse 없음 (5절).", "ad − bc = 0: the two columns lie on one line, no inverse (section 5)."));
    else {
      const qi = M.map(r => r.map(v => Q.of(v))), dq = Q.of(d);
      const Ai = [[qi[1][1].div(dq), qi[0][1].neg().div(dq)], [qi[1][0].neg().div(dq), qi[0][0].div(dq)]];
      parts.push({ tex: "A^{-1} = " + texMat(Ai, { col: ["\\Co", "\\Cg"] }) + ",\\quad A\\Co{\\mathbf u} = (1,\\ 0),\\ \\ A\\Cg{\\mathbf v} = (0,\\ 1)" });
    }
    readMix("r2", parts);
  }
  upd();
})();

/* ---------- §3 elementary matrix (2×2) ---------- */
(function () {
  let type = "add", K = 1;
  const E = () => (type === "add" ? [[1, 0], [K, 1]] : type === "scale" ? [[1, 0], [0, K]] : [[0, 1], [1, 0]]);
  const f = fig2("cv3", H2, (P, c) => {
    const e = E(), ei = inv2(e);
    P.grid(1, { alpha: 0.4 }); P.axes({ ticks: 1, labels: t => t % 2 === 0 });
    if (ei) P.tgrid(ei, { color: c.muted, alpha: 0.35, n: 14 });
    drawMoved(P, c, e);
    P.arrow([0, 0], Mx.col(e, 0), { color: c.miss, lw: 3 }); P.arrow([0, 0], Mx.col(e, 1), { color: c.ok, lw: 3 });
    P.label(Mx.col(e, 0), "Ee₁", { color: c.miss, bold: true, dx: 8, dy: -6 }); P.label(Mx.col(e, 1), "Ee₂", { color: c.ok, bold: true, dx: 8, dy: -6 });
  }, { xr: [-3.5, 4.5], yr: [-2, 3.5] });
  function upd() {
    const e = E(), ei = inv2(e), op = type === "add" ? "R_2 \\to R_2 " + (K < 0 ? "- " + (K === -1 ? "" : numTex(-K)) : "+ " + (K === 1 ? "" : numTex(K))) + "R_1" : type === "scale" ? "R_2 \\to " + numTex(K) + "R_2" : "R_1 \\leftrightarrow R_2";
    const parts = [{ tex: op + ":\\quad E = " + qTex(e) + (ei ? ",\\quad E^{-1} = " + qTex(ei) : "") + ",\\quad E\\begin{bmatrix} 2 & 1 \\\\ 1 & 1 \\end{bmatrix} = " + qTex(Mx.mm(e, A0)) }, { br: true }];
    if (!ei) parts.push(tr("k = 0을 곱하는 것은 row operation이 아닙니다: 평면이 납작해져 되돌릴 수 없습니다.", "Multiplying by k = 0 is not a row operation: the plane is flattened and cannot be undone."));
    else parts.push(type === "swap" ? tr("바꾸기 = 직선 y = x에 대한 반사. 두 번 하면 제자리라 E⁻¹ = E.", "A swap = the reflection across y = x; doing it twice returns home, so E⁻¹ = E.") : type === "scale" ? tr("곱하기 = y 방향으로 늘이기. 되돌리기는 1/k배.", "A scale = a stretch in the y direction; undo with 1/k.") : tr("더하기 = shear. 되돌리기는 k배 빼기 (점선 격자).", "An addition = a shear; undo by subtracting k copies (the dashed grid)."));
    readMix("r3", parts);
  }
  bindSeg("i3s", v => { type = v; paint(f); upd(); });
  bindRange("i3k", "o3k", v => fx(v, 2), v => { K = v; paint(f); upd(); });
  upd();
})();

/* ---------- §4 유도 띠 / derivation strip ---------- */
(function () {
  const Ms = [A0, [[2, 1], [0, 1]], Mx.I(2)], opt = { xr: [-1.2, 3.2], yr: [-1, 2.6], hint: null };
  ["d4a", "d4b", "d4c"].forEach((id, k) => fig2(id, HS, (P, c) => {
    P.grid(1, { alpha: 0.5 }); P.tgrid(Ms[k], { color: c.vio, alpha: 0.45, n: 8 }); P.axes({ ticks: 0, labels: false });
    P.poly(mapPts(Ms[k], FSHAPE), { fill: c.vio, alpha: 0.28, stroke: c.vio, lw: 1.6 });
    P.arrow([0, 0], Mx.col(Ms[k], 0), { color: c.miss, lw: 2.6 }); P.arrow([0, 0], Mx.col(Ms[k], 1), { color: c.ok, lw: 2.6 });
  }, opt));
})();

/* ---------- §4 [A | I] 단계 넘기기 / step through [A | I] ---------- */
(function () {
  const steps = rowSteps([[2, 1, 1, 0], [1, 1, 0, 1]], { aug: 2, rref: true });
  let k = 0;
  const half = (M, a, b) => M.map(r => r.slice(a, b).map(Number));
  const f = fig2("cv4", H2, (P, c) => {
    const L = half(steps[k].M, 0, 2), R = half(steps[k].M, 2, 4);
    P.grid(1, { alpha: 0.4 }); P.axes({ ticks: 1, labels: t => t % 2 === 0 });
    drawMoved(P, c, L);
    P.arrow([0, 0], Mx.col(L, 0), { color: c.miss, lw: 3 }); P.arrow([0, 0], Mx.col(L, 1), { color: c.ok, lw: 3 });
    P.arrow([0, 0], Mx.col(R, 0), { color: c.miss, lw: 2.2, dash: [6, 4] }); P.arrow([0, 0], Mx.col(R, 1), { color: c.ok, lw: 2.2, dash: [6, 4] });
    P.label(Mx.col(R, 0), tr("오른쪽 column 1", "right column 1"), { color: c.miss, size: 11.5, dx: 8, dy: 14 });
    P.label(Mx.col(R, 1), tr("오른쪽 column 2", "right column 2"), { color: c.ok, size: 11.5, dx: 8, dy: -6 });
  }, { xr: [-2.5, 3.5], yr: [-1.5, 3] });
  stepper({ reset: "b4r", back: "b4b", next: "b4n", label: "l4" }, steps.length, kk => {
    k = kk; const st = steps[k], op = st.op, oEl = document.getElementById("o4");
    if (!op) oEl.textContent = tr("처음 [A | I]", "start: [A | I]"); else if (op.t === "mark") oEl.textContent = tr("echelon form", "echelon form"); else setTex(oEl, opTex(op));
    setTex("m4", texMat(st.M, { aug: 2, piv: op ? st.piv : [[0, 0]], hl: op && op.i !== undefined ? op.i : undefined }), true);
    const done = k === steps.length - 1, nOps = steps.slice(1, k + 1).filter(s => s.op && s.op.t !== "mark").length;
    readMix("r4", k === 0 ? [tr("처음: 왼쪽 = A (보라 격자), 오른쪽 = I (점선 화살표 = e₁, e₂).", "Start: left half = A (violet grid), right half = I (dashed arrows = e₁, e₂).")] : done ? [tr("왼쪽 = I가 되었습니다. 오른쪽 = 지금까지의 E를 모두 곱한 것 = ", "The left half is I. The right half = the product of all the E's so far = "), { tex: "A^{-1} = \\begin{bmatrix} 1 & -1 \\\\ -1 & 2 \\end{bmatrix}" }, tr(". 점선 화살표가 A⁻¹의 column입니다.", ". The dashed arrows are the columns of A⁻¹.")]
      : [tr("왼쪽 절반 = ", "Left half = "), { tex: nOps > 1 ? "E_" + nOps + "\\cdots E_1A" : "E_1A" }, tr(" (보라 격자), 오른쪽 절반 = ", " (violet grid), right half = "), { tex: nOps > 1 ? "E_" + nOps + "\\cdots E_1" : "E_1" }, tr(" (점선 화살표).", " (dashed arrows).")]);
    paint(f);
  });
  const steps3 = rowSteps([[1, 2, 0, 1, 0, 0], [2, 5, 1, 0, 1, 0], [0, 1, 2, 0, 0, 1]], { aug: 3, rref: true });
  stepper({ reset: "b4R", back: "b4B", next: "b4N", label: "l4x" }, steps3.length, kk => {
    const st = steps3[kk], op = st.op, oEl = document.getElementById("o4x");
    if (!op) oEl.textContent = tr("처음 [A | I]", "start: [A | I]"); else if (op.t === "mark") oEl.textContent = tr("echelon form", "echelon form"); else setTex(oEl, opTex(op));
    setTex("m4x", texMat(st.M, { aug: 3, piv: op ? st.piv : [[0, 0]], hl: op && op.i !== undefined ? op.i : undefined }), true);
  });
})();

/* ---------- §5 납작해지는 평면 / the flattening plane ---------- */
(function () {
  let T = 1;
  const A = () => [[2, 1], [1, T]];
  const f = fig2("cv5", H2, (P, c) => {
    const M = A(), Mi = inv2(M);
    P.grid(1, { alpha: 0.4 }); P.axes({ ticks: 1, labels: t => t % 2 === 0 });
    P.tgrid(M, { color: c.vio, alpha: 0.35 });
    P.poly(mapPts(M, [[0, 0], [1, 0], [1, 1], [0, 1]]), { fill: c.vio, alpha: 0.3, stroke: c.vio, lw: 1.6 });
    P.arrow([0, 0], Mx.col(M, 0), { color: c.miss, lw: 3 }); P.arrow([0, 0], Mx.col(M, 1), { color: c.ok, lw: 3 });
    P.label(Mx.col(M, 0), "a₁", { color: c.miss, bold: true, dx: 8, dy: 4 }); P.label(Mx.col(M, 1), "a₂", { color: c.ok, bold: true, dx: -24, dy: -6 });
    if (Mi) {
      const u = Mx.col(Mi, 0), v = Mx.col(Mi, 1);
      P.arrow([0, 0], u, { color: c.miss, lw: 2.2, dash: [6, 4] }); P.arrow([0, 0], v, { color: c.ok, lw: 2.2, dash: [6, 4] });
      if (V2.len(u) < 9) P.label(u, "u", { color: c.miss, bold: true, dx: 8, dy: 12 });
      if (V2.len(v) < 9) P.label(v, "v", { color: c.ok, bold: true, dx: 8, dy: 12 });
    } else P.line([0, 0], [2, 1], { color: c.fa, lw: 2.4 });
  }, { xr: [-4.5, 4.5], yr: [-3, 3.5] });
  function upd() {
    const M = A(), d = det2(M), Mi = inv2(M);
    const parts = [{ tex: "A(t) = " + texMat(M, { d: 2 }) + ",\\quad ad - bc = 2t - 1 = " + numTex(d, 2) }, { br: true }];
    if (!Mi) parts.push(tr("0: 평면 전체가 빨간 직선 하나에 겹쳤습니다. inverse가 없습니다 (singular).", "0: the whole plane lies on the red line. There is no inverse (singular)."));
    else parts.push({ tex: "A^{-1} = " + texMat(Mi, { d: 2 }) }, tr(Math.abs(d) < 0.1 ? "  ad − bc가 0에 가까워 A⁻¹의 수가 아주 큽니다." : "", Math.abs(d) < 0.1 ? "  With ad − bc near 0, the entries of A⁻¹ are huge." : ""));
    readMix("r5", parts);
  }
  bindRange("i5t", "o5t", v => fx(v, 2), v => { T = v; paint(f); upd(); });
  document.getElementById("b5s").addEventListener("click", () => { T = 0.5; setVal("i5t", 0.5); setOut("o5t", 0.5); paint(f); upd(); });
  upd();
})();

/* ---------- §6 양말과 신발 / socks and shoes ---------- */
(function () {
  const A = [[0, -1], [1, 0]], B = [[1, 1], [0, 1]], Ai = [[0, 1], [-1, 0]], Bi = [[1, -1], [0, 1]];
  let order = "right", k = 0;
  const stages = () => {
    const AB = Mx.mm(A, B);
    return order === "right"
      ? [[Mx.I(2), "\\mathbf x"], [B, "B\\mathbf x"], [AB, "AB\\mathbf x"], [Mx.mm(Ai, AB), "A^{-1}(AB\\mathbf x) = B\\mathbf x"], [Mx.mm(Bi, Mx.mm(Ai, AB)), "B^{-1}A^{-1}AB\\mathbf x = \\mathbf x"]]
      : [[Mx.I(2), "\\mathbf x"], [B, "B\\mathbf x"], [AB, "AB\\mathbf x"], [Mx.mm(Bi, AB), "B^{-1}(AB\\mathbf x)"], [Mx.mm(Ai, Mx.mm(Bi, AB)), "A^{-1}B^{-1}AB\\mathbf x \\ne \\mathbf x"]];
  };
  const f = fig2("cv6", H2, (P, c) => {
    const S = stages(), M = S[k][0];
    P.grid(1, { alpha: 0.4 }); P.axes({ ticks: 1, labels: t => t % 2 === 0 });
    drawMoved(P, c, M, { ghost: k ? S[k - 1][0] : null });
    const fc = Mx.mv(M, FCORNER); P.point(fc, { r: 5.5, fill: c.ink }); P.label(fc, ptS(fc), { color: c.ink, dx: 8, dy: -8 });
  }, { xr: [-6, 4.5], yr: [-1.5, 5.5] });
  const sp = stepper({ reset: "b6r", back: "b6b", next: "b6n", label: "l6" }, 5, kk => { k = kk; paint(f); upd(); });
  function upd() {
    const S = stages(), fc = Mx.mv(S[k][0], FCORNER);
    const chain = S.map((s, i) => (i === k ? "\\Cv{" + s[1] + "}" : s[1])).join(" \\;\\to\\; ");
    const parts = [{ tex: chain }, { br: true }, tr("F의 모서리: ", "Corner of F: ") + ptS(fc)];
    if (k === 4) parts.push(order === "right" ? tr("  제자리로 돌아왔습니다: (AB)⁻¹ = B⁻¹A⁻¹.", "  Back home: (AB)⁻¹ = B⁻¹A⁻¹.") : tr("  (1, 2)로 돌아오지 않습니다: A⁻¹B⁻¹은 AB의 inverse가 아닙니다.", "  It does not return to (1, 2): A⁻¹B⁻¹ is not the inverse of AB."));
    readMix("r6", parts);
  }
  bindSeg("i6o", v => { order = v; paint(f); upd(); });
  upd();
})();

/* ---------- §7 invertible matrix theorem 지도 / map ---------- */
(function () {
  let ex = "inv";
  const NODES = [
    ["A⁻¹ 있음 (1절)", "A⁻¹ exists (§1)"], ["RREF = I (4절)", "RREF = I (§4)"], ["pivot n개", "n pivots"],
    ["Ax = 0이면 x = 0 (4장)", "Ax = 0 only if x = 0 (ch. 4)"], ["모든 b에 Ax = b의 해", "Ax = b solvable for all b"],
    ["평면을 납작하게 안 함", "does not flatten the plane"], ["ad − bc ≠ 0 (5장)", "ad − bc ≠ 0 (ch. 5)"],
    ["column이 independent (8장)", "independent columns (ch. 8)"], ["Aᵀ invertible (6절)", "Aᵀ invertible (§6)"], ["E들의 곱 (3절)", "a product of E's (§3)"]
  ];
  const narrow = w => w < 660;
  const f = fig("cv7", w => (narrow(w) ? 330 : Math.round(Math.min(400, Math.max(330, w * 0.42)))), (ctx, w, h, c) => {
    const ok = ex === "inv", col = ok ? c.ok : c.fa, wash = ok ? c.okwash : c.bg, n = NODES.length;
    // 넓으면 둥근 배치, 좁으면 가운데 위 + 두 줄 / wide: a ring; narrow: centre on top + two columns
    const cx = w / 2, cy = narrow(w) ? 30 : h / 2, rx = Math.min(w / 2 - 92, 330), ry = h / 2 - 34;
    const pos = NODES.map((_, i) => {
      if (narrow(w)) return [i % 2 ? w * 0.75 : w * 0.25, 86 + Math.floor(i / 2) * 50];
      const a = -Math.PI / 2 + 2 * Math.PI * i / n; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)];
    });
    ctx.save(); ctx.strokeStyle = col; ctx.globalAlpha = 0.35; ctx.lineWidth = 1.2;
    if (!narrow(w)) pos.forEach(p => { ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(p[0], p[1]); ctx.stroke(); });
    ctx.restore();
    // 가운데 / centre
    ctx.save(); ctx.fillStyle = c.bg; ctx.strokeStyle = c.ink; ctx.lineWidth = 1.6; ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(cx - 62, cy - 20, 124, 40, 10); else ctx.rect(cx - 62, cy - 20, 124, 40);
    ctx.fill(); ctx.stroke(); ctx.restore();
    txt(ctx, ok ? "[2 1; 1 1]" : "[2 1; 4 2]", cx, cy + 5, { color: c.ink, size: 14, align: "center", mono: true, w: "600" });
    NODES.forEach((nd, i) => {
      const fs = narrow(w) ? 11 : 12, s = tr(nd[0], nd[1]), tw = Math.min(txtW(ctx, s, { size: fs }) + 26, narrow(w) ? w / 2 - 8 : 1e9), [x, y] = pos[i];
      ctx.save(); ctx.fillStyle = ok ? c.okwash : wash; ctx.strokeStyle = col; ctx.lineWidth = 1.6; ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x - tw / 2, y - 15, tw, 30, 8); else ctx.rect(x - tw / 2, y - 15, tw, 30);
      ctx.fill(); ctx.stroke(); ctx.restore();
      txt(ctx, (ok ? "✓ " : "✗ ") + s, x, y + 4.5, { color: ok ? c.ink : c.fa, size: fs, align: "center", w: "600" });
    });
  });
  function upd() {
    if (ex === "inv") readMix("r7", [{ tex: "\\begin{bmatrix} 2 & 1 \\\\ 1 & 1 \\end{bmatrix}" }, tr(": ad − bc = 1, RREF = I, pivot 2개, Ax = 0의 해는 0뿐 — 모두 참.", ": ad − bc = 1, RREF = I, 2 pivots, Ax = 0 only for x = 0 — all true.")]);
    else readMix("r7", [{ tex: "\\begin{bmatrix} 2 & 1 \\\\ 4 & 2 \\end{bmatrix}" }, tr(": ad − bc = 0, RREF = [1 ½; 0 0], pivot 1개, A(−1, 2) = 0, Ax = (1, 0)은 해가 없음 — 모두 거짓.", ": ad − bc = 0, RREF = [1 ½; 0 0], 1 pivot, A(−1, 2) = 0, Ax = (1, 0) has no solution — all false.")]);
  }
  bindSeg("i7s", v => { ex = v; paint(f); upd(); });
  upd();
})();

/* ---------- §8 유도 띠 / derivation strip ---------- */
(function () {
  const U = [[2, 1, 1], [0, 1, 1], [0, 0, 2]], L = [[1, 0, 0], [2, 1, 0], [4, 3, 1]];
  const one = (ctx, c, M, x, y, cs, hi, label) => drawTable(ctx, c, M, { x, y, cw: cs, ch: cs * 0.86, fs: Math.max(10.5, cs * 0.42), cellFill: hi, textColor: hi, label });
  fig("d8a", HS, (ctx, w, h, c) => {
    const cs = Math.min(42, (w - 30) / 3.4), x = (w - 3 * cs) / 2, y = h / 2 - 1.3 * cs * 0.86 + 6;
    one(ctx, c, U, x, y, cs, { "1,0": c.miss, "2,0": c.ok, "2,1": c.sig }, "U");
    txt(ctx, tr("0을 만든 multiplier 2, 4, 3", "multipliers 2, 4, 3 made the zeros"), w / 2, y + 3 * cs * 0.86 + 22, { color: c.muted, size: 11.5, align: "center" });
  });
  fig("d8b", HS, (ctx, w, h, c) => {
    const cs = Math.min(22, (w - 40) / 10.2), gap = (w - 9 * cs) / 4, y = h / 2 - 1.5 * cs * 0.86;
    const Es = [[[1, 0, 0], [2, 1, 0], [0, 0, 1]], [[1, 0, 0], [0, 1, 0], [4, 0, 1]], [[1, 0, 0], [0, 1, 0], [0, 3, 1]]], key = ["1,0", "2,0", "2,1"], cl = [c.miss, c.ok, c.sig];
    const names = ["E₂₁⁻¹", "E₃₁⁻¹", "E₃₂⁻¹"];
    Es.forEach((E, k) => one(ctx, c, E, gap + k * (3 * cs + gap), y, cs, { [key[k]]: cl[k] }, names[k]));
  });
  fig("d8c", HS, (ctx, w, h, c) => {
    const cs = Math.min(42, (w - 30) / 3.4), x = (w - 3 * cs) / 2, y = h / 2 - 1.3 * cs * 0.86 + 6;
    one(ctx, c, L, x, y, cs, { "1,0": c.miss, "2,0": c.ok, "2,1": c.sig }, "L");
  });
})();

/* ---------- §8 LU 단계 / LU steps ---------- */
(function () {
  const A = [[2, 1, 1], [4, 3, 3], [8, 7, 9]], steps = rowSteps(A), CL = c => [c.miss, c.ok, c.sig];
  let k = 0;
  const Lk = kk => {
    const L = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(r => r.map(v => Q.of(v))), marks = [];
    for (let s = 1; s <= kk; s++) { const op = steps[s].op; if (op && op.t === "add") { L[op.i][op.j] = op.k.neg(); marks.push([op.i, op.j]); } }
    return { L, marks };
  };
  const f = fig("cv8", w => (w < 520 ? 200 : 210), (ctx, w, h, c) => {
    const { L, marks } = Lk(k), U = steps[k].M, op = steps[k].op, opw = Math.min(34, w * 0.06);
    const cs = Math.min(46, (w - 3 * opw - 20) / 9.4), ch = cs * 0.86, x0 = (w - 9 * cs - 2 * opw) / 2, y = 44;
    const cols = CL(c), hiL = {}, txL = {};
    marks.forEach((m, i) => { hiL[m[0] + "," + m[1]] = cols[i]; txL[m[0] + "," + m[1]] = cols[i]; });
    drawTable(ctx, c, L, { x: x0, y, cw: cs, ch, fs: 14, cellFill: hiL, textColor: txL, label: "L" });
    txt(ctx, "×", x0 + 3 * cs + opw / 2, y + 1.5 * ch + 6, { color: c.muted, size: 18, align: "center" });
    drawTable(ctx, c, U, { x: x0 + 3 * cs + opw, y, cw: cs, ch, fs: 14, hlRow: op && op.i !== undefined ? op.i : null, label: k === steps.length - 1 ? "U" : tr("지금의 matrix", "current matrix") });
    txt(ctx, "=", x0 + 6 * cs + 1.5 * opw, y + 1.5 * ch + 6, { color: c.muted, size: 18, align: "center" });
    drawTable(ctx, c, A, { x: x0 + 6 * cs + 2 * opw, y, cw: cs, ch, fs: 14, label: "A" });
    txt(ctx, tr("어느 단계에서나 L × (지금의 matrix) = A", "at every step L × (current matrix) = A"), w / 2, y + 3 * ch + 30, { color: c.muted, size: 12, align: "center" });
  });
  stepper({ reset: "b8r", back: "b8b", next: "b8n", label: "l8" }, steps.length, kk => {
    k = kk; const op = steps[k].op, oEl = document.getElementById("o8");
    if (!op) oEl.textContent = tr("처음: L = I", "start: L = I"); else if (op.t === "mark") oEl.textContent = tr("U 완성", "U reached"); else setTex(oEl, opTex(op) + "\\quad (\\ell_{" + (op.i + 1) + (op.j + 1) + "} = " + op.k.neg().tex() + ")");
    if (k === steps.length - 1) readMix("r8", [{ tex: "L\\mathbf c = (4, 10, 24) \\Rightarrow \\mathbf c = (4,\\ 2,\\ 2),\\qquad U\\mathbf x = \\mathbf c \\Rightarrow \\mathbf x = (1,\\ 1,\\ 1)" }, { br: true }, tr("U의 대각선 2, 1, 2가 pivot이고, L의 multiplier는 elimination에 쓴 수 그대로입니다.", "The diagonal 2, 1, 2 of U holds the pivots; the multipliers in L are exactly the numbers used in elimination.")]);
    else readMix("r8", [tr("elimination 한 번마다 그 multiplier를 L의 같은 자리에 적습니다. 지금까지 ", "Each elimination writes its multiplier into the same place of L. So far "), String(Lk(k).marks.length), tr("개.", " recorded.")]);
    paint(f);
  });
})();
