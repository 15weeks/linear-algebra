# 12장 (선형변환)의 예제 숫자를 모두 다시 계산한다 (page의 숫자는 여기서 나온다)
# Recompute every example number of chapter 12 (linear transformations); the page's numbers come from here
# 실행 / run: python3 tools/ch12_numbers.py   (numpy, sympy, scipy)
import numpy as np
import sympy as sp

np.set_printoptions(precision=4, suppress=True)
M = sp.Matrix
x, y, z, t = sp.symbols("x y z t")


def rot(deg):
    th = sp.rad(deg)
    return M([[sp.cos(th), -sp.sin(th)], [sp.sin(th), sp.cos(th)]])


print("§1 선형인가 / linear or not")
bend = lambda p: (p[0], p[1] + sp.Rational(1, 4) * p[0] ** 2)
u, v = (2, 0), (1, sp.Rational(3, 2))
uv = (u[0] + v[0], u[1] + v[1])
print("  bend T(x, y) = (x, y + x^2/4): T(u) =", bend(u), " T(v) =", bend(v), " T(u+v) =", bend(uv),
      " T(u)+T(v) =", tuple(a + b for a, b in zip(bend(u), bend(v))))
print("  shift T(x, y) = (x + 1, y + 1/2): T(0) = (1, 1/2)")
print("  T(x, y) = (2x - y, x + 3y) matrix", [[2, -1], [1, 3]])
print("  T(x, y) = (x y, y): T(2(1,1)) = T(2,2) =", (4, 2), " 2T(1,1) =", (2, 2))
H = M([[1, sp.Rational(1, 2)], [0, 1]])
print("  shear [[1, 1/2], [0, 1]] u, v:", list(H * M(u)), list(H * M(v)), list(H * M(uv)))

print("§2 표준 행렬 / standard matrix: T(e1) = (2, 1), T(e2) = (-1, 2)")
A2 = M([[2, -1], [1, 2]])
print("  A =", A2.tolist(), " A(2, 1) =", list(A2 * M([2, 1])), " = 2 T(e1) + 1 T(e2) =", list(2 * A2[:, 0] + A2[:, 1]))
print("  rotation 90:", rot(90).tolist(), " projection onto x axis:", [[1, 0], [0, 0]])

print("§3 기하 변환 / gallery")
R30 = rot(30)
print("  R30 =", [[float(e) for e in r] for r in R30.tolist()], " columns (cos, sin) =", (float(sp.cos(sp.pi / 6)), 0.5))
p = M([3, 1])
print("  (3, 1): rot90 ->", list(rot(90) * p), " reflect y=x ->", list(M([[0, 1], [1, 0]]) * p), " project x ->", list(M([[1, 0], [0, 0]]) * p), " shear k=1 ->", list(M([[1, 1], [0, 1]]) * p))
ph = sp.symbols("phi")
F = M([[sp.cos(2 * ph), sp.sin(2 * ph)], [sp.sin(2 * ph), -sp.cos(2 * ph)]])
P = M([[sp.cos(ph) ** 2, sp.cos(ph) * sp.sin(ph)], [sp.cos(ph) * sp.sin(ph), sp.sin(ph) ** 2]])
print("  det: rotation", sp.simplify(rot(37).det()), " reflection", sp.simplify(F.det()), " projection", sp.simplify(P.det()), " shear", M([[1, 2], [0, 1]]).det())
print("  reflection across 45 deg:", F.subs(ph, sp.pi / 4).tolist(), " projection onto 45 deg:", P.subs(ph, sp.pi / 4).tolist())
print("  P^2 - P =", sp.simplify(P * P - P).tolist(), " F^2 =", sp.simplify(F * F).tolist())

print("§4 kernel, range: A = [[1, 2], [2, 4]]")
A4 = M([[1, 2], [2, 4]])
print("  null space", [list(v) for v in A4.nullspace()], " column space", [list(v) for v in A4.columnspace()], " rank", A4.rank())
print("  T(1, 1) =", list(A4 * M([1, 1])), " T(3, 0) =", list(A4 * M([3, 0])), " difference (1,1)-(3,0) =", (-2, 1))
for a in [sp.Rational(1, 2), 1]:
    Aa = M([[1, 2], [2, 4 + a]])
    print(f"  a = {a}: det = {Aa.det()}, rank {Aa.rank()}")

print("§5 one-to-one / onto")
E = M([[1, 0], [0, 1], [1, 1]]); Pj = M([[1, 0, 0], [0, 1, 0]])
print("  R2->R3 A =", E.tolist(), " rank", E.rank(), " (-1,-1,1) in range?", E.rank() == E.row_join(M([-1, -1, 1])).rank(), " plane height at (-1,-1):", -1 + -1)
print("  R3->R2 P =", Pj.tolist(), " rank", Pj.rank(), " kernel", [list(v) for v in Pj.nullspace()])

print("§6 합성 / composition: R = rot 90, H = shear [[1, 1], [0, 1]]")
R = rot(90); Hs = M([[1, 1], [0, 1]])
print("  HR =", (Hs * R).tolist(), " RH =", (R * Hs).tolist(), " HR(1,0) =", list(Hs * R * M([1, 0])), " RH(1,0) =", list(R * Hs * M([1, 0])))
print("  R^-1 =", R.inv().tolist(), " H^-1 =", Hs.inv().tolist(), " (HR)^-1 =", (Hs * R).inv().tolist(), " = R^-1 H^-1 =", (R.inv() * Hs.inv()).tolist())

print("§7 다른 basis / another basis: A = [[2, 1], [1, 2]], B = [[1, -1], [1, 1]]")
A7 = M([[2, 1], [1, 2]]); B = M([[1, -1], [1, 1]])
print("  B^-1 =", B.inv().tolist(), " AB =", (A7 * B).tolist(), " B^-1 A B =", (B.inv() * A7 * B).tolist())
xb = M([1, sp.Rational(1, 2)]); xs = B * xb
print("  [x]_B = (1, 1/2) -> x =", list(xs), " Ax =", list(A7 * xs), " [Ax]_B =", list(B.inv() * A7 * xs))

print("연습 문제 / problems")
print("  P1 T(x, y) = (x + y, 2y - 1): T(0) = (0, -1)")
A = M([[3, -2], [1, 4]]); print("  P2 A =", A.tolist(), " T(2, -1) =", list(A * M([2, -1])))
print("  P3 R60 =", [[float(e) for e in r] for r in rot(60).tolist()], " R60(2, 0) =", list(rot(60) * M([2, 0])), float(sp.sqrt(3)))
Pm = M([[1, 0], [0, 0]]); Fm = M([[0, 1], [1, 0]]); print("  P4 P F =", (Pm * Fm).tolist())
A5 = M([[1, -1, 2], [-2, 2, -4]]); print("  P5 rank", A5.rank(), " null", [list(v) for v in A5.nullspace()], " col", [list(v) for v in A5.columnspace()])
A6 = M([[1, 2, 0], [0, 1, 1], [1, 3, 1]]); print("  P6 rank", A6.rank(), " null", [list(v) for v in A6.nullspace()], " A(-2,1,-1) =", list(A6 * M([-2, 1, -1])))
A7p = M([[3, 1], [1, 3]]); B7 = M([[1, 1], [1, -1]]); print("  P7 B^-1 A B =", (B7.inv() * A7p * B7).tolist())

print("시험 대비 / exam-style")
for name, f in [("(3x - y, x)", lambda a, b: (3 * a - b, a)), ("(x^2, y)", lambda a, b: (a ** 2, b)), ("(x + 2, y)", lambda a, b: (a + 2, b))]:
    print("  E1", name, ": T(2(1,1)) =", f(2, 2), " 2T(1,1) =", tuple(2 * q for q in f(1, 1)))
Te1 = (M([3, 1]) + M([1, 5])) / 2; Te2 = (M([3, 1]) - M([1, 5])) / 2
AE2 = Te1.row_join(Te2); print("  E2 T(e1) =", list(Te1), " T(e2) =", list(Te2), " A =", AE2.tolist(), " A(1,1) =", list(AE2 * M([1, 1])), " A(1,-1) =", list(AE2 * M([1, -1])))
AE3 = M([[1, 2, -1], [2, 4, 1], [3, 6, 0]])
print("  E3 rank", AE3.rank(), " rref", AE3.rref(), " null", [list(v) for v in AE3.nullspace()], " b = (0,3,3) = col1 + col3:", list(AE3[:, 0] + AE3[:, 2]))
Fx = M([[1, 0], [0, -1]]); print("  E4 F R =", (Fx * R).tolist(), " R F =", (R * Fx).tolist())
AE5 = M([[1, 2], [2, 1]]); BE5 = M([[1, 1], [1, -1]]); print("  E5 B^-1 A B =", (BE5.inv() * AE5 * BE5).tolist(), " A(1,1) =", list(AE5 * M([1, 1])), " A(1,-1) =", list(AE5 * M([1, -1])))
print("  E6 (a) A = [[1, 1], [1, 1]] maps the line y = -x to the point 0:", list(M([[1, 1], [1, 1]]) * M([1, -1])))

print("MATLAB")
Hh = np.array([[0, 1, 1, 0.5, 0, 0], [0, 0, 1, 1.5, 1, 0]]); Ash = np.array([[1, 0.5], [0, 1]])
print("  M1 shear * house =\n", Ash @ Hh)
Rn = np.array([[0, -1], [1, 0]]); Hn = np.array([[1, 1], [0, 1]])
print("  M2 H*R =", (Hn @ Rn).tolist(), " R*H =", (Rn @ Hn).tolist())
print("  M3 rank", np.linalg.matrix_rank(np.array(AE3, dtype=float)), " rank [A b]", np.linalg.matrix_rank(np.column_stack([np.array(AE3, dtype=float), [0, 3, 3]])))

# 학습자 검토 (2차)에서 새로 쓴 수 / numbers added in the learner review
print("review")
import sympy as sp
ph = sp.symbols("phi", real=True)
F = sp.Matrix([[sp.cos(2 * ph), sp.sin(2 * ph)], [sp.sin(2 * ph), -sp.cos(2 * ph)]]); u = sp.Matrix([sp.cos(ph), sp.sin(ph)])
print("  F e2 = (cos(2φ−90°), sin(2φ−90°)):", sp.simplify(F[:, 1] - sp.Matrix([sp.cos(2 * ph - sp.pi / 2), sp.sin(2 * ph - sp.pi / 2)])).T, " P = uuᵀ columns", (u * u.T).tolist())
Fm = F.subs(ph, -sp.pi / 4); print("  φ = −45° reflection", Fm.tolist(), " (1,−1) →", list(Fm * sp.Matrix([1, -1])), " (1,1) →", list(Fm * sp.Matrix([1, 1])))
A = sp.Matrix([[2, 1], [1, 2]]); Bm = sp.Matrix([[1, -1], [1, 1]]); print("  A b1", list(A * Bm[:, 0]), " B⁻¹AB", (Bm.inv() * A * Bm).tolist(), " B⁻¹(5/2, 7/2)", list(Bm.inv() * sp.Matrix([sp.Rational(5, 2), sp.Rational(7, 2)])))
print("  cos30, sin30", float(sp.cos(sp.pi / 6)), float(sp.sin(sp.pi / 6)))
