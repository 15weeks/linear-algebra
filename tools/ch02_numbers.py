# 2장 (행렬 연산)의 예제 숫자를 모두 다시 계산한다 (page의 숫자는 여기서 나온다)
# Recompute every example number of chapter 2 (matrix operations); the page's numbers come from here
# 실행 / run: python3 tools/ch02_numbers.py   (numpy, sympy, scipy)
import numpy as np
import sympy as sp

M = sp.Matrix
a, b, c, d = sp.symbols("a b c d")


def show(name, X):
    print(f"  {name} = {X.tolist() if hasattr(X, 'tolist') else X}")


print("§1 표 / table: A, B (2x3)")
A1 = M([[1, 2, 0], [3, -1, 4]]); B1 = M([[2, 0, -1], [1, 5, 2]])
show("A + B", A1 + B1); show("2A", 2 * A1); show("A - B", A1 - B1); print("  a_23 =", A1[1, 2])

print("§2 Ax = column 조합 / column combination, A (2x3), x = (2, 1, 1)")
A2 = M([[1, 2, -1], [2, 0, 1]]); x2 = M([2, 1, 1])
show("Ax", A2 * x2)
show("2 a1 + 1 a2 + 1 a3", 2 * A2[:, 0] + 1 * A2[:, 1] + 1 * A2[:, 2])
print("  strip: A = [[2, -1], [1, 1]], x = (2, 1)")
A = M([[2, -1], [1, 1]]); x = M([2, 1])
show("Ax", A * x); show("rows: 2*2 + (-1)*1, 1*2 + 1*1", [2 * 2 - 1, 2 + 1]); show("2 a1, 1 a2", [list(2 * A[:, 0]), list(A[:, 1])])

print("§3 행 / rows: r1 = (2, -1), r2 = (1, 1), x = (2, 1)")
print("  r1.x =", 2 * 2 - 1 * 1, " r2.x =", 2 + 1)
print("  x = (1, 3): r1.x =", 2 * 1 - 3, " r2.x =", 1 + 3, " Ax =", list(A * M([1, 3])))

print("§4 변환 / transformations")
for name, T in [("A", A), ("R90", M([[0, -1], [1, 0]])), ("shear", M([[1, 1], [0, 1]])), ("stretch", M([[2, 0], [0, sp.Rational(1, 2)]])),
                ("reflect y=x", M([[0, 1], [1, 0]])), ("project x", M([[1, 0], [0, 0]]))]:
    print(f"  {name}: T(1,0) = {list(T[:, 0])}, T(0,1) = {list(T[:, 1])}, T(1,1) = {list(T * M([1, 1]))}, det (area factor) = {T.det()}")

print("§5 AB: A = R90, B = shear")
R90 = M([[0, -1], [1, 0]]); S = M([[1, 1], [0, 1]])
show("AB = R S", R90 * S); show("BA = S R", S * R90)
show("A b1", R90 * S[:, 0]); show("A b2", R90 * S[:, 1])
print("  F-shape corner (1, 2): B(1,2) =", list(S * M([1, 2])), " AB(1,2) =", list(R90 * S * M([1, 2])), " BA(1,2) =", list(S * R90 * M([1, 2])))

print("§6 행 x 열 / row times column: A (2x3), B (3x2)")
A6 = M([[1, 0, 2], [-1, 3, 1]]); B6 = M([[3, 1], [2, 1], [1, 0]])
show("AB", A6 * B6); show("BA", B6 * A6)
print("  (AB)_21 = row 2 of A . col 1 of B =", -1 * 3 + 3 * 2 + 1 * 1)
P = M([[1, 2], [3, 4]]); Qm = M([[2, 0], [1, 3]]); Cm = M([[1, 1], [0, 2]])
show("PQ", P * Qm); show("QP", Qm * P); show("(PQ)C", (P * Qm) * Cm); show("P(QC)", P * (Qm * Cm))
show("P(Q + C)", P * (Qm + Cm)); show("PQ + PC", P * Qm + P * Cm)

print("§7 전치 / transpose")
T7 = M([[1, 2, 3], [4, 5, 6]]); show("A^T", T7.T)
show("(AB)^T", (A6 * B6).T); show("B^T A^T", B6.T * A6.T)
A7 = M([[1, 2], [0, 1], [1, 0]]); show("A^T A", A7.T * A7); show("A A^T", A7 * A7.T)

print("§8 인구 이동 / migration M = [[0.95, 0.03], [0.05, 0.97]], x0 = (600, 400)")
Mm = np.array([[0.95, 0.03], [0.05, 0.97]]); x0 = np.array([600.0, 400.0])
xk = x0.copy()
for k in range(1, 51):
    xk = Mm @ xk
    if k in (1, 2, 3, 5, 10, 20, 30, 50):
        print(f"  x_{k} = {np.round(xk, 2)}  formula (375 + 225*0.92^k, 625 - 225*0.92^k) = {np.round([375 + 225 * 0.92 ** k, 625 - 225 * 0.92 ** k], 2)}")
ev, V = np.linalg.eig(Mm); print("  eigenvalues", np.round(ev, 6))
Ms = M([[sp.Rational(95, 100), sp.Rational(3, 100)], [sp.Rational(5, 100), sp.Rational(97, 100)]])
ns = (Ms - sp.eye(2)).nullspace()[0]; ns = ns / sum(ns) * 1000; print("  steady state (total 1000):", list(ns))

print("연습 문제 / problems")
PA = M([[2, -1], [0, 3]]); PB = M([[1, 4], [-2, 5]]); show("P1 A + B", PA + PB); show("P1 3A - B", 3 * PA - PB)
P2A = M([[1, -2, 3], [0, 4, -1]]); show("P2 Ax", P2A * M([2, 1, -1]))
P4A = M([[1, 2], [0, 1]]); P4B = M([[1, 0], [3, 1]]); show("P4 AB", P4A * P4B); show("P4 BA", P4B * P4A)
Sh = M([[1, 2], [0, 1]]); print("  P5 square:", [list(Sh * M(v)) for v in ([0, 0], [1, 0], [1, 1], [0, 1])], " det", Sh.det())
P6A = M([[1, 2], [3, 4]]); P6B = M([[0, 1], [1, 0]]); show("P6 AB", P6A * P6B); show("P6 (AB)^T", (P6A * P6B).T); show("P6 B^T A^T", P6B.T * P6A.T); show("P6 A^T B^T", P6A.T * P6B.T)
print("  P7 x1 =", Mm @ x0)

print("시험 대비 / exam-style")
EA = M([[1, 0, 2], [-1, 3, 1]]); EB = M([[3, 1], [2, 1], [1, 0]]); EC = M([[1, 1], [0, 2]])
show("E1 AB", EA * EB); show("E1 CA", EC * EA); show("E1 A^T C", EA.T * EC)
E2A = M([[1, 0, 5], [2, 1, -1], [1, 4, 2]]); show("E2 Ax", E2A * M([3, -2, 1]))
x1_, x2_ = sp.symbols("x1 x2"); print("  E2(b)", sp.solve([x1_ + 3 * x2_ - 5, 2 * x1_ + 4 * x2_ - 6], [x1_, x2_]))
F = M([[1, 0], [0, -1]]); show("E3 RF", R90 * F); show("E3 FR", F * R90); show("E3 RF(2,1)", R90 * F * M([2, 1])); show("E3 FR(2,1)", F * R90 * M([2, 1]))
Bs = M([[a, b], [c, d]]); A4 = M([[1, 1], [0, 1]]); print("  E4 AB - BA = 0:", sp.solve(list(A4 * Bs - Bs * A4), [a, b, c, d], dict=True))
show("E5 A^T A", A7.T * A7); show("E5 A A^T", A7 * A7.T)
M6 = M([[sp.Rational(9, 10), sp.Rational(2, 10)], [sp.Rational(1, 10), sp.Rational(8, 10)]]); y0 = M([sp.Rational(1, 2), sp.Rational(1, 2)])
show("E6 x1", M6 * y0); show("E6 x2", M6 * M6 * y0)
n6 = (M6 - sp.eye(2)).nullspace()[0]; show("E6 steady", n6 / sum(n6))

print("MATLAB")
print("  M1 A*x =", np.array([[1, 2, -1], [2, 0, 1]]) @ np.array([2, 1, 1]))
print("  M2 R*S =", (np.array([[0, -1], [1, 0]]) @ np.array([[1, 1], [0, 1]])).tolist(), " S*R =", (np.array([[1, 1], [0, 1]]) @ np.array([[0, -1], [1, 0]])).tolist())
print("  M3 M^50 x0 =", np.round(np.linalg.matrix_power(Mm, 50) @ x0, 4), " steady", list(ns))

# 학습자 검토 (2026-12-23)에서 더한 단계의 숫자 / numbers of the steps added in the learner review
import numpy as _np
_M = _np.array([[0.95, 0.03], [0.05, 0.97]])
_c = 600.0
for _k in range(5):
    _n = (_M @ _np.array([_c, 1000 - _c]))[0]
    assert abs(_n - (30 + 0.92 * _c)) < 1e-9 and abs((_n - 375) - 0.92 * (_c - 375)) < 1e-9
    _c = _n
print("review: c_{k+1} = 30 + 0.92 c_k holds; 0.92 =", 1 - 0.05 - 0.03)
print("review: s = 5/3 c, 8/3 c = 1000 ->", 1000 * 3 / 8, 1000 - 1000 * 3 / 8)
print("review: M^50 x0 =", _np.linalg.matrix_power(_M, 50) @ _np.array([600.0, 400.0]))
_st, _fl = _np.diag([2, 0.5]), _np.diag([1, -1])
print("review: stretch·flip commute:", _np.allclose(_st @ _fl, _fl @ _st))
