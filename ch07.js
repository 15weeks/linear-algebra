/* 7장 Rⁿ과 subspace: 그림 code (la.js, la3d.js, la2d.js 다음에 읽는다)
   Chapter 7, Rⁿ and Subspaces: figure code (loaded after la.js, la3d.js and la2d.js)
   색 약속 / colour code: v₁, v₂, v₃ (또는 column a₁, a₂, a₃) = 주황 (c.miss), 초록 (c.ok), 파랑 (c.sig); b = 빨강 (c.fa);
   span·subspace와 그 위의 점 = 보라 (c.vio) / spans, subspaces and points on them = violet */
"use strict";

const H3 = w => Math.round(Math.min(470, Math.max(300, w * 0.64)));   // 3D 그림 높이 / 3D figure height
const HS = w => Math.round(Math.min(230, Math.max(180, w * 0.86)));   // 유도 띠 그림 높이 / derivation-strip picture height
const HB = w => Math.round(Math.min(380, Math.max(260, w * 0.5)));    // 막대 그림 높이 / bar-chart height
const HH = w => Math.round(Math.min(380, Math.max(250, w * 0.86)));   // 반폭 그림 높이 / half-width figure height
const H2 = w => Math.round(Math.min(480, Math.max(300, w * 0.62)));   // 평면 그림 높이 / plane-figure height
const snap = (v, st = 0.5) => Math.round(v / st) * st;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ptS = p => "(" + p.map(v => fx(v, 2)).join(", ") + ")";
const vT = v => "(" + v.map(x => numTex(x, 2)).join(",\\ ") + ")";
const setOut = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = fx(v, 2); };
const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
const V1 = [1, 0, 1], V2v = [0, 1, 1], V3v = [1, 1, 0], NRM = [1, 1, -1];  // span 평면 x + y − z = 0의 normal / normal of the span plane x + y − z = 0

function axes3(S, R = 3, o = {}) { S.axes({ x: [-R * 0.35, R], y: [-R * 0.35, R], z: [-R * 0.35, R], ticks: 1, labels: o.labels === false ? false : (t => t > 0 && t % 2 === 0) }); }
function onPlane(p) { return Math.abs(V3.dot(NRM, p)) < 1e-9; }
/* 원점과 점 q (평면 위)를 함께 덮는 평면 조각 / a plane patch covering both the origin and the in-plane point q */
function spanPatch(S, c, q, o = {}) { const m = V3.mul(q, 0.5), h = Math.max(o.min || 2.6, V3.len(m) + 1.3); S.plane(m, NRM, h, { color: c.vio, alpha: o.alpha ?? 0.2, n: 8 }); }
function footOnPlane(p, n = NRM) { return V3.sub(p, V3.mul(n, V3.dot(n, p) / V3.dot(n, n))); }
/* 표시 글자 ✓/✗ (상태 색 + 기호) / status mark ✓/✗ (status colour plus symbol) */
const okMark = (c, ok) => ({ s: ok ? "✓" : "✗", col: ok ? c.ok : c.fa });

/* ---------- §1 Rⁿ 막대 그림 / bar chart of Rⁿ ---------- */
(function () {
  const u = [1, 2, 0, -1, 3], v = [2, -1, 1, 0, 1];
  let s = 1, t = 1, lay = null;
  const w = () => u.map((x, i) => s * x + t * v[i]);
  const f = fig("cv1", HB, (ctx, W, H, c) => {
    const box = { l: 44, t: 26, w: W - 60, h: H - 58 };
    const { X, Y } = axes(ctx, c, box, [0.4, 5.6], [-6.5, 6.5], { xt: [[1, "1"], [2, "2"], [3, "3"], [4, "4"], [5, "5"]], yt: [-6, -3, 0, 3, 6], xlabel: tr("component 번호 i", "entry i") });
    line(ctx, [[X(0.4), Y(0)], [X(5.6), Y(0)]], c.muted, 1.2);
    lay = { X, Y, box };
    const bw = (X(1.2) - X(1)), wv = w();
    const bar = (x, val, col, al) => {
      const v0 = clamp(val, -6.4, 6.4), y0 = Y(0), y1 = Y(v0);
      ctx.save(); ctx.globalAlpha = al; ctx.fillStyle = col; ctx.fillRect(X(x) - bw / 2, Math.min(y0, y1), bw, Math.abs(y1 - y0)); ctx.restore();
      if (Math.abs(val) > 6.4) txt(ctx, val > 0 ? "▲" : "▼", X(x), y1 + (val > 0 ? -4 : 12), { color: col, size: 11, align: "center" });
      txt(ctx, fx(val, 1), X(x), val >= 0 ? y1 - 6 : y1 + 14, { color: c.ink, size: 10.5, align: "center", mono: true, halo: c.bg });
    };
    for (let i = 0; i < 5; i++) {
      bar(i + 1 - 0.25, u[i], c.miss, 0.85); bar(i + 1, v[i], c.ok, 0.85); bar(i + 1 + 0.25, wv[i], c.vio, 0.85);
      dot(ctx, X(i + 1 - 0.25), Y(u[i]), 5.5, c.miss, c.bg); dot(ctx, X(i + 1), Y(v[i]), 5.5, c.ok, c.bg);
    }
    [["u", c.miss], ["v", c.ok], ["s u + t v", c.vio]].forEach(([s0, col], k) => {
      ctx.save(); ctx.fillStyle = col; ctx.fillRect(box.l + 10, box.t + 6 + k * 18, 14, 10); ctx.restore();
      txt(ctx, s0, box.l + 30, box.t + 15 + k * 18, { color: c.ink, size: 12, bold: k < 2, halo: c.bg });
    });
  });
  dragOn(f, (sx, sy) => {
    if (!lay) return null; let best = null, bd = 16;
    for (let i = 0; i < 5; i++) {
      const d1 = Math.hypot(sx - lay.X(i + 0.75), sy - lay.Y(u[i])), d2 = Math.hypot(sx - lay.X(i + 1), sy - lay.Y(v[i]));
      if (d1 < bd) { bd = d1; best = { k: "u", i }; } if (d2 < bd) { bd = d2; best = { k: "v", i }; }
    }
    return best;
  }, (h, sx, sy) => {
    const val = clamp(snap(6.5 - 13 * (sy - lay.box.t) / lay.box.h), -3, 3);  // 화면 y → 값 / screen y → value
    (h.k === "u" ? u : v)[h.i] = val; paint(f); upd();
  });
  function upd() {
    const wv = w(), nu = Math.hypot(...u), uv = u.reduce((a, x, i) => a + x * v[i], 0);
    readMix("r1", [{ tex: "\\Co{\\mathbf u} = " + vT(u) + ",\\quad \\Cg{\\mathbf v} = " + vT(v) }, { br: true },
      { tex: "\\Cv{" + numTex(s) + "\\,\\mathbf u + (" + numTex(t) + ")\\,\\mathbf v} = " + vT(wv) }, { br: true },
      { tex: "|\\mathbf u| = \\sqrt{" + numTex(u.reduce((a, x) => a + x * x, 0)) + "} \\approx " + numTex(nu, 3) + ",\\qquad \\mathbf u\\cdot\\mathbf v = " + numTex(uv) }]);
  }
  bindRange("i1s", "o1s", x => fx(x, 1), x => { s = x; paint(f); upd(); });
  bindRange("i1t", "o1t", x => fx(x, 1), x => { t = x; paint(f); upd(); });
  upd();
})();

/* ---------- §2 span (3D) ---------- */
(function () {
  const SETS = {
    one: { vs: [V1], kind: "line" },
    two: { vs: [V1, V2v], kind: "plane" },
    par: { vs: [V1, V3.mul(V1, 2)], kind: "line" },
    dep: { vs: [V1, V2v, V3.add(V1, V2v)], kind: "plane" },
    all: { vs: [V1, V2v, V3v], kind: "space" }
  };
  const NAMES = { one: ["v₁"], two: ["v₁", "v₂"], par: ["v₁", "v₂ = 2v₁"], dep: ["v₁", "v₂", "v₁ + v₂"], all: ["v₁", "v₂", "v₃"] };
  let mode = "two", C = [1.5, 1, 0.5];
  const f = fig3("cv2", H3, (S, c) => {
    const st = SETS[mode], cols = [c.miss, c.ok, c.sig];
    axes3(S, 3);
    if (st.kind === "line") { const u = V3.unit(V1); S.curve([V3.mul(u, -3.2), V3.mul(u, 3.2)], { color: c.vio, lw: 3, alpha: 0.85 }); }
    const pc = st.vs.reduce((acc, vv, i) => V3.add(acc, V3.mul(vv, C[i])), [0, 0, 0]);
    if (st.kind === "plane") spanPatch(S, c, pc);
    if (st.kind === "space") {
      const L = 2.2, P = (i, j, k) => [i ? L : -L, j ? L : -L, k ? L : -L];
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { S.seg(P(0, i, j), P(1, i, j), { color: c.vio, lw: 1.2, dash: [4, 4], alpha: 0.7 }); S.seg(P(i, 0, j), P(i, 1, j), { color: c.vio, lw: 1.2, dash: [4, 4], alpha: 0.7 }); S.seg(P(i, j, 0), P(i, j, 1), { color: c.vio, lw: 1.2, dash: [4, 4], alpha: 0.7 }); }
      S.text2d(10, 18, tr("span = R³ 전체 (점선 상자는 그 일부)", "span = all of R³ (the dashed box shows part of it)"), { color: c.vio, size: 12 });
    }
    st.vs.forEach((vv, i) => { S.arrow([0, 0, 0], vv, { color: cols[i], lw: 1.8, alpha: 0.5 }); S.label(vv, NAMES[mode][i], { color: cols[i], size: 13, bold: true, dx: 8, dy: 16 }); });
    let p = [0, 0, 0];
    st.vs.forEach((vv, i) => { const q = V3.add(p, V3.mul(vv, C[i])); if (Math.abs(C[i]) > 1e-9) S.arrow(p, q, { color: cols[i], lw: 3, bias: 0.04 }); p = q; });
    S.point(p, { r: 6.5, fill: c.vio }); S.label(p, ptS(p), { color: c.vio, size: 12.5 });
  }, { az: 30, el: 22, range: 4.2, center: [0.4, 0.4, 1] });
  function upd() {
    const st = SETS[mode], terms = st.vs.map((vv, i) => numTex(C[i]) + "\\," + ["\\Co", "\\Cg", "\\Cb"][i] + "{\\mathbf v_" + (i + 1) + "}").join(" + ").replace(/\+ -/g, "- ");
    const p = st.vs.reduce((acc, vv, i) => V3.add(acc, V3.mul(vv, C[i])), [0, 0, 0]);
    const shape = { line: tr("원점을 지나는 직선", "a line through the origin"), plane: tr("원점을 지나는 평면 x + y − z = 0", "the plane x + y − z = 0 through the origin"), space: tr("R³ 전체", "all of R³") }[st.kind];
    readMix("r2", [{ tex: terms + " = \\Cv{" + vT(p) + "}" }, { br: true }, tr("span의 모양: " + shape, "Shape of the span: " + shape) + (mode === "par" || mode === "dep" ? tr(" (새 방향이 없는 vector는 span을 키우지 않음)", " (a vector with no new direction does not enlarge the span)") : "")]);
    document.getElementById("i2b").disabled = st.vs.length < 2;
    document.getElementById("i2c").disabled = st.vs.length < 3;
  }
  bindSeg("i2s", m => { mode = m; f.repaint(); upd(); });
  bindRange("i2a", "o2a", x => fx(x, 2), x => { C[0] = x; f.repaint(); upd(); });
  bindRange("i2b", "o2b", x => fx(x, 2), x => { C[1] = x; f.repaint(); upd(); });
  bindRange("i2c", "o2c", x => fx(x, 2), x => { C[2] = x; f.repaint(); upd(); });
  upd();
})();

/* ---------- §3 유도 띠 (3D, 같이 돌기) / derivation strip (3D, linked) ---------- */
(function () {
  const B = [2, 3, 5], Bo = [2, 3, 4], Fo = footOnPlane(Bo);
  const base = (S, c) => {
    axes3(S, 3, { labels: false });
    spanPatch(S, c, B);
    S.arrow([0, 0, 0], V1, { color: c.miss, lw: 2.4 }); S.label(V1, "v₁", { color: c.miss, size: 13, bold: true });
    S.arrow([0, 0, 0], V2v, { color: c.ok, lw: 2.4 }); S.label(V2v, "v₂", { color: c.ok, size: 13, bold: true });
  };
  const figs = ["d3a", "d3b", "d3c"].map((id, k) => fig3(id, HS, (S, c) => {
    base(S, c);
    if (k === 0) { S.point(B, { r: 6, fill: c.fa }); S.label(B, "b ?", { color: c.fa, size: 13, w: "700" }); }
    if (k === 1) {
      const m = V3.mul(V1, 2);
      S.arrow([0, 0, 0], m, { color: c.miss, lw: 3, bias: 0.04 }); S.arrow(m, B, { color: c.ok, lw: 3, bias: 0.04 });
      S.point(B, { r: 6, fill: c.fa }); S.label(B, "b", { color: c.fa, size: 13, w: "700" });
      S.label(m, "2v₁", { color: c.miss, size: 12, dx: -34, dy: 4 }); S.label(V3.lerp(m, B, 0.5), "3v₂", { color: c.ok, size: 12, dx: 10, dy: 12 });
    }
    if (k === 2) {
      S.point(B, { r: 6, fill: c.fa }); S.label(B, "✓ (2, 3, 5)", { color: c.ok, size: 12, w: "700" });
      S.seg(Bo, Fo, { color: c.muted, lw: 1.6, dash: [4, 3], bias: 0.05 }); S.point(Fo, { r: 3.5, fill: c.vio });
      S.point(Bo, { r: 6, fill: c.bg, stroke: c.fa }); S.label(Bo, "✗ (2, 3, 4)", { color: c.fa, size: 12, w: "700", dx: 8, dy: 14 });
    }
  }, { az: 30, el: 20, range: 4.4, center: [1, 1.5, 2.3], hint: k === 0 }));
  link3(figs);
})();

/* ---------- §3 b가 span 안에? / is b in the span? ---------- */
(function () {
  let b = [2, 3, 4];
  const f = fig3("cv3", H3, (S, c) => {
    axes3(S, 3.2);
    spanPatch(S, c, footOnPlane(b));
    S.arrow([0, 0, 0], V1, { color: c.miss, lw: 1.8, alpha: 0.5 }); S.label(V1, "v₁", { color: c.miss, size: 13, bold: true, dx: 8, dy: 16 });
    S.arrow([0, 0, 0], V2v, { color: c.ok, lw: 1.8, alpha: 0.5 }); S.label(V2v, "v₂", { color: c.ok, size: 13, bold: true });
    if (onPlane(b)) {
      const m = V3.mul(V1, b[0]);
      if (Math.abs(b[0]) > 1e-9) S.arrow([0, 0, 0], m, { color: c.miss, lw: 3, bias: 0.04 });
      if (Math.abs(b[1]) > 1e-9) S.arrow(m, b, { color: c.ok, lw: 3, bias: 0.04 });
      S.point(b, { r: 6.5, fill: c.fa }); S.label(b, "b ✓", { color: c.fa, size: 13, w: "700" });
    } else {
      const F = footOnPlane(b);
      S.seg(b, F, { color: c.muted, lw: 1.8, dash: [5, 4], bias: 0.05 }); S.point(F, { r: 4, fill: c.vio });
      S.point(b, { r: 6.5, fill: c.bg, stroke: c.fa }); S.label(b, "b ✗", { color: c.fa, size: 13, w: "700" });
    }
  }, { az: 30, el: 20, range: 4.6, center: [0.9, 1.3, 2] });
  function upd() {
    const r = b[2] - b[0] - b[1];
    const M = [[1, 0, b[0]], [0, 1, b[1]], [0, 0, "\\Cv{" + numTex(r) + "}"]];
    const parts = [{ tex: "\\left[\\begin{array}{rr|c} 1 & 0 & " + numTex(b[0]) + " \\\\ 0 & 1 & " + numTex(b[1]) + " \\\\ 1 & 1 & " + numTex(b[2]) + "\\end{array}\\right] \\;\\to\\; " + texMat(M, { aug: 1 }) }, { br: true }];
    if (Math.abs(r) < 1e-9) parts.push(tr("마지막 수 0: span 안. ", "Last entry 0: inside the span. "), { tex: "\\Cr{\\mathbf b} = " + numTex(b[0]) + "\\,\\Co{\\mathbf v_1} + (" + numTex(b[1]) + ")\\,\\Cg{\\mathbf v_2}" });
    else parts.push(tr("마지막 행이 0 = " + fx(r, 2) + ": 거짓, 해 없음. b는 span 밖 (평면까지 거리 " + fx(Math.abs(r) / Math.sqrt(3), 3) + ").", "The last row reads 0 = " + fx(r, 2) + ": false, no solution; b is outside the span (distance to the plane " + fx(Math.abs(r) / Math.sqrt(3), 3) + ")."));
    readMix("r3", parts);
  }
  bindRange("i3a", "o3a", x => fx(x, 1), x => { b[0] = x; f.repaint(); upd(); });
  bindRange("i3b", "o3b", x => fx(x, 1), x => { b[1] = x; f.repaint(); upd(); });
  bindRange("i3c", "o3c", x => fx(x, 1), x => { b[2] = x; f.repaint(); upd(); });
  upd();
})();

/* ---------- §4 유도 띠: subspace는 0을 품는다 / derivation strip: a subspace contains 0 ---------- */
(function () {
  const v = [2, 1], opt = { xr: [-2.6, 3.2], yr: [-1.6, 3.2], hint: null };
  const base = P => { P.grid(1); P.axes({ ticks: 1, labels: false }); };
  fig2("d4a", HS, (P, c) => {
    base(P); P.line([0, 0], v, { color: c.vio, lw: 3, alpha: 0.6 });
    P.arrow([0, 0], V2.mul(v, 1.4), { color: c.miss, lw: 1.6, dash: [5, 4], alpha: 0.6 }); P.arrow([0, 0], V2.mul(v, -0.6), { color: c.miss, lw: 1.6, dash: [5, 4], alpha: 0.6 });
    P.arrow([0, 0], v, { color: c.miss, lw: 3 }); P.label(v, "v", { color: c.miss, size: 15, bold: true, dx: -4, dy: 16 });
    P.label(V2.mul(v, 1.4), "1.4v", { color: c.miss, size: 11.5, dx: 4, dy: -6 }); P.label(V2.mul(v, -0.6), "−0.6v", { color: c.miss, size: 11.5, dx: -40, dy: 14 });
  }, opt);
  fig2("d4b", HS, (P, c) => {
    base(P); P.line([0, 0], v, { color: c.vio, lw: 3, alpha: 0.6 });
    [1, 0.6, 0.3].forEach((k, i) => P.arrow([0, 0], V2.mul(v, k), { color: c.miss, lw: 3 - i * 0.6, alpha: 1 - i * 0.28 }));
    P.label(v, "c = 1", { color: c.miss, size: 11.5, dx: -6, dy: 16 }); P.label(V2.mul(v, 0.3), "c → 0", { color: c.miss, size: 11.5, dx: -10, dy: -10 });
    P.point([0, 0], { r: 6.5, fill: c.vio }); P.label([0, 0], "0", { color: c.vio, size: 15, bold: true, dx: -18, dy: 18 });
  }, opt);
  fig2("d4c", HS, (P, c) => {
    base(P); P.lineEq(-1, 1, 1, { color: c.fa, lw: 2.6, dash: [8, 5] }); P.label([-2, -1], "y = x + 1", { color: c.fa, size: 12, dx: 8, dy: 0 });
    P.arrow([0, 0], [1, 2], { color: c.miss, lw: 3 }); P.label([1, 2], "v", { color: c.miss, size: 15, bold: true, dx: 6, dy: 4 });
    P.point([0, 0], { r: 6, fill: c.bg, stroke: c.fa }); P.label([0, 0], "✗ 0", { color: c.fa, size: 14, w: "700", dx: 8, dy: 18 });
  }, opt);
})();

/* ---------- §4 subspace 시험대 / subspace test bench ---------- */
(function () {
  const SETS = {
    line: { u: [1, 2], v: [-0.5, -1], has0: true, sub: true,
      snap: p => { const t = (p[0] + 2 * p[1]) / 5; return [t, 2 * t]; }, inH: p => Math.abs(p[1] - 2 * p[0]) < 1e-6 },
    shift: { u: [0.5, 2], v: [1, 3], has0: false, sub: false,
      snap: p => { const t = (p[0] + 2 * (p[1] - 1)) / 5; return [t, 1 + 2 * t]; }, inH: p => Math.abs(p[1] - 2 * p[0] - 1) < 1e-6 },
    axes: { u: [2, 0], v: [0, 1.5], has0: true, sub: false,
      snap: p => (Math.abs(p[0]) < Math.abs(p[1]) ? [0, p[1]] : [p[0], 0]), inH: p => Math.abs(p[0]) < 1e-6 || Math.abs(p[1]) < 1e-6 },
    quad: { u: [1, 2], v: [2, 0.5], has0: true, sub: false,
      snap: p => [Math.max(0, p[0]), Math.max(0, p[1])], inH: p => p[0] >= -1e-9 && p[1] >= -1e-9 },
    disk: { u: [1, 1], v: [0.5, -1], has0: true, sub: false,
      snap: p => { const L = Math.hypot(p[0], p[1]); return L > 2 ? [p[0] * 2 / L, p[1] * 2 / L] : p; }, inH: p => Math.hypot(p[0], p[1]) <= 2 + 1e-9 }
  };
  const WHY = {
    line: ["원점을 지나는 직선: 더하고 늘여도 늘 직선 위 → subspace ✓", "A line through the origin: sums and multiples stay on it → a subspace ✓"],
    shift: ["0이 없음 (0 ≠ 2·0 + 1) → subspace 아님 ✗", "0 is missing (0 ≠ 2·0 + 1) → not a subspace ✗"],
    axes: ["0은 있지만 (1, 0) + (0, 1) = (1, 1)이 밖 → 덧셈에 닫히지 않음 ✗", "Contains 0, but (1, 0) + (0, 1) = (1, 1) is outside → not closed under sums ✗"],
    quad: ["덧셈은 괜찮지만 −1·u가 밖 → scalar 곱에 닫히지 않음 ✗", "Sums are fine, but −1·u is outside → not closed under scalar multiples ✗"],
    disk: ["c를 크게 하면 원판 밖 → scalar 곱에 닫히지 않음 ✗", "A large c leaves the disk → not closed under scalar multiples ✗"]
  };
  let mode = "line", u = SETS.line.u.slice(), v = SETS.line.v.slice(), C = 1.5;
  const f = fig2("cv4", H2, (P, c) => {
    const st = SETS[mode];
    if (mode === "quad") P.poly([[0, 0], [40, 0], [40, 40], [0, 40]], { fill: c.vio, alpha: 0.16 });
    if (mode === "disk") P.circle([0, 0], 2, { fill: c.vio, alpha: 0.16, color: c.vio, lw: 1.5 });
    P.grid(1); P.axes({ ticks: 1, labels: t => t % 2 === 0 });
    if (mode === "line") P.lineEq(-2, 1, 0, { color: c.vio, lw: 3.4, alpha: 0.7 });
    if (mode === "shift") P.lineEq(-2, 1, 1, { color: c.vio, lw: 3.4, alpha: 0.7 });
    if (mode === "axes") { P.line([0, 0], [1, 0], { color: c.vio, lw: 3.4, alpha: 0.7 }); P.line([0, 0], [0, 1], { color: c.vio, lw: 3.4, alpha: 0.7 }); }
    const s = V2.add(u, v), cu = V2.mul(u, C), m1 = okMark(c, st.inH(s)), m2 = okMark(c, st.inH(cu));
    P.arrow([0, 0], u, { color: c.miss, lw: 3 }); P.point(u, { r: 5.5, fill: c.miss, ring: true }); P.label(u, "u", { color: c.miss, size: 15, bold: true, dx: 8, dy: -8 });
    P.arrow([0, 0], v, { color: c.ok, lw: 3 }); P.point(v, { r: 5.5, fill: c.ok, ring: true }); P.label(v, "v", { color: c.ok, size: 15, bold: true, dx: 8, dy: 14 });
    P.seg(u, s, { color: c.muted, lw: 1, dash: [3, 3] }); P.seg(v, s, { color: c.muted, lw: 1, dash: [3, 3] });
    P.arrow([0, 0], s, { color: c.ink, lw: 2.6 }); P.label(s, "u + v " + m1.s, { color: m1.col, size: 13, w: "700", dx: 8, dy: -6 });
    if (V2.len(cu) > 1e-9) P.arrow([0, 0], cu, { color: c.sig, lw: 2.6, dash: [6, 4] });
    P.label(cu, fx(C, 2) + " u " + m2.s, { color: m2.col, size: 13, w: "700", dx: 8, dy: 16 });
    if (!st.has0) { P.point([0, 0], { r: 6, fill: c.bg, stroke: c.fa }); P.label([0, 0], "✗ 0", { color: c.fa, size: 13, w: "700", dx: -34, dy: 18 }); }
  }, {
    xr: [-3, 4.5], yr: [-3, 5.5],
    pick: (x, y, f) => f.near([u, v], x, y),
    drag: (i, x, y) => { const st = SETS[mode], p = st.snap([clamp(snap(x, 0.25), -3, 4.5), clamp(snap(y, 0.25), -3, 5.5)]); if (i === 0) u = p; else v = p; upd(); }
  });
  function upd() {
    const st = SETS[mode], s = V2.add(u, v), cu = V2.mul(u, C);
    const yn = ok => (ok ? "✓" : "✗");
    readMix("r4", [tr("(1) 0 ∈ H ", "(1) 0 ∈ H ") + yn(st.has0) + tr("   (2) 지금의 u + v = ", "   (2) the current u + v = ") + ptS(s) + " " + yn(st.inH(s)) + tr("   (3) 지금의 c u = ", "   (3) the current c u = ") + ptS(cu) + " " + yn(st.inH(cu)), { br: true },
      { b: tr(WHY[mode][0], WHY[mode][1]) }]);
  }
  bindSeg("i4s", m => { mode = m; u = SETS[m].u.slice(); v = SETS[m].v.slice(); f.repaint(); upd(); });
  bindRange("i4c", "o4c", x => fx(x, 2), x => { C = x; f.repaint(); upd(); });
  upd();
})();

/* ---------- §5 예와 아닌 예 (3D) / examples and non-examples (3D) ---------- */
(function () {
  const n5 = [1, -2, 1];
  const SAY = {
    p0: ["✓ subspace: [1 −2 1]의 null space, 평면 Span{(2, 1, 0), (−1, 0, 1)}. u + v = (1, 1, 1)도 1 − 2 + 1 = 0.", "✓ a subspace: the null space of [1 −2 1], the plane Span{(2, 1, 0), (−1, 0, 1)}; u + v = (1, 1, 1) also gives 1 − 2 + 1 = 0."],
    p3: ["✗ 원점에서 0 ≠ 3. 또 u = (3, 0, 0), v = (1, −1, 0)은 위에 있지만 u + v = (4, −1, 0)은 4 + 2 = 6 ≠ 3.", "✗ At the origin 0 ≠ 3. Also u = (3, 0, 0) and v = (1, −1, 0) lie on it, but u + v = (4, −1, 0) gives 4 + 2 = 6 ≠ 3."],
    ln: ["✓ subspace: 원점을 지나는 직선 Span{(1, 2, 2)}.", "✓ a subspace: the line Span{(1, 2, 2)} through the origin."],
    par: ["✗ u = (1, 0, 1)은 위에 있지만 2u = (2, 0, 2)는 4 ≠ 2라 밖 (scalar 곱).", "✗ u = (1, 0, 1) is on it but 2u = (2, 0, 2) is not, since 4 ≠ 2 (scalar multiples)."],
    half: ["✗ u = (0, 0, 1.5)는 안이지만 −u = (0, 0, −1.5)는 밖 (음수 곱).", "✗ u = (0, 0, 1.5) is inside but −u = (0, 0, −1.5) is not (negative multiples)."]
  };
  let mode = "p0";
  const f = fig3("cv5", H3, (S, c) => {
    axes3(S, 3);
    const lab = (p, s0, col) => S.label(p, s0, { color: col, size: 13, w: "700" });
    if (mode === "p0" || mode === "p3") {
      const d = mode === "p0" ? 0 : 3, cen = V3.mul(n5, d / V3.dot(n5, n5));
      S.plane(cen, n5, mode === "p0" ? 2.6 : 3.2, { color: c.vio, alpha: 0.22, n: 8 });
      const u = mode === "p0" ? [2, 1, 0] : [3, 0, 0], v = mode === "p0" ? [-1, 0, 1] : [1, -1, 0], s = V3.add(u, v);
      S.arrow([0, 0, 0], u, { color: c.miss, lw: 2.6 }); lab(u, "u", c.miss);
      S.arrow([0, 0, 0], v, { color: c.ok, lw: 2.6 }); lab(v, "v", c.ok);
      S.arrow([0, 0, 0], s, { color: c.ink, lw: 2.6 }); lab(s, mode === "p0" ? "u + v ✓" : "u + v ✗", mode === "p0" ? c.ok : c.fa);
      if (mode === "p3") { S.point([0, 0, 0], { r: 6, fill: c.bg, stroke: c.fa }); S.label([0, 0, 0], "✗ 0", { color: c.fa, size: 13, w: "700", dx: -30, dy: 16 }); }
    }
    if (mode === "ln") {
      const d = V3.unit([1, 2, 2]); S.curve([V3.mul(d, -3), V3.mul(d, 3)], { color: c.vio, lw: 3.2, alpha: 0.8 });
      const u = V3.mul([1, 2, 2], 0.8), v = V3.mul([1, 2, 2], -0.5), s = V3.add(u, v);
      S.arrow([0, 0, 0], u, { color: c.miss, lw: 2.8, bias: 0.04 }); lab(u, "u", c.miss);
      S.arrow([0, 0, 0], v, { color: c.ok, lw: 2.8, bias: 0.04 }); lab(v, "v", c.ok);
      S.point(s, { r: 5.5, fill: c.ink }); S.label(s, "u + v ✓", { color: c.ok, size: 13, w: "700", dx: 10, dy: 14 });
    }
    if (mode === "par") {
      S.surface((x, y) => x * x + y * y, [-1.6, 1.6], [-1.6, 1.6], { color: c.vio, alpha: 0.35, n: 22, mesh: 3, domain: (x, y) => x * x + y * y <= 2.6 });
      const u = [1, 0, 1], u2 = [2, 0, 2];
      S.arrow([0, 0, 0], u2, { color: c.sig, lw: 2.6, dash: [6, 4], bias: 0.05 }); lab(u2, "2u ✗", c.fa);
      S.arrow([0, 0, 0], u, { color: c.miss, lw: 3, bias: 0.06 }); lab(u, "u", c.miss);
      S.point([2, 0, 4], { r: 4, fill: c.vio }); S.label([2, 0, 4], "(2, 0, 4)", { color: c.vio, size: 11.5 });
    }
    if (mode === "half") {
      S.plane([0, 0, 0], [0, 0, 1], 2.4, { color: c.vio, alpha: 0.18, n: 6 });
      [[-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5], [1.5, 1.5]].forEach(([x, y]) => S.arrow([x, y, 0], [x, y, 0.8], { color: c.vio, lw: 1.4, alpha: 0.6 }));
      const u = [0, 0, 1.5], m = [0, 0, -1.5];
      S.arrow([0, 0, 0], u, { color: c.miss, lw: 3, bias: 0.05 }); lab(u, "u", c.miss);
      S.arrow([0, 0, 0], m, { color: c.sig, lw: 2.6, dash: [6, 4], bias: 0.05 }); lab(m, "−u ✗", c.fa);
      S.text2d(10, 18, tr("z ≥ 0: 바닥 위쪽 전체", "z ≥ 0: everything above the floor"), { color: c.vio, size: 12 });
    }
  }, { az: -30, el: 24, range: 3.4, center: [0.4, 0.1, 0.6] });
  const upd = () => readMix("r5", [{ b: tr(SAY[mode][0], SAY[mode][1]) }]);
  bindSeg("i5s", m => { mode = m; f.repaint(); upd(); });
  upd();
})();

/* ---------- §6 유도 띠 / derivation strip ---------- */
(function () {
  fig("d6a", HS, (ctx, w, h, c) => {
    const bw = Math.min(110, w * 0.38), bh = h * 0.62, y0 = h * 0.24, xl = w * 0.04, xr = w - xl - bw;
    const rr = (x, y, W, H) => { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, W, H, 16); else ctx.rect(x, y, W, H); };
    ctx.save(); ctx.strokeStyle = c.muted; ctx.lineWidth = 1.5; rr(xl, y0, bw, bh); ctx.stroke(); rr(xr, y0, bw, bh); ctx.stroke(); ctx.restore();
    txt(ctx, tr("Rⁿ: 입력 x", "Rⁿ: inputs x"), xl + bw / 2, y0 - 8, { color: c.ink, size: 12, align: "center", w: "600" });
    txt(ctx, tr("Rᵐ: 출력 Ax", "Rᵐ: outputs Ax"), xr + bw / 2, y0 - 8, { color: c.ink, size: 12, align: "center", w: "600" });
    arrow(ctx, xl + bw + 8, y0 + bh * 0.2, xr - 8, y0 + bh * 0.2, c.ink, 2, 9); txt(ctx, "A", (xl + bw + xr) / 2, y0 + bh * 0.2 - 7, { color: c.ink, size: 14, align: "center", it: true, w: "700" });
    // Nul A: 왼쪽의 보라 선분, 오른쪽의 0으로 / Nul A: the violet segment on the left, sent to 0 on the right
    const zx = xr + bw * 0.3, zy = y0 + bh * 0.72;
    line(ctx, [[xl + bw * 0.15, y0 + bh * 0.88], [xl + bw * 0.6, y0 + bh * 0.5]], c.vio, 4);
    txt(ctx, "Nul A", xl + bw * 0.12, y0 + bh * 0.42, { color: c.vio, size: 12, w: "700" });
    [0.3, 0.55].forEach(t => { const px = xl + bw * (0.15 + 0.45 * t), py = y0 + bh * (0.88 - 0.38 * t); line(ctx, [[px, py], [zx - 6, zy]], c.muted, 1, [3, 3]); });
    dot(ctx, zx, zy, 5, c.vio, c.bg); txt(ctx, "0", zx, zy + 20, { color: c.vio, size: 13, w: "700", align: "center" });
    // Col A: 오른쪽의 보라 평행사변형 / Col A: the violet parallelogram on the right
    const px = xr + bw * 0.42, py = y0 + bh * 0.32;
    ctx.save(); ctx.fillStyle = c.vio; ctx.globalAlpha = 0.22; ctx.beginPath(); ctx.moveTo(px, py + bh * 0.42); ctx.lineTo(px + bw * 0.44, py + bh * 0.3); ctx.lineTo(px + bw * 0.5, py); ctx.lineTo(px + bw * 0.06, py + bh * 0.12); ctx.closePath(); ctx.fill(); ctx.restore();
    txt(ctx, "Col A", px + bw * 0.27, py + bh * 0.62, { color: c.vio, size: 12, w: "700", align: "center" });
  });
  const A = [[1, 0, 1], [0, 1, 1], [1, 1, 2]], cols = [Mx.col(A, 0), Mx.col(A, 1), Mx.col(A, 2)];
  const fb = fig3("d6b", HS, (S, c) => {
    axes3(S, 2.6, { labels: false });
    const d = V3.unit([-1, -1, 1]); S.curve([V3.mul(d, -2.8), V3.mul(d, 2.8)], { color: c.vio, lw: 3.4 });
    [-1, 1].forEach(t => S.point(V3.mul([-1, -1, 1], t), { r: 4, fill: c.vio }));
    S.label(V3.mul(d, 2.4), "Nul A", { color: c.vio, size: 12.5, w: "700" });
  }, { az: 30, el: 20, range: 2.8, center: [0, 0, 0.3] });
  const fc = fig3("d6c", HS, (S, c) => {
    axes3(S, 2.6, { labels: false });
    S.plane([0.5, 0.5, 1], NRM, 2.4, { color: c.vio, alpha: 0.22, n: 8 });
    [c.miss, c.ok, c.sig].forEach((col, i) => { S.arrow([0, 0, 0], cols[i], { color: col, lw: 2.6, bias: 0.04 }); S.label(cols[i], ["a₁", "a₂", "a₃"][i], { color: col, size: 13, bold: true }); });
    S.label([-1.6, 1.4, -0.2], "Col A", { color: c.vio, size: 12.5, w: "700" });
  }, { az: 30, el: 20, range: 2.8, center: [0, 0, 0.3], hint: false });
  link3([fb, fc]);
})();

/* ---------- §6 입력 공간과 출력 공간 / input space and output space ---------- */
(function () {
  const A = [[1, 0, 1], [0, 1, 1], [1, 1, 2]], ND = [-1, -1, 1], cols = [Mx.col(A, 0), Mx.col(A, 1), Mx.col(A, 2)];
  let x = [1, 2, 0];
  const opt = { az: 30, el: 20, range: 4.2, center: [0.4, 0.5, 1.2] };
  const fa = fig3("cv6a", HH, (S, c) => {
    axes3(S, 2.8);
    const d = V3.unit(ND); S.curve([V3.mul(d, -3.2), V3.mul(d, 3.2)], { color: c.vio, lw: 3.2, alpha: 0.85 }); S.label(V3.mul(d, 2.6), "Nul A", { color: c.vio, size: 12.5, w: "700" });
    S.curve([V3.add(x, V3.mul(d, -2.6)), V3.add(x, V3.mul(d, 2.6))], { color: c.muted, lw: 1.4, dash: [5, 4] });
    if (V3.len(x) > 1e-9) S.arrow([0, 0, 0], x, { color: c.ink, lw: 2.4, bias: 0.03 });
    S.point(x, { r: 6, fill: c.ink }); S.label(x, "x", { color: c.ink, size: 14, bold: true });
    S.text2d(10, 18, tr("입력 공간 R³", "input space R³"), { color: c.ink, size: 12, w: "600" });
  }, opt);
  const fbb = fig3("cv6b", HH, (S, c) => {
    axes3(S, 2.8);
    spanPatch(S, c, Mx.mv(A, x), { min: 2.8 }); S.label([-1.8, 1.6, -0.2], "Col A", { color: c.vio, size: 12.5, w: "700" });
    [c.miss, c.ok, c.sig].forEach((col, i) => { S.arrow([0, 0, 0], cols[i], { color: col, lw: 1.6, alpha: 0.55 }); S.label(cols[i], ["a₁", "a₂", "a₃"][i], { color: col, size: 12, bold: true }); });
    const y = Mx.mv(A, x);
    if (V3.len(y) > 1e-9) S.arrow([0, 0, 0], y, { color: c.fa, lw: 2.6, bias: 0.04 });
    S.point(y, { r: 6, fill: c.fa }); S.label(y, "Ax", { color: c.fa, size: 14, bold: true });
    S.text2d(10, 18, tr("출력 공간 R³", "output space R³"), { color: c.ink, size: 12, w: "600" });
  }, { ...opt, hint: false });
  link3([fa, fbb]);
  function upd() {
    const y = Mx.mv(A, x), zero = V3.len(y) < 1e-9;
    readMix("r6", [{ tex: "\\mathbf x = " + vT(x) + " \\;\\mapsto\\; \\Cr{A\\mathbf x} = " + vT(y) }, "   ",
      zero ? tr("Ax = 0: x는 Nul A 위.", "Ax = 0: x is on Nul A.") : tr("Ax는 Col A 위: ", "Ax is on Col A: "), zero ? "" : { tex: numTex(y[0]) + " + " + numTex(y[1]) + " - " + numTex(y[2]) + " = " + numTex(y[0] + y[1] - y[2]) }]);
  }
  const sync = () => { setVal("i6a", x[0]); setVal("i6b", x[1]); setVal("i6c", x[2]); setOut("o6a", x[0]); setOut("o6b", x[1]); setOut("o6c", x[2]); fa.repaint(); fbb.repaint(); upd(); };
  bindRange("i6a", "o6a", v => fx(v, 2), v => { x[0] = v; fa.repaint(); fbb.repaint(); upd(); });
  bindRange("i6b", "o6b", v => fx(v, 2), v => { x[1] = v; fa.repaint(); fbb.repaint(); upd(); });
  bindRange("i6c", "o6c", v => fx(v, 2), v => { x[2] = v; fa.repaint(); fbb.repaint(); upd(); });
  document.getElementById("b6n").addEventListener("click", () => {
    const fwd = V3.add(x, ND), back = V3.sub(x, ND), ok = p => p.every(q => q >= -2 - 1e-9 && q <= 2 + 1e-9);
    x = ok(fwd) ? fwd : ok(back) ? back : x; sync();
  });
  document.getElementById("b6z").addEventListener("click", () => { const t = Math.abs(x[2]) > 1e-9 ? x[2] : 1; x = V3.mul(ND, t).map(v => clamp(v, -2, 2)); sync(); });
  upd();
})();

/* ---------- §7 다항식 = coefficient vector / polynomials = coefficient vectors ---------- */
(function () {
  const q = [3, -1, 2];
  let p = [1, 2, -1];
  const ev = (k, t) => k[0] + k[1] * t + k[2] * t * t;
  const pq = () => p.map((x, i) => x + q[i]);
  const ga = fig("cv7a", HH, (ctx, w, h, c) => {
    const box = { l: 40, t: 24, w: w - 54, h: h - 62 };
    const { X, Y } = axes(ctx, c, box, [-2, 3], [-8, 12], { xt: [-2, -1, 0, 1, 2, 3], yt: [-8, -4, 0, 4, 8, 12], xlabel: "t", xit: true });
    line(ctx, [[X(-2), Y(0)], [X(3), Y(0)]], c.muted, 1.2);
    line(ctx, [[X(1), Y(-8)], [X(1), Y(12)]], c.muted, 1, [4, 4]);
    clipBox(ctx, box);
    [[q, c.ok, 2], [pq(), c.vio, 2.6], [p, c.miss, 3]].forEach(([k, col, lw]) => { const pts = []; for (let i = 0; i <= 120; i++) { const t = -2 + 5 * i / 120; pts.push([X(t), Y(ev(k, t))]); } line(ctx, pts, col, lw); });
    ctx.restore();
    dot(ctx, X(1), Y(ev(p, 1)), 5, c.miss, c.bg);
    txt(ctx, "p(1) = " + fx(ev(p, 1), 2), X(1) + 8, Y(clamp(ev(p, 1), -7, 11)) - 8, { color: c.miss, size: 12, w: "700", halo: c.bg });
    [["p", c.miss], ["q", c.ok], ["p + q", c.vio]].forEach(([s0, col], k) => { line(ctx, [[box.l + 10, box.t + 8 + k * 17], [box.l + 28, box.t + 8 + k * 17]], col, 3); txt(ctx, s0, box.l + 34, box.t + 12 + k * 17, { color: c.ink, size: 12, halo: c.bg }); });
  });
  const gb = fig("cv7b", HH, (ctx, w, h, c) => {
    const box = { l: 40, t: 24, w: w - 54, h: h - 62 };
    const { X, Y } = axes(ctx, c, box, [0.4, 3.6], [-4, 6], { xt: [[1, "a (1)"], [2, "b (t)"], [3, "c (t²)"]], yt: [-4, -2, 0, 2, 4, 6], grid: true });
    line(ctx, [[X(0.4), Y(0)], [X(3.6), Y(0)]], c.muted, 1.2);
    const bw = X(1.22) - X(1), s = pq();
    [[p, c.miss, -0.25], [q, c.ok, 0], [s, c.vio, 0.25]].forEach(([k, col, off]) => k.forEach((val, i) => {
      const v0 = clamp(val, -3.9, 5.9), y0 = Y(0), y1 = Y(v0);
      ctx.save(); ctx.fillStyle = col; ctx.globalAlpha = 0.85; ctx.fillRect(X(i + 1 + off) - bw / 2, Math.min(y0, y1), bw, Math.abs(y1 - y0)); ctx.restore();
      txt(ctx, fx(val, 1), X(i + 1 + off), val >= 0 ? y1 - 5 : y1 + 13, { color: c.ink, size: 10.5, align: "center", mono: true, halo: c.bg });
    }));
    txt(ctx, tr("coefficient vector", "coefficient vectors"), box.l + box.w, box.t - 8, { color: c.ink, size: 12, align: "right", w: "600" });
  });
  const pT = k => { let s = ""; [[k[0], ""], [k[1], "t"], [k[2], "t^2"]].forEach(([a, v]) => { if (Math.abs(a) < 1e-9) return; const m = Math.abs(a); s += (s ? (a < 0 ? " - " : " + ") : (a < 0 ? "-" : "")) + (m === 1 && v ? "" : numTex(m)) + v; }); return s || "0"; };
  function upd() {
    const s = pq(), p1 = ev(p, 1);
    readMix("r7", [{ tex: "\\Co{p} = " + pT(p) + "\\ \\leftrightarrow\\ " + vT(p) + ",\\qquad \\Cg{q} = " + pT(q) + "\\ \\leftrightarrow\\ " + vT(q) }, { br: true },
      { tex: "\\Cv{p + q} = " + pT(s) + "\\ \\leftrightarrow\\ " + vT(s) }, { br: true },
      { tex: "p(1) = a + b + c = " + numTex(p1) }, Math.abs(p1) < 1e-9 ? tr("  → p는 subspace {p(1) = 0} 안 (coefficient 공간의 평면 a + b + c = 0).", "  → p lies in the subspace {p(1) = 0} (the plane a + b + c = 0 in coefficient space).") : ""]);
  }
  const rep = () => { paint(ga); paint(gb); upd(); };
  bindRange("i7a", "o7a", x => fx(x, 1), x => { p[0] = x; rep(); });
  bindRange("i7b", "o7b", x => fx(x, 1), x => { p[1] = x; rep(); });
  bindRange("i7c", "o7c", x => fx(x, 1), x => { p[2] = x; rep(); });
  upd();
})();
