# 10장 (직교와 Gram–Schmidt)의 예제 숫자를 모두 다시 계산한다 (page의 숫자는 여기서 나온다)
# Recompute every example number of chapter 10 (orthogonality and Gram–Schmidt); the page's numbers come from here
# 실행 / run: python3 tools/ch10_numbers.py   (numpy, sympy, scipy)
import numpy as np
import sympy as sp

np.set_printoptions(precision=4, suppress=True)
M = sp.Matrix
R = sp.Rational


def proj(b, u):
    # u 방향 직선 위로 b의 그림자 / the shadow of b on the line of u
    return (b.dot(u) / u.dot(u)) * u


def gram_schmidt(vs):
    # 고전 Gram–Schmidt (정규화 전) / classical Gram–Schmidt (before normalising)
    us = []
    for v in vs:
        u = v - sum((proj(v, w) for w in us), sp.zeros(len(v), 1))
        us.append(sp.simplify(u))
    return us


def deg(cosv):
    return float(sp.acos(cosv) * 180 / sp.pi)


print("§1 Cauchy–Schwarz: u = (3, 1), v = (1, 2)")
u, v = M([3, 1]), M([1, 2])
print("  u·v =", u.dot(v), " |u| =", sp.sqrt(u.dot(u)), "=", float(sp.sqrt(10)), " |v| =", sp.sqrt(v.dot(v)), "=", float(sp.sqrt(5)))
print("  |u||v| =", sp.sqrt(50), "=", float(sp.sqrt(50)), " cos =", sp.nsimplify(5 / sp.sqrt(50)), "=", float(5 / sp.sqrt(50)), " angle =", deg(5 / sp.sqrt(50)), "deg")
print("  shadow of v on u:", proj(v, u).T, " length", float(5 / sp.sqrt(10)))
a4, b4 = M([1, 2, 2, 0]), M([2, 0, 1, 2])
print("  R^4: a·b =", a4.dot(b4), "|a| =", sp.sqrt(a4.dot(a4)), "|b| =", sp.sqrt(b4.dot(b4)), " angle =", round(deg(R(4, 9)), 2))

print("§2 직교 basis 좌표 / coordinates in an orthogonal basis")
u1, u2, b = M([2, 1]), M([-1, 2]), M([3, 4])
c1, c2 = b.dot(u1) / u1.dot(u1), b.dot(u2) / u2.dot(u2)
print("  u1·u2 =", u1.dot(u2), " c1 =", c1, " c2 =", c2, " check", (c1 * u1 + c2 * u2).T)
U = [M([1, 1, 1]), M([1, -1, 0]), M([1, 1, -2])]; x = M([3, 1, 2])
print("  R^3 basis dot products:", [U[i].dot(U[j]) for i in range(3) for j in range(i + 1, 3)])
cs = [x.dot(w) / w.dot(w) for w in U]; print("  x = (3, 1, 2): c =", cs, " check", sum((ci * w for ci, w in zip(cs, U)), sp.zeros(3, 1)).T)
# 기울어진 basis (비교용) / slanted basis (for comparison)
v2 = M([1, 2]); sh = proj(b, u1) + proj(b, v2); true = M.hstack(u1, v2).solve(b)
print("  slanted u1 = (2, 1), v2 = (1, 2): shadow sum", sh.T, "≠ b; true coordinates", true.T)

print("§3 평면 위로 projection / projection onto a plane")
w1, w2, b = M([1, 1, 0]), M([1, -1, 1]), M([3, 1, 4])
p1, p2 = proj(b, w1), proj(b, w2); p = p1 + p2; e = b - p
print("  w1·w2 =", w1.dot(w2), " p1 =", p1.T, " p2 =", p2.T, " p =", p.T, " e =", e.T)
print("  e·w1 =", e.dot(w1), " e·w2 =", e.dot(w2), " |e| =", sp.sqrt(e.dot(e)), "=", float(sp.sqrt(e.dot(e))))

print("§4 orthogonal complement")
n = w1.cross(w2); print("  n = w1 × w2 =", n.T, " W⊥ = Nul [w1; w2]:", M.vstack(w1.T, w2.T).nullspace()[0].T)
a = M([1, 2, 2]); pl = proj(b, a); el = b - pl
print("  W = span{(1, 2, 2)}: p =", pl.T, "=", [float(t) for t in pl], " e =", el.T, " e·a =", el.dot(a))
print("  W⊥ of the line: plane x + 2y + 2z = 0, basis", [t.T for t in M([[1, 2, 2]]).nullspace()])

print("§5 Gram–Schmidt v1 = (1, 1, 0), v2 = (1, 0, 1), v3 = (0, 1, 1)")
V = [M([1, 1, 0]), M([1, 0, 1]), M([0, 1, 1])]
us = gram_schmidt(V)
for i, w in enumerate(us):
    print(f"  u{i+1} =", w.T, " |u|^2 =", w.dot(w))
print("  v2·u1 =", V[1].dot(us[0]), " shadow", proj(V[1], us[0]).T)
print("  v3·u1 =", V[2].dot(us[0]), " v3·(1,-1,2) =", V[2].dot(M([1, -1, 2])), " shadows", proj(V[2], us[0]).T, proj(V[2], M([1, -1, 2])).T)
qs = [w / sp.sqrt(w.dot(w)) for w in us]
print("  q's:", [[float(t) for t in q] for q in qs])

print("§6 QR")
A = M.hstack(*V); Q = M.hstack(*qs); Rm = sp.simplify(Q.T * A)
print("  R = Q^T A =", Rm.tolist(), " floats", np.array(Rm.evalf(), float))
print("  Q R - A =", sp.simplify(Q * Rm - A).tolist())
a1, a2 = M([3, 4]), M([2, 1]); q1 = a1 / 5; r12 = q1.dot(a2); u2v = a2 - r12 * q1; r22 = sp.sqrt(u2v.dot(u2v)); q2 = u2v / r22
print("  2D: q1 =", q1.T, " r11 = 5, r12 =", r12, " r22 =", r22, " q2 =", q2.T, " QR =", (M.hstack(q1, q2) * M([[5, r12], [0, r22]])).tolist(), " det Q =", M.hstack(q1, q2).det())

print("§7 orthogonal matrix")
Qr = M([[R(3, 5), R(-4, 5)], [R(4, 5), R(3, 5)]]); xx = M([3, 4])
print("  Q^T Q =", (Qr.T * Qr).tolist(), " Qx =", (Qr * xx).T, " |Qx| =", sp.sqrt((Qr * xx).dot(Qr * xx)), " angle =", float(sp.atan2(R(4, 5), R(3, 5)) * 180 / sp.pi))
xa, ya = M([2, 1]), M([R(-1, 2), R(3, 2)])
print("  test vectors x·y =", xa.dot(ya), " Qx·Qy =", (Qr * xa).dot(Qr * ya))
Sh = M([[1, 1], [0, 1]]); print("  shear: |S x| for x = (2, 1):", sp.sqrt((Sh * xa).dot(Sh * xa)), "=", float(sp.sqrt((Sh * xa).dot(Sh * xa))), " vs |x| =", float(sp.sqrt(5)))

print("연습 문제 / problems")
print("  P1 angle in R^4: cos = 4/9 ->", round(deg(R(4, 9)), 2), "deg")
U = [M([1, 1, 1]), M([1, -1, 0]), M([1, 1, -2])]; x = M([4, 2, 0]); print("  P2 c =", [x.dot(w) / w.dot(w) for w in U])
bb, aa = M([1, 2, 3]), M([1, 1, 1]); pp = proj(bb, aa); print("  P3 p =", pp.T, " e =", (bb - pp).T, " |e| =", sp.sqrt((bb - pp).dot(bb - pp)))
w1, w2, bb = M([1, 0, 1]), M([1, 1, -1]), M([2, 3, 4]); pp = proj(bb, w1) + proj(bb, w2); ee = bb - pp
print("  P4 w1·w2 =", w1.dot(w2), " p =", pp.T, " e =", ee.T, " |e| =", sp.sqrt(ee.dot(ee)), "=", float(sp.sqrt(ee.dot(ee))), " checks", ee.dot(w1), ee.dot(w2))
print("  P5 W⊥ basis:", [t.T for t in M([[1, 2, -1]]).nullspace()])
us = gram_schmidt([M([1, 2, 2]), M([3, 3, 0])]); print("  P6 u's:", [t.T for t in us], " norms^2", [t.dot(t) for t in us])
Q7 = M([[1, 2, 2], [2, 1, -2], [2, -2, 1]]) / 3; print("  P7 Q^T Q =", (Q7.T * Q7).tolist(), " x = Q^T b =", (Q7.T * M([3, 0, 0])).T, " det", Q7.det())

print("시험 대비 / exam-style")
V4 = [M([1, 1, 1, 1]), M([1, 1, 0, 0]), M([1, 0, 0, 0])]; us = gram_schmidt(V4)
print("  E1 u's:", [t.T for t in us])
qs = [t / sp.sqrt(t.dot(t)) for t in us]; A4 = M.hstack(*V4); Q4 = M.hstack(*qs)
print("  E1 R =", sp.simplify(Q4.T * A4).tolist(), " check", sp.simplify(Q4 * (Q4.T * A4) - A4).tolist())
us = gram_schmidt([M([1, 1, 0]), M([1, 2, 1])]); bb = M([2, 0, 3]); pp = proj(bb, us[0]) + proj(bb, M([-1, 1, 2]))
print("  E2 u's:", [t.T for t in us], " p =", pp.T, " e =", (bb - pp).T, " dist =", sp.sqrt((bb - pp).dot(bb - pp)), "=", float(sp.sqrt((bb - pp).dot(bb - pp))))
print("  E2 normal n =", M([1, 1, 0]).cross(M([1, 2, 1])).T, " |b·n|/|n| =", sp.Abs(bb.dot(M([1, -1, 1]))) / sp.sqrt(3))
print("  E3 W⊥ basis:", [t.T for t in M([[1, 2, 0, 1], [0, 1, 1, -1]]).nullspace()], " RREF", M([[1, 2, 0, 1], [0, 1, 1, -1]]).rref()[0].tolist())
for xy in [(R(-4, 5), R(3, 5)), (R(4, 5), R(-3, 5))]:
    Qe = M([[R(3, 5), xy[0]], [R(4, 5), xy[1]]]); vv = M([1, 2])
    print("  E4 (x, y) =", xy, " Q^T Q =", (Qe.T * Qe).tolist(), " det =", Qe.det(), " Qv =", (Qe * vv).T, " |Qv|^2 =", (Qe * vv).dot(Qe * vv))
print("  E5 |u+v| =", sp.sqrt(9 + 16 + 12), "=", float(sp.sqrt(37)), " |u-v| =", sp.sqrt(9 + 16 - 12), "=", float(sp.sqrt(13)), " angle", deg(R(1, 2)))

print("MATLAB")
Vn = np.array([[1, 1, 0], [1, 0, 1], [0, 1, 1]], float).T
Qn = np.zeros((3, 3))
for j in range(3):
    w = Vn[:, j].copy()
    for i in range(j):
        w -= (Qn[:, i] @ Vn[:, j]) * Qn[:, i]
    Qn[:, j] = w / np.linalg.norm(w)
print("  M1 Q =\n", Qn, "\n  Q'Q - I max", np.abs(Qn.T @ Qn - np.eye(3)).max())
Qh, Rh = np.linalg.qr(Vn)
print("  M2 numpy qr (LAPACK, same family as MATLAB): Q =\n", Qh, "\n  R =\n", Rh)
Q2 = np.column_stack([np.array([1, 1, 0]) / np.sqrt(2), np.array([1, -1, 1]) / np.sqrt(3)]); P = Q2 @ Q2.T
print("  M3 P =\n", P, "\n  P b =", P @ np.array([3, 1, 4.]), " |P^2 - P| max", np.abs(P @ P - P).max(), " trace", np.trace(P))

# 학습자 검토 (2차)에서 새로 쓴 수 / numbers added in the learner review
print("review")
import sympy as sp
a, b = sp.Matrix([1, 1, 1, 1]), sp.Matrix([1, 2, 0, 2])
print("  P1 a·b", a.dot(b), " |a|", sp.sqrt(a.dot(a)), " |b|", sp.sqrt(b.dot(b)), " angle", float(sp.acos(sp.Rational(5, 6)) * 180 / sp.pi))
s1, s2 = sp.Matrix([2, 1]), sp.Matrix([1, 2]); bb = sp.Matrix([3, 4])
print("  slanted shadows", (bb.dot(s1) / s1.dot(s1)) * s1 + (bb.dot(s2) / s2.dot(s2)) * s2, " true coords", sp.Matrix([[2, 1], [1, 2]]).solve(bb).T)
Qr = sp.Matrix([[sp.Rational(3, 5), sp.Rational(-4, 5)], [sp.Rational(4, 5), sp.Rational(3, 5)]]); Qf = sp.Matrix([[sp.Rational(3, 5), sp.Rational(4, 5)], [sp.Rational(4, 5), sp.Rational(-3, 5)]])
print("  rotation inverse", Qr.inv().tolist(), " reflection inverse", Qf.inv().tolist(), " = Q:", Qf.inv() == Qf, " angle", float(sp.atan2(4, 3) * 180 / sp.pi))
Q2 = sp.Matrix.hstack(sp.Matrix([1, 1, 0]) / sp.sqrt(2), sp.Matrix([1, -1, 1]) / sp.sqrt(3)); print("  QQ^T b", list(sp.simplify(Q2 * Q2.T * sp.Matrix([3, 1, 4]))))
