# 5장 (determinant)의 예제 숫자를 모두 다시 계산한다 (page의 숫자는 여기서 나온다)
# Recompute every example number of chapter 5 (determinants); the page's numbers come from here
# 실행 / run: python3 tools/ch05_numbers.py   (numpy, sympy, scipy)
import numpy as np
import scipy.linalg as sla
import sympy as sp

M = sp.Matrix
lam, k = sp.symbols("lambda k")


def minor(A, i, j):
    # i행 j열을 지운 2×2 (또는 더 작은) 행렬의 det / det of A with row i and column j deleted
    return A.minor_submatrix(i, j).det()


print("§1 2×2 det = 부호 있는 넓이 / signed area")
A1 = M([[3, 1], [1, 2]])
print("  A = [[3, 1], [1, 2]] (columns (3, 1), (1, 2)): det =", A1.det())
print("  columns swapped:", M([[1, 3], [2, 1]]).det(), "  singular [[2, 4], [1, 2]]:", M([[2, 4], [1, 2]]).det())

print("§2 ad - bc from the bounding box (a, b, c, d) = (3, 1, 1, 2)")
a, b, c, d = 3, 1, 1, 2
box = (a + b) * (c + d); tri1 = a * c; tri2 = b * d; rect = 2 * b * c
print(f"  box {box}, two triangles ac/2 each -> {tri1}, two triangles bd/2 each -> {tri2}, two rectangles bc -> {rect}, area {box - tri1 - tri2 - rect} = ad - bc = {a * d - b * c}")
a, b, c, d = 4, 1, 1, 3
print(f"  example a1 = (4, 1), a2 = (1, 3): box {(a + b) * (c + d)}, pieces {a * c + b * d + 2 * b * c}, area {(a + b) * (c + d) - a * c - b * d - 2 * b * c} = ad - bc = {a * d - b * c}")

print("§3 3×3 volume: columns (2, 0, 0), (1, 1.5, 0), (0.5, 0.5, h)")
h = sp.symbols("h")
A3 = M([[2, 1, sp.Rational(1, 2)], [0, sp.Rational(3, 2), sp.Rational(1, 2)], [0, 0, h]])
print("  det =", sp.factor(A3.det()), " (base area", 2 * sp.Rational(3, 2), "× height h)")
for hv in (sp.Rational(3, 2), -1, 0):
    print("   h =", hv, "-> det", A3.det().subs(h, hv))
print("  diag(2, 3, 4):", M.diag(2, 3, 4).det(), " triangular [[2, 1, 4], [0, 3, 5], [0, 0, 4]]:", M([[2, 1, 4], [0, 3, 5], [0, 0, 4]]).det())
g = sp.symbols("a b c d e f g h i")
G = M(3, 3, g)
print("  3×3 formula:", sp.expand(G.det()))

print("§4 row operations on rows r1 = (3, 1), r2 = (1, 2)")
kk = sp.symbols("k")
print("  R2 + k R1: det", sp.simplify(M([[3, 1], [1 + 3 * kk, 2 + kk]]).det()), "; swap:", M([[1, 2], [3, 1]]).det(), "; R1 * c:", sp.factor(M([[3 * kk, kk], [1, 2]]).det()), "(c = k)")
print("  R2 + 2R1 -> [[3, 1], [7, 4]]:", M([[3, 1], [7, 4]]).det(), "; 2R1 -> [[6, 2], [1, 2]]:", M([[6, 2], [1, 2]]).det())
B4 = M([[1, 2, 3], [2, 5, 7], [3, 7, 11]])
print("  3×3 example det", B4.det())

print("§5 elimination with a swap: A = [[0, 2, 1], [1, 1, 1], [2, 1, 3]]")
A5 = M([[0, 2, 1], [1, 1, 1], [2, 1, 3]])
print("  det =", A5.det())
U = M([[1, 1, 1], [0, 2, 1], [2, 1, 3]])   # R1 <-> R2
U[2, :] = U[2, :] - 2 * U[0, :]; print("  after swap and R3 - 2R1:", U.tolist())
U[2, :] = U[2, :] + sp.Rational(1, 2) * U[1, :]; print("  after R3 + (1/2)R2:", U.tolist(), " pivots product", U[0, 0] * U[1, 1] * U[2, 2], " one swap -> det", -U[0, 0] * U[1, 1] * U[2, 2])
print("  chapter 1 matrix [[1, 1, 1], [2, 1, -1], [1, -1, 2]]: det", M([[1, 1, 1], [2, 1, -1], [1, -1, 2]]).det(), "= 1 * (-1) * 7")

print("§6 cofactor expansion of A = [[2, 1, 3], [0, 4, 1], [1, 0, 2]]")
A6 = M([[2, 1, 3], [0, 4, 1], [1, 0, 2]])
print("  det", A6.det())
for i in range(3):
    terms = [(A6[i, j], (-1) ** (i + j) * minor(A6, i, j)) for j in range(3)]
    print(f"  row {i + 1}: entries/cofactors {terms} sum {sum(e * cf for e, cf in terms)}")
for j in range(3):
    terms = [(A6[i, j], (-1) ** (i + j) * minor(A6, i, j)) for i in range(3)]
    print(f"  column {j + 1}: entries/cofactors {terms} sum {sum(e * cf for e, cf in terms)}")

print("§7 det(AB) = det A det B")
A7 = M([[sp.Rational(3, 2), sp.Rational(1, 2)], [0, 2]])
for name, B7 in [("turn", M([[1, -1], [1, 1]])), ("shear", M([[1, 1], [0, 1]])), ("flip", M([[0, 1], [1, 0]])), ("squash", M([[1, 2], [sp.Rational(1, 2), 1]]))]:
    print(f"  B {name}: det B {B7.det()}, det A {A7.det()}, AB {(A7 * B7).tolist()}, det AB {(A7 * B7).det()}")
print("  det(A^-1) =", A7.inv().det())

print("§8 Cramer: a1 = (1, 3), a2 = (2, -1), b = (4, 5)")
A8 = M([[1, 2], [3, -1]]); b8 = M([4, 5])
D = A8.det(); D1 = M.hstack(b8, A8[:, 1]).det(); D2 = M.hstack(A8[:, 0], b8).det()
print(f"  det A {D}, det[b a2] {D1}, det[a1 b] {D2}, x1 = {D1 / D}, x2 = {D2 / D}")
A83 = M([[1, 1, 1], [2, 1, -1], [1, -1, 2]]); b83 = M([6, 1, 5])
for j in range(3):
    Aj = A83.copy(); Aj[:, j] = b83; print(f"  3×3 Cramer: det A{j + 1} = {Aj.det()}, x{j + 1} = {Aj.det() / A83.det()}")
print("  2×2 inverse of [[3, 1], [1, 2]]:", A1.inv().tolist(), "= (1/5) [[2, -1], [-1, 3]]")

print("연습 문제 / problems")
print("  P1 det [[4, 3], [2, 5]] =", M([[4, 3], [2, 5]]).det())
print("  P2 triangular:", M([[1, 2, 3], [0, 4, 5], [0, 0, 6]]).det())
print("  P3", B4.tolist(), "det", B4.det(), " echelon pivots 1, 1, 1")
P4 = M([[3, 0, 2], [1, 4, -1], [2, 0, 5]]); print("  P4 det", P4.det(), " = 4 * C22 =", 4 * minor(P4, 1, 1))
print("  P5 det A = 4, det B = -2 (3×3): det AB", 4 * -2, " det A^-1", sp.Rational(1, 4), " det A^T", 4, " det 2A", 2 ** 3 * 4)
A = M([[2, 1], [1, -3]]); bb = M([7, -7])
print("  P6 det", A.det(), " x =", M.hstack(bb, A[:, 1]).det() / A.det(), " y =", M.hstack(A[:, 0], bb).det() / A.det())
print("  P7 det [[1, k], [k, 4]] =", M([[1, k], [k, 4]]).det(), "-> k =", sp.solve(M([[1, k], [k, 4]]).det(), k))

print("시험 대비 / exam-style")
E1 = M([[2, 1, 0, 1], [4, 3, 1, 2], [2, 3, 3, 1], [0, 2, 1, 3]])
print("  E1 det", E1.det(), " echelon pivots 2, 1, 1, 3")
print("  E2 det A = 3 (3×3): det(-A)", (-1) ** 3 * 3, " det(A^2)", 9, " det(2 A^-1)", sp.Rational(8, 3), " swap + row*5:", -15)
E3 = M([[2, 1], [1, 2]]) - lam * sp.eye(2)
print("  E3 det(A - lambda I) =", sp.factor(E3.det()), "-> lambda =", sp.solve(E3.det(), lam))
E4 = M([[2, 1, 1], [1, -1, 2], [3, 0, -1]]); b4 = M([3, 9, 0])
A2 = E4.copy(); A2[:, 1] = b4
print("  E4 det A", E4.det(), " det A2", A2.det(), " y =", A2.det() / E4.det(), " full solution", list(E4.LUsolve(b4)))
print("  E5 triangle (1,1),(4,2),(2,5): area", sp.Rational(1, 2) * abs(M([[3, 1], [1, 4]]).det()), "; volume", abs(M([[1, 0, 2], [0, 3, 1], [2, 1, 0]]).det()), "; collinear (1,1),(4,2),(7,3):", M([[3, 1], [6, 2]]).det())
E6 = M([[1, 2, 0], [0, 1, 3], [2, 0, 1]])
print("  E6 det", E6.det(), " M32", minor(E6, 2, 1), " C32", (-1) ** 5 * minor(E6, 2, 1), " (A^-1)_23 =", E6.inv()[1, 2])

print("MATLAB")
A5n = np.array(A5.tolist(), float)
P_, L_, U_ = sla.lu(A5n)   # A = P L U (MATLAB: P A = L U with P = P_^T)
print("  M1 det(A)", round(np.linalg.det(A5n), 6), " diag(U) (partial pivoting)", np.round(np.diag(U_), 4), " prod", round(np.prod(np.diag(U_)), 6), " det(P)", round(np.linalg.det(P_), 6))
print("  M2 cofactor sum along row 1:", sum((-1) ** (0 + j) * A6[0, j] * minor(A6, 0, j) for j in range(3)))
print("  M3 Cramer:", [A.det() / A83.det() for A in [M.hstack(b83, A83[:, 1:]), M.hstack(A83[:, :1], b83, A83[:, 2:]), M.hstack(A83[:, :2], b83)]])

# 학습자 검토 (2026-12-23)에서 더한 단계의 숫자 / numbers of the steps added in the learner review
import math as _m, sympy as _sp
print("review: 10! =", _m.factorial(10), " 10^3/3 =", round(10 ** 3 / 3, 1))
_A = _sp.Matrix([[1, 1, 1], [2, 1, -1], [1, -1, 2]]); print("review: ch1 3x3 det =", _A.det(), " A2 2x2 det =", _sp.Matrix([[1, 2], [3, -1]]).det())
_A = _sp.Matrix(3, 3, _sp.symbols("a:3:3"))
_Ai = _A.inv(); print("review: (A^-1)_23 == C_32/det:", _sp.simplify(_Ai[1, 2] - _A.cofactor(2, 1) / _A.det()) == 0)
