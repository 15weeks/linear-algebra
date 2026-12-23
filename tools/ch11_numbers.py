# 11장 (least squares)의 예제 숫자를 모두 다시 계산한다 (page의 숫자는 여기서 나온다)
# Recompute every example number of chapter 11 (least squares); the page's numbers come from here
# 실행 / run: python3 tools/ch11_numbers.py   (numpy, sympy, scipy)
import numpy as np
import sympy as sp

np.set_printoptions(precision=4, suppress=True)
M = sp.Matrix
R = sp.Rational


def ls(A, b):
    # normal equations로 least-squares 해, projection, 오차 / least-squares solution, projection and error via the normal equations
    A, b = M(A), M(b)
    AtA, Atb = A.T * A, A.T * b
    xh = AtA.solve(Atb)
    p = A * xh
    e = b - p
    return AtA, Atb, xh, p, e


def show(name, A, b):
    AtA, Atb, xh, p, e = ls(A, b)
    print(f"  {name}: AtA {AtA.tolist()} Atb {list(Atb)} xhat {list(xh)} = {[float(t) for t in xh]}")
    print(f"     p {list(p)} e {list(e)} |e|^2 {e.dot(e)} = {float(e.dot(e))} A^T e {list(M(A).T * e)}")
    return xh, p, e


def line_fit(ts, ys, name):
    A = M([[1, t] for t in ts]); return show(name, A, M(ys))


print("§1–§2 A = [1 0; 1 1; 1 2], b = (1, 3, 2)")
A1, b1 = M([[1, 0], [1, 1], [1, 2]]), M([1, 3, 2])
xh, p, e = show("LS", A1, b1)
print("  |e| =", sp.sqrt(e.dot(e)), "=", float(sp.sqrt(e.dot(e))), " det AtA =", (A1.T * A1).det())
for x in [(1, 1), (2, 0), (R(3, 2), R(1, 2))]:
    r = b1 - A1 * M(x); print(f"  candidate x = {x}: |b - Ax| = {float(sp.sqrt(r.dot(r))):.4f}")

print("§3 line fit (0, 1), (1, 3), (2, 2), (3, 4)")
ts, ys = [0, 1, 2, 3], [1, 3, 2, 4]
xh, p, e = line_fit(ts, ys, "line")
print("  residuals", list(e), " sum", sum(e), " SSE", e.dot(e))
for C, D in [(1, 1), (2, 0.5), (1.3, 0.8)]:
    r = M(ys) - M([C + D * t for t in ts]); print(f"  SSE at C = {C}, D = {D}: {float(r.dot(r)):.4f}")
print("  sums: n 4, Σt", sum(ts), " Σt²", sum(t * t for t in ts), " Σy", sum(ys), " Σty", sum(t * y for t, y in zip(ts, ys)))

print("§4 polynomial fits, t = -2..2, y = (3.9, 1.5, 1.6, 1.7, 6.3) = (1 + t/2 + t²) + 0.2(-1, 2, 0, -2, 1) + 0.1(1, -4, 6, -4, 1)")
ts4 = [-2, -1, 0, 1, 2]; ys4 = [R(39, 10), R(3, 2), R(8, 5), R(17, 10), R(63, 10)]
for d in range(1, 5):
    A = M([[t ** k for k in range(d + 1)] for t in ts4]); AtA, Atb, xh, pp, ee = ls(A, ys4)
    print(f"  degree {d}: coef {list(xh)} = {[round(float(t), 4) for t in xh]}  SSE {ee.dot(ee)} = {float(ee.dot(ee))}")

print("§5 projection matrix P = A (A^T A)^-1 A^T")
P = A1 * (A1.T * A1).inv() * A1.T
print("  6P =", (6 * P).tolist(), " P^2 - P =", (P * P - P).tolist(), " P^T - P =", (P.T - P).tolist(), " trace", P.trace())
print("  P b =", list(P * b1), " (I - P) b =", list((sp.eye(3) - P) * b1))
bb = M([2, 0, 3]); print("  P (2, 0, 3) =", list(P * bb), " P P b =", list(P * P * bb))

print("§6 QR for A1")
q1 = M([1, 1, 1]) / sp.sqrt(3); w = M([0, 1, 2]) - (M([0, 1, 2]).dot(q1)) * q1; q2 = w / sp.sqrt(w.dot(w))
Q = M.hstack(q1, q2); Rr = sp.simplify(Q.T * A1)
print("  q1", list(q1), " q2", list(q2), " R", Rr.tolist(), " Q^T b", [sp.simplify(t) for t in Q.T * b1])
print("  R xhat = Q^T b ->", list(Rr.solve(Q.T * b1)))

print("§7 synthetic Ohm's-law data (made-up numbers)")
V = [0, 1, 2, 3, 4, 5]; I = [R(4, 10), R(21, 10), R(44, 10), R(64, 10), R(81, 10), R(104, 10)]
xh, p, e = line_fit(V, I, "I = I0 + G V")
print("  noise check: residuals", list(e), " sum", sum(e), " Σ V r", sum(v * r for v, r in zip(V, e)))
G = xh[1]; print("  G =", G, "mA/V -> R =", 1000 / G, "ohm")
G0 = sum(v * i for v, i in zip(V, I)) / sum(v * v for v in V); print("  through origin G0 =", G0, "=", float(G0), " R0 =", float(1000 / G0), "ohm")

print("연습 문제 / problems")
show("P1", M([[1, 0], [0, 1], [1, 1]]), M([1, 1, 0]))
xh, p, e = line_fit([1, 2, 3], [2, 3, 5], "P2"); print("  P2 residuals", list(e), " sum", sum(e), " SSE", e.dot(e))
Pl = M([[1], [1]]) * M([[1, 1]]) / 2; print("  P4 P =", Pl.tolist(), " P (3, 1) =", list(Pl * M([3, 1])))
m = R(2 + 6 + 21, 1 + 4 + 9); print("  P5 m =", m, "=", float(m))
s2 = sp.sqrt(2); A6 = M([[1 / s2, 0], [1 / s2, 0], [0, 1]]); b6 = M([3, 1, 2]); x6 = A6.T * b6
print("  P6 xhat = A^T b =", list(x6), " p =", list(A6 * x6), " e =", list(b6 - A6 * x6))
show("P7 y = a + b t^2", M([[1, 1], [1, 0], [1, 1], [1, 4]]), M([2, 1, 2, 5]))

print("시험 대비 / exam-style")
xh, p, e = line_fit([-1, 0, 1, 2], [0, 1, 3, 4], "E1"); print("  E1 residuals", list(e), " SSE", e.dot(e))
show("E2", M([[1, 1], [1, -1], [1, 0]]), M([2, 0, 4]))
a = M([1, 2, 2]); Pa = a * a.T / a.dot(a); bb = M([3, 0, 3])
print("  E3 9P =", (9 * Pa).tolist(), " P^2 - P =", (Pa * Pa - Pa).tolist(), " P b =", list(Pa * bb), " (I - P) b =", list((sp.eye(3) - Pa) * bb), " rank", Pa.rank())
show("E4 plane z = a + b x + c y", M([[1, 0, 0], [1, 1, 0], [1, 0, 1], [1, 1, 1]]), M([1, 3, 2, 5]))
A5 = M([[1, 2], [1, 2]]); print("  E5 AtA =", (A5.T * A5).tolist(), " det", (A5.T * A5).det(), " Atb =", list(A5.T * M([1, 3])))

print("MATLAB")
t = np.array([0, 1, 2, 3.]); y = np.array([1, 3, 2, 4.]); A = np.column_stack([np.ones(4), t])
x = np.linalg.lstsq(A, y, rcond=None)[0]; r = y - A @ x
print("  M1 x =", x, " polyfit", np.polyfit(t, y, 1), " norm(r)^2 =", r @ r)
A1n = np.array([[1, 0], [1, 1], [1, 2.]]); b1n = np.array([1, 3, 2.])
Qn, Rn = np.linalg.qr(A1n); print("  M2 normal", np.linalg.solve(A1n.T @ A1n, A1n.T @ b1n), " QR", np.linalg.solve(Rn, Qn.T @ b1n), " R =", Rn.tolist())
Pn = A1n @ np.linalg.solve(A1n.T @ A1n, A1n.T); print("  M2 |P^2 - P| max", np.abs(Pn @ Pn - Pn).max())
t4 = np.array([-2, -1, 0, 1, 2.]); y4 = np.array([3.9, 1.5, 1.6, 1.7, 6.3])
print("  M3 SSE by degree:", [float(np.sum((y4 - np.polyval(np.polyfit(t4, y4, d), t4)) ** 2)) for d in range(1, 5)])
print("  M3 polyfit degree 2:", np.polyfit(t4, y4, 2))

# 학습자 검토 (2차)에서 새로 쓴 수 / numbers added in the learner review
print("review")
import numpy as np, sympy as sp
t = np.array([-2, -1, 0, 1, 2.]); y = np.array([3.9, 1.5, 1.6, 1.7, 6.3])
for dg in (1, 2):
    A = np.vander(t, dg + 1, increasing=True); print("  deg", dg, "AᵀA", (A.T @ A).tolist(), " Aᵀy", np.round(A.T @ y, 10).tolist(), " c", np.round(np.linalg.solve(A.T @ A, A.T @ y), 10).tolist())
print("  Cramer §3", (10 * 14 - 6 * 19) / 20, (4 * 19 - 6 * 10) / 20, " P2", sp.Rational(10 * 14 - 6 * 23, 6), sp.Rational(3 * 23 - 6 * 10, 6), " P7", (10 * 18 - 6 * 24) / 36, (4 * 24 - 6 * 10) / 36, " E1", (8 * 6 - 2 * 11) / 20, (4 * 11 - 2 * 8) / 20)
print("  E4 c0", (11 - 2 * 2.5 - 2 * 1.5) / 4)
Al = np.array([[1, 1], [1e-8, 0], [0, 1e-8]]); bl = Al @ np.array([1., 1.])
print("  1 + 1e-16 == 1:", 1 + 1e-16 == 1, " AᵀA", (Al.T @ Al).tolist(), " det", np.linalg.det(Al.T @ Al))
Qq, Rq = np.linalg.qr(Al); print("  QR solve", np.linalg.solve(Rq, Qq.T @ bl))
print("  R = 1/(2 mA/V) =", 1 / 2e-3, "Ω;  R0 = 1/G0 =", 1 / (114.5 / 55 * 1e-3), "Ω")
