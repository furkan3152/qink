"""The other thing that is being built tonight: a quantum computer, hanging in a cold room with nobody in it."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from story import *

def build():
    r = random.Random(12); X, Y = .55, .15; g1 = gold('e0a01c', '6a3c06'); g2 = gold('ffc83a', '8a5206', .22); cop = gold('d9702a', '4a1c0a', .30); st = steel('4a5588', '191c3a', 'b4c4f0', .32, .6); dk = steel('222848', '0d0f22', '5a6aa8', .45, .4)
    # the room: a raised floor of steel tiles, a wall of panels, a hatch
    blocks([cuboid((-4.6 + i * .62, -3.2 + j * .62, -.03), (.60, .60, .06)) for i in range(16) for j in range(9)], steel('2a3158', '12152c', '7686c4', .24, .5), .010, 'tiles'); BK = 2.3
    blocks([cuboid((-5 + i * .92, BK + .05, .52 + j * 1.04), (.90, .10, 1.02)) for i in range(12) for j in range(4)], steel('2c3462', '14172f', '6f80c4', .5, .35), .02, 'panels')
    studs([((-5 + i * .92 + s * .38, BK - .005, .52 + j * 1.04 + q * .43), (0, -1, 0)) for i in range(12) for j in range(4) for s in (-1, 1) for q in (-1, 1)], .022, st, .014)
    # the frame that carries it
    for s in (-1, 1): box((.16, .20, 4.4), (X + s * 1.62, Y + .5, 2.1), mat=dk, bevel=.02); box((.34, .40, .10), (X + s * 1.62, Y + .5, .05), mat=st); studs([((X + s * 1.62, Y + .39, .3 + i * .32), (0, -1, 0)) for i in range(12)], .024, st, .018)
    box((3.6, .24, .22), (X, Y + .5, 3.62), mat=dk, bevel=.02)
    # seven plates, each smaller, held apart by rods, with coils and looms of wire between them
    zs = [3.30, 2.78, 2.30, 1.86, 1.46, 1.12]; rs = [1.18, 1.02, .88, .74, .60, .46]
    for k, (z, R) in enumerate(zip(zs, rs)):
        lathe([(0, -.035), (R - .02, -.035), (R, -.018), (R, .018), (R - .02, .035), (0, .035)], (X, Y, z), mat=g2 if k % 2 else g1, seg=80); studs([((X + (R - .055) * math.cos(TAU * i / 28), Y + (R - .055) * math.sin(TAU * i / 28), z - .035), (0, 0, -1)) for i in range(28)], .016, st, .012)
        torus(R + .004, .013, (X, Y, z), mat=cop, seg=80)
    for k in range(5):
        z0, z1, R = zs[k + 1], zs[k], rs[k + 1]
        for i in range(8): a = TAU * (i + .5) / 8 + k * .2; pole((X + (R - .10) * math.cos(a), Y + (R - .10) * math.sin(a), z0), (X + (R - .10) * math.cos(a), Y + (R - .10) * math.sin(a), z1), .018, g2, 12)
        n = 22 - k * 2
        for i in range(n): # each wire makes one loop on its way down
            a = TAU * i / n; q = R * .72; p = []; h = z1 - z0
            for t in [m / 18 for m in range(19)]:
                w = max(0, 1 - abs(t - .5) / .24); al = t * TAU * 1.0; bulge = .055 * math.sin(max(0, min(1, (t - .26) / .48)) * TAU) if w > 0 else 0; p.append((X + (q + .06 * w) * math.cos(a + bulge / q), Y + (q + .06 * w) * math.sin(a + bulge / q), z1 - h * t + .035 * math.sin(max(0, min(1, (t - .26) / .48)) * TAU)))
            tube(p, .0085, cop if i % 3 else g2, res=3)
        cyl(.17 - k * .015, h * .72, (X, Y, (z0 + z1) / 2), mat=st if k % 2 else g1, seg=36, bevel=.02); torus(.185 - k * .015, .018, (X, Y, (z0 + z1) / 2), mat=g2, seg=40)
    # the thing at the bottom, where the counting happens. One screw is still missing and the cover lies on the floor
    lathe([(0, .34), (.15, .34), (.16, .32), (.16, .02), (.14, 0), (0, 0)], (X, Y, .74), mat=g1, seg=48); [torus(.162, .012, (X, Y, .74 + h), mat=g2, seg=48) for h in (.08, .17, .26)]
    core = box((.12, .02, .12), (X, Y - .165, .90), mat=emit('7df0ff', 16, 'core'), bevel=0); glow(core, 'core'); point('core', '5fe6ff', 26, (X, Y - .42, .84), .06); haze('core', '5fdcff', 5, (X, Y - .3, .88), (1.3, 1.3), .02)
    lathe([(.52, 0), (.54, .02), (.54, .74), (.52, .78), (.50, .74), (.50, .02)], (X + 2.35, -.2, .02), mat=st, seg=64); torus(.54, .02, (X + 2.35, -.2, .16), mat=g2); torus(.54, .02, (X + 2.35, -.2, .62), mat=g2)
    # fat hoses from the ceiling
    for s, y in ((-1, .5), (1, .3), (-1, -.1)): tube([(X + s * .5, Y + y, 3.34), (X + s * .55, Y + y, 3.7), (X + s * (1.1 + y * .4), Y + y + .3, 4.2), (X + s * 2.0, BK - .2, 4.5)], .075, dk)
    # racks on the left with rows of lights, half of them in one group and half in the other so that they can blink
    rk = steel('1a1f3c', '0b0d1c', '5262a0', .4, .4)
    for q, (x, y, a) in enumerate(((-2.75, 1.35, .22), (-1.72, 1.72, .12), (3.55, 1.5, -.30))):
        c, s = math.cos(a), math.sin(a); P = lambda u, v, z: (x + u * c - v * s, y + u * s + v * c, z)
        box((.94, .8, 2.5), P(0, 0, 1.25), (0, 0, a), rk, .02)
        for i in range(12):
            z = .28 + i * .19; box((.82, .03, .155), P(0, -.405, z), (0, 0, a), st if i % 4 == 2 else dk, .008)
            for j in range(9):
                if r.random() < .62: w = r.random() < .5; glow(box((.026, .012, .026), P(-.34 + j * .062, -.427, z + (.03 if j % 2 else -.02)), (0, 0, a), emit('ffb52e' if r.random() < .3 else '46e6ff', 15, 'led'), 0), 'ledA' if w else 'ledB')
            if i % 3 == 0: tube([P(.30, -.42, z), P(.42, -.55, z - .1), P(.46, -.50, z - .5)], .012, cop, res=3)
        area('ledA', '46e6ff', 5, P(0, -.55, 1.3), P(0, -2, .6), .7, 1.8); area('ledB', '46c6ff', 5, P(0, -.55, 1.1), P(0, -2, .2), .7, 1.8)
    # a bench with the locks it has not opened yet
    box((1.5, .62, .06), (-1.55, -.95, .74), mat=st, bevel=.012); [box((.06, .06, .72), (-1.55 + a * .68, -.95 + b * .24, .36), mat=dk) for a in (-1, 1) for b in (-1, 1)]
    for i, x in enumerate((-2.08, -1.72, -1.36, -1.0)):
        h = .20 + .02 * (i % 2); m = brass() if i % 2 else st; box((.23, .13, h), (x, -.98, .77 + h / 2), (0, 0, r.uniform(-.2, .2)), m, .025); torus(.075, .018, (x, -.98, .77 + h + .01), (PI / 2, 0, 0), st, 28, arc=.5); glow(box((.022, .01, .06), (x, -1.052, .77 + h * .45), mat=emit('46e6ff', 7, 'hole'), bevel=0), 'core')
    # cables on the floor
    for i in range(6): y = -.5 - i * .13; tube([(-2.6 + i * .1, .9, .03), (-1.7, .3 - i * .2, .03), (-.3, y - .5, .03), (X + .2 + i * .05, y + .2, .03), (X + 1.4, .8, .03)], .022, dk if i % 2 else cop)
    puddle(blob((-.2, -2.1), 1.3, .28, 5)); puddle(blob((2.3, -1.7), .8, .2, 9))
    # one warm lamp above it, and everything else is cold
    area('gold', 'ffb04a', 230, (X - 1.5, -2.6, 3.7), (X, Y, 2.0), .8, .8, 90); area('gold', 'ff8a2a', 60, (X + 1.3, -1.8, .7), (X, Y, 1.9), .5, .5, 110); spot('gold', 'ffd08a', 260, (X, Y + .2, 4.4), (X, Y, 0), 50, .8, .12)
    area('cold', '5f86ff', 300, (4.6, 1.2, 3.6), (X, Y, 1.6), .9, 1.4, 100); area('cold', '6f8cff', 200, (-4.3, -1.0, 3.8), (-1.2, .8, .6), 1.2, 1.2, 110); area('cold', '5a62d6', 110, (0, -6, 4.0), (.2, .6, 1.2), 4, 3)
    camera((-.25, -7.5, .98), (.10, 0, 1.80), 33)
if __name__ == '__main__': a = sys.argv; reset(int(a[2])); build(); bake('machine', a[1])
