# 13장 (eigenvalue와 eigenvector)의 예제 숫자를 모두 다시 계산한다 (page의 숫자는 여기서 나온다)
# Recompute every example number of chapter 13 (eigenvalues and eigenvectors); the page's numbers come from here
# 실행 / run: python3 tools/ch13_numbers.py   (numpy, sympy, scipy)
import math
import numpy as np
import sympy as sp

np.set_printoptions(precision=4, suppress=True)
M = sp.Matrix
lam = sp.symbols("lambda")


def eig_show(name, A):
    A = M(A)
    p = sp.expand((A - lam * sp.eye(A.rows)).det())
    print(f"  {name}: det(A - lambda I) = {p} = {sp.factor(p)}")
    for val, mult, vecs in A.eigenvects():
        print(f"    lambda = {val} (alg {mult}, geo {len(vecs)}): {[list(v) for v in vecs]}")
    print(f"    trace {A.trace()}, det {A.det()}")


print("§1 방향이 바뀌지 않는 vector / vectors that keep their direction: A = [[4, 1], [2, 3]]")
A = M([[4, 1], [2, 3]])
print("  A(1, 1) =", list(A * M([1, 1])), " A(1, -2) =", list(A * M([1, -2])), " A(1, 0) =", list(A * M([1, 0])))
print("  angle of (4, 2) from (1, 0):", round(math.degrees(math.atan2(2, 4)), 2), "deg")
print("  eigen directions (deg):", round(math.degrees(math.atan2(1, 1)), 2), round(math.degrees(math.atan2(-2, 1)) + 180, 2))
eig_show("A", A)

print("§2 det(A - lambda I): λ = 2, 5 make A - λI singular")
for l in [2, 5, 3]:
    B = A - l * sp.eye(2)
    print(f"  lambda = {l}: A - lambda I = {B.tolist()}, det = {B.det()}, null space {[list(v) for v in B.nullspace()]}")

print("§3 characteristic polynomial")
A3 = M([[2, 1, 0], [1, 3, 1], [0, 1, 2]])
eig_show("A3", A3)
print("  cofactor along row 1: (2 - λ)[(3 - λ)(2 - λ) - 1] - 1[(2 - λ) - 0] =", sp.expand((2 - lam) * ((3 - lam) * (2 - lam) - 1) - 1 * (2 - lam)))
eig_show("rotation 90", [[0, -1], [1, 0]])
eig_show("shear", [[1, 1], [0, 1]])
for l in [-1, 6]:
    print(f"  p_A3({l}) =", sp.expand((A3 - l * sp.eye(3)).det()))

print("§4 eigenspace: A4 = [[3, 1, 1], [1, 3, 1], [1, 1, 3]]")
A4 = M([[3, 1, 1], [1, 3, 1], [1, 1, 3]])
eig_show("A4", A4)
print("  A4 - 2I rref", (A4 - 2 * sp.eye(3)).rref()[0].tolist())
v = M([-1, 1, 0]) + M([-1, 0, 1]); print("  v = (-1,1,0) + (-1,0,1) =", list(v), " A4 v =", list(A4 * v))

print("§5 complex eigenvalues")
eig_show("A5 = [[1, -2], [1, 3]]", [[1, -2], [1, 3]])
print("  |2 + i| =", math.sqrt(5))
th = sp.symbols("theta", real=True)
Rth = M([[sp.cos(th), -sp.sin(th)], [sp.sin(th), sp.cos(th)]])
print("  rotation: det(R - λI) =", sp.simplify(sp.expand((Rth - lam * sp.eye(2)).det())), " roots", sp.solve((Rth - lam * sp.eye(2)).det(), lam))
r, t0 = 1.1, math.radians(30)
x = np.array([2.0, 0.0]); Ar = r * np.array([[math.cos(t0), -math.sin(t0)], [math.sin(t0), math.cos(t0)]])
print("  r = 1.1, theta = 30: |x_6| =", np.linalg.norm(np.linalg.matrix_power(Ar, 6) @ x), " = 2 * 1.1^6 =", 2 * 1.1 ** 6)

print("§6 trace = sum, det = product")
print("  A: trace 7 = 5 + 2, det 10 = 5 * 2; A3: trace 7 = 1 + 2 + 4, det 8 = 1 * 2 * 4")
print("  parabola (5 - λ)(2 - λ): vertex λ = 3.5 =", sp.Rational(7, 2), " p(3.5) =", (5 - 3.5) * (2 - 3.5), " p(0) =", 10)
T = M([[1, 0, 0], [2, 3, 0], [-1, 4, 2]]); eig_show("triangular", T)
for name, B in [("[[2, 1], [1, 2]]", [[2, 1], [1, 2]]), ("shear", [[1, 1], [0, 1]]), ("rotation 90", [[0, -1], [1, 0]])]:
    B = M(B); print(f"  {name}: (trace, det) = ({B.trace()}, {B.det()}), trace^2/4 = {B.trace() ** 2 / 4}")

print("§7 반복 / iteration")
AM = M([[sp.Rational(8, 10), sp.Rational(3, 10)], [sp.Rational(2, 10), sp.Rational(7, 10)]])
eig_show("Markov AM", AM)
xk = M([1, 0])
for k in range(1, 4):
    xk = AM * xk; print(f"  x_{k} =", [float(e) for e in xk])
xk = M([1, 0])
for k in range(20):
    xk = AM * xk
print("  x_20 =", [round(float(e), 6) for e in xk], " decomposition (1, 0) = (0.6, 0.4) + 0.4(1, -1):", [0.6 + 0.4, 0.4 - 0.4])
A5d = A / 5; eig_show("A/5", A5d)
xk = M([2, -1])
for k in range(1, 4):
    xk = A5d * xk; print(f"  A/5: x_{k} =", [float(e) for e in xk], " formula (1,1) + 0.4^k (1,-2) =", [1 + 0.4 ** k, 1 - 2 * 0.4 ** k])
eig_show("A/4", A / 4)

print("연습 문제 / problems")
B = M([[3, 1], [1, 3]]); print("  P1 A(1,1) =", list(B * M([1, 1])), " A(1,0) =", list(B * M([1, 0])))
eig_show("P2", [[2, 3], [0, -1]])
eig_show("P3", [[5, -2], [4, -1]])
eig_show("P4", [[2, 1], [0, 2]])
P5 = M([[1, 0, 0], [2, 3, 0], [-1, 4, 2]]); eig_show("P5", P5); print("  P5 A(0,1,4) =", list(P5 * M([0, 1, 4])))
eig_show("P6", [[0, -2], [2, 0]])
print("  P7 λ^2 - 6λ + 8 = 0:", sp.solve(lam ** 2 - 6 * lam + 8, lam))

print("시험 대비 / exam-style")
E1 = M([[1, 2], [3, 2]]); eig_show("E1", E1); print("  E1 A(2,3) =", list(E1 * M([2, 3])), " A(1,-1) =", list(E1 * M([1, -1])))
E2 = M([[4, 2, 2], [1, 3, 1], [1, 1, 3]]); eig_show("E2", E2); print("  E2 A(2,1,1) =", list(E2 * M([2, 1, 1])), " A(1,-1,0) =", list(E2 * M([1, -1, 0])), " A(1,0,-1) =", list(E2 * M([1, 0, -1])))
k = sp.symbols("k"); print("  E3 det([[1, k], [1, 1]] - λI) =", sp.expand(M([[1 - lam, k], [1, 1 - lam]]).det()), " discriminant", sp.expand(4 - 4 * (1 - k)))
print("  E4 eigenvalues 3, -2: trace", 3 - 2, " det", -6, " det(A - I) =", (3 - 1) * (-2 - 1), " A^2:", 9, 4, " A + 2I:", 5, 0)
E5 = M([[sp.Rational(7, 10), sp.Rational(2, 10)], [sp.Rational(3, 10), sp.Rational(8, 10)]]); eig_show("E5", E5)
xk = M([1, 0])
for j in range(1, 4):
    xk = E5 * xk; print(f"  E5 x_{j} =", [float(e) for e in xk], " formula (0.4, 0.6) + 0.6 * 0.5^k (1, -1) =", [0.4 + 0.6 * 0.5 ** j, 0.6 - 0.6 * 0.5 ** j])
print("  E6 (c) (1,1)·(1,-2) =", 1 * 1 + 1 * -2)

print("MATLAB")
w, V = np.linalg.eig(np.array([[4, 1], [2, 3]], float)); print("  M1 eig values", w, " vectors (columns)\n", V)
print("  M2 poly:", np.poly(np.array([[4, 1], [2, 3]], float)), " roots", np.roots(np.poly(np.array([[4, 1], [2, 3]], float))),
      " poly A3:", np.poly(np.array(A3, dtype=float)), " roots", np.sort(np.roots(np.poly(np.array(A3, dtype=float)))))
xn = np.array([1.0, 0.0]); An = np.array([[0.8, 0.3], [0.2, 0.7]])
for _ in range(20):
    xn = An @ xn
wv, Vv = np.linalg.eig(An); i1 = int(np.argmax(wv)); print("  M3 x after 20 steps", xn, " eigenvector for 1 scaled to sum 1:", Vv[:, i1] / Vv[:, i1].sum())

# 학습자 검토 (2차)에서 새로 쓴 수 / numbers added in the learner review
print("review")
import sympy as sp, numpy as np
lam = sp.symbols("lambda")
A3 = sp.Matrix([[2, 1, 0], [1, 3, 1], [0, 1, 2]]); print("  A3 step", sp.expand((2 - lam) * ((3 - lam) * (2 - lam) - 2) - (A3 - lam * sp.eye(3)).det()), " factor", sp.factor((2 - lam) * (lam ** 2 - 5 * lam + 4)))
A4 = sp.Matrix([[3, 1, 1], [1, 3, 1], [1, 1, 3]]); print("  A4 cofactor", sp.expand((3 - lam) * ((3 - lam) ** 2 - 1) - 2 * (2 - lam) - (A4 - lam * sp.eye(3)).det()), sp.expand((2 - lam) * ((3 - lam) * (4 - lam) - 2) - (A4 - lam * sp.eye(3)).det()))
th = sp.symbols("theta", real=True); Rt = sp.Matrix([[sp.cos(th), -sp.sin(th)], [sp.sin(th), sp.cos(th)]]); print("  R det", sp.simplify((Rt - lam * sp.eye(2)).det() - (lam ** 2 - 2 * sp.cos(th) * lam + 1)))
print("  eigen angles", [round(float(np.degrees(np.arctan2(y, x)) % 360), 2) for x, y in [(1, 1), (-1, -1), (-1, 2), (1, -2)]], " A(1,0) angle", round(float(np.degrees(np.arctan2(2, 4))), 3))
print("  x0 = c1 v1 + c2 v2", sp.Matrix([[1, 1], [1, -2]]).solve(sp.Matrix([2, -1])).T)
M = sp.Matrix([[sp.Rational(8, 10), sp.Rational(3, 10)], [sp.Rational(2, 10), sp.Rational(7, 10)]]); print("  Markov tr det", M.trace(), M.det(), " A − I", (M - sp.eye(2)).tolist(), " A(1,−1)", list(M * sp.Matrix([1, -1])))
w, V = np.linalg.eig(np.array([[4., 1], [2, 3]])); i = int(np.argmax(w)); print("  numpy eig order", w, " V", np.round(V, 4).tolist(), " V(:,i)/V(1,i)", V[:, i] / V[0, i])
print("  [1 −2; 1 3] det", sp.Matrix([[1, -2], [1, 3]]).det(), " sqrt5^k k=6", float(sp.sqrt(5) ** 6))
