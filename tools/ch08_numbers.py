# 8장 (일차독립, basis, dimension)의 예제 숫자를 모두 다시 계산한다 (page의 숫자는 여기서 나온다)
# Recompute every example number of chapter 8 (independence, basis, dimension); the page's numbers come from here
# 실행 / run: python3 tools/ch08_numbers.py   (numpy, sympy, scipy)
import numpy as np
import sympy as sp

h, k, t, s = sp.symbols("h k t s")


def cols(*vs):
    # vector들을 column으로 / vectors as columns
    return sp.Matrix.hstack(*[sp.Matrix(v) for v in vs])


def show(name, M):
    R, piv = M.rref()
    print(f"  {name}: RREF {R.tolist()} pivots {piv} rank {len(piv)} null {[list(v) for v in M.nullspace()]}")
    return R, piv


print("§1 셋째 vector와 평면 / the third vector and the plane")
v1, v2 = [1, 0, 1], [0, 1, 1]
V = cols(v1, v2, [1, 2, h])
print("  det[v1 v2 v3] =", sp.factor(V.det()), " → dependent when h =", sp.solve(V.det(), h))
print("  h = 3: v3 = 1·v1 + 2·v2 →", (sp.Matrix(v1) + 2 * sp.Matrix(v2)).T.tolist())
for hh in [0, 1, 3, 5]:
    print(f"   h = {hh}: v3 − (v1 + 2v2) = {(sp.Matrix([1, 2, hh]) - sp.Matrix(v1) - 2 * sp.Matrix(v2)).T.tolist()}, volume |det| = {abs(V.subs(h, hh).det())}")

print("§2 판정 / the test")
show("A (1,0,1),(0,1,1),(1,1,0)", cols([1, 0, 1], [0, 1, 1], [1, 1, 0]))
show("B (1,0,1),(0,1,1),(1,2,3)", cols([1, 0, 1], [0, 1, 1], [1, 2, 3]))
show("C (1,2,0),(2,4,0)", cols([1, 2, 0], [2, 4, 0]))
show("D e1,e2,e3,(1,1,1)", cols([1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 1]))
print("  strip 2D: v1 = (2,1), v2 = (1,3), v3 = (4,7)")
show("strip", cols([2, 1], [1, 3], [4, 7]))
print("   check −v1 − 2v2 + v3 =", (-sp.Matrix([2, 1]) - 2 * sp.Matrix([1, 3]) + sp.Matrix([4, 7])).T.tolist())

print("§3 basis")
print("  {(1,2),(3,4)}: det =", sp.Matrix([[1, 3], [2, 4]]).det())
print("  plane x + y − z = 0: basis", [list(v) for v in sp.Matrix([[1, 1, -1]]).nullspace()])

print("§4 좌표 / coordinates: b1 = (2,1), b2 = (−1,1), x = (4,5)")
B = cols([2, 1], [-1, 1]); x = sp.Matrix([4, 5])
c = B.solve(x); print("  [x]_B =", c.T.tolist(), " check Bc =", (B * c).T.tolist(), " det B =", B.det())
print("  slider start x = (1, 4):", B.solve(sp.Matrix([1, 4])).T.tolist())

print("§5 dimension")
show("R^2 three vectors (2,1),(1,3),(−1,2)", cols([2, 1], [1, 3], [-1, 2]))
print("   check v1 − v2 + v3 =", (sp.Matrix([2, 1]) - sp.Matrix([1, 3]) + sp.Matrix([-1, 2])).T.tolist())
print("  P2 basis 1, t, t^2 → dim 3")
print("  strip ②: plane x + y − z = 0, b1 = (1,0,1), b2 = (0,1,1); w1 = b1 + b2, w2 = b1 − b2, w3 = 2b1 + b2")
b1, b2 = sp.Matrix([1, 0, 1]), sp.Matrix([0, 1, 1]); W = [b1 + b2, b1 - b2, 2 * b1 + b2]
print("   w =", [list(w) for w in W], " coordinates 2x3:", sp.Matrix([[1, 1, 2], [1, -1, 1]]).tolist(), " relation:", [list(v) for v in sp.Matrix([[1, 1, 2], [1, -1, 1]]).nullspace()])
print("   check −3w1 − w2 + 2w3 =", list(-3 * W[0] - W[1] + 2 * W[2]))

print("§6 Col A, Nul A")
A = sp.Matrix([[1, 2, 0, 1], [2, 4, 1, 4], [3, 6, 1, 5]])
R, piv = show("A", A)
print("  pivot columns of A:", [list(A[:, j]) for j in piv], " a2 = 2 a1:", list(2 * A[:, 0]), " a4 = a1 + 2 a3:", list(A[:, 0] + 2 * A[:, 2]))
print("  normal of Col A = a1 × a3 =", list(sp.Matrix(A[:, 0]).cross(sp.Matrix(A[:, 2]))))
print("  RREF columns span:", [list(R[:, j]) for j in piv], "→ the xy-plane, not Col A")

print("§7 좌표 바꾸기 / change of coordinates")
Bm = cols([1, 0], [1, 2]); Cm = cols([1, 1], [-1, 1]); xx = sp.Matrix([3, 4])
xb, xc = Bm.solve(xx), Cm.solve(xx); P = Cm.inv() * Bm
print("  [x]_B =", xb.T.tolist(), " [x]_C =", xc.T.tolist(), " P_{C<-B} = C^-1 B =", P.tolist(), " P [x]_B =", (P * xb).T.tolist())

print("연습 문제 / problems")
print("  P1 det =", cols([1, 2, 3], [2, 5, 7], [1, 3, 5]).det()); show("P1", cols([1, 2, 3], [2, 5, 7], [1, 3, 5]))
show("P2", cols([1, 1, 0], [0, 1, 1], [1, 2, 1]))
print("  P3: h =", sp.solve(cols([1, 0, 1], [0, 1, 1], [1, 2, h]).det(), h))
print("  P4 [x]_B for b1 = (2,1), b2 = (1,2), x = (5,4):", cols([2, 1], [1, 2]).solve(sp.Matrix([5, 4])).T.tolist())
print("  P5 plane x − 2y + z = 0 basis:", [list(v) for v in sp.Matrix([[1, -2, 1]]).nullspace()])
show("P6", sp.Matrix([[1, 3, 2], [2, 6, 5]]))
M7 = cols([1, 1, 0], [1, -1, 0], [0, 0, 1]); print("  P7 det =", M7.det(), " coords of 3 + t + 2t^2:", M7.solve(sp.Matrix([3, 1, 2])).T.tolist())

print("시험 대비 / exam-style")
E1 = cols([1, 1, 0], [1, 0, 1], [0, 1, k]); print("  E1 det =", sp.expand(E1.det()), " → k =", sp.solve(E1.det(), k), "; k = −1 relation:", [list(v) for v in E1.subs(k, -1).nullspace()])
show("E2", sp.Matrix([[1, 2, 0, 1, 0], [0, 0, 1, 1, 0], [2, 4, 1, 3, 1]]))
E3 = cols([1, 0, 0], [1, 1, 0], [1, 1, 1]); print("  E3 [x]_B for x = (3,2,5):", E3.solve(sp.Matrix([3, 2, 5])).T.tolist())
Be, Ce = cols([1, 1], [1, -1]), cols([2, 0], [0, 1]); Pe = Ce.inv() * Be
print("  E4 P_{C<-B} =", Pe.tolist(), " x for [x]_B = (3,1):", (Be * sp.Matrix([3, 1])).T.tolist(), " [x]_C =", (Pe * sp.Matrix([3, 1])).T.tolist())
show("E5 a − 2b + c = 0, b − d = 0", sp.Matrix([[1, -2, 1, 0], [0, 1, 0, -1]]))
show("E6(b) counterexample (1,0,0),(2,0,0),(0,1,0)", cols([1, 0, 0], [2, 0, 0], [0, 1, 0]))

print("MATLAB")
Vn = np.array([[1, 0, 1], [0, 1, 2], [1, 1, 3]], float)  # columns v1 v2 v3 / 열 = v1 v2 v3
print("  M1 rank:", np.linalg.matrix_rank(Vn), " null(V,'r'):", [list(v) for v in sp.Matrix(Vn.astype(int)).nullspace()])
print("  M2 B\\x:", np.linalg.solve(np.array([[2, -1], [1, 1]], float), np.array([4, 5], float)))
print("  M3 pivots (1-based):", [j + 1 for j in piv])

# 학습자 검토 (2차)에서 새로 쓴 수 / numbers added in the learner review
print("review")
import sympy as sp
h = sp.symbols("h"); M = sp.Matrix([[1, 0, 1], [0, 1, 2], [1, 1, h]]); print("  det cofactor", sp.expand(1 * (h - 2) - 0 + 1 * (0 - 1)), "==", sp.expand(M.det()))
v1, v2 = sp.Matrix([1, 0, 1]), sp.Matrix([0, 1, 1]); n = v1.cross(v2); print("  base area", sp.sqrt(n.dot(n)), " dist at h=5", sp.Matrix([1, 2, 5]).dot(n) / sp.sqrt(n.dot(n)), " product", sp.simplify(sp.Matrix([1, 2, 5]).dot(n) / sp.sqrt(n.dot(n)) * sp.sqrt(n.dot(n))))
r = sp.Matrix([[1, 3, 7], [2, 1, 4]]); r[1, :] = r[1, :] - 2 * r[0, :]; print("  strip R2-2R1", list(r[1, :])); r[1, :] = r[1, :] / -5; r[0, :] = r[0, :] - 3 * r[1, :]; print("  strip RREF", r.tolist())
print("  -v1-2v2+v3", list(-sp.Matrix([2, 1]) - 2 * sp.Matrix([1, 3]) + sp.Matrix([4, 7])))
print("  coords relation", list(-3 * sp.Matrix([1, 1]) - sp.Matrix([1, -1]) + 2 * sp.Matrix([2, 1])))
A = sp.Matrix([[1, 2, 0, 1], [2, 4, 1, 4], [3, 6, 1, 5]]) if False else None
a1, a3 = sp.Matrix([1, 2, 3]), sp.Matrix([0, 1, 1]); print("  a1 x a3", list(a1.cross(a3)), " b3 = b1 + b2:", 3 == 1 + 2, 1 == 0 + 1)
Cm = sp.Matrix([[1, -1], [1, 1]]); Bm = sp.Matrix([[1, 1], [0, 2]]); print("  C^-1", (Cm.inv() * 2).tolist(), "/2  C^-1 B", (Cm.inv() * Bm).tolist(), " [(1,0)]_C", list(Cm.inv() * sp.Matrix([1, 0])))
P1 = sp.Matrix([[1, 2, 1], [2, 5, 3], [3, 7, 5]]); r2 = P1[1, :] - 2 * P1[0, :]; r3 = P1[2, :] - 3 * P1[0, :]; print("  P1", list(r2), list(r3), list(r3 - r2))
