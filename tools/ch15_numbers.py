# 15장 (응용: 미분방정식, quadratic form, 수치 계산)의 예제 숫자를 모두 다시 계산한다 (page의 숫자는 여기서 나온다)
# Recompute every example number of chapter 15 (applications: ODEs, quadratic forms, numerics); the page's numbers come from here
# 실행 / run: python3 tools/ch15_numbers.py   (numpy, sympy, scipy)
import numpy as np
import sympy as sp
from scipy.linalg import expm, lu

np.set_printoptions(precision=4, suppress=True)
t, lam, k = sp.symbols("t lambda k", real=True)


def eig_show(name, M):
    M = sp.Matrix(M)
    print(f"  {name}: tr {M.trace()}, det {M.det()}, eigen {[(sp.nsimplify(v), [list(x) for x in vs]) for v, m, vs in M.eigenvects()]}")


def rnd(v, d):
    # 유효숫자 d자리로 반올림 (page의 JS toPrecision과 같은 규칙) / round to d significant digits (same rule as JS toPrecision on the page)
    return float(f"{v:.{d - 1}e}") if v != 0 else 0.0


print("§1 x' = Ax, A = [[-2, 1], [1, -2]]")
A = sp.Matrix([[-2, 1], [1, -2]]); eig_show("A", A)
v1, v2 = sp.Matrix([1, 1]), sp.Matrix([1, -1])
x0 = sp.Matrix([3, 1]); c = sp.Matrix.hstack(v1, v2).solve(x0)
xt = c[0] * sp.exp(-t) * v1 + c[1] * sp.exp(-3 * t) * v2
print("  x0 = (3, 1): c =", list(c), " x(t) =", list(xt), " check x' - Ax =", list(sp.simplify(xt.diff(t) - A * xt)))
for tt in (0.5, 1):
    print(f"  x({tt}) =", [round(float(v.subs(t, tt)), 4) for v in xt], " expm:", expm(np.array(A, float) * tt) @ np.array([3, 1.]))
print("  on v1 line: x0 = 2 v1 -> 2 e^-t v1; at t = 0, 0.5, 1, 1.5:", [round(2 * float(sp.exp(-tt)), 4) for tt in (0, 0.5, 1, 1.5)])
print("  component sizes at t = 1: c1 e^-1 =", round(2 * float(sp.exp(-1)), 4), " c2 e^-3 =", round(float(sp.exp(-3)), 4), " ratio", round(float(sp.exp(-2) / 2), 4))

print("§2 위상 그림 / phase portraits: A(T, D) = [[T/2, 1], [T^2/4 - D, T/2]]")
for name, T, D in [("saddle", 0.5, -2), ("sink node", -3, 1.5), ("source node", 3, 1.5), ("spiral sink", -1, 3), ("center", 0, 2)]:
    M = np.array([[T / 2, 1], [T * T / 4 - D, T / 2]])
    print(f"  {name}: T {T}, D {D}, T^2/4 {T * T / 4}, A {M.tolist()}, eigenvalues {np.round(np.linalg.eigvals(M), 4)}")
for name, M in [("saddle [[1,2],[2,1]]", [[1, 2], [2, 1]]), ("source node [[2,1],[1,2]]", [[2, 1], [1, 2]]), ("spiral [[-0.5,2],[-2,-0.5]]", [[-0.5, 2], [-2, -0.5]]), ("center [[0,1],[-1,0]]", [[0, 1], [-1, 0]])]:
    print(f"  {name}: eigenvalues {np.round(np.linalg.eigvals(np.array(M, float)), 4)}")

print("§3 quadratic form Q = 5x^2 + 4xy + 2y^2")
S = sp.Matrix([[5, 2], [2, 2]]); eig_show("S", S)
th = sp.atan(sp.Rational(1, 2)); R = sp.Matrix([[sp.cos(th), -sp.sin(th)], [sp.sin(th), sp.cos(th)]])
print("  theta =", float(sp.deg(th)), " tan(2 theta) = 2b/(a - c) =", sp.Rational(4, 3), "; R^T S R =", sp.simplify(R.T * S * R).tolist())
for deg in (0, 10, 20, 26.565051177, 40):
    r = np.radians(deg); Rn = np.array([[np.cos(r), -np.sin(r)], [np.sin(r), np.cos(r)]]); Sp = Rn.T @ np.array(S, float) @ Rn
    print(f"   theta {deg:.3f}: S' = {np.round(Sp, 4).tolist()} (cross coefficient 2 S'12 = {2 * Sp[0, 1]:.4f})")
print("  level Q = 6: semi-axes sqrt(6/6) =", 1, " sqrt(6/1) =", float(sp.sqrt(6)))

print("§4 definiteness")
for name, M in [("PD", [[5, 2], [2, 2]]), ("indefinite", [[1, 2], [2, -2]]), ("semidefinite", [[1, 2], [2, 4]]), ("ND", [[-3, 1], [1, -2]])]:
    Ms = sp.Matrix(M)
    print(f"  {name}: eigen {[round(float(v), 4) for v in Ms.eigenvals()]}, a11 {Ms[0, 0]}, det {Ms.det()}")

print("§5 LU, partial pivoting")
A5 = sp.Matrix([[1, 1, 1], [2, 1, -1], [1, -1, 2]])
L5, U5, _ = A5.LUdecomposition()
print("  L =", L5.tolist(), " U =", U5.tolist(), " LU =", (L5 * U5).tolist())
for d in (4,):
    for kk in (1, 3, 5, 8):
        eps = 10.0 ** -kk; ex1 = 1 / (1 - eps); ex2 = (1 - 2 * eps) / (1 - eps)
        m = rnd(1 / eps, d); u22 = rnd(1 - rnd(m * 1, d), d); y2 = rnd(2 - rnd(m * 1, d), d); x2 = rnd(y2 / u22, d); x1 = rnd(rnd(1 - x2, d) / eps, d)
        mp = rnd(eps / 1, d); u22p = rnd(1 - rnd(mp * 1, d), d); y2p = rnd(1 - rnd(mp * 2, d), d); x2p = rnd(y2p / u22p, d); x1p = rnd(2 - x2p, d)
        print(f"  d = {d}, eps = 1e-{kk}: exact ({ex1:.8f}, {ex2:.8f}); no pivot m {m:g}, u22 {u22:g}, x = ({x1:g}, {x2:g}), err x1 {abs(x1 - ex1):.2e}; pivot m {mp:g}, u22 {u22p:g}, x = ({x1p:g}, {x2p:g}), err x1 {abs(x1p - ex1):.2e}")
Pn, Ln, Un = lu(np.array([[1e-8, 1], [1, 1]]))
print("  scipy lu([[1e-8,1],[1,1]]): P =", Pn.tolist(), " L =", Ln.tolist(), " U =", Un.tolist())

print("§6 Jacobi and Gauss-Seidel: 4x - y = 7, x + 3y = 5")
print("  exact:", sp.solve([4 * sp.Symbol('x') - sp.Symbol('y') - 7, sp.Symbol('x') + 3 * sp.Symbol('y') - 5]))
xj = np.zeros(2); xg = np.zeros(2)
for it in range(1, 7):
    xj = np.array([(7 + xj[1]) / 4, (5 - xj[0]) / 3])
    gx = (7 + xg[1]) / 4; xg = np.array([gx, (5 - gx) / 3])
    print(f"  k = {it}: Jacobi ({xj[0]:.4f}, {xj[1]:.4f}) err {np.linalg.norm(xj - [2, 1]):.4f};  GS ({xg[0]:.4f}, {xg[1]:.4f}) err {np.linalg.norm(xg - [2, 1]):.4f}")
MJ = np.array([[0, 1 / 4], [-1 / 3, 0]]); MG = np.array([[0, 1 / 4], [0, -1 / 12]])
print("  spectral radius Jacobi", max(abs(np.linalg.eigvals(MJ))), " (1/sqrt(12) =", 1 / np.sqrt(12), ")  GS", max(abs(np.linalg.eigvals(MG))))

print("§7 power method")
for name, M in [("A [[4,1],[2,3]]", [[4, 1], [2, 3]]), ("B [[4.75,0.25],[0.25,4.75]]", [[4.75, 0.25], [0.25, 4.75]])]:
    Mn = np.array(M, float); w, V = np.linalg.eig(Mn); i1 = np.argmax(abs(w)); vd = V[:, i1] / np.linalg.norm(V[:, i1])
    print(f"  {name}: eigenvalues {w}, dominant vector {np.round(vd * np.sign(vd[0]), 4)}, ratio {sorted(abs(w))[0] / sorted(abs(w))[1]:.2f}")
    xv = np.array([1., 0.])
    for it in range(0, 11):
        ang = np.degrees(np.arccos(min(1, abs(xv @ vd))))
        print(f"   k = {it}: x = {np.round(xv, 4)}, Rayleigh {xv @ Mn @ xv:.4f}, angle to v1 {ang:.4f} deg")
        xv = Mn @ xv; xv = xv / np.linalg.norm(xv)
print("  x0 = (1, 0) = (2/3)(1,1) + (1/3)(1,-2):", list(sp.Rational(2, 3) * sp.Matrix([1, 1]) + sp.Rational(1, 3) * sp.Matrix([1, -2])))
for kk in range(0, 6):
    print(f"   k = {kk}: c1 5^k = {sp.Rational(2, 3) * 5 ** kk}, c2 2^k = {sp.Rational(1, 3) * 2 ** kk}, (c2/c1)(2/5)^k = {float(sp.Rational(1, 2) * sp.Rational(2, 5) ** kk):.4f}")

print("연습 문제 / problems")
x, y = sp.symbols("x y")
print("  P1: x = (2 e^{3t}, 5 e^{-t})")
A2 = sp.Matrix([[1, 2], [2, 1]]); eig_show("P2", A2)
c2 = sp.Matrix.hstack(sp.Matrix([1, 1]), sp.Matrix([1, -1])).solve(sp.Matrix([2, 0])); print("  P2 c =", list(c2))
eig_show("P3", [[-1, 3], [-3, -1]])
eig_show("P4", [[3, -1], [-1, 3]]); print("  P4 level Q = 4 semi-axes:", 1, float(sp.sqrt(2)))
eig_show("P5", [[2, 3], [3, 4]])
A6 = sp.Matrix([[2, 1], [6, 5]]); L6, U6, _ = A6.LUdecomposition(); print("  P6 L =", L6.tolist(), " U =", U6.tolist(), " solve (3, 11):", list(A6.solve(sp.Matrix([3, 11]))))
print("  P7: see §6 (k = 1, 2)")

print("시험 대비 / exam-style")
x0e = sp.Matrix([1, 3]); ce = sp.Matrix.hstack(v1, v2).solve(x0e); xe = ce[0] * sp.exp(-t) * v1 + ce[1] * sp.exp(-3 * t) * v2
print("  E1 x0 = (1, 3): c =", list(ce), " x(t) =", list(xe), " x(1) =", [round(float(v.subs(t, 1)), 4) for v in xe], " expm:", expm(np.array(A, float)) @ np.array([1, 3.]))
A2e = sp.Matrix([[0, 1], [-4, 0]]); eig_show("E2", A2e)
xe2 = sp.Matrix([sp.cos(2 * t), -2 * sp.sin(2 * t)]); print("  E2 x(t) =", list(xe2), " check", list(sp.simplify(xe2.diff(t) - A2e * xe2)), " x^2 + y^2/4 =", sp.simplify(xe2[0] ** 2 + xe2[1] ** 2 / 4), " period", sp.pi)
eig_show("E3", [[5, 4], [4, 5]]); print("  E3 level Q = 9 semi-axes:", 1, 3)
kk_ = sp.symbols("k", real=True); S4 = sp.Matrix([[2, kk_], [kk_, 2]])
print("  E4 det =", S4.det(), " PD iff |k| < 2; k = 3 eigenvalues", sp.Matrix([[2, 3], [3, 2]]).eigenvals())
A5e = sp.Matrix([[2, 1, 1], [4, 3, 3], [8, 7, 9]]); L5e, U5e, _ = A5e.LUdecomposition()
ye = L5e.solve(sp.Matrix([4, 10, 24])); xe5 = U5e.solve(ye)
print("  E5 L =", L5e.tolist(), " U =", U5e.tolist(), " y =", list(ye), " x =", list(xe5), " det =", A5e.det())
Ap = np.array([[2, 1], [1, 2]], float); xv = np.array([1., 0.])
for it in range(0, 5):
    print(f"  E6 k = {it}: x = {xv}, component ratio {xv[0] / xv[1] if xv[1] else float('inf'):.4f}, Rayleigh (x'Ax)/(x'x) = {(xv @ Ap @ xv) / (xv @ xv):.4f}")
    xv = Ap @ xv
print("  E6 x0 = (1, -1): A x0 =", (Ap @ np.array([1, -1.])).tolist())

print("MATLAB")
print("  M1 expm(A) (3,1)... x(1) for x0 = (3,1):", expm(np.array(A, float)) @ np.array([3, 1.]), "; eig:", np.linalg.eigh(np.array(A, float))[0])
print("  M2 eig(S):", np.linalg.eigh(np.array(S, float)))
An = np.array([[4, 1], [2, 3]], float); xv = np.array([1., 0.])
for it in range(20):
    xv = An @ xv; xv = xv / np.linalg.norm(xv)
print("  M3 power method 20 steps: x =", xv, " lambda =", xv @ An @ xv)

# 학습자 검토 (2차)에서 새로 쓴 수 / numbers added in the learner review
print("review")
import sympy as sp, numpy as np, math
t = sp.symbols("t"); x1 = [2 * sp.exp(-1) + sp.exp(-3), 2 * sp.exp(-1) - sp.exp(-3)]
print("  x(1)", [round(float(v), 5) for v in x1], " 2e^-1", round(float(2 * sp.exp(-1)), 5), " e^-3", round(float(sp.exp(-3)), 5), " ratio %", round(float(sp.exp(-3) / (2 * sp.exp(-1))) * 100, 2))
s_ = sp.Function("s"); print("  s' = λs check", sp.simplify(sp.diff(3 * sp.exp(-2 * t), t) - (-2) * 3 * sp.exp(-2 * t)))
a, b, c = sp.symbols("a b c", real=True); print("  ac>b^2 → disc", sp.expand((a + c) ** 2 - 4 * (a * c - b ** 2)))
print("  unit circle f = 1 + 5y1^2 range", [1 + 5 * v ** 2 for v in (0, 1)])
rnd = lambda v, d: 0 if v == 0 else float(f"{v:.{d}g}")
worst = {}
for d in range(2, 9):
    for k in range(1, 11):
        e = 10 ** -k; ex1 = 1 / (1 - e); mp = rnd(e, d); u = rnd(1 - rnd(mp, d), d); y2 = rnd(1 - rnd(2 * mp, d), d); x2 = rnd(y2 / u, d); x1p = rnd(2 - x2, d)
        worst[d] = max(worst.get(d, 0), abs(x1p - ex1))
print("  pivot err max / 10^-d", {d: round(w / 10 ** -d, 3) for d, w in worst.items()})
print("  no-pivot d=4 k=5", rnd(1 - 1e5, 4), rnd(2 - 1e5, 4), " pivot u22, rhs", rnd(1 - 1e-5, 4), rnd(1 - 2e-5, 4))
A5 = sp.Matrix([[0, 1, 1], [2, 1, 1], [4, 3, 5]]); P = sp.Matrix([[0, 1, 0], [1, 0, 0], [0, 0, 1]]); Lm = sp.Matrix([[1, 0, 0], [0, 1, 0], [2, 1, 1]]); Um = sp.Matrix([[2, 1, 1], [0, 1, 1], [0, 0, 2]])
print("  E5 PA == LU", P * A5 == Lm * Um, " b", list(A5 * sp.Matrix([1, 1, 1])), " c", list(Lm.solve(P * sp.Matrix([2, 4, 12]))), " x", list(A5.solve(sp.Matrix([2, 4, 12]))), " det", A5.det())
M = sp.Matrix([[0, sp.Rational(1, 4)], [-sp.Rational(1, 3), 0]]); print("  Jacobi M^2", M ** 2, " |eig|", float(1 / sp.sqrt(12)))
print("  Jacobi errors", [round(math.hypot(p[0] - 2, p[1] - 1), 4) for p in [(1.75, 5 / 3), (13 / 6, 13 / 12), (97 / 48, 17 / 18)]])
A = np.array([[4., 1], [2, 3]]); x = np.array([1., 0]); ray = []
for k in range(8):
    ray.append(x @ A @ x); x = A @ x; x = x / np.linalg.norm(x)
err = [r - 5 for r in ray]; print("  Rayleigh", np.round(ray, 4), " err ratios", np.round([err[i + 1] / err[i] for i in range(2, 7)], 3))
print("  x1..x3", [np.round(v, 4).tolist() for v in [np.array([4, 2]) / math.hypot(4, 2), np.array([18, 14]) / math.hypot(18, 14), np.array([86, 78]) / math.hypot(86, 78)]])
print("  E2 check", sp.simplify(sp.diff(sp.cos(2 * t), t) - (-2 * sp.sin(2 * t))), sp.simplify(sp.diff(-2 * sp.sin(2 * t), t) + 4 * sp.cos(2 * t)))
print("  f=6 semi-axes on y", [sp.sqrt(sp.Rational(6, 6)), sp.sqrt(6)], " M2 window needs", round(math.sqrt(6), 3))
