# 3장 (역행렬)의 예제 숫자를 모두 다시 계산한다 (page의 숫자는 여기서 나온다)
# Recompute every example number of chapter 3 (the inverse matrix); the page's numbers come from here
# 실행 / run: python3 tools/ch03_numbers.py   (numpy, sympy, scipy)
import numpy as np
import sympy as sp
import scipy.linalg as sla

M = sp.Matrix
t, k = sp.symbols("t k")


def show(name, X):
    print(f"  {name} = {X.tolist() if hasattr(X, 'tolist') else X}")


def gj_steps(Aug, ncols):
    # 손계산 순서의 Gauss–Jordan (앞으로 소거 → 아래에서 위로) / Gauss–Jordan in hand order (forward, then bottom-up)
    Aug = M(Aug); m = Aug.shape[0]; steps = []; piv = []; r = 0
    for col in range(ncols):
        p = next((i for i in range(r, m) if Aug[i, col] != 0), None)
        if p is None:
            continue
        if p != r:
            Aug.row_swap(p, r); steps.append(f"R{r+1}<->R{p+1}")
        piv.append((r, col))
        for i in range(r + 1, m):
            if Aug[i, col] != 0:
                f = Aug[i, col] / Aug[r, col]; Aug[i, :] = Aug[i, :] - f * Aug[r, :]; steps.append(f"R{i+1} - ({f})R{r+1} -> {Aug[i, :].tolist()[0]}")
        r += 1
    for (pr, pc) in reversed(piv):
        if Aug[pr, pc] != 1:
            f = 1 / Aug[pr, pc]; Aug[pr, :] = f * Aug[pr, :]; steps.append(f"R{pr+1} * ({f}) -> {Aug[pr, :].tolist()[0]}")
        for i in range(pr - 1, -1, -1):
            if Aug[i, pc] != 0:
                f = Aug[i, pc]; Aug[i, :] = Aug[i, :] - f * Aug[pr, :]; steps.append(f"R{i+1} - ({f})R{pr+1} -> {Aug[i, :].tolist()[0]}")
    return Aug, steps


print("§1 되돌리기 / undo: A = [[2, 1], [1, 1]]")
A = M([[2, 1], [1, 1]]); show("A^-1", A.inv()); print("  det", A.det())
show("A(1, 2)", A * M([1, 2])); show("A^-1(4, 3)", A.inv() * M([4, 3]))

print("§2 2x2 공식 / formula")
for X in (M([[3, 1], [5, 2]]), M([[4, 2], [1, 3]])):
    show("A", X); print("   det", X.det()); show("   A^-1", X.inv())
show("A^-1 (8, 7) with A = [[4,2],[1,3]]", M([[4, 2], [1, 3]]).inv() * M([8, 7]))
print("  strip: A u = e1, A v = e2 for A = [[2, 1], [1, 1]]: u =", list(A.inv()[:, 0]), " v =", list(A.inv()[:, 1]))

print("§3 elementary matrices")
S3 = M([[1, 1, 1], [2, 1, -1], [1, -1, 2]])
E = M([[1, 0, 0], [-2, 1, 0], [0, 0, 1]]); show("E", E); show("E^-1", E.inv()); show("E A", E * S3)
for name, T in [("swap", M([[0, 1], [1, 0]])), ("scale k=2", M([[1, 0], [0, 2]])), ("shear k=1 (R2 + R1)", M([[1, 0], [1, 1]]))]:
    show(f"2x2 {name}", T); show("   inverse", T.inv())
show("shear (R2 + 1 R1) applied to [[2, 1], [1, 1]]", M([[1, 0], [1, 1]]) * A)

print("§4 [A | I]")
A4 = M([[1, 2, 0], [2, 5, 1], [0, 1, 2]]); print("  det", A4.det()); show("A^-1", A4.inv())
Aug, st = gj_steps(A4.row_join(sp.eye(3)), 3)
for s in st:
    print("   ", s)
show("final", Aug)
Aug2, st2 = gj_steps(A.row_join(sp.eye(2)), 2)
for s in st2:
    print("    2x2:", s)
show("2x2 final", Aug2)

print("§5 특이 / singular: A(t) = [[2, 1], [1, t]]")
At = M([[2, 1], [1, t]]); print("  det", sp.factor(At.det())); show("A^-1", sp.simplify(At.inv()))
for tv in (1, sp.Rational(3, 4), sp.Rational(6, 10), sp.Rational(51, 100)):
    print(f"   t = {tv}: det {At.subs(t, tv).det()}, A^-1 = {At.subs(t, tv).inv().tolist()}")
Sg = M([[2, 1], [4, 2]]); Aug5, st5 = gj_steps(Sg.row_join(sp.eye(2)), 2); print("  singular [[2,1],[4,2]] steps", st5, "->", Aug5.tolist())

print("§6 (AB)^-1 = B^-1 A^-1: A = R90, B = shear")
R = M([[0, -1], [1, 0]]); B = M([[1, 1], [0, 1]])
show("AB", R * B); show("(AB)^-1", (R * B).inv()); show("B^-1 A^-1", B.inv() * R.inv()); show("A^-1 B^-1", R.inv() * B.inv())
print("  F corner (1, 2): x -> Bx", list(B * M([1, 2])), "-> ABx", list(R * B * M([1, 2])), "-> A^-1 ABx", list(R.inv() * R * B * M([1, 2])), "-> x")
show("(A^T)^-1 for [[3,1],[5,2]]", M([[3, 1], [5, 2]]).T.inv()); show("(A^-1)^T", M([[3, 1], [5, 2]]).inv().T)
print("  wrong order: B^-1 first on ABx", list(B.inv() * R * B * M([1, 2])), "then A^-1:", list(R.inv() * B.inv() * R * B * M([1, 2])))

print("§7 IMT: invertible [[2,1],[1,1]] vs singular [[2,1],[4,2]]")
for X in (A, Sg):
    print("   det", X.det(), " rank", X.rank(), " rref", X.rref()[0].tolist(), " null", [list(v) for v in X.nullspace()])

print("§8 LU: A = [[2, 1, 1], [4, 3, 3], [8, 7, 9]]")
A8 = M([[2, 1, 1], [4, 3, 3], [8, 7, 9]])
L = M([[1, 0, 0], [2, 1, 0], [4, 3, 1]]); U = M([[2, 1, 1], [0, 1, 1], [0, 0, 2]])
show("L U", L * U); print("  L U == A:", L * U == A8)
E21 = M([[1, 0, 0], [-2, 1, 0], [0, 0, 1]]); E31 = M([[1, 0, 0], [0, 1, 0], [-4, 0, 1]]); E32 = M([[1, 0, 0], [0, 1, 0], [0, -3, 1]])
show("E32 E31 E21 A", E32 * E31 * E21 * A8); show("E21^-1 E31^-1 E32^-1", E21.inv() * E31.inv() * E32.inv())
show("E32 E31 E21 (mixed)", E32 * E31 * E21)
b8 = M([4, 10, 24]); cvec = L.solve(b8); show("Lc = b -> c", cvec); show("Ux = c -> x", U.solve(cvec))

print("연습 문제 / problems")
P1 = M([[3, 4], [2, 3]]); show("P1 A^-1", P1.inv()); show("P1 x", P1.inv() * M([1, 2]))
E2 = M([[1, 0, 0], [0, 1, 0], [4, 0, 1]]); show("P2 E", E2); show("P2 E^-1", E2.inv()); show("P2 EA", E2 * M([[1, 2, 3], [0, 1, 4], [-4, 0, 2]]))
P3 = M([[1, 0, 2], [2, 1, 3], [0, 0, 1]]); print("  P3 det", P3.det()); show("P3 A^-1", P3.inv())
AugP3, stP3 = gj_steps(P3.row_join(sp.eye(3)), 3); print("  P3 steps", stP3)
for X in (M([[2, 6], [1, 3]]), M([[1, 2], [3, 4]])):
    print("  P4", X.tolist(), "det", X.det(), "inv", X.inv().tolist() if X.det() != 0 else None)
Ai = M([[1, 2], [0, 1]]); Bi = M([[1, 0], [3, 1]]); show("P5 B^-1 A^-1", Bi * Ai); show("P5 A^-1 B^-1", Ai * Bi)
L6 = M([[1, 0], [3, 1]]); U6 = M([[2, 1], [0, 4]]); c6 = L6.solve(M([5, 23])); show("P6 c", c6); show("P6 x", U6.solve(c6)); show("P6 A = LU", L6 * U6)
print("  P7 det [[1,k],[k,4]] =", M([[1, k], [k, 4]]).det(), " zero at", sp.solve(M([[1, k], [k, 4]]).det(), k))

print("시험 대비 / exam-style")
EA1 = M([[1, 1, 2], [0, 1, 1], [2, 3, 6]]); print("  E1 det", EA1.det()); show("E1 A^-1", EA1.inv())
AugE1, stE1 = gj_steps(EA1.row_join(sp.eye(3)), 3); print("  E1 steps", stE1); show("E1 x = A^-1 (4, 2, 11)", EA1.inv() * M([4, 2, 11]))
EA2 = M([[1, 1, 1], [1, 2, 3], [1, 3, k]]); print("  E2 det", sp.expand(EA2.det())); show("E2 A^-1 at k = 6", EA2.subs(k, 6).inv())
AugE2, stE2 = gj_steps(EA2.subs(k, 6).row_join(sp.eye(3)), 3); print("  E2 steps", stE2)
X3 = A.inv() * M([[1, 2], [0, 1]]); Y3 = M([[1, 2], [0, 1]]) * A.inv(); show("E3 X = A^-1 B", X3); show("E3 Y = B A^-1", Y3); show("E3 check AX", A * X3); show("E3 check YA", Y3 * A)
A4e = M([[2, 1], [6, 4]]); e1 = M([[1, 0], [-3, 1]]); e2 = M([[1, -1], [0, 1]]); e3 = M([[sp.Rational(1, 2), 0], [0, 1]])
show("E4 e3 e2 e1 A", e3 * e2 * e1 * A4e); show("E4 A^-1 = e3 e2 e1", e3 * e2 * e1); show("E4 A^-1 check", A4e.inv())
show("E4 product of inverses", e1.inv() * e2.inv() * e3.inv())
A5 = M([[1, 2, 1], [2, 5, 4], [-1, 1, 6]]); L5 = M([[1, 0, 0], [2, 1, 0], [-1, 3, 1]]); U5 = M([[1, 2, 1], [0, 1, 2], [0, 0, 1]])
print("  E5 LU == A:", L5 * U5 == A5); c5 = L5.solve(M([4, 11, 6])); show("E5 c", c5); show("E5 x", U5.solve(c5))
Aa = M([[1, 0], [0, 1]]); Bb = M([[1, 0], [0, 1]]); print("  E6(a) A = B = I: (A + B)^-1 =", (Aa + Bb).inv().tolist(), " A^-1 + B^-1 =", (Aa.inv() + Bb.inv()).tolist())

print("MATLAB")
An = np.array([[1, 2, 0], [2, 5, 1], [0, 1, 2]], float); bn = np.array([1, 2, 3], float)
print("  M1 inv(A) =", np.round(np.linalg.inv(An), 6).tolist(), " A\\b =", np.linalg.solve(An, bn), " inv(A)*b =", np.linalg.inv(An) @ bn)
print("  M2 rref([A eye(3)]) =", A4.row_join(sp.eye(3)).rref()[0].tolist())
print("  M2 rref([S eye(2)]) =", M([[2, 1], [4, 2]]).row_join(sp.eye(2)).rref()[0].tolist())
P, Lp, Up = sla.lu(np.array([[2, 1, 1], [4, 3, 3], [8, 7, 9]], float))
print("  M3 scipy A = P L U, so MATLAB [L, U, P] = lu(A) gives P_matlab = P^T:")
print("   P_matlab =", P.T.astype(int).tolist())
print("   L =", np.round(Lp, 4).tolist())
print("   U =", np.round(Up, 4).tolist())

# 학습자 검토 (2026-12-23)에서 더한 단계의 숫자 / numbers of the steps added in the learner review
import sympy as _sp
_A = _sp.Matrix([[2, 1], [1, 1]])
_E1 = _sp.Matrix([[1, 0], [-_sp.Rational(1, 2), 1]]); _E2 = _sp.Matrix([[1, 0], [0, 2]])
_E3 = _sp.Matrix([[1, -1], [0, 1]]); _E4 = _sp.Matrix([[_sp.Rational(1, 2), 0], [0, 1]])
print("review: E2E1A =", (_E2 * _E1 * _A).tolist(), " E4E3E2E1 =", (_E4 * _E3 * _E2 * _E1).tolist(), "= A^-1", _A.inv().tolist())
_E21 = _sp.Matrix([[1, 0, 0], [-2, 1, 0], [0, 0, 1]]); _E31 = _sp.Matrix([[1, 0, 0], [0, 1, 0], [-4, 0, 1]]); _E32 = _sp.Matrix([[1, 0, 0], [0, 1, 0], [0, -3, 1]])
print("review: E32E31E21 =", (_E32 * _E31 * _E21).tolist(), " (3,1) = -4 + (-3)(-2) =", -4 + (-3) * (-2))
_M = _sp.Matrix([[1, 1, 1, 1, 0, 0], [1, 2, 3, 0, 1, 0], [1, 3, 6, 0, 0, 1]])
_M[1, :] = _M[1, :] - _M[0, :]; _M[2, :] = _M[2, :] - _M[0, :]; print("review E2b:", _M[1, :].tolist(), _M[2, :].tolist())
_M[2, :] = _M[2, :] - 2 * _M[1, :]; _M[1, :] = _M[1, :] - 2 * _M[2, :]; _M[0, :] = _M[0, :] - _M[2, :]; print("review E2b:", _M[2, :].tolist(), _M[1, :].tolist(), _M[0, :].tolist())
_M[0, :] = _M[0, :] - _M[1, :]; print("review E2b:", _M[0, :].tolist())
_R = _sp.Matrix([[0, -1], [1, 0]]); _S = _sp.Matrix([[1, 1], [0, 1]]); print("review: AB =", (_R * _S).tolist(), "(AB)^-1 =", (_R * _S).inv().tolist())
