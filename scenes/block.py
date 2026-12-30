"""The house across the street, for the film about people who make things: `near`, three windows with somebody at work in each, and `far`, the whole front with a window for everybody."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit
from story import *
NEAR, FAR = (560, 300), (480, 270)
COLS, ROWS, PX, PZ = 36, 17, 1.0, .94
def slab(m, q, name): return blocks(q, m, .012, name)

def near():
    r = random.Random(8); XS, W2, Z0, Z1 = (-2.02, 0, 2.02), .70, .72, 2.36; rows = (0, 2.86, -2.86)
    hole = lambda x, z, g=0: any(abs(x - c) < W2 + g and Z0 - g < z - d < Z1 + g for c in XS for d in rows)
    blocks(course(-4.6, 4.6, -.9, 4.6, 0, lambda x, z: hole(x, z, .13), seed=5), brick('2b1636', '57283c', '7c3b40', '2c2756'), .010, 'wall')
    blocks([cuboid((x, .16, 2), (.62, .1, 9)) for x in (-3.03, -1.01, 1.01, 3.03, -4.4, 4.4)] + [cuboid((0, .16, z + d), (12, .1, 1.24)) for d in rows for z in (.09,)] + [cuboid((0, .16, 2.61 + d), (12, .1, .3)) for d in rows], mortar(), .004, 'back')
    st, sh, ir = stone('6a6890', '9a98bc', '3a3560'), wood('123038', '1f5a5c', '4d9a8c', 'Z', wear=.7), iron(); n = 0
    for d in rows:
        for c in XS:
            blocks([cuboid((c, -.10, Z0 - .07 + d), (2 * W2 + .42, .34, .13)), cuboid((c, -.02, Z1 + .10 + d), (2 * W2 + .36, .22, .20)), cuboid((c, -.07, Z1 + .14 + d), (.24, .24, .30))] + [cuboid((c + s * (W2 + .06), .03, (Z0 + Z1) / 2 + d), (.12, .16, Z1 - Z0)) for s in (-1, 1)], st, .016, 'frame')
            for s in (-1, 1): # shutters, thrown open
                x = c + s * (W2 + .235); a = s * r.uniform(-.05, .28)
                box((.27, .05, Z1 - Z0 + .04), (x, -.09, (Z0 + Z1) / 2 + d), (0, 0, a), sh, .012); [box((.20, .03, .045), (x, -.125, Z0 + .13 + k * .125 + d), (.5, 0, a), sh, .006) for k in range(12)]
            slot(plane(2 * W2, Z1 - Z0, (c, .20, (Z0 + Z1) / 2 + d), (0, 0, 0), Mat('pane').color('6b6f9a').set(rough=.35).m), n); n += 1
    # what each of them works with stands on the sill
    dk, br = steel('20243e', '0d0f20', '7480b8', .35, .4), gold(); x, z = XS[0] + .33, Z0; had = set(bpy.data.objects)
    [pole((x + a, -.10 + b, z), (x, -.10, z + .34), .016, br, 8) for a, b in ((-.17, -.06), (.17, -.06), (.02, .1))]
    box((.40, .22, .28), (x, -.11, z + .49), (0, 0, -.25), dk, .03); box((.17, .16, .08), (x, -.11, z + .665), (0, 0, -.25), dk, .02); cyl(.115, .16, (x - .055, -.27, z + .48), (PI / 2, 0, -.25), dk, 32); torus(.108, .018, (x - .075, -.35, z + .48), (PI / 2, 0, -.25), br, 32); ball(.085, (x - .068, -.325, z + .48), (1, .35, 1), Mat('lens').color('2a6fa8').set(rough=.05, coat=1).m)
    glow(ball(.026, (x + .13, -.245, z + .58), mat=emit('ff3a2a', 14, 'rec'), seg=12), 'rec')
    x = XS[1] + .50 # a microphone on an arm
    cyl(.15, .04, (x + .10, -.12, z + .02), mat=dk); pole((x + .10, -.12, z), (x + .14, -.12, z + .46), .018, br, 10); pole((x + .14, -.12, z + .46), (x - .13, -.16, z + .57), .018, br, 10); ball(.036, (x + .14, -.12, z + .46), mat=br)
    lathe([(0, -.17), (.065, -.16), (.075, .02), (.10, .04), (.115, .12), (.10, .20), (.05, .25), (0, .26)], (x - .16, -.17, z + .50), (0, .35, 0), dk, 32); torus(.108, .014, (x - .147, -.17, z + .55), (0, .35, 0), br, 32); mesh = steel('a9b2d8', '4a5388', 'ffffff', .3, .5); lathe([(.10, .05), (.122, .12), (.106, .205), (.05, .258), (0, .265)], (x - .16, -.17, z + .50), (0, .35, 0), mesh, 14)
    for o in set(bpy.data.objects) - had: # bigger than life, so that they read from across the street
        px, py, pz = (XS[0] + .33 if o.location.x < -.9 else XS[1] + .50), -.12, z; o.location = (px + (o.location.x - px) * 1.38, py + (o.location.y - py) * 1.38, pz + (o.location.z - pz) * 1.38); o.scale = [q * 1.38 for q in o.scale]
    x = XS[2] + .34 # an easel, its canvas and a jar of brushes
    wd = wood('5a3418', 'a8692e', 'f0b060', 'Z', wear=.5); [pole((x + a, -.12, z), (x + a * .3, -.05, z + .92), .018, wd, 6) for a in (-.24, .24)]; box((.62, .07, .04), (x, -.15, z + .20), mat=wd); box((.56, .03, .56), (x, -.12, z + .50), (-.10, 0, 0), Mat('edge').color('b9b0a0').m, .006); slot(plane(.50, .50, (x, -.142, z + .50), (-.10, 0, 0), Mat('sheet').color('d8d0c0').set(rough=.9).m), 20)
    jx = XS[2] - .44; lathe([(.085, 0), (.095, .20), (.075, .20), (.07, .02)], (jx, -.14, z), mat=enamel('b8322a', '2a0d14', 'ff8a5a'), seg=24); [(pole((jx, -.14, z + .05), (jx + a, -.14, z + .40 + b), .011, wd, 6), ball(.027, (jx + a * 1.06, -.14, z + .43 + b), (1, 1, 1.7), Mat('tip' + c).color(c).set(rough=.4).m, seg=12)) for a, b, c in ((-.10, 0, 'ff4f9a'), (.0, .07, 'ffc81f'), (.11, .02, '22d8ff'))]
    tube([(3.35, -.10, -1), (3.33, -.10, 1.2), (3.36, -.10, 3), (3.34, -.10, 5)], .07, ir); [torus(.075, .018, (3.35, -.10, q), (0, 0, 0), ir) for q in (.3, 1.7, 3.1)]
    [tube([(-3.4 + k * .02, -.06, 4.6), (-3.2, -.10, 3.1 - k * .05), (-1, -.14, 2.98 - k * .06), (1.4, -.12, 2.99 - k * .04), (3.5, -.08, 3.2)], .012, ir) for k in range(2)]
    # moon from the left, a street lamp from below, and the rooms
    area('moon', '7f9cff', 330, (-6.5, -5.5, 6.5), (0, 0, 1.6), .8, .8); area('street', 'ff9a3c', 120, (3.5, -4.5, -2.5), (.6, 0, .8), 1.0, 1.0); area('amb', '6a5cc8', 150, (0, -8, 3), (0, 0, 1.6), 6, 4)
    for c in XS: area('win', 'ffb648', 26, (c, -.02, Z1 - .15), (c, -1.2, Z0 - .25), 1.1, .2, 170); area('win', 'ffb648', 16, (c, .12, (Z0 + Z1) / 2), (c, -2, 1.0), 1.2, 1.4, 170)
    camera((0, -9.2, 1.62), (0, 0, 1.55), 48)

def far():
    r = random.Random(3); X = lambda i: (i - (COLS - 1) / 2) * PX; Z = lambda j: (ROWS - 1 - j) * PZ + .9; top = Z(0) + .62; w, h = .72, .70; L = COLS / 2 * PX
    q = []
    for j in range(ROWS + 1): # courses of big stones between the rows
        z = Z(j) + PZ / 2 if j < ROWS else Z(ROWS - 1) - PZ / 2; x = -L - .3
        while x < L + .3: l = r.uniform(.5, 1.1); q.append(cuboid((x + l / 2, .1 + r.uniform(-.03, .01), z), (l - .03, .2, PZ - h - .02))); x += l
    for j in range(ROWS):
        for i in range(COLS + 1): q += [cuboid((X(i) - PX / 2, .1 + r.uniform(-.03, .012), Z(j) - h / 2 + h * (k + .5) / 3), (PX - w, .2, h / 3 - .02)) for k in range(3)]
    blocks(q, brick('241331', '4a2440', '6a3444', '2a2550'), .010, 'wall'); box((2 * L + 1, .1, ROWS * PZ + 1), (0, .45, Z(ROWS // 2)), mat=mortar(), bevel=0)
    st, ir = stone('55537c', '84829f', '2f2b52'), iron(); q = [cuboid((X(i), -.05, Z(j) - h / 2 - .045), (w + .10, .20, .07)) for i in range(COLS) for j in range(ROWS)] + [cuboid((X(i), -.02, Z(j) + h / 2 + .035), (w + .10, .12, .06)) for i in range(COLS) for j in range(ROWS)]
    q += [cuboid((-L + k * 6 * PX, -.03, Z(ROWS // 2)), (.22, .22, ROWS * PZ + .4)) for k in range(COLS // 6 + 1)] + [cuboid((0, -.12, top), (2 * L + .9, .5, .16)), cuboid((0, -.2, top + .14), (2 * L + 1.2, .7, .12))] + [cuboid((-L + .3 + k * .6, -.14, top - .16), (.16, .34, .20)) for k in range(int(2 * L / .6))]; slab(st, q, 'trim')
    for j in range(ROWS):
        for i in range(COLS):
            slot(plane(w, h, (X(i), .22, Z(j)), (0, 0, 0), Mat('pane').color('14162c').set(rough=.25).m if (i, j) == (0, 0) else bpy.data.materials['pane']), 0).pass_index = 200 + j * COLS + i
            t = r.random()
            if t < .06: box((.36, .26, .20), (X(i), -.16, Z(j) - h / 2 + .09), mat=steel('7683ad', '3a4170', 'dfe8f6', .30, .5), bevel=.02)
            elif t < .16: box((.46, .14, .10), (X(i), -.13, Z(j) - h / 2 + .03), mat=wood('5a1018', '971b22', 'ee6141'), bevel=.01); [ball(.075, (X(i) + a, -.14, Z(j) - h / 2 + .12 + .03 * r.random()), mat=Mat('leaf').color('2f7a4a').set(rough=.9).m, seg=8) for a in (-.15, 0, .15)]
    for cx in (-L + 3, L - 3): # fire stairs
        for j in range(1, ROWS - 1, 2):
            z = Z(j) - h / 2 - .12; box((3.2, .55, .04), (cx, -.32, z), mat=ir, bevel=0); [pole((cx + a, -.58, z), (cx + a, -.58, z + .36), .016, ir, 6) for a in (-1.6, -.8, 0, .8, 1.6)]; pole((cx - 1.6, -.58, z + .36), (cx + 1.6, -.58, z + .36), .02, ir, 6); s = 1 if j % 4 == 1 else -1; [pole((cx - s * 1.2, -.40 + e, z), (cx + s * .9, -.40 + e, z - 2 * PZ), .026, ir, 6) for e in (0, -.16)]
    # the roof: a tank, chimneys, and a frame that holds the sign
    for x in (-13.2, 12.6): [pole((x + a, .9 + b, top + .1), (x + a * .8, .9 + b, top + .85), .05, ir) for a in (-.55, .55) for b in (-.4, .4)]; cyl(.78, 1.05, (x, .9, top + 1.35), mat=wood('2c150d', '6a381d', 'a9713a', 'Z'), seg=20); lathe([(.86, 0), (0, .5)], (x, .9, top + 1.87), mat=ir, seg=20)
    [box((.55, .5, a), (x, .7, top + a / 2), mat=brick('241331', '4a2440', '6a3444', '2a2550')) for x, a in ((-9.6, .9), (-8.7, .6), (8.4, 1.1), (15.8, .8), (-16.4, .7))]
    [pole((x, .35, top), (x, .35, top + 3.1), .05, ir) for x in (-3.6, -1.2, 1.2, 3.6)]; [pole((-4, .35, top + z), (4, .35, top + z), .04, ir) for z in (.45, 2.9)]; [pole((x, .35, top + .4), (x + 2.4, .35, top + 2.9), .025, ir) for x in (-3.6, -1.2, 1.2)]
    area('moon', '7f9cff', 2300, (-22, -24, 30), (0, 0, 8), 3, 3); area('street', 'ff9a3c', 800, (6, -9, -4), (2, 0, 5), 4, 2); area('amb', '6a5cc8', 1900, (0, -30, 10), (0, 0, 8), 24, 14); area('sign', 'ffc21f', 420, (0, -.9, top + 1.6), (0, .2, top - 3), 6, 1.6, 170)
    [area('win', 'ffb648', 3.2, (X(i), .02, Z(j)), (X(i), -1, Z(j) - .5), .5, .5, 175) for i in range(COLS) for j in range(ROWS) if (i + j) % 2 == 0]
    camera((0, -60, 9.9), (0, 0, 9.9), 60 * 36 / 36.6)
if __name__ == '__main__':
    out, n, which = sys.argv[1], int(sys.argv[2]), sys.argv[3]; kit.W, kit.H = {'near': NEAR, 'far': FAR}[which]; reset(n); globals()[which](); bake(which, out)
