# 1장 (연립방정식과 소거)의 예제 숫자를 모두 다시 계산한다 (page의 숫자는 여기서 나온다)
# Recompute every example number of chapter 1 (linear systems and elimination); the page's numbers come from here
# 실행 / run: python3 tools/ch01_numbers.py   (numpy, sympy, scipy)
import numpy as np
import sympy as sp

x, y, z, t, s, k, h = sp.symbols("x y z t s k h")


def solve_show(name, M, vars_):
    # augmented matrix M = [A | b]의 RREF와 해 / RREF and solution of the augmented matrix M = [A | b]
    M = sp.Matrix(M)
    R, piv = M.rref()
    sol = sp.linsolve((M[:, :-1], M[:, -1]), *vars_)
    print(f"  {name}: RREF {R.tolist()} pivots {piv} solution {sol}")
    return R, piv, sol


def elim_steps(M):
    # 손계산 순서의 forward elimination (맨 위의 0 아닌 수가 pivot) / forward elimination in hand order (topmost nonzero entry as pivot)
    M = sp.Matrix(M); m, n = M.shape; r = 0; steps = []; pivs = []
    for c in range(n - 1):
        p = next((i for i in range(r, m) if M[i, c] != 0), None)
        if p is None:
            continue
        if p != r:
            M.row_swap(p, r); steps.append(f"R{r+1} <-> R{p+1}")
        pivs.append(M[r, c])
        for i in range(r + 1, m):
            if M[i, c] != 0:
                f = M[i, c] / M[r, c]; M[i, :] = M[i, :] - f * M[r, :]
                steps.append(f"R{i+1} -> R{i+1} - ({f})R{r+1}: {M[i, :].tolist()[0]}")
        r += 1
    return M, steps, pivs


print("§1 두 직선 / two lines")
print("  x + 2y = 4, 3x - y = 5:", sp.solve([x + 2*y - 4, 3*x - y - 5], [x, y]), " det =", sp.Matrix([[1, 2], [3, -1]]).det())
print("  parallel x + 2y = 4, 2x + 4y = 3:", sp.solve([x + 2*y - 4, 2*x + 4*y - 3], [x, y]), "(empty = no solution)")
print("  same line x + 2y = 4, 2x + 4y = 8:", sp.solve([x + 2*y - 4, 2*x + 4*y - 8], [x, y]))

print("§2 column 그림 / column picture: x(1, 3) + y(2, -1) = (4, 5)")
a1, a2, b = np.array([1, 3]), np.array([2, -1]), np.array([4, 5])
print("  2 a1 + 1 a2 =", 2 * a1 + 1 * a2, " 2 a1 =", 2 * a1)

print("§3 평면 세 장 / three planes")
S3 = [[1, 1, 1, 6], [2, 1, -1, 1], [1, -1, 2, 5]]
solve_show("point", S3, (x, y, z))
solve_show("line (R3 = R1 + R2)", [[1, 1, 1, 6], [2, 1, -1, 1], [3, 2, 0, 7]], (x, y, z))
solve_show("parallel (x + y + z = 2)", [[1, 1, 1, 6], [2, 1, -1, 1], [1, 1, 1, 2]], (x, y, z))
solve_show("prism (3x + 2y = 9)", [[1, 1, 1, 6], [2, 1, -1, 1], [3, 2, 0, 9]], (x, y, z))
L = sp.Matrix([[1, 1, 1], [2, 1, -1]]).nullspace()[0]
print("  line case direction (null space of rows 1-2):", list(L), " point on it with z = 0:", sp.solve([x + y - 6, 2*x + y - 1], [x, y]))

print("§4 직선 묶음 / family of lines (3x - y - 5) + k(x + 2y - 4)")
for kk in [-3, sp.Rational(1, 2), -1, 1, 2]:
    e = sp.expand((3*x - y - 5) + kk*(x + 2*y - 4))
    print(f"  k = {kk}: {e} = 0, at (2, 1): {e.subs({x: 2, y: 1})}")

print("§5 forward elimination [A | b] =", S3)
E, st, pv = elim_steps(S3)
for q in st:
    print("  ", q)
print("  echelon:", E.tolist(), " pivots", pv, " product of pivots", sp.prod(pv), " det A", sp.Matrix(S3)[:, :3].det())
print("  back substitution: z = 21/7 =", sp.Rational(21, 7), "; -y - 3*3 = -11 -> y =", sp.solve(-y - 9 + 11, y), "; x = 6 - 2 - 3 =", 6 - 2 - 3)

print("§6 RREF")
solve_show("S3", S3, (x, y, z))

print("§7 free variable")
solve_show("line", [[1, 2, -1, 3], [2, 4, 1, 9]], (x, y, z))
solve_show("none (parallel planes)", [[1, 2, -1, 3], [2, 4, -2, 4]], (x, y, z))
solve_show("plane (R2 = 2 R1)", [[1, 2, -1, 3], [2, 4, -2, 6]], (x, y, z))
solve_show("x + y = 2, x + y = 3", [[1, 1, 2], [1, 1, 3]], (x, y))

print("§8 포물선 / parabola y = a + b x + c x^2 through (1, 2), (2, 3), (3, 6)")
V = sp.Matrix([[1, 1, 1, 2], [1, 2, 4, 3], [1, 3, 9, 6]])
solve_show("Vandermonde", V, sp.symbols("a b c"))
E, st, pv = elim_steps(V); print("  steps:", st)

print("연습 문제 / problems")
print("  P1 2x + 3y = 7, x - y = 1:", sp.solve([2*x + 3*y - 7, x - y - 1], [x, y]))
print("  P2 x(1, 2) + y(3, 1) = (5, 5):", sp.solve([x + 3*y - 5, 2*x + y - 5], [x, y]))
P3 = [[1, 2, 1, 4], [2, 5, 3, 10], [-1, 1, 4, 4]]
E, st, pv = elim_steps(P3); print("  P3 steps", st, "echelon", E.tolist()); solve_show("P3", P3, (x, y, z))
solve_show("P4", [[1, -1, 2, 1], [2, -2, 5, 4]], (x, y, z))
solve_show("P6", [[1, 2, 3], [2, 4, 5]], (x, y))
solve_show("P7 parabola (0,1),(1,0),(2,3)", [[1, 0, 0, 1], [1, 1, 1, 0], [1, 2, 4, 3]], sp.symbols("a b c"))

print("시험 대비 / exam-style")
E1 = [[1, 2, -1, -3], [2, 3, 1, 4], [-1, 1, 2, 3]]
E, st, pv = elim_steps(E1); print("  E1 steps", st); print("  E1 echelon", E.tolist()); solve_show("E1", E1, (x, y, z))
E2 = sp.Matrix([[1, 2, 1, 2], [2, 5, 3, 5], [1, 3, k, h]])
E, st, pv = elim_steps(E2); print("  E2 echelon", E.tolist())
for kk, hh in [(1, 0), (2, 0), (2, 3)]:
    print(f"   k = {kk}, h = {hh}:", sp.linsolve((E2.subs({k: kk, h: hh})[:, :3], E2.subs({k: kk, h: hh})[:, 3]), x, y, z))
E3 = [[1, 2, 0, 3, 4], [1, 2, 1, 2, 6], [2, 4, 1, 5, 10]]
solve_show("E3", E3, sp.symbols("x1 x2 x3 x4"))
# E4 교통 흐름 / traffic flow: A: x1 - x4 = 300, B: x1 - x2 = 200, C: -x2 + x3 = 150, D: x3 - x4 = 250
E4 = [[1, 0, 0, -1, 300], [1, -1, 0, 0, 200], [0, -1, 1, 0, 150], [0, 0, 1, -1, 250]]
solve_show("E4", E4, sp.symbols("x1 x2 x3 x4"))
solve_show("E5 parabola (-1,0),(1,2),(2,0)", [[1, -1, 1, 0], [1, 1, 1, 2], [1, 2, 4, 0]], sp.symbols("a b c"))
print("  E5 vertex x = 1/2, y =", 2 + sp.Rational(1, 2) - sp.Rational(1, 4))
solve_show("E6(a) x+y+z=1, x+y+z=2", [[1, 1, 1, 1], [1, 1, 1, 2]], (x, y, z))

print("MATLAB")
A = np.array([[1, 1, 1], [2, 1, -1], [1, -1, 2]], float); bb = np.array([6, 1, 5], float)
print("  M1 A\\b =", np.linalg.solve(A, bb), " residual", A @ np.linalg.solve(A, bb) - bb)
print("  M2 planes at (1, 2): z1 = 6 - x - y =", 6 - 1 - 2, " z2 = 2x + y - 1 =", 2 + 2 - 1, " z3 = (5 - x + y)/2 =", (5 - 1 + 2) / 2)
xs, ys = np.array([1, 2, 3.]), np.array([2, 3, 6.])
Vn = np.vstack([np.ones(3), xs, xs ** 2]).T
print("  M3 V\\y =", np.linalg.solve(Vn, ys), " polyfit =", np.polyfit(xs, ys, 2))

# 학습자 검토 (2026-12-23)에서 더한 단계의 숫자 / numbers of the steps added in the learner review
import sympy as _sp
_x, _y, _z, _t = _sp.symbols("x y z t")
print("review: R2 + R1/2:", _sp.expand((3*_x - _y) + _sp.Rational(1, 2)*(_x + 2*_y)), "=", 5 + 2)
print("review: 3-plane line case, z = t:", _sp.solve([_x + _y - (6 - _t), 2*_x + _y - (1 + _t)], [_x, _y]))
print("review: E4 RREF:", _sp.Matrix([[1, 0, 0, -1, 300], [1, -1, 0, 0, 200], [0, 1, -1, 0, -150], [0, 0, 1, -1, 250]]).rref()[0].tolist())
print("review: E2(d) pairs proportional?", [(_sp.Matrix(a).cross(_sp.Matrix(b))).T.tolist() for a, b in [((1, 2, 1), (2, 5, 3)), ((1, 2, 1), (1, 3, 2)), ((2, 5, 3), (1, 3, 2))]])
