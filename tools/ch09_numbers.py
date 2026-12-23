# 9장 (row space와 rank)의 예제 숫자를 모두 다시 계산한다 (page의 숫자는 여기서 나온다)
# Recompute every example number of chapter 9 (row space and rank); the page's numbers come from here
# 실행 / run: python3 tools/ch09_numbers.py   (numpy, sympy, scipy)
import numpy as np
import sympy as sp

b_, g_, h = sp.symbols("beta gamma h")


def show(name, M):
    R, piv = M.rref()
    print(f"  {name}: RREF {R.tolist()} pivots {piv} rank {len(piv)} nullity {M.shape[1] - len(piv)} null {[list(v) for v in M.nullspace()]}")
    return R, piv


A = sp.Matrix([[1, 2, 1], [2, 4, 3], [3, 6, 4]])
print("§1 row space: A =", A.tolist())
R, piv = show("A", A)
print("  row-space basis (nonzero rows of R):", [list(R[i, :]) for i in range(len(piv))])
n = A.nullspace()[0]; print("  Nul A:", list(n), " r1·n =", (A[0, :] * n)[0], " r2·n =", (A[1, :] * n)[0], " r3·n =", (A[2, :] * n)[0])
print("  r3 = r1 + r2:", list(A[0, :] + A[1, :]))

print("§2 row operations: A2 = [[1,2,1],[2,4,3]]")
A2 = sp.Matrix([[1, 2, 1], [2, 4, 3]]); show("A2", A2)
print("  r2 − 2 r1 =", list(A2[1, :] - 2 * A2[0, :]), "; r1 − (r2 − 2r1) =", list(A2[0, :] - (A2[1, :] - 2 * A2[0, :])))
print("  Col A normal = a1 × a3 =", list(sp.Matrix(A[:, 0]).cross(sp.Matrix(A[:, 2]))), "; RREF columns:", [list(R[:, j]) for j in range(3)], "→ span z = 0")

print("§3 rank explorer r1 = (1,2,1), r2 = (2,4,2+β), r3 = (3+2γ, 6−γ, 3+β)")
Mbg = sp.Matrix([[1, 2, 1], [2, 4, 2 + b_], [3 + 2 * g_, 6 - g_, 3 + b_]])
print("  det =", sp.factor(Mbg.det()))
for bb, gg in [(0, 0), (1, 0), (0, 1), (1, 1)]:
    print(f"   β = {bb}, γ = {gg}: rank {Mbg.subs({b_: bb, g_: gg}).rank()}")

print("§4 rank–nullity")
for name, M in [("3x4", sp.Matrix([[1, 2, 0, 1], [2, 4, 1, 4], [3, 6, 1, 5]])), ("3x5", sp.Matrix([[1, 2, 0, 1, 0], [0, 0, 1, 1, 0], [2, 4, 1, 3, 1]])),
                ("2x3", sp.Matrix([[1, 2, 3], [2, 4, 6]])), ("4x3", sp.Matrix([[1, 0, 1], [0, 1, 1], [1, 1, 0], [1, 1, 1]]))]:
    show(name, M)

print("§5 four subspaces of A")
print("  Row A: (1,2,0), (0,0,1); Nul A:", list(n), "; Col A: a1 =", list(A[:, 0]), ", a3 =", list(A[:, 2]), "; Nul A^T:", [list(v) for v in A.T.nullspace()])
y = A.T.nullspace()[0]; print("  a1·y =", (A[:, 0].T * y)[0], " a3·y =", (A[:, 2].T * y)[0])
s, t = sp.symbols("s t"); x = s * sp.Matrix([1, 2, 0]) + sp.Matrix([0, 0, 1]) + t * sp.Matrix([-2, 1, 0])
print("  x = s(1,2,0) + (0,0,1) + t(−2,1,0): Ax =", list(sp.expand(A * x)))

print("§6 rank and solutions: b = (2,5,7) + h(−1,−1,1)  [(2,5,7) = a1 + a3]")
bb = sp.Matrix([2, 5, 7]) + h * sp.Matrix([-1, -1, 1])
for hv in [0, 1]:
    Ab = A.row_join(bb.subs(h, hv)); print(f"   h = {hv}: rank A = {A.rank()}, rank [A|b] = {Ab.rank()}")
print("  a1 + a3 =", list(A[:, 0] + A[:, 2]), "; h = 0 solutions:", sp.linsolve((A, sp.Matrix([2, 5, 7])), *sp.symbols("x1 x2 x3")))
print("  distance of b from Col A = |h|·|(−1,−1,1)| = |h|·√3; h = 1:", sp.sqrt(3).evalf(4))
s_, t_ = sp.symbols("s t"); xx = s_ * sp.Matrix([1, 2, 0]) + sp.Matrix([0, 0, 1]) + t_ * sp.Matrix([-2, 1, 0])
print("  §5 slider ends: Ax at s = −0.4, 0.4:", list((A * xx).subs({s_: -0.4, t_: 0})), list((A * xx).subs({s_: 0.4, t_: 0})))

print("§7 rank 1: u = (1,2,3), v = (1,0,−1): u v^T =", (sp.Matrix([1, 2, 3]) * sp.Matrix([[1, 0, -1]])).tolist())
N = 32
img = np.zeros((N, N))
for i in range(N):
    for j in range(N):
        v = 0.15 if i < 22 else 0.45                                   # 하늘 / 땅 · sky / ground
        if 14 <= i <= 27 and 5 <= j <= 20: v = 0.85                    # 집 / house body
        if 5 <= i <= 13 and 12 - (i - 5) <= j <= 13 + (i - 5): v = 0.6  # 지붕 / roof
        if 20 <= i <= 27 and 11 <= j <= 14: v = 0.35                   # 문 / door
        if 16 <= i <= 19 and (7 <= j <= 9 or 16 <= j <= 18): v = 0.35  # 창문 / windows
        if (i - 6) ** 2 + (j - 26) ** 2 <= 12.25: v = 0.95              # 해 / sun
        img[i, j] = v
sv = np.linalg.svd(img, compute_uv=False)
print("  image 32x32: numerical rank", np.linalg.matrix_rank(img), " first σ:", np.round(sv[:6], 3))
tot = np.sqrt((sv ** 2).sum())
for kk in [1, 2, 3, 4, 6, 8, 12]:
    err = np.sqrt((sv[kk:] ** 2).sum()) / tot
    print(f"   k = {kk}: relative error {err * 100:.1f}%, storage k(32 + 32 + 1) = {kk * 65} of 1024 ({kk * 65 / 1024 * 100:.0f}%)")

print("연습 문제 / problems")
show("P1 A", A)
print("  P2 (3,6,1) = 3(1,2,0) + 1(0,0,1):", list(3 * sp.Matrix([1, 2, 0]) + sp.Matrix([0, 0, 1])))
print("  P3 4x7 rank 3: nullity", 7 - 3, ", dim Nul A^T", 4 - 3)
print("  P4 5x3: rank + nullity = 3 → nullity 2 forces rank 1")
P5 = sp.Matrix([[1, 1, 1], [1, 2, 3]]); show("P5", P5); nn = P5.nullspace()[0]; print("   rows·n:", [(P5[i, :] * nn)[0] for i in range(2)])
for bv in [[3, 7], [3, 6]]:
    M = sp.Matrix([[1, 2], [2, 4]]); print(f"  P6 b = {bv}: rank A = {M.rank()}, rank [A|b] = {M.row_join(sp.Matrix(bv)).rank()}")
print("  P7 u v^T check:", (sp.Matrix([2, 1, 3]) * sp.Matrix([[1, 2, 3]])).tolist())

print("시험 대비 / exam-style")
E1 = sp.Matrix([[1, 2, 0, 1], [2, 4, 1, 4], [3, 6, 1, 5]]); R1, p1 = show("E1", E1)
print("  E1 Row basis:", [list(R1[i, :]) for i in range(len(p1))], " Col basis:", [list(E1[:, j]) for j in p1], " Nul A^T:", [list(v) for v in E1.T.nullspace()])
E3 = sp.Matrix([[1, 2], [2, 5], [1, 3]]); Ab = E3.row_join(sp.Matrix([1, 3, h]))
print("  E3 echelon of [A|b]:", Ab.echelon_form().tolist(), " h = 2 solution:", sp.linsolve((E3, sp.Matrix([1, 3, 2])), *sp.symbols("x1 x2")))
show("E4 rows (1,2,1),(2,4,3)", sp.Matrix([[1, 2, 1], [2, 4, 3]]))
E5 = sp.Matrix([[1, 2], [3, 6], [2, 4]]); print("  E5 rank", E5.rank(), " = (1,3,2)(1,2)^T:", (sp.Matrix([1, 3, 2]) * sp.Matrix([[1, 2]])).tolist())
print("  E6(d) 3x2 [[1,0],[0,1],[0,0]]: rank", sp.Matrix([[1, 0], [0, 1], [0, 0]]).rank())

print("MATLAB")
print("  M1 rank(A) =", A.rank(), " null(A,'r') =", list(n))
print("  M3 errors for k = 1, 4, 8:", [round(float(np.sqrt((sv[kk:] ** 2).sum()) / tot), 4) for kk in [1, 4, 8]])

# 학습자 검토 (2차)에서 새로 쓴 수 / numbers added in the learner review
print("review")
import sympy as sp
be, ga = sp.symbols("beta gamma"); r1 = sp.Matrix([[1, 2, 1]]); r2 = sp.Matrix([[2, 4, 2 + be]]); r3 = sp.Matrix([[3 + 2 * ga, 6 - ga, 3 + be]])
print("  r2-2r1", list(r2 - 2 * r1), " r3-3r1", list(r3 - 3 * r1), " det", sp.factor(sp.Matrix.vstack(r1, r2, r3).det()), " cofactor", sp.expand(-be * (1 * (-ga) - 2 * 2 * ga)))
print("  rank beta=0 gamma=1", sp.Matrix.vstack(r1, r2, r3).subs({be: 0, ga: 1}).rank())
A = sp.Matrix([[1, 2, 1], [2, 4, 3], [3, 6, 4]]); print("  Nul", [list(v) for v in A.nullspace()], " a1 x a3", list(A[:, 0].cross(A[:, 2])), " -r1-r2+r3", list(-A[0, :] - A[1, :] + A[2, :]))
x = sp.Matrix([sp.Rational(1, 5), sp.Rational(2, 5), 1]); print("  row-space solution", list(A * x), " in Row A (2x - y = 0):", 2 * x[0] - x[1] == 0)
print("  A = CR", (sp.Matrix([[1, 1], [2, 3], [3, 4]]) * sp.Matrix([[1, 2, 0], [0, 0, 1]])) == A)
print("  260/1024 =", 100 * 260 / 1024, "%")
