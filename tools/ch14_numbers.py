# 14장 (대각화와 symmetric 행렬)의 예제 숫자를 모두 다시 계산한다 (page의 숫자는 여기서 나온다)
# Recompute every example number of chapter 14 (diagonalization and symmetric matrices); the page's numbers come from here
# 실행 / run: python3 tools/ch14_numbers.py   (numpy, sympy, scipy)
import numpy as np
import sympy as sp

np.set_printoptions(precision=4, suppress=True)
lam, k = sp.symbols("lambda k")


def eig_show(name, M):
    # 고유값, 고유 vector, 대각화 가능 여부 / eigenvalues, eigenvectors, diagonalizable?
    M = sp.Matrix(M)
    print(f"  {name}: char poly {sp.factor(M.charpoly(lam).as_expr())}, eigen {[(v, m, [list(x) for x in vs]) for v, m, vs in M.eigenvects()]}, diagonalizable {M.is_diagonalizable()}")


print("§1 A = PDP^-1")
A = sp.Matrix([[4, 1], [2, 3]])
eig_show("A", A)
P = sp.Matrix([[1, 1], [1, -2]]); D = sp.diag(5, 2)
print("  P^-1 =", P.inv().tolist(), " det P =", P.det(), " P D P^-1 =", (P * D * P.inv()).tolist())
x = sp.Matrix([3, 0]); c = P.inv() * x
print("  x = (3, 0): c = P^-1 x =", list(c), " D c =", list(D * c), " P D c =", list(P * D * c), " A x =", list(A * x))
print("  2 v1 + 1 v2 =", list(2 * sp.Matrix([1, 1]) + sp.Matrix([1, -2])), " 10 v1 + 2 v2 =", list(10 * sp.Matrix([1, 1]) + 2 * sp.Matrix([1, -2])))

print("§2 대각화 조건 / when diagonalizable")
eig_show("shear [[1,1],[0,1]]", [[1, 1], [0, 1]])
eig_show("2I", [[2, 0], [0, 2]])
eig_show("rotation [[0,-1],[1,0]]", [[0, -1], [1, 0]])
eig_show("3x3 repeated, diagonalizable [[2,0,0],[0,2,0],[1,1,3]]", [[2, 0, 0], [0, 2, 0], [1, 1, 3]])
eig_show("3x3 repeated, defective [[2,1,0],[0,2,0],[0,0,3]]", [[2, 1, 0], [0, 2, 0], [0, 0, 3]])

print("§3 A^k = P D^k P^-1")
print("  A^2 =", (A ** 2).tolist(), " A^3 =", (A ** 3).tolist(), " P D^3 P^-1 =", (P * D ** 3 * P.inv()).tolist())
for kk in range(0, 5):
    v = A ** kk * x
    print(f"  A^{kk} x = {list(v)}  angle {float(sp.deg(sp.atan2(v[1], v[0]))):.2f} deg  (c2 lambda2^k)/(c1 lambda1^k) = {sp.Rational(1, 2) * sp.Rational(2, 5) ** kk} = {float(sp.Rational(1, 2) * sp.Rational(2, 5) ** kk):.4f}")
print("  A^k general:", sp.simplify(P * sp.diag(5 ** k, 2 ** k) * P.inv()).tolist())
A10 = A ** 10; print("  A^10 =", A10.tolist())
F = sp.Matrix([[1, 1], [1, 0]]); eig_show("Fibonacci F", F)
phi, psi = (1 + sp.sqrt(5)) / 2, (1 - sp.sqrt(5)) / 2
print("  phi =", float(phi), " psi =", float(psi), " psi/phi =", float(psi / phi))
fib = [0, 1]
for i in range(2, 31):
    fib.append(fib[-1] + fib[-2])
print("  F_10, F_20, F_30 =", fib[10], fib[20], fib[30], " F^10 =", (F ** 10).tolist())
for n in (5, 10, 20):
    print(f"   F_{n + 1}/F_{n} = {fib[n + 1] / fib[n]:.6f}, |ratio - phi| = {abs(fib[n + 1] / fib[n] - float(phi)):.2e}, Binet phi^n/sqrt5 = {float(phi ** n / sp.sqrt(5)):.4f}")

print("§4 닮은 행렬 / similar matrices")
Qb = sp.Matrix([[1, 0], [1, 1]])
B = Qb.inv() * A * Qb
print("  basis (1,1),(0,1): Q^-1 A Q =", B.tolist(), " trace", B.trace(), " det", B.det(), " eigen", B.eigenvals())
print("  eigenbasis: P^-1 A P =", (P.inv() * A * P).tolist())
print("  A b1, A b2 for Q basis:", list(A * Qb[:, 0]), list(A * Qb[:, 1]))

print("§5 symmetric")
S = sp.Matrix([[5, 2], [2, 2]])
eig_show("S", S)
print("  v1.v2 for S:", sp.Matrix([2, 1]).dot(sp.Matrix([1, -2])), "; for A:", sp.Matrix([1, 1]).dot(sp.Matrix([1, -2])),
      " angle between A's eigenvectors", float(sp.deg(sp.acos(-1 / (sp.sqrt(2) * sp.sqrt(5))))))
print("  singular values of A:", [float(v) for v in sp.Matrix(A.T * A).eigenvals()], "->", np.linalg.svd(np.array(A, float), compute_uv=False))

print("§6 S = Q D Q^T")
Q = sp.Matrix([[2, -1], [1, 2]]) / sp.sqrt(5)
print("  Q^T Q =", sp.simplify(Q.T * Q).tolist(), " Q D Q^T =", sp.simplify(Q * sp.diag(6, 1) * Q.T).tolist(), " det Q =", sp.simplify(Q.det()),
      " theta =", float(sp.deg(sp.atan(sp.Rational(1, 2)))))
x6 = sp.Matrix([1, 3]); c6 = sp.simplify(Q.T * x6)
print("  x = (1, 3): Q^T x =", list(c6), [float(v) for v in c6], " D c =", [float(v) for v in sp.diag(6, 1) * c6], " Q D Q^T x =", list(sp.simplify(Q * sp.diag(6, 1) * c6)), " S x =", list(S * x6))

print("§7 spectral decomposition")
q1, q2 = Q[:, 0], Q[:, 1]
P1, P2 = sp.simplify(q1 * q1.T), sp.simplify(q2 * q2.T)
print("  q1 q1^T =", P1.tolist(), " q2 q2^T =", P2.tolist(), " 6 P1 + P2 =", (6 * P1 + P2).tolist(), " P1 + P2 =", (P1 + P2).tolist())
x7 = sp.Matrix([sp.Rational(1, 2), 1])
print("  x = (0.5, 1): p1 =", list(P1 * x7), " p2 =", list(P2 * x7), " S x =", list(S * x7), " 6 P1 x =", list(6 * P1 * x7), " error =", list(S * x7 - 6 * P1 * x7))
print("  6 q1 q1^T as decimals:", [[float(v) for v in r] for r in (6 * P1).tolist()])

print("연습 문제 / problems")
eig_show("P1 [[3,1],[0,2]]", [[3, 1], [0, 2]])
Pp = sp.Matrix([[1, 1], [0, -1]]); print("  P1: P =", Pp.tolist(), " P^-1 =", Pp.inv().tolist(), " P D P^-1 =", (Pp * sp.diag(3, 2) * Pp.inv()).tolist())
eig_show("P2 [[2,1],[0,2]]", [[2, 1], [0, 2]])
print("  P3 A^5 =", (sp.Matrix([[3, 1], [0, 2]]) ** 5).tolist())
eig_show("P4 A [[1,2],[0,3]]", [[1, 2], [0, 3]]); eig_show("P4 B [[3,0],[1,1]]", [[3, 0], [1, 1]])
eig_show("P5 [[2,2],[2,-1]]", [[2, 2], [2, -1]])
eig_show("P6 [[4,-2],[-2,1]]", [[4, -2], [-2, 1]])
S7 = sp.Matrix([[3, 1], [1, 3]]); eig_show("P7", S7)
print("  P7: 4*(1/2)[[1,1],[1,1]] + 2*(1/2)[[1,-1],[-1,1]] =", (2 * sp.Matrix([[1, 1], [1, 1]]) + sp.Matrix([[1, -1], [-1, 1]])).tolist())

print("시험 대비 / exam-style")
E1 = sp.Matrix([[1, 0, 0], [2, 2, 0], [1, 1, 3]]); eig_show("E1", E1)
PE = sp.Matrix([[2, 0, 0], [-4, 1, 0], [1, -1, 1]])
print("  E1 P =", PE.tolist(), " P^-1 A P =", (PE.inv() * E1 * PE).tolist(), " det P =", PE.det())
for kk in (0, 1):
    print(f"  E2(a) k = {kk}:", sp.Matrix([[2, kk, 0], [0, 2, 0], [0, 0, 3]]).is_diagonalizable(), " nullity(A - 2I) =", 3 - (sp.Matrix([[2, kk, 0], [0, 2, 0], [0, 0, 3]]) - 2 * sp.eye(3)).rank())
    print(f"  E2(b) k = {kk}:", sp.Matrix([[2, 0, kk], [0, 2, 0], [0, 0, 3]]).is_diagonalizable(), " nullity(A - 2I) =", 3 - (sp.Matrix([[2, 0, kk], [0, 2, 0], [0, 0, 3]]) - 2 * sp.eye(3)).rank())
print("  E2(b) k = 5 eigenvector for 3:", [list(v) for v in sp.Matrix([[2, 0, 5], [0, 2, 0], [0, 0, 3]]).eigenvects()[-1][2]])
M3 = sp.Matrix([[sp.Rational(4, 5), sp.Rational(3, 10)], [sp.Rational(1, 5), sp.Rational(7, 10)]]); eig_show("E3", M3)
P3e = sp.Matrix([[3, 1], [2, -1]])
Ak = sp.simplify(P3e * sp.diag(1, sp.Rational(1, 2) ** k) * P3e.inv())
print("  E3 A^k =", Ak.tolist(), " limit =", sp.limit(Ak[0, 0], k, sp.oo), sp.limit(Ak[0, 1], k, sp.oo), sp.limit(Ak[1, 0], k, sp.oo), sp.limit(Ak[1, 1], k, sp.oo))
print("  E3 A^3 (1,0) =", [float(v) for v in M3 ** 3 * sp.Matrix([1, 0])], " A^k x0 limit (0.6, 0.4)")
SE4 = sp.Matrix([[2, 1, 1], [1, 2, 1], [1, 1, 2]]); eig_show("E4", SE4)
QE4 = sp.Matrix([[1 / sp.sqrt(3), 1 / sp.sqrt(2), 1 / sp.sqrt(6)], [1 / sp.sqrt(3), -1 / sp.sqrt(2), 1 / sp.sqrt(6)], [1 / sp.sqrt(3), 0, -2 / sp.sqrt(6)]])
print("  E4 Q^T Q =", sp.simplify(QE4.T * QE4).tolist(), " Q^T S Q =", sp.simplify(QE4.T * SE4 * QE4).tolist())
print("  E5 error piece q2 q2^T =", P2.tolist(), " its eigenvalues", (P2).eigenvals())
print("  E6(b) diag(1, 0) diagonal, det", sp.diag(1, 0).det())

print("MATLAB")
An = np.array([[4, 1], [2, 3]], float); w, V = np.linalg.eig(An)
print("  M1 eig:", w, "\n", V, "\n  P D P^-1 =", V @ np.diag(w) @ np.linalg.inv(V))
print("  M2 A^10 =", np.linalg.matrix_power(An, 10), " P D^10 P^-1 =", V @ np.diag(w ** 10) @ np.linalg.inv(V))
Sn = np.array([[5, 2], [2, 2]], float); ws, Vs = np.linalg.eigh(Sn)
print("  M3 eigh:", ws, "\n", Vs, "\n  Q'Q =", Vs.T @ Vs, " Q D Q' =", Vs @ np.diag(ws) @ Vs.T)

# 학습자 검토 (2차)에서 새로 쓴 수 / numbers added in the learner review
print("review")
import sympy as sp, numpy as np
lam, k = sp.symbols("lambda k")
A = sp.Matrix([[4, 1], [2, 3]]); P = sp.Matrix([[1, 1], [1, -2]])
print("  c for x=(3,0)", list(P.solve(sp.Matrix([3, 0]))))
Ak = sp.Rational(1, 3) * sp.Matrix([[2 * 5 ** k + 2 ** k, 5 ** k - 2 ** k], [2 * 5 ** k - 2 * 2 ** k, 5 ** k + 2 * 2 ** k]])
print("  A^k formula k=1,3,10 ok", [Ak.subs(k, n) == A ** n for n in (1, 3, 10)])
print("  green/orange ratio k=0,1,2", [sp.Rational(2 ** n, 2 * 5 ** n) for n in (0, 1, 2)])
F = sp.Matrix([[1, 1], [1, 0]]); phi, psi = (1 + sp.sqrt(5)) / 2, (1 - sp.sqrt(5)) / 2
print("  Fib charpoly", sp.expand((F - lam * sp.eye(2)).det()), " F(phi,1)-phi(phi,1)", sp.simplify(F * sp.Matrix([phi, 1]) - phi * sp.Matrix([phi, 1])).T, " (1,0) split", sp.simplify((sp.Matrix([phi, 1]) - sp.Matrix([psi, 1])) / sp.sqrt(5)).T)
print("  Binet F10", sp.simplify((phi ** 10 - psi ** 10) / sp.sqrt(5)), " |psi/phi|", float(abs(psi / phi)), " F11/F10", 89 / 55, " diff", 89 / 55 - float(phi))
a_, b_, c_ = sp.symbols("a b c"); Sg = sp.Matrix([[a_, b_], [b_, c_]]); print("  disc", sp.factor(sp.expand(Sg.trace() ** 2 - 4 * Sg.det() - ((a_ - c_) ** 2 + 4 * b_ ** 2))))
print("  A semi-axes", np.round(np.linalg.svd(np.array([[4., 1], [2, 3]]))[1], 3), " q1 angle", round(float(np.degrees(np.arctan(0.5))), 2), " det Q", sp.Matrix([[2, -1], [1, 2]]).det() / 5)
D = sp.diag(1, 3); Pa = sp.Matrix([[1, 1], [0, 1]]); Am = sp.Matrix([[1, 2], [0, 3]]); Bm = sp.Matrix([[3, 0], [1, 1]])
pa = sp.Matrix.hstack(*[v[2][0] for v in sorted(Am.eigenvects())]); rb = sp.Matrix.hstack(*[v[2][0] for v in sorted(Bm.eigenvects())])
print("  P4 A = (PR^-1)B(PR^-1)^-1", sp.simplify((pa * rb.inv()) * Bm * (pa * rb.inv()).inv() - Am) == sp.zeros(2))
print("  P7", sp.factor((sp.Matrix([[3, 1], [1, 3]]) - lam * sp.eye(2)).det()), " sum", 4 * sp.Rational(1, 2) * sp.Matrix([[1, 1], [1, 1]]) + 2 * sp.Rational(1, 2) * sp.Matrix([[1, -1], [-1, 1]]))
J3 = sp.ones(3); print("  J rank, eig", J3.rank(), J3.eigenvals(), " GS", list(sp.Matrix([1, 0, -1]) - sp.Rational(1, 2) * sp.Matrix([1, -1, 0])))
print("  B-λI = P^-1(A-λI)P", sp.simplify(Pa.inv() * A * Pa - lam * sp.eye(2) - Pa.inv() * (A - lam * sp.eye(2)) * Pa) == sp.zeros(2))
Pn = np.array([[1., 1], [1, -2]]); An = np.array([[4., 1], [2, 3]]); w, V = np.linalg.eig(An); a10 = np.linalg.matrix_power(An, 10); b10 = V @ np.diag(w ** 10) @ np.linalg.inv(V)
print("  diffAB (numpy)", np.linalg.norm(a10 - b10) / np.linalg.norm(a10)); ws, Qs = np.linalg.eigh(np.array([[5., 2], [2, 2]])); print("  eigh order", ws, " Q^TQ - I", np.abs(Qs.T @ Qs - np.eye(2)).max())
