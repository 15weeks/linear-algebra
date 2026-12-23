# 6장 (dot product와 projection)의 예제 숫자를 모두 다시 계산한다 (page의 숫자는 여기서 나온다)
# Recompute every example number of chapter 6 (dot products and projections); the page's numbers come from here
# 실행 / run: python3 tools/ch06_numbers.py   (numpy, sympy, scipy)
import numpy as np
import sympy as sp

np.set_printoptions(precision=4, suppress=True)
V = lambda *a: sp.Matrix(a)


def show_angle(name, a, b):
    # dot, 길이, 각 / dot, lengths, angle
    d = a.dot(b); la, lb = sp.sqrt(a.dot(a)), sp.sqrt(b.dot(b)); c = sp.nsimplify(d / (la * lb))
    ang = sp.N(sp.acos(d / (la * lb)) * 180 / sp.pi, 6)
    print(f"  {name}: a.b = {d}, |a| = {la} = {sp.N(la, 5)}, |b| = {lb} = {sp.N(lb, 5)}, cos = {c} = {sp.N(c, 5)}, angle = {ang} deg")


def proj(name, a, b):
    # b를 a 위로 / project b onto a
    c = sp.nsimplify(a.dot(b) / a.dot(a)); p = c * a; e = b - p
    print(f"  {name}: a.b = {a.dot(b)}, a.a = {a.dot(a)}, c = {c}, p = {list(p)}, e = {list(e)}, a.e = {a.dot(e)}, |e| = {sp.sqrt(e.dot(e))} = {sp.N(sp.sqrt(e.dot(e)), 5)}, comp = {sp.nsimplify(a.dot(b) / sp.sqrt(a.dot(a)))} = {sp.N(a.dot(b) / sp.sqrt(a.dot(a)), 5)}")
    return c, p, e


print("§1 vector = 끝 - 시작 / end - start")
print("  P(1, 1) -> Q(4, 3):", list(V(4, 3) - V(1, 1)), "; P(-2, 0) -> Q(1, 2):", list(V(1, 2) - V(-2, 0)))

print("§2 길이 / length")
v = V(2, -1, 2); print("  |(2, -1, 2)| =", sp.sqrt(v.dot(v)), " unit =", list(v / sp.sqrt(v.dot(v))))
w = V(5, 0, 7) - V(1, -2, 3); print("  dist (1, -2, 3)-(5, 0, 7): walks", list(w), " =", sp.sqrt(w.dot(w)))
for u in [V(1, 1, 1, 1), V(1, 2, 2, 4)]:
    print("  |", list(u), "| =", sp.sqrt(u.dot(u)))

print("§3 dot product")
show_angle("a = (3, 1), b = (1, 2)", V(3, 1), V(1, 2))
a, b = V(3, 1), V(1, 2); c = b - a
print("  law of cosines: |b - a|^2 =", c.dot(c), " = |a|^2 + |b|^2 - 2 a.b =", a.dot(a) + b.dot(b) - 2 * a.dot(b))
show_angle("a = (1, 2, -1), b = (3, 0, 1)", V(1, 2, -1), V(3, 0, 1))

print("§4 각과 직교 / angle and orthogonality")
a, b = V(1, 2, 2), V(2, 1, -2)
print("  (1, 2, 2).(2, 1, -2) =", a.dot(b), " |a + b|^2 =", (a + b).dot(a + b), " |a|^2 + |b|^2 =", a.dot(a) + b.dot(b))
k = sp.symbols("k"); print("  (1, k, 3) perp (2, -1, 1): k =", sp.solve(2 - k + 3, k))

print("§5 projection")
proj("a = (3, 1), b = (1, 3)", V(3, 1), V(1, 3))
show_angle("a = (3, 1), b = (1, 3)", V(3, 1), V(1, 3))
proj("a = (1, 2, 2), b = (3, 0, 3)", V(1, 2, 2), V(3, 0, 3))
print("  candidate c = 1: |b - 1 a| =", sp.N(sp.sqrt((V(1, 3) - V(3, 1)).dot(V(1, 3) - V(3, 1))), 5), " vs best |e| =", sp.N(sp.sqrt(sp.Rational(32, 5)), 5))

print("§6 법선 / normals")
n, x0 = V(2, -1, 3), V(1, 2, 1); print("  plane n = (2, -1, 3) through (1, 2, 1): d =", n.dot(x0))
show_angle("normals (1, 1, 1), (2, 1, -1)", V(1, 1, 1), V(2, 1, -1))

print("§7 cross product")
a, b = V(2, 1, 0), V(0, 1, 2); cx = a.cross(b)
print("  (2, 1, 0) x (0, 1, 2) =", list(cx), " |.| =", sp.sqrt(cx.dot(cx)), "=", sp.N(sp.sqrt(cx.dot(cx)), 5), " triangle", sp.N(sp.sqrt(cx.dot(cx)) / 2, 5), " a.(axb) =", a.dot(cx), " b.(axb) =", b.dot(cx))
print("  b x a =", list(b.cross(a)))
P, Q_, R = V(1, 0, 0), V(0, 1, 0), V(0, 0, 1); print("  plane through e1, e2, e3: n =", list((Q_ - P).cross(R - P)), " d =", (Q_ - P).cross(R - P).dot(P))

print("§8 일과 거리 / work and distance")
F, d = V(6, 8), V(5, 0); print("  W = F.d =", F.dot(d), " |F| =", sp.sqrt(F.dot(F)), " angle =", sp.N(sp.atan2(8, 6) * 180 / sp.pi, 6))
F, d = V(10, 0), V(4, 3); print("  slope: W =", F.dot(d))
n, B, P0 = V(1, 2, 2), V(2, 4, 4), V(2, 0, 2)  # P0 = (6, 0, 0)도 같은 D / P0 = (6, 0, 0) gives the same D
w = B - P0; D = sp.Abs(n.dot(w)) / sp.sqrt(n.dot(n)); foot = B - (n.dot(w) / n.dot(n)) * n
print("  B = (2, 4, 4), plane x + 2y + 2z = 6, P0 = (2, 0, 2): w =", list(w), " n.w =", n.dot(w), " D =", D, " foot =", list(foot), " check", n.dot(foot), " |F - P0| =", sp.sqrt((foot - P0).dot(foot - P0)))
w6 = B - V(6, 0, 0); print("  with P0 = (6, 0, 0): w =", list(w6), " n.w =", n.dot(w6), " D =", sp.Abs(n.dot(w6)) / 3)
Z = P0 + (n.dot(w) / n.dot(n)) * n; print("  strip: P0 + proj_n w =", list(Z))

print("연습 문제 / problems")
show_angle("P1 u = (2, -1, 2), v = (1, 3, -1)", V(2, -1, 2), V(1, 3, -1))
u = V(3, -4); print("  P2 unit", list(u / sp.sqrt(u.dot(u))), " length 10:", list(10 * u / sp.sqrt(u.dot(u))))
print("  P3 (k, 2, 1).(3, k, -8) = 0: k =", sp.solve(3 * k + 2 * k - 8, k))
proj("P4 a = (1, 1, 0), b = (4, 1, 2)", V(1, 1, 0), V(4, 1, 2))
print("  P5 plane n = (1, 4, -2) through (2, -1, 3): d =", V(1, 4, -2).dot(V(2, -1, 3)))
cx = V(1, 0, 2).cross(V(0, 3, 1)); print("  P6 (1, 0, 2) x (0, 3, 1) =", list(cx), " area =", sp.sqrt(cx.dot(cx)), "=", sp.N(sp.sqrt(cx.dot(cx)), 5))
print("  P7 distance (1, 1, 1) to 2x - y + 2z = 9:", sp.Abs(2 - 1 + 2 - 9) / 3)

print("시험 대비 / exam-style")
A, B, C = V(1, 0, 1), V(3, 2, 1), V(1, 2, 3)
for nm, (p, q) in {"AB": (A, B), "AC": (A, C), "BC": (B, C)}.items():
    print(f"  E1 |{nm}| =", sp.sqrt((q - p).dot(q - p)))
show_angle("E1 angle at A", B - A, C - A)
cx = (B - A).cross(C - A); print("  E1 AB x AC =", list(cx), " area =", sp.sqrt(cx.dot(cx)) / 2, "=", sp.N(sp.sqrt(cx.dot(cx)) / 2, 5))
proj("E2 a = (1, 1, 1), b = (3, 4, 5)", V(1, 1, 1), V(3, 4, 5))
P, Q_, R = V(1, 0, 2), V(2, 1, 1), V(0, 2, 3); n = (Q_ - P).cross(R - P)
print("  E3 n =", list(n), " d =", n.dot(P), " check Q, R:", n.dot(Q_), n.dot(R), " dist from O:", sp.Abs(n.dot(P)) / sp.sqrt(n.dot(n)), "=", sp.N(sp.Abs(n.dot(P)) / sp.sqrt(n.dot(n)), 5))
show_angle("E3 normals (1, 0, 1), (0, 0, 1)", V(1, 0, 1), V(0, 0, 1))
F, d = V(2, -1, 3), V(4, 2, 2) - V(1, 1, 0)
print("  E4 d =", list(d), " W =", F.dot(d), " comp =", sp.nsimplify(F.dot(d) / sp.sqrt(d.dot(d))), "=", sp.N(F.dot(d) / sp.sqrt(d.dot(d)), 5))
show_angle("E4 F, d", F, d)
print("  E5 planes x - 2y + 2z = 3 and 2x - 4y + 4z = 18: distance =", sp.Abs(9 - 3) / 3, " closest point of the first to O:", list(sp.Rational(3, 9) * V(1, -2, 2)))
a, b = V(2, 0), V(1, 1)
print("  E6(d) proj_a b =", list((a.dot(b) / a.dot(a)) * a), " proj_b a =", list((a.dot(b) / b.dot(b)) * b))

print("MATLAB")
a, b = np.array([3, 1.]), np.array([1, 3.]); print("  M1 dot", a @ b, " norm", np.linalg.norm(a), " acosd", np.degrees(np.arccos(a @ b / np.linalg.norm(a) / np.linalg.norm(b))))
a, b = np.array([1, 2, 2.]), np.array([3, 0, 3.]); p = a @ b / (a @ a) * a; print("  M2 p", p, " e", b - p, " a.e", a @ (b - p))
P, Q_, R = np.array([1, 0, 2.]), np.array([2, 1, 1.]), np.array([0, 2, 3.]); n = np.cross(Q_ - P, R - P); print("  M3 n", n, " d", n @ P, " dist", abs(n @ P) / np.linalg.norm(n))

# 학습자 검토 (2차)에서 새로 쓴 수 / numbers added in the learner review
print("review")
a, b = np.array([3, 1.]), np.array([1, 3.])
print("  M1 theta2", np.degrees(np.arctan2(3, 1) - np.arctan2(1, 3)), " check", np.linalg.norm(a) * np.linalg.norm(b) * np.cos(np.arctan2(3, 1) - np.arctan2(1, 3)) - a @ b)
n, P0 = np.array([2, -1, 3.]), np.array([1, 2, 1.]); print("  d = n.P0", n @ P0)
n, B, P0 = np.array([1, 2, 2.]), np.array([2, 4, 4.]), np.array([2, 0, 2.]); w = B - P0
print("  P0 on plane", n @ P0, " w", w, " c = n.w/n.n", (n @ w) / (n @ n), " foot", B - (n @ w) / (n @ n) * n, " n.B - d", n @ B - 6)
F = np.array([6, 8.]); print("  cos alpha", F @ np.array([5, 0.]) / np.linalg.norm(F) / 5, " angle", np.degrees(np.arctan2(8, 6)))
a = np.array([2, 1, 0.]); k = 3.; bb = np.array([1, 3, 2.])
print("  rescale: p(a) == p(ka)", np.allclose((a @ bb) / (a @ a) * a, (k * a @ bb) / ((k * a) @ (k * a)) * (k * a)))
