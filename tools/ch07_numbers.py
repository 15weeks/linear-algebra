# 7장 (Rⁿ과 subspace)의 예제 숫자를 모두 다시 계산한다 (page의 숫자는 여기서 나온다)
# Recompute every example number of chapter 7 (Rⁿ and subspaces); the page's numbers come from here
# 실행 / run: python3 tools/ch07_numbers.py   (numpy, sympy, scipy)
import numpy as np
import sympy as sp

V = lambda *a: sp.Matrix(a)
x1, x2, x3, x4, h, t = sp.symbols("x1 x2 x3 x4 h t")
b1, b2, b3 = sp.symbols("b1 b2 b3")


def rref_show(name, M):
    M = sp.Matrix(M); R, piv = M.rref(); print(f"  {name}: RREF {R.tolist()} pivots {piv}"); return R, piv


print("§1 R^n")
u, v = V(1, 2, 0, -1, 3), V(2, -1, 1, 0, 1)
print("  u + v =", list(u + v), " 2u - v =", list(2 * u - v), " |u| =", sp.sqrt(u.dot(u)), "=", sp.N(sp.sqrt(u.dot(u)), 5), " u.v =", u.dot(v))

print("§2 span")
v1, v2, v3 = V(1, 0, 1), V(0, 1, 1), V(1, 1, 0)
print("  det[v1 v2 v3] =", sp.Matrix.hstack(v1, v2, v3).det(), " v1 x v2 =", list(v1.cross(v2)), " -> plane x + y - z = 0; check v1, v2:", v1[0] + v1[1] - v1[2], v2[0] + v2[1] - v2[2])
print("  v1 + v2 =", list(v1 + v2), " (third vector in the plane); 2 v1 =", list(2 * v1))
print("  2 v1 + 3 v2 =", list(2 * v1 + 3 * v2))

print("§3 b in span?")
A = sp.Matrix.hstack(v1, v2)
rref_show("[v1 v2 | b] symbolic -> echelon", sp.Matrix.hstack(A, V(b1, b2, b3)).echelon_form())
print("  echelon last entry (R3 - R1 - R2):", sp.simplify(b3 - b1 - b2))
rref_show("b = (2, 3, 5)", sp.Matrix.hstack(A, V(2, 3, 5)))
rref_show("b = (2, 3, 4)", sp.Matrix.hstack(A, V(2, 3, 4)))
print("  gap from (2, 3, 4) to the plane: |n.b|/|n| =", sp.Abs(V(1, 1, -1).dot(V(2, 3, 4))) / sp.sqrt(3), "=", sp.N(sp.Abs(V(1, 1, -1).dot(V(2, 3, 4))) / sp.sqrt(3), 5))

print("§4-5 subspace 시험 / tests")
print("  axes union: (1, 0) + (0, 1) =", (1, 1), "on an axis?", False)
print("  quadrant xy >= 0: (1, 2) + (-3, -1) =", (1 - 3, 2 - 1), " xy =", (1 - 3) * (2 - 1))
print("  y = x^2: (1, 1) + (1, 1) = (2, 2); 2 =? 4", 2 == 4)
print("  x - 2y + z = 0 is Nul[1 -2 1]:", sp.Matrix([[1, -2, 1]]).nullspace())
print("  paraboloid z = x^2 + y^2: (1, 0, 1) + (0, 1, 1) = (1, 1, 2): 1 + 1 =", 2, "OK? and 2(1, 0, 1) = (2, 0, 2): 4 =? 2")
print("  half-space z >= 0: -1 (0, 0, 1) = (0, 0, -1) leaves")

print("§6 Col A, Nul A")
A = sp.Matrix([[1, 0, 1], [0, 1, 1], [1, 1, 2]])
rref_show("A", A); print("  Nul A:", [list(n) for n in A.nullspace()], " rank", A.rank(), " Col A basis:", [list(c) for c in A.columnspace()])
print("  A (1, 2, 0) =", list(A * V(1, 2, 0)), " A (1, 2, 0) + t(-1, -1, 1) =", list(A * (V(1, 2, 0) + t * V(-1, -1, 1))))
print("  (1, 2, 3) on x + y - z = 0:", 1 + 2 - 3)
print("  A (1, 1, 1) =", list(A * V(1, 1, 1)), "; A (2, -1, 1) =", list(A * V(2, -1, 1)))

print("§7 다항식 / polynomials")
p, q = V(1, 2, -1), V(3, -1, 2); print("  p + q =", list(p + q), " 3p - q =", list(3 * p - q))
for c in [V(1, -1, 0), V(0, 1, -1), V(1, 0, -1)]:
    print("  p(1) for", list(c), "=", sum(c))

print("연습 문제 / problems")
u, v = V(1, 0, -2, 4), V(2, 1, 1, 3); print("  P1 3u - 2v =", list(3 * u - 2 * v), " |u| =", sp.sqrt(u.dot(u)), "=", sp.N(sp.sqrt(u.dot(u)), 5))
rref_show("P2 [(1,1,2) (1,-1,1) | (3,1,5)]", sp.Matrix([[1, 1, 3], [1, -1, 1], [2, 1, 5]]))
rref_show("P3 [(1,0,1) (2,0,2) | (1,2,3)]", sp.Matrix([[1, 2, 1], [0, 0, 2], [1, 2, 3]]))
print("  P4(d) (1,1) + (1,-1) = (2, 0): x^2 = y^2?", 4 == 0)
print("  P5 a(1,0,1) + b(-1,1,1) =", list(sp.Symbol("a") * V(1, 0, 1) + sp.Symbol("b") * V(-1, 1, 1)))
A = sp.Matrix([[1, 2, -1], [2, 4, 1]]); rref_show("P6 A", A); print("  P6 Nul A:", [list(n) for n in A.nullspace()], " rank", A.rank())

print("시험 대비 / exam-style")
M = sp.Matrix([[1, 0, 2], [2, 1, 5], [-1, 3, h]]); E = M.echelon_form(); print("  E1 echelon:", E.tolist())
print("  E1 last entry -> h:", sp.solve(sp.Matrix([[1, 0, 2], [2, 1, 5], [-1, 3, h]]).det(), h), " c =", sp.solve([x1 - 2, 2 * x1 + x2 - 5], [x1, x2]))
A = sp.Matrix([[1, 2, 0], [0, 1, 1], [1, 3, 1]]); print("  E2 det =", A.det(), " rank", A.rank())
E = sp.Matrix.hstack(A, V(b1, b2, b3)); print("  E2 echelon with b:", E.echelon_form().tolist())
rref_show("E2 b = (0, 0, 1)", sp.Matrix.hstack(A, V(0, 0, 1)))
print("  E3(c) 2(1, 1, 0) = (2, 2, 0): 2 =? 4")
A = sp.Matrix([[1, -2, 1, 0], [2, -4, 3, 1]]); rref_show("E4 A", A)
print("  E4 Nul A:", [list(n) for n in A.nullspace()], " rank", A.rank(), " A (1,1,1,1) =", list(A * V(1, 1, 1, 1)))
a_, b_, c_ = sp.symbols("a b c"); print("  E5 p(1) - p(2) =", sp.expand((a_ + b_ + c_) - (a_ + 2 * b_ + 4 * c_)), "; t^2 - 3t + 5 at 1, 2:", 1 - 3 + 5, 4 - 6 + 5)

print("MATLAB")
u, v = np.array([1, 2, 0, -1, 3.]), np.array([2, -1, 1, 0, 1.]); print("  M1", u + v, 2 * u - v, np.linalg.norm(u), u @ v)
A = np.array([[1, 0], [0, 1], [1, 1.]]); bA, bB = np.array([[2], [3], [5.]]), np.array([[2], [3], [4.]])
print("  M2 ranks", np.linalg.matrix_rank(A), np.linalg.matrix_rank(np.hstack([A, bA])), np.linalg.matrix_rank(np.hstack([A, bB])))
A = np.array([[1, 0, 1], [0, 1, 1], [1, 1, 2.]]); print("  M3 rank", np.linalg.matrix_rank(A), " A*(1,2,0) =", A @ np.array([1, 2, 0.]), " normal check", np.array([1, 1, -1.]) @ (A @ np.array([1, 2, 0.])))

# 학습자 검토 (2차)에서 새로 쓴 수 / numbers added in the learner review
print("review")
import sympy as sp
v1, v2 = sp.Matrix([1, 0, 1]), sp.Matrix([0, 1, 1]); b1, b2, b3 = sp.symbols("b1 b2 b3")
M = sp.Matrix([[1, 0, b1], [0, 1, b2], [1, 1, b3]]); M[2, :] = M[2, :] - M[0, :]; print("  R3-R1", list(M[2, :])); M[2, :] = M[2, :] - M[1, :]; print("  R3-R2", list(M[2, :]))
print("  v1 x v2", list(v1.cross(v2)))
a, b, c = sp.symbols("a b c"); print("  (a,2a)+(b,2b)", (a + b, 2 * a + 2 * b), " c(a,2a)", (c * a, 2 * c * a))
y, z = sp.symbols("y z"); print("  y(2,1,0)+z(-1,0,1)", list(y * sp.Matrix([2, 1, 0]) + z * sp.Matrix([-1, 0, 1])), " x - 2y + z ->", sp.expand((2 * y - z) - 2 * y + z))
print("  disk 3(1,0):", 9, "> 4;  bowl (2,0,2):", 2**2 + 0, "vs z = 2;  x = y^2 at (2,2,0):", 2, "vs", 2**2)
A = sp.Matrix([[1, 0, 1], [0, 1, 1], [1, 1, 2]]); print("  A(1,2,0)", list(A * sp.Matrix([1, 2, 0])), " Nul", [list(v) for v in A.nullspace()])
P6 = sp.Matrix([[1, 2, -1], [2, 4, 1]]); r2 = P6[1, :] - 2 * P6[0, :]; print("  P6 R2-2R1", list(r2), " /3", list(r2 / 3), " R1+R2", list(P6[0, :] + r2 / 3), " rref", P6.rref()[0].tolist())
print("  E5: p(1) = p(2) <=> b + 3c = 0; Nul [0 1 3] =", [list(v) for v in sp.Matrix([[0, 1, 3]]).nullspace()])
print("  M2 ranks", sp.Matrix([[1, 0], [0, 1], [1, 1]]).rank(), sp.Matrix([[1, 0, 2], [0, 1, 3], [1, 1, 5]]).rank(), sp.Matrix([[1, 0, 2], [0, 1, 3], [1, 1, 4]]).rank())
