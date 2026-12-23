# 4장 (해 공간)의 예제 숫자를 모두 다시 계산한다 (page의 숫자는 여기서 나온다)
# Recompute every example number of chapter 4 (solution spaces); the page's numbers come from here
# 실행 / run: python3 tools/ch04_numbers.py   (numpy, sympy, scipy)
import numpy as np
import sympy as sp

x, y, z, s, t = sp.symbols("x y z s t")


def show(name, M, vars_=None):
    # augmented matrix M = [A | b]의 RREF, pivot, 해 / RREF, pivots and solution of the augmented matrix M = [A | b]
    M = sp.Matrix(M); R, piv = M.rref()
    v = vars_ or sp.symbols(f"x1:{M.shape[1]}")
    sol = sp.linsolve((M[:, :-1], M[:, -1]), *v)
    print(f"  {name}: RREF {R.tolist()} pivots {piv} solution {sol}")
    return R, piv, sol


def echelon(name, M):
    # 손계산 forward elimination (오른쪽 column은 기호 그대로) / hand-order forward elimination (the right column may hold symbols)
    M = sp.Matrix(M); m, n = M.shape; r = 0
    for c in range(n - 1):
        p_ = next((i for i in range(r, m) if M[i, c] != 0), None)
        if p_ is None:
            continue
        if p_ != r:
            M.row_swap(p_, r)
        for i in range(r + 1, m):
            M[i, :] = (M[i, :] - (M[i, c] / M[r, c]) * M[r, :]).applyfunc(sp.expand)
        r += 1
    print(f"  {name}: echelon {M.tolist()}")
    return M


def null(name, A):
    # null space의 basis (free variable마다 vector 하나) / null-space basis (one vector per free variable)
    A = sp.Matrix(A); N = A.nullspace()
    print(f"  {name}: rank {A.rank()} nullity {len(N)} basis {[list(n) for n in N]}")
    return N


print("§1 Ax = 0: 평면 1·2·3장 / one, two, three planes through 0")
E = [[1, 2, -1], [2, 4, 1], [1, -1, 1]]
null("one equation", E[:1]); null("two equations", E[:2]); null("three equations", E)
print("  det of the three rows:", sp.Matrix(E).det())

print("§2 A = [[2, 4], [1, 2]]: null space, column space")
A2 = sp.Matrix([[2, 4], [1, 2]])
null("A2", A2)
for v in ([-2, 1], [1, 1], [2, -1], [3, 0]):
    print("  A2 *", v, "=", list(A2 * sp.Matrix(v)))
print("  column space direction:", list(A2[:, 0]))

print("§3 x1 + 2x2 - x3 = 0: parametric form")
null("1x3", [[1, 2, -1]])
v1, v2 = sp.Matrix([-2, 1, 0]), sp.Matrix([1, 0, 1])
print("  s = 1, t = 2:", list(1 * v1 + 2 * v2), " check:", (sp.Matrix([[1, 2, -1]]) * (1 * v1 + 2 * v2))[0])
show("2x4 RREF example", [[1, 2, 0, 3, 0], [0, 0, 1, -1, 0]])
null("2x4", [[1, 2, 0, 3], [0, 0, 1, -1]])

print("§4 particular + homogeneous, A = [[1, 2, -1], [2, 4, 1]]")
A4 = [[1, 2, -1], [2, 4, 1]]
show("b = (3, 9)", [[1, 2, -1, 3], [2, 4, 1, 9]], (x, y, z))
show("b = (0, 3)", [[1, 2, -1, 0], [2, 4, 1, 3]], (x, y, z))
b1, b2 = sp.symbols("b1 b2")
show("general b", [[1, 2, -1, b1], [2, 4, 1, b2]], (x, y, z))
print("  2D strip: x + 2y = 4 -> (4, 0) + t(-2, 1); t = 1 ->", (4 - 2, 0 + 1), " check 2 + 2*1 =", 2 + 2)

print("§5 b in the column space: a1 = (1, 0, 1), a2 = (0, 1, 1)")
b3 = sp.symbols("b3")
echelon("general b", [[1, 0, b1], [0, 1, b2], [1, 1, b3]])
show("b = (2, 3, 5)", [[1, 0, 2], [0, 1, 3], [1, 1, 5]], (x, y))
show("b = (2, 3, 4)", [[1, 0, 2], [0, 1, 3], [1, 1, 4]], (x, y))
print("  distance of (2, 3, 4) from the plane x + y - z = 0:", sp.nsimplify(abs(2 + 3 - 4) / sp.sqrt(3)), "=", round(1 / np.sqrt(3), 4))
P = np.array([2, 3, 4.]); n = np.array([1, 1, -1.]) / np.sqrt(3)
print("  closest point on the plane:", P - (P @ n) * n)

print("§6 pivot table examples")
for (m_, n_, r_) in [(3, 4, 3), (4, 3, 3), (3, 3, 3), (3, 4, 2)]:
    print(f"  {m_}x{n_}, rank {r_}: free {n_ - r_}, every b solvable: {r_ == m_}, at most one solution: {r_ == n_}")

print("§7 propane: x1 C3H8 + x2 O2 -> x3 CO2 + x4 H2O")
Mc = [[3, 0, -1, 0], [8, 0, 0, -2], [0, 2, -2, -1]]
N = null("atoms C, H, O", Mc)
print("  smallest integers:", [int(v * 4) for v in N[0]], " RREF:", sp.Matrix(Mc).rref()[0].tolist())

print("연습 문제 / problems")
null("P1 x + 3y - 2z = 0 (twice)", [[1, 3, -2], [2, 6, -4]])
show("P2 Nul of [[1, -1, 2], [2, -1, 5]]", [[1, -1, 2, 0], [2, -1, 5, 0]], (x, y, z))
show("P3 b = (1, 3)", [[1, -1, 2, 1], [2, -1, 5, 3]], (x, y, z))
echelon("P4 general b", [[1, 2, b1], [3, 4, b2], [5, 6, b3]])
show("P4 b = (1, 1, 1)", [[1, 2, 1], [3, 4, 1], [5, 6, 1]], (x, y))
show("P4 b = (1, 0, 0)", [[1, 2, 1], [3, 4, 0], [5, 6, 0]], (x, y))
null("P7 H2 + O2 -> H2O (H, O)", [[2, 0, -2], [0, 2, -1]])

print("시험 대비 / exam-style")
x1, x2, x3, x4 = sp.symbols("x1 x2 x3 x4")
show("E1 b = (1, 4)", [[1, 2, -3, 1, 1], [2, 4, -5, 4, 4]], (x1, x2, x3, x4))
null("E1 Nul A", [[1, 2, -3, 1], [2, 4, -5, 4]])
echelon("E2 general b", [[1, -2, 1, b1], [2, -3, 4, b2], [-1, 3, 1, b3]])
show("E2 b = (1, 2, -1)", [[1, -2, 1, 1], [2, -3, 4, 2], [-1, 3, 1, -1]], (x, y, z))
N = null("E4 ethane C2H6 + O2 -> CO2 + H2O", [[2, 0, -1, 0], [6, 0, 0, -2], [0, 2, -2, -1]])
print("  smallest integers:", [int(v * 6) for v in N[0]])
h = sp.symbols("h")
Mh = sp.Matrix([[1, 2, 3], [2, 5, 7], [1, 4, h]])
print("  E5 det =", sp.factor(Mh.det()), " h = 5 null space:", [list(v) for v in Mh.subs(h, 5).nullspace()])
p = sp.Matrix([1, 2, -1]); hN = sp.Matrix([1, 0, 2])
for q in ([3, 2, 3], [2, 2, 0]):
    d = sp.Matrix(q) - p; print("  E6", q, "- p =", list(d), " multiple of (1, 0, 2):", sp.Matrix.hstack(d, hN).rank() == 1)

print("MATLAB")
show("M1 rref", [[1, 2, -1, 0], [2, 4, 1, 0]], (x, y, z))
R, piv = sp.Matrix([[1, 2, -1, 3], [2, 4, 1, 9]]).rref(); print("  M2 rref([A b]) =", R.tolist(), " p = (4, 0, 1)")
A = np.array(A4, float); pp = np.array([4, 0, 1.]); nn = np.array([-2, 1, 0.])
print("  M2 A*(p + 3n) - b =", A @ (pp + 3 * nn) - np.array([3, 9.]))
R, piv = sp.Matrix(Mc).rref(); print("  M3 null(M, 'r') =", [str(v) for v in R[:, 3]], "-> with x4 = 1: (1/4, 5/4, 3/4, 1), times 4 = (1, 5, 3, 4)")

# 학습자 검토 (2026-12-23)에서 더한 단계의 숫자 / numbers of the steps added in the learner review
import sympy as _sp
print("review: three planes rank:", _sp.Matrix([[1, 2, -1], [2, 4, 1], [1, -1, 1]]).rank())
_b1, _b2 = _sp.symbols("b1 b2"); _x, _z = _sp.symbols("x z")
print("review: y = 0 particular:", _sp.solve([_x - _z - _b1, 2 * _x + _z - _b2], [_x, _z]))
print("review: propane RREF:", _sp.Matrix([[3, 0, -1, 0], [8, 0, 0, -2], [0, 2, -2, -1]]).rref())
