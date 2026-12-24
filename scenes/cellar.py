"""The cellar: a round vault door in old brick. Light leaks through the mark cut into it. build(door) swings it open, 0 shut to 1 wide."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
HERE = os.path.dirname(os.path.abspath(__file__))
PI, TAU = math.pi, 2 * math.pi
DX, DZ, FACE = -.25, 1.20, .80     # door centre and the plane its flange rests on
HX, HY = -1.22, -.10               # hinge pin, measured from the door centre
SWING = math.radians(105)

# ---------------------------------------------------------------- shapes
def rawmesh(v, f, mat, name, loc=(0, 0, 0), bevel=0, smooth=False, split=38):
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); me.update(); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); o.location = loc
    if mat: me.materials.append(mat)
    if smooth:
        for p in me.polygons: p.use_smooth = True
        o.modifiers.new('e', 'EDGE_SPLIT').split_angle = math.radians(split)
    if bevel: b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 2
    return o
def cuboid(c, s, r=(0, 0, 0)):
    m = Euler(r).to_matrix(); return [tuple(Vector(c) + m @ Vector((x * s[0] / 2, y * s[1] / 2, z * s[2] / 2))) for z in (-1, 1) for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
def blocks(parts, mat, bevel=.01, name='blocks'):
    """Many loose blocks in one mesh; the material can tell them apart by island."""
    v, f = [], []
    for p in parts:
        k = len(v); v += p; f += [tuple(k + i for i in q) for q in ((0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7))]
    return rawmesh(v, f, mat, name, bevel=bevel)
def cutplate(loops, depth, mat, loc=(0, 0, 0), bevel=0, fill='BOTH', name='plate'):
    """A flat plate standing in xz, thickness along y. The first loop is the outline, the others are holes."""
    c = bpy.data.curves.new(name, 'CURVE'); c.dimensions = '2D'; c.fill_mode = fill; c.extrude = max(depth / 2 - bevel, 0); c.bevel_depth = bevel; c.bevel_resolution = 1; c.offset = -bevel
    for l in loops:
        s = c.splines.new('POLY'); s.points.add(len(l) - 1); s.use_cyclic_u = True
        for p, q in zip(s.points, l): p.co = (q[0], q[1], 0, 1)
    if mat: c.materials.append(mat)
    o = bpy.data.objects.new(name, c); bpy.context.collection.objects.link(o); o.location = loc; o.rotation_euler = (PI / 2, 0, 0); return o
def turn(profile, mat, loc=(0, 0, 0), seg=96, closed=True, name='turn', split=30):
    """profile: [(radius, y)...] turned around the y axis. Closed profiles make rings, open ones shells."""
    n = len(profile); v = [(r * math.cos(TAU * i / seg), y, r * math.sin(TAU * i / seg)) for r, y in profile for i in range(seg)]
    f = [(j * seg + i, j * seg + (i + 1) % seg, ((j + 1) % n) * seg + (i + 1) % seg, ((j + 1) % n) * seg + i) for j in range(n if closed else n - 1) for i in range(seg)]
    return rawmesh(v, f, mat, name, loc, smooth=True, split=split)
def studs(pts, r, mat, h=None, seg=10, name='studs'):
    """Rivet heads and bolt domes. pts: [(position, outward direction)...]"""
    v, f = [], []; h = h or r * .7; prof = [(1.0, 0), (.95, .55), (.62, .9), (0, 1.0)] if seg > 6 else [(1.0, 0), (1.0, .8), (.8, 1.0), (0, 1.0)]
    for p, d in pts:
        q = Vector(d).to_track_quat('Z', 'Y'); k = len(v)
        for a, b in prof: v += [tuple(Vector(p) + q @ Vector((r * a * math.cos(TAU * i / seg), r * a * math.sin(TAU * i / seg), h * b))) for i in range(seg)]
        f += [(k + j * seg + i, k + j * seg + (i + 1) % seg, k + (j + 1) * seg + (i + 1) % seg, k + (j + 1) * seg + i) for j in range(3) for i in range(seg)]
    return rawmesh(v, f, mat, name, smooth=True, split=50 if seg > 6 else 20)
def around(r, n, y, off=0, d=(0, -1, 0), c=(0, 0)): return [((c[0] + r * math.cos(TAU * (i + off) / n), y, c[1] + r * math.sin(TAU * (i + off) / n)), d) for i in range(n)]
def on(e, *obs):
    for o in obs: o.parent = e
    return obs[0]
def chain(a, b, mat, r=.034, t=.0095, sag=0):
    a, b = Vector(a), Vector(b); n = max(2, int((b - a).length * (1 + sag) / (r * 1.75))); out = []
    P = lambda k: a.lerp(b, k) - Vector((0, 0, sag * 4 * k * (1 - k)))
    for i in range(n):
        p, q = P(i / n), P((i + 1) / n); o = torus(r, t, (p + q) / 2, mat=mat, seg=14, name='link'); o.scale = (1.0, .62, 1); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = (q - p).to_track_quat('X', 'Z') @ Euler((PI / 2 * (i % 2) + .3, 0, 0)).to_quaternion(); out.append(o)
    return out
def handwheel(loc, R, mat, rot=(0, 0, 0), spokes=5, t=.018):
    e = bpy.data.objects.new('valve', None); bpy.context.collection.objects.link(e); e.location = loc; e.rotation_euler = rot
    on(e, torus(R, t, (0, 0, 0), (PI / 2, 0, 0), mat, 32), cyl(t * 2.2, t * 5, (0, 0, 0), (PI / 2, 0, 0), mat, 12), cyl(t, R * 1.1, (0, R * .5, 0), (PI / 2, 0, 0), iron(), 10))
    for i in range(spokes): a = TAU * i / spokes + .3; on(e, tube([(0, 0, 0), (R * math.cos(a), 0, R * math.sin(a))], t * .7, mat))
    return e

def haze(group, col, strength, loc, size, peak=.05, rot=(0, 0, 0), beam=False):
    """Lit dust: a card with a soft edge that only the camera sees. It stays out of depth, normal and index."""
    m = Mat('haze'); g = m.n.new('ShaderNodeTexGradient'); mp = m.n.new('ShaderNodeMapping'); m.link(m.tc.outputs['UV'], mp.inputs[0]); mp.inputs['Location'].default_value = (-1, -1, 0); mp.inputs['Scale'].default_value = (2, 2, 1)
    if beam:
        q = m.n.new('ShaderNodeSeparateXYZ'); m.link(mp.outputs[0], q.inputs[0]); x = m.math('SUBTRACT', 1.0, m.math('ABSOLUTE', q.outputs[0])); f = m.math('MULTIPLY', m.math('POWER', x, 1.5), m.math('MULTIPLY', m.math('ADD', q.outputs[1], 1.0), .5))
    else: g.gradient_type = 'SPHERICAL'; m.link(mp.outputs[0], g.inputs[0]); f = m.math('POWER', g.outputs[1], 1.7)
    f = m.math('MULTIPLY', f, m.math('ADD', .55, m.math('MULTIPLY', m.noise(m.mapping((1, 1, 1)), 2.2, 4, .6), .9))); m.color((0, 0, 0, 1)).set(rough=1, spec=0, alpha=m.math('MULTIPLY', f, peak)); m.b.inputs['Emission Color'].default_value = hx(col); m.b.inputs['Emission Strength'].default_value = strength
    o = plane(size[0], size[1], loc, rot, m.m, 'haze'); o.visible_shadow = o.visible_diffuse = o.visible_glossy = False; return glow(o, group)

# ---------------------------------------------------------------- the mark
def slit(g=0.0):
    """Outline of the tapered slit, grown by g."""
    top, bot, n = .50, -.15, 26; L, Rr = [], []
    for i in range(n + 1):
        k = i / n; z = top + (bot - top) * k; w = .125 * min(1, math.sqrt(max(0, 1 - (1 - min(k / .16, 1)) ** 2))) * (1 - .74 * max(0, k - .10) / .90)
        if k > .95: w *= math.sqrt(max(0, 1 - ((k - .95) / .05) ** 2)) * .9 + .1
        L.append((-w - g, z + g * (1 - 2 * k))); Rr.append((w + g, z + g * (1 - 2 * k)))
    return L + Rr[::-1]
def drop(g=0.0): return [((.105 + g) * math.cos(a) * (1 - .10 * max(0, math.sin(a))), -.345 + (.105 + g) * math.sin(a) * (1.18 if math.sin(a) > 0 else 1)) for a in [TAU * i / 30 for i in range(30)]]
def disc(r, n=96, c=(0, 0)): return [(c[0] + r * math.cos(TAU * i / n), c[1] + r * math.sin(TAU * i / n)) for i in range(n)]

# ---------------------------------------------------------------- materials
def island(m): return m.n.new('ShaderNodeNewGeometry').outputs['Random Per Island']
def height(m):
    s = m.n.new('ShaderNodeSeparateXYZ'); m.link(m.n.new('ShaderNodeNewGeometry').outputs['Position'], s.inputs[0]); return s.outputs[2]
@once
def brick(a='3a1420', b='6a3020', c='8a4a34', d='3a2a58', damp=1.0):
    m = Mat('brick'); v = m.mapping((1, 1, 1)); n = m.noise(v, 3, 7, .65); f = m.noise(v, 26, 5, .7)
    k = m.ramp(island(m), [(0, a), (.30, b), (.58, '4a1f2c'), (.80, c), (1, d)]); k = m.mix(k, '1d1230', m.math('MULTIPLY', n, .75)); k = m.mix(k, '0d0b18', m.math('MULTIPLY', m.math('GREATER_THAN', f, .60), .5))
    k = m.edge(k, 'bb7d4d', .28, .012); h = m.math('ADD', height(m), m.math('MULTIPLY', n, -1.3)); wet = m.ramp(h, [(.0, (1, 1, 1, 1)), (.45, (0, 0, 0, 1))])
    k = m.mix(k, '12303f', m.math('MULTIPLY', wet, .6 * damp)); k = m.dirt(k, amount=.7, dist=.16); m.color(k).set(rough=m.mix((.92,) * 3 + (1,), (.35,) * 3 + (1,), wet), spec=.3).bump(f, .45, .015); return m.m
@once
def mortar(): m = Mat('mortar'); v = m.mapping((1, 1, 1)); m.color(m.mix('1c1630', '3a3350', m.noise(v, 9, 6, .7))).set(rough=.98, spec=.1); return m.m
@once
def stone(a='4a4866', b='6b6684', c='2f2a4c', rough=.8, wear=.4):
    m = Mat('stone'); v = m.mapping((1, 1, 1)); n = m.noise(v, 2.4, 8, .68); f = m.noise(v, 18, 6, .72)
    k = m.mix(a, c, m.math('MULTIPLY', island(m), .8)); k = m.mix(k, b, m.math('MULTIPLY', n, .6)); k = m.mix(k, '161228', m.math('MULTIPLY', m.math('GREATER_THAN', f, .57), .45)); k = m.edge(k, 'a9a6b0', wear, .02); k = m.dirt(k, amount=.8, dist=.2)
    m.color(k).set(rough=rough, spec=.3).bump(m.math('ADD', m.math('MULTIPLY', n, .7), m.math('MULTIPLY', f, .4)), .6, .03); return m.m
@once
def flags():
    """Wet flagstones: matt where they dried, glossy where water stands."""
    m = Mat('flags'); v = m.mapping((1, 1, 1)); n = m.noise(v, 1.5, 7, .62); f = m.noise(v, 17, 6, .7)
    k = m.mix('363253', '4c4668', island(m)); k = m.mix(k, '1a1530', m.math('MULTIPLY', n, .8)); k = m.mix(k, '0d0b18', m.math('MULTIPLY', m.math('GREATER_THAN', f, .60), .4)); k = m.edge(k, '7f7c8a', .3, .015); k = m.dirt(k, amount=.7, dist=.12)
    m.color(k).set(rough=m.ramp(n, [(.38, (.16,) * 3 + (1,)), (.62, (.55,) * 3 + (1,))]), spec=.5).bump(m.math('ADD', m.math('MULTIPLY', n, .8), m.math('MULTIPLY', f, .3)), .35, .025); return m.m
@once
def steel(base='5a648c', dark='262a4a', light='c9d3e6', rough=.38, metallic=.45):
    """Tinted steel. Kept half metallic so it still takes light in a dark room."""
    m = Mat('steel'); v = m.mapping((1, 1, 1)); a = m.noise(v, 3.1, 8, .7); b = m.noise(v, 30, 4, .7); k = m.mix(base, dark, m.math('MULTIPLY', a, .8)); k = m.mix(k, '4a2a22', m.math('MULTIPLY', m.math('GREATER_THAN', m.noise(v, 6, 8, .75), .64), .55))
    k = m.edge(k, light, .75, .012); k = m.dirt(k, amount=.95, dist=.10); m.color(k).set(rough=m.math('ADD', rough - .12, m.math('MULTIPLY', a, .3)), metal=metallic).bump(b, .10, .008); return m.m
@once
def gold(base='c98f16', dark='5a3606', rough=.30, metallic=.55):
    m = Mat('gold'); v = m.mapping((1, 1, 1)); a = m.noise(v, 5, 7, .7); k = m.mix(base, dark, m.math('MULTIPLY', a, .75)); k = m.edge(k, 'ffe56b', .8, .012); k = m.dirt(k, '2a1a04', .9, .08); m.color(k).set(rough=m.math('ADD', rough - .1, m.math('MULTIPLY', a, .3)), metal=metallic); return m.m
@once
def deposit():
    m = Mat('deposit'); v = m.mapping((1, 1, 1)); k = m.ramp(island(m), [(0, 'a87c08'), (.45, 'c99c0e'), (.8, 'dcb012'), (1, '8f6806')]); k = m.mix(k, '4f3205', m.math('MULTIPLY', m.noise(v, 5, 3, .5), .32)); k = m.edge(k, 'ffe56b', .7, .012); k = m.dirt(k, '2a1a04', 1.0, .07)
    m.color(k).set(rough=.32, metal=.45); return m.m

# ---------------------------------------------------------------- room
def shell():
    rnd = random.Random(11); W1, W2 = .30, .90; arches = [(DX, 1.85, 1.45, 1.08), (3.50, 1.35, 1.30, 1.05), (-4.30, 1.35, 1.30, 1.05)]
    def inside(x, z, g=0): return any(abs(x - c) < a + g and (z < s or ((x - c) / (a + g)) ** 2 + ((z - s) / (b + g)) ** 2 < 1) for c, a, s, b in arches)
    outline = lambda c, a, s, b: [(c + a, -.2)] + [(c + a * math.cos(t), s + b * math.sin(t)) for t in [PI * i / 40 for i in range(41)]] + [(c - a, -.2)]
    cutplate([[(-6, -.3), (6, -.3), (6, 3.6), (-6, 3.6)]] + [outline(*a) for a in arches], W2 - W1 - .04, mortar(), (0, (W1 + W2) / 2 + .02, 0), name='arcade')
    def course(x0, x1, z0, z1, y, skip, bw=.255, bh=.088, d=.09, seed=1):
        r = random.Random(seed); out = []; z = z0; k = 0
        while z < z1:
            x = x0 - (bw / 2 if k % 2 else 0)
            while x < x1:
                l = bw * r.uniform(.92, 1.04)
                if not skip(x + l / 2, z + bh / 2) and r.random() > .012: out.append(cuboid((x + l / 2, y + d / 2 - .012 + r.uniform(-.012, .010), z + bh / 2), (l - .016, d, bh - .015), (r.uniform(-.02, .02), r.uniform(-.012, .012), r.uniform(-.02, .02))))
                x += l
            z += bh; k += 1
        return out
    blocks(course(-4.8, 4.8, 0, 3.1, W1, lambda x, z: inside(x, z, .23), seed=2), brick(), .009, 'wall')
    # voussoirs and reveals of the arches
    vs = []
    for c, a, s, b in arches:
        n = int(PI * (a + b) / 2 / .098)
        for i in range(n):
            t0, t1 = PI * (i + .07) / n, PI * (i + .93) / n; split = [(W1 - .035, W1 + .24), (W1 + .255, W2)] if i % 2 else [(W1 - .035, W1 + .11), (W1 + .125, W1 + .39), (W1 + .405, W2)]; j = rnd.uniform(-.008, .008)
            for y0, y1 in split: P = lambda t, g: (c + (a + g + j) * math.cos(t), s + (b + g + j) * math.sin(t)); q = [P(t0, 0), P(t0, .235), P(t1, .235), P(t1, 0)]; vs.append([(q[m][0], y, q[m][1]) for y in (y0, y1) for m in (0, 1, 2, 3)])
        z = 0; k = 0
        while z < s - .02:
            for sd in (-1, 1):
                w = .235 if k % 2 else .13
                for y0, y1 in ([(W1 - .035, W1 + .24), (W1 + .255, W2)] if k % 2 else [(W1 - .035, W1 + .11), (W1 + .125, W1 + .39), (W1 + .405, W2)]): vs.append(cuboid((c + sd * (a + w / 2 + rnd.uniform(-.006, .006)), (y0 + y1) / 2, z + .044), (w, y1 - y0, .073)))
                if not k % 2: vs.append(cuboid((c + sd * (a + .185), W1 + .02, z + .044), (.09, .1, .073)))
            z += .088; k += 1
    blocks(vs, brick('4a1f2c', '7a3a28', '9a5a3a', '4a2f60', .8), .010, 'voussoirs')
    # back wall inside the niches, stone ring around the door
    back = lambda x, z: math.hypot(x - DX, z - DZ) < 1.46 or not inside(x, z, .1)
    cutplate([[(-6, -.3), (6, -.3), (6, 3.6), (-6, 3.6)], disc(1.18, c=(DX, DZ))], .10, mortar(), (0, W2 + .075, 0), name='back'); blocks(course(-4.8, 4.8, 0, 2.7, W2, back, seed=5), brick('2c1020', '4a2030', '5c3030', '2f2554', 1.0), .009, 'backwall')
    ring = []; n = 22
    for i in range(n):
        t0, t1 = TAU * (i + .5 + .03) / n, TAU * (i + 1.5 - .03) / n; o = 1.56 if i % 2 else 1.50; y0 = W2 - .11 + rnd.uniform(-.012, .012); q = [(1.215, t0), (o, t0), (o, t1), (1.215, t1)]
        ring.append([(DX + r * math.cos(t), y, DZ + r * math.sin(t)) for y in (y0, W2 + .1) for r, t in q])
    ring = [b for b in ring if max(p[2] for p in b) > .02]; blocks(ring, stone('75665f', 'a8937a', '4a3c50', wear=.5), .022, 'ring')
    # ribs that spring from the piers towards the viewer
    for x in (-2.55, 1.87):
        rb = []; n = 17
        for i in range(n):
            P = lambda t, g: (W1 - 2.1 * (1 - math.cos(t)) - g * math.cos(t) * .9, 1.92 + (1.25) * math.sin(t) - g * math.sin(t)); t0, t1 = PI / 2 * (i + .06) / n, PI / 2 * (i + .94) / n; q = [P(t0, .22), P(t0, 0), P(t1, 0), P(t1, .22)]; rb.append([(x + s, *q[m]) for s in (-.16, .16) for m in range(4)])
        blocks(rb, brick('4a1f2c', '7a3a28', '9a5a3a', '4a2f60', .8), .010, 'rib'); blocks([cuboid((x, W1 - .10, 1.86), (.44, .30, .10)), cuboid((x, W1 - .06, 1.77), (.36, .22, .09)), cuboid((x, W1 - .03, 1.69), (.28, .15, .08))], stone(), .02, 'corbel')
    # floor
    fl = []; y = -3.4; r = random.Random(4)
    while y < 1.0:
        d = r.uniform(.42, .60); x = -5 - r.uniform(0, .5)
        while x < 5: l = r.uniform(.5, .95); fl.append(cuboid((x + l / 2, y + d / 2, -.05 + r.uniform(-.006, .006)), (l - .022, d - .022, .1), (r.uniform(-.006, .006), r.uniform(-.006, .006), 0))); x += l
        y += d
    blocks(fl, flags(), .014, 'floor'); box((12, 8, .05), (0, -1, -.09), mat=mortar(), bevel=0)

def puddle(pts, z=.009):
    """Standing ink with a soft edge; the site makes it ripple."""
    n = len(pts); c = (sum(p[0] for p in pts) / n, sum(p[1] for p in pts) / n); m = Mat('wet'); v = m.mapping((1, 1, 1)); m.color('0d0b18').set(rough=.05, coat=1.0, spec=.9, ior=2.1).bump(m.noise(v, 7, 2, .5), .06, .02)
    e = [(c[0] + (x - c[0]) * k, c[1] + (y - c[1]) * k, h) for k, h in ((1, .001), (.985, z * .75), (.94, z)) for x, y in pts]; f = [tuple(range(2 * n, 3 * n))] + [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(2) for i in range(n)]
    o = rawmesh(e, f, m.m, 'puddle', smooth=True, split=80); o.pass_index = WET; return o
def blob(c, rx, ry, seed=1, lean=0, n=120):
    """Outline of a puddle: an oval with a wandering edge."""
    r = random.Random(seed); w = [(k, r.uniform(.4, 1) * a, r.uniform(0, TAU)) for k, a in ((2, .10), (3, .10), (5, .07), (8, .035), (13, .018))]; out = []
    for i in range(n): t = TAU * i / n; g = 1 + sum(a * math.sin(k * t + q) for k, a, q in w); y = ry * g * math.sin(t); out.append((c[0] + rx * g * math.cos(t) + lean * y, c[1] + y))
    return out

# ---------------------------------------------------------------- vault
def frame():
    """Fixed steel ring in the masonry with its bolts, hinge brackets and the stepped throat."""
    c = (DX, FACE, DZ); st = steel(); dk = steel('343a63', '1a1a36', '8f9cc0')
    turn([(1.235, .10), (1.235, -.05), (1.215, -.07), (1.115, -.07), (1.095, -.05), (1.095, .0), (.985, .0), (.955, .03), (.955, .34), (1.05, .36), (1.05, .5), (1.235, .5)], steel('343c6a', '181a38', '8f9cc0'), c, 112)
    studs([((DX + p[0], FACE - .07, DZ + p[2]), d) for p, d in around(1.165, 24, 0, .5)], .034, st, .03)
    studs([((DX + .957 * math.cos(a), FACE + .19, DZ + .957 * math.sin(a)), (-math.cos(a), 0, -math.sin(a))) for a in [TAU * (i + .5) / 16 for i in range(16)]], .058, Mat('hole').color('06050c').set(rough=1).m, .004, name='sockets')
    ax, ay = DX + HX, FACE + HY
    for s in (-1, 1):
        for q in (.40, .80): cyl(.128, .17, (ax, ay, DZ + s * q), mat=dk, seg=28, bevel=.018)
        blocks([cuboid((ax - .23, ay + .10, DZ + s * .60), (.52, .13, .60)), cuboid((ax - .11, ay + .02, DZ + s * .40), (.24, .13, .15)), cuboid((ax - .11, ay + .02, DZ + s * .80), (.24, .13, .15))], st, .02, 'bracket')
        studs([((ax - .23 + dx, ay + .035, DZ + s * .60 + dz), (0, -1, 0)) for dx in (-.19,) for dz in (-.22, 0, .22)], .040, steel('7683ad', '3a4170', 'dfe8f6', .30, .5), .034)
    cyl(.045, 1.95, (ax, ay, DZ), mat=gold(), seg=16); [lathe([(.075, 0), (.075, .03), (.05, .05), (.045, .10), (0, .12)], (ax, ay, DZ + s * .87), (0 if s > 0 else PI, 0, 0), gold(), 16) for s in (-1, 1)]

def leaf(door):
    """The door itself, built around its centre and hung on the hinge pin."""
    e = bpy.data.objects.new('door', None); bpy.context.collection.objects.link(e); e.location = (DX + HX, FACE + HY, DZ); e.rotation_euler = (0, 0, -SWING * door)
    C = (-HX, -HY, 0); at = lambda x, y, z: (x + C[0], y + C[1], z + C[2]); st = steel(); lt = steel('7683ad', '3a4170', 'dfe8f6', .30, .5); dk = steel('2b2f58', '141430', '7f8fc0', .42); bk = Mat('blackplate'); v = bk.mapping((1, 1, 1)); bk.color(bk.dirt(bk.edge(bk.mix('15132a', '0a0814', bk.noise(v, 5, 6, .7)), '5a4590', .6, .012), dist=.1)).set(rough=.34, metal=.3, coat=.3); bk = bk.m; br = gold(); hb = steel('a9b6d8', '4a5488', 'f4f3f0', .26, .5)
    A = lambda pts: [((p[0] + C[0], p[1] + C[1], p[2] + C[2]), d) for p, d in pts]
    # front: stacked rings
    on(e, turn([(1.075, 0), (1.075, -.085), (1.055, -.11), (.925, -.11), (.915, -.095), (.90, -.095), (.90, 0)], lt, C, 112), turn([(.90, 0), (.90, -.15), (.88, -.17), (.80, -.17), (.785, -.155), (.785, 0)], dk, C, 112), turn([(.785, 0), (.785, -.185), (.775, -.195), (.75, -.195), (.74, -.185), (.74, 0)], br, C, 112), turn([(.74, 0), (.74, -.17), (.70, -.13), (.655, -.12), (.655, 0)], st, C, 112))
    on(e, studs(A(around(.99, 16, -.11, .5)), .052, hb, .05), studs(A(around(.84, 32, -.17, .5)), .017, br, .014))
    # black plate with the mark cut through, brass lip around the cut
    on(e, cutplate([disc(.665), slit(), drop()], .10, bk, at(0, -.075, 0), .008)); on(e, cutplate([disc(.60), slit(), drop()], .40, None, at(0, .17, 0), fill='NONE')).data.materials.append(gold('8a5a0c'))
    for y in (-.128, .425):
        for pts in (slit(.018), drop(.018)): on(e, tube([(p[0], 0, p[1]) for p in pts], .017, br, cyclic=True, res=2)).location = at(0, y, 0)
    pane = emit('ffbe1a', 1.12, 'pane'); [glow(on(e, cutplate([q(.004)], .02, pane, at(0, y, 0))), 'door') for q in (slit, drop) for y in (.0, .375)]
    # wheel: ring, bent spokes that hold the frame of the mark, grips
    R, yw = .585, -.33; on(e, torus(R, .036, at(0, yw, 0), (PI / 2, 0, 0), br, 80))
    for i, a in enumerate([math.radians(k) for k in (0, 32, 62, 118, 148, 180, 212, 242, 298, 328)]):
        ca, sa = math.cos(a), math.sin(a); ri = 1 / math.sqrt((ca / .25) ** 2 + (sa / .55) ** 2)
        on(e, tube([at(ri * ca, -.14, ri * sa), at((ri + .03) * ca, -.24, (ri + .03) * sa), at((ri + .10) * ca, yw, (ri + .10) * sa), at(R * ca, yw, R * sa)], .019, br))
        on(e, cyl(.021, .10, at((R + .06) * ca, yw, (R + .06) * sa), (0, PI / 2 - a, 0), br, 12), lathe([(.018, 0), (.033, .02), (.036, .06), (.026, .10), (0, .115)], at((R + .10) * ca, yw, (R + .10) * sa), (0, PI / 2 - a, 0), Mat('grip').color('66101b').set(rough=.25, coat=.6).m, 14))
    # four locking bars that run from the wheel housing to the edge
    for a in [math.radians(k) for k in (45, 135, 225, 315)]:
        ca, sa = math.cos(a), math.sin(a); on(e, cyl(.054, .34, at(.88 * ca, -.225, .88 * sa), (0, PI / 2 - a, 0), hb, 18, .016)); on(e, *[box((.07, .13, .18), at(r * ca, -.205, r * sa), (0, -a, 0), dk, .014) for r in (.79, .955)])
    # hinge straps, as thick as a leg
    for s in (-1, 1):
        on(e, cyl(.142, .23, (0, 0, s * .60), mat=lt, seg=28, bevel=.024)); on(e, blocks([[(x, y, s * .60 + z * (h if x > .1 else .10)) for z in (-1, 1) for x, y in ((0, -.13), (.70, -.135), (.70, .0), (0, .06))] for h in (.088,)], lt, .022, 'strap')); on(e, cyl(.118, .135, (.70, -.068, s * .60), (PI / 2, 0, 0), lt, 28, .02))
        on(e, studs([((x, -.133, s * .60), (0, -1, 0)) for x in (.27, .41, .55, .70)], .038, dk, .034))
    # plug behind the flange, bolts in its rim
    on(e, turn([(.925, 0), (.925, .11), (.90, .125), (.90, .33), (.875, .40), (.84, .42), (.70, .42), (.70, 0)], st, C, 112), turn([(.931, .045), (.931, .075), (.92, .075), (.92, .045)], br, C, 112))
    ext = .11 if door > .3 else .008
    for i in range(16): a = TAU * (i + .5) / 16; ca, sa = math.cos(a), math.sin(a); on(e, cyl(.056, .20 + ext, at((.80 + ext / 2) * ca, .235, (.80 + ext / 2) * sa), (0, PI / 2 - a, 0), hb, 20, .016)); on(e, cyl(.080, .035, at(.895 * ca, .235, .895 * sa), (0, PI / 2 - a, 0), br, 20, .008))
    # inner face: plate, bolt work, gear ring around the mark
    on(e, cutplate([disc(.705), slit(), drop()], .05, Mat('innerplate').color('120f22').set(rough=.75, spec=.15).m, at(0, .37, 0), .006)); on(e, turn([(.70, .39), (.70, .43), (.66, .44), (.64, .43), (.64, .39)], br, C, 96))
    for i in range(16): a = TAU * (i + .5) / 16; ca, sa = math.cos(a), math.sin(a); on(e, cyl(.024, .30, at(.71 * ca, .455, .71 * sa), (0, PI / 2 - a, 0), hb, 12, .006)); on(e, box((.07, .07, .10), at(.775 * ca, .445, .775 * sa), (0, -a, 0), dk, .010))
    gear = []
    for i in range(40): a = TAU * i / 40; gear.append(cuboid(at(.585 * math.cos(a), .43, .585 * math.sin(a)), (.05, .045, .045), (0, -a, 0)))
    on(e, blocks(gear, br, .006, 'teeth')); on(e, turn([(.57, .40), (.57, .455), (.555, .465), (.515, .465), (.50, .455), (.50, .40)], br, C, 96)); on(e, studs(A(around(.535, 16, .465, 0, (0, 1, 0))), .014, dk, .012))
    # light that leaves through the cut
    for (w, h, z, p) in ((.13, .52, .20, 85), (.15, .15, -.345, 26)):
        l = on(e, area('door', 'ffc21f', p, (0, 0, 0), (0, -1, 0), w, h, 150)); l.location = at(0, -.03, z)
    for tx, p in ((.62, 430), (-.55, 260)): l = on(e, spot('door', 'ffb81f', p, (0, 0, 0), (tx, -1.25, -.95), 56, .9, .05)); l.location = at(0, -.07, .12)
    l = on(e, point('door', 'ffc21f', 2.2, (0, 0, 0), .10)); l.location = at(0, -.30, .1)
    haze('door', 'ffb01c', 9, (DX, FACE - .55, DZ), (3.0, 3.0), .0055 * (1 - .8 * door))
    return e

def chamber(door=0.0):
    """The round room behind the door, lined with small brass doors. Shut, none of its light gets out."""
    y0, y1, r0, r1 = FACE + .50, 3.15, 1.02, .84; rad = lambda y: r0 + (r1 - r0) * (y - y0) / (y1 - y0); db = Mat('grout').color('2a1a04').set(rough=.8).m; dep = deposit(); br = gold(); P = lambda r, y, t: (DX + r * math.cos(t), y, DZ + r * math.sin(t))
    turn([(r0 + .05, y0), (r1 + .05, y1 + .05)], db, (DX, 0, DZ), 64, closed=False); turn([(r1 + .1, y1 + .06), (.001, y1 + .06)], db, (DX, 0, DZ), 64, closed=False)
    parts, knobs, keys = [], [], []; rows, n = 4, 20
    for j in range(rows):
        a0, a1 = y0 + (y1 - y0) * j / rows, y0 + (y1 - y0) * (j + 1) / rows
        for i in range(n):
            tm = TAU * (i + .5) / n
            if math.sin(tm) < -.66: continue
            for m, g0, g1 in ((.035, 0, .03), (.17, .03, .05)): t0, t1, b0, b1 = TAU * (i + m) / n, TAU * (i + 1 - m) / n, a0 + (a1 - a0) * m, a1 - (a1 - a0) * m; parts.append([P(rad(y) - g, y, t) for g in (g0, g1) for y, t in ((b0, t0), (b1, t0), (b1, t1), (b0, t1))])
            ym = a0 + (a1 - a0) * .5; knobs.append((P(rad(ym) - .05, ym, tm), (-math.cos(tm), 0, -math.sin(tm))))
    w, h = .262, .196
    for i in range(-4, 5):
        for j in range(-5, 6):
            x, z = i * w, (j - .5) * h
            if math.hypot(abs(x) + w * .22, abs(z) + h * .22) < r1: parts += [cuboid((DX + x, y1 + .02, DZ + z), (w - .022, .05, h - .022)), cuboid((DX + x, y1 - .012, DZ + z), (w - .085, .03, h - .085))]; knobs.append(((DX + x + .055, y1 - .027, DZ + z), (0, -1, 0))); keys.append(((DX + x - .04, y1 - .027, DZ + z), (0, -1, 0)))
    blocks(parts, dep, .009, 'deposit doors'); studs(knobs, .024, gold('ffe56b', 'b27d0a'), .03); studs(keys, .015, db, .004)
    for y in (y0 + .03, y1 - .03): glow(torus(rad(y) - .06, .019, (DX, y, DZ), (PI / 2, 0, 0), emit('ffcb30', 1.7, 'tube')), 'door')
    # steps up from the throat, floor with a runner
    fz = DZ - .60; st = stone('8a6a3a', 'bb8d4d', '5a3a18', .4, .6); half = lambda z, r=.99: math.sqrt(max(.01, r * r - (z - DZ) ** 2))
    box((2 * half(.30), .36, .16), (DX, y0 + .15, .30), mat=st, bevel=.014); box((2 * half(.45), .30, .16), (DX, y0 + .36, .45), mat=st, bevel=.014); box((2 * half(fz, .97), y1 - y0 - .42, .14), (DX, (y0 + .44 + y1) / 2, fz - .07), mat=st, bevel=.014)
    run = cloth('971b22', '66101b'); box((.60, y1 - y0 - .5, .014), (DX, (y0 + .46 + y1) / 2, fz + .006), mat=run, bevel=.004); box((.60, .31, .012), (DX, y0 + .36, .537), mat=run, bevel=.003); box((.60, .012, .17), (DX, y0 + .205, .45), mat=run, bevel=.003); box((.60, .012, .13), (DX, y0 + .435, fz - .065), mat=run, bevel=.003)
    [box((.03, y1 - y0 - .5, .018), (DX + k * .315, (y0 + .46 + y1) / 2, fz + .008), mat=br, bevel=.004) for k in (-1, 1)]
    px, py = DX, 1.98; top = fz + .33; lathe([(.25, 0), (.25, .05), (.19, .08), (.13, .12), (.115, .20), (.13, .25), (.20, .285), (.225, .30), (.225, .33), (0, .33)], (px, py, fz), mat=stone('5a4590', 'a48cd6', '42326f', .3), seg=40); torus(.218, .014, (px, py, fz + .305), mat=br, seg=48); torus(.245, .014, (px, py, fz + .05), mat=br, seg=48)
    # velvet cushion with a dent in the middle
    v = []; n, m = 40, 17; se = lambda c, k: math.copysign(abs(c) ** k, c)
    for j in range(m + 1):
        p = -PI / 2 + PI * j / m
        for i in range(n):
            t = TAU * i / n; q = max(0, math.cos(p)) ** .34; x = .41 * se(math.cos(t), .42) * q; y = .29 * se(math.sin(t), .42) * q; z = .125 * se(math.sin(p), .72)
            if z > 0: z -= .058 * math.exp(-(x / .23) ** 2 - (y / .24) ** 4)
            v.append((x, y, z * (1 + .16 * (abs(math.cos(t)) * abs(math.sin(t)) * 2) ** 3)))
    f = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(m) for i in range(n)]; cz = top + .115; rawmesh(v, f, cloth('971b22', '3c0a12', 1.0, .15), 'cushion', (px, py, cz), smooth=True, split=80)
    tube([(.414 * se(math.cos(t), .42) + px, .294 * se(math.sin(t), .42) + py, cz - .02) for t in [TAU * i / 40 for i in range(40)]], .011, br, cyclic=True, res=2)
    for sx in (-1, 1): q = (px + sx * .405, py - .285, cz - .02); ball(.032, q, mat=br, seg=14); lathe([(.012, 0), (.034, -.10), (.026, -.105)], (q[0] + sx * .012, q[1] - .01, q[2] - .02), mat=br, seg=12)
    ANCHOR['cushion'] = [px, py, cz + .085, .15, .25]
    for pw, loc, r in ((46, (DX, y0 + .30, DZ + .66), .16), (66, (DX, y1 - .60, DZ + .52), .2), (18, (DX - .66, py + .25, fz + .52), .14), (18, (DX + .66, py + .25, fz + .52), .14), (16, (DX, y0 - .02, DZ - .30), .14), (16, (DX, y0 - .02, DZ + .45), .14)): point('door', 'ffd257', pw, loc, r)
    area('door', 'ffb81f', 330, (DX, FACE + .47, DZ), (DX - .4, -3, DZ - 1.0), 1.3, 1.1, 170)   # the glow that spills into the cellar
    if door: haze('door', 'ffa51c', 9, (DX, FACE - .15, DZ), (3.7, 3.7), .007 * door)

# ---------------------------------------------------------------- furniture
def pipe(pts, r, mat, joints=()):
    """A run of pipe with flanged joints. joints: [(point, direction)...]"""
    o = tube(pts, r, mat, res=10)
    for p, d in joints:
        q = Vector(d).to_track_quat('Z', 'Y').to_euler()
        for s in (-1, 1): cyl(r * 1.42, r * .30, Vector(p) + Vector(d) * s * r * .19, q, mat, 24, .008)
        u = Vector(d).to_track_quat('Z', 'Y'); studs([(Vector(p) + u @ Vector((r * 1.22 * math.cos(TAU * i / 8), r * 1.22 * math.sin(TAU * i / 8), s * r * .34)), Vector(d) * s) for i in range(8) for s in (-1, 1)], r * .14, iron(), r * .16)
    return o
def lift():
    """Cable lift cage at the far left, light falls down its shaft."""
    x0, x1, y0, y1, z0, z1 = -3.95, -2.72, -.35, .30, .10, 1.86; mx, my = -3.02, (y0 + y1) / 2; fr = enamel('4a3a7a', '15151b', 'a48cd6', .40); ir = iron(); br = gold(); lb = steel('7683ad', '3a4170', 'dfe8f6', .30, .5)
    for x in (x0, x1):
        for y in (y0, y1): box((.075, .075, z1 - z0), (x, y, (z0 + z1) / 2), mat=fr, bevel=.012)
    for z, h in ((z0, .10), (z1, .13), (.98, .055)):
        for y in (y0, y1): box((x1 - x0, .06, h), ((x0 + x1) / 2, y, z), mat=fr, bevel=.012)
        for x in (x0, x1): box((.06, y1 - y0, h), (x, my, z), mat=fr, bevel=.012)
    box((x1 - x0, y1 - y0, .05), ((x0 + x1) / 2, my, z0), mat=wood('170b08', '472314', '925530')); box((x1 - x0 + .1, .09, .10), ((x0 + x1) / 2, y0 - .02, z0 - .05), mat=ir)
    # folding gate on the front, lattice on the side
    w = .30
    for i in range(4):
        for a, b in ((0, 1), (1, 0)): [tube([(x0 + w * (i + a) + .02, y0 - .014 * a, za), (x0 + w * (i + b) + .02, y0 - .014 * a, zb)], .0135, lb) for za, zb in ((z0 + .06, .54), (.54, .96), (1.0, 1.40), (1.40, z1 - .08))]
    w = (y1 - y0) / 2
    for i in range(2):
        for a, b in ((0, 1), (1, 0)): [tube([(x1, y0 + w * (i + a), za), (x1, y0 + w * (i + b), zb)], .0125, ir) for za, zb in ((z0 + .06, .54), (.54, .96), (1.0, 1.40), (1.40, z1 - .08))]
    # floor dial over the gate, call box on the post
    turn([(.225, 0), (.225, -.04), (.20, -.05), (.185, -.04), (.185, 0)], br, (mx, y0 - .03, z1 + .02), 48); cutplate([disc(.20)], .02, Mat('dialface').color('f6dcb4').set(rough=.5).m, (mx, y0 - .03, z1 + .02)); dk = Mat('dialink').color('15151b').m
    for i in range(5): a = PI * (.08 + .21 * i); box((.045, .008, .022), (mx + .15 * math.cos(a), y0 - .045, z1 + .02 + .15 * math.sin(a)), (0, -a, 0), dk, .002)
    box((.40, .035, .20), (mx, y0 - .055, z1 - .085), mat=fr, bevel=.012); box((.17, .010, .026), (mx + .075, y0 - .055, z1 + .055), (0, -.32, 0), Mat('dialhand').color('e0283a').set(rough=.4).m, .003); cyl(.026, .03, (mx, y0 - .055, z1 + .03), (PI / 2, 0, 0), br, 14)
    # yoke, sheave and cables
    box((.12, .14, .22), (mx - .13, my, z1 + .16), mat=ir); torus(.19, .034, (mx - .13, my - .10, z1 + .52), (PI / 2, 0, 0), br, 40); cyl(.17, .03, (mx - .13, my - .10, z1 + .52), (PI / 2, 0, 0), ir)
    for dx in (-.32, .06): tube([(mx + dx, my - .10, z1 + (.1 if dx < 0 else .5)), (mx + dx, my - .10, 4.4)], .013, lb)
    chain((x1 + .02, y0 - .08, 3.2), (x1 + .02, y0 - .08, 1.30), lb, .042, .012); torus(.055, .015, (x1 + .02, y0 - .08, 1.23), (PI / 2, 0, 0), lb, 20, arc=.72)
    haze('cold', 'a9c4ff', 8, (mx - .15, my + .12, 1.35), (1.15, 2.7), .030, beam=True)

def jar(loc, h, r, col, seal='66101b'):
    m = Mat('jar'); m.color(col).set(rough=.10, coat=.8, spec=.7, trans=.25); m.b.inputs['Emission Color'].default_value = hx(col); m.b.inputs['Emission Strength'].default_value = .02
    lathe([(r * .92, 0), (r, h * .06), (r, h * .70), (r * .80, h * .82), (r * .80, h * .86)], loc, mat=m.m, seg=24); lathe([(r * .86, h * .84), (r * .90, h * .87), (r * .90, h * .98), (r * .80, h), (0, h)], loc, mat=Mat('seal').color(seal).set(rough=.45, coat=.3).m, seg=20); lathe([(r * 1.02, h * .20), (r * 1.02, h * .56)], loc, mat=paper(), seg=24)
def furniture():
    rnd = random.Random(5); W1 = .30; st = metal('4a5170', '472314', 'a9b4cf', .45, .5, .45); cu = metal('8a4a2a', '2c150d', 'ff9a63', .40, .5, .35); ir = iron()
    # jars on the left pier
    sh = wood('170b08', '472314', '925530', 'X', wear=.6); cols = ['264f86', '1b6460', '66101b', '5a4590', 'b27d0a', '961f66']
    for k, z in enumerate((.62, 1.02, 1.42)):
        box((.50, .25, .045), (-2.49, W1 - .14, z), mat=sh); [box((.04, .20, .12), (-2.49 + s * .20, W1 - .11, z - .08), mat=ir, bevel=.008) for s in (-1, 1)]; x = -2.72
        while x < -2.32: r = rnd.uniform(.060, .078); jar((x + r, W1 - .15, z + .023), rnd.uniform(.20, .28), r, cols[(k * 2 + int((x + 3) * 9)) % 6], rnd.choice(['66101b', '2c150d', 'b27d0a'])); x += 2 * r + rnd.uniform(.012, .03)
    # pipe beside the shelves
    pipe([(-2.17, .16, -.1), (-2.17, .16, 1.0), (-2.17, .16, 2.0), (-2.17, .16, 3.4)], .055, st, [((-2.17, .16, .42), (0, 0, 1)), ((-2.17, .16, 1.62), (0, 0, 1))]); handwheel((-2.17, .01, 1.12), .11, Mat('red').color('971b22').set(rough=.35, coat=.4).m, t=.014)
    # big pipes on the right: up from the floor, over the arch, down into the vat
    pipe([(1.92, .10, -.1), (1.92, .10, 1.1), (1.92, .10, 1.85), (1.96, .10, 2.14), (2.24, .10, 2.18), (2.7, .10, 2.18), (3.0, .10, 2.16), (3.12, .10, 1.9), (3.12, .10, 1.3)], .115, st, [((1.92, .10, .34), (0, 0, 1)), ((1.92, .10, 1.62), (0, 0, 1)), ((2.46, .10, 2.18), (1, 0, 0)), ((3.12, .10, 1.72), (0, 0, 1))])
    studs([((1.92 + .115 * math.cos(a), .10 - .115 * abs(math.sin(a)), z), (math.cos(a), -abs(math.sin(a)), 0)) for z in [.5 + .12 * i for i in range(9)] for a in (.9, 2.24)], .013, ir)
    box((.24, .20, .26), (1.92, .06, 1.02), mat=st, bevel=.03); handwheel((1.92, -.17, 1.02), .17, Mat('red2').color('971b22').set(rough=.35, coat=.4).m, t=.020)
    pipe([(2.14, .18, -.1), (2.14, .18, 1.5), (2.14, .18, 3.4)], .045, cu, [((2.14, .18, .9), (0, 0, 1))])
    # ink vat, riveted, with a dripping tap and a bucket
    vx, vy, R, zb, H_ = 3.12, .05, .60, .34, 1.12; lathe([(R * .94, 0), (R, .05), (R, H_ - .06), (R * 1.05, H_ - .05), (R * 1.05, H_), (R * .9, H_ + .02), (R * .3, H_ + .12), (0, H_ + .13)], (vx, vy, zb), mat=cu, seg=56)
    for z in (.10, .56, 1.02): lathe([(R + .004, z - .045), (R + .018, z - .04), (R + .018, z + .04), (R + .004, z + .045), (R - .02, z)], (vx, vy, zb), mat=ir, seg=56); studs([((vx + (R + .018) * math.cos(a), vy + (R + .018) * math.sin(a), zb + z), (math.cos(a), math.sin(a), 0)) for a in [TAU * i / 40 for i in range(40)]], .016, st)
    for a in (.7, 2.4, 3.9, 5.5): box((.10, .10, .36), (vx + .46 * math.cos(a), vy + .46 * math.sin(a), .17), mat=ir)
    tx, ty = vx - .36, vy - .52; br = gold(); cyl(.032, .22, (tx + .02, ty - .06, zb + .20), (PI / 2, 0, .4), br, 16); tube([(tx - .02, ty - .15, zb + .20), (tx - .04, ty - .21, zb + .20), (tx - .045, ty - .23, zb + .15), (tx - .045, ty - .23, zb + .11)], .024, br); box((.10, .018, .02), (tx - .01, ty - .13, zb + .27), (0, .1, .4), br, .005); cyl(.010, .07, (tx - .01, ty - .13, zb + .235), mat=br, seg=10)
    ik = ink(); tube([(tx - .045, ty - .23, zb + .11), (tx - .045, ty - .23, .30)], .0055, ik); lathe([(.12, 0), (.155, .24), (.165, .245), (.165, .255), (.15, .25), (.14, .20), (0, .20)], (tx - .045, ty - .23, .01), mat=st, seg=28); lathe([(.139, .205), (0, .206)], (tx - .045, ty - .23, .01), mat=ik, seg=28); puddle(blob((2.68, -.86), .42, .17, 3), .009)
    # gauge on the vat
    gx, gy = vx - .22, vy - R - .02; cyl(.10, .05, (gx, gy + .02, zb + .80), (PI / 2, 0, -.2), br, 28); cyl(.082, .012, (gx - .004, gy - .010, zb + .80), (PI / 2, 0, -.2), Mat('dial').color('deae7d').set(rough=.4).m, 28); tube([(gx, gy - .02, zb + .80), (gx + .04, gy - .02, zb + .85)], .006, Mat('needle').color('e0283a').m)
    # hoist chain over the vat
    hc = steel('5a648c', '262a4a', 'c9d3e6'); chain((2.52, -.75, 3.0), (2.52, -.75, 1.92), hc, .048, .014); torus(.075, .020, (2.52, -.75, 1.82), (PI / 2, .6, 0), hc, 24, arc=.70)

def lantern(x, y, z, k=1.32):
    ir = iron(); br = gold(); e = bpy.data.objects.new('lantern', None); bpy.context.collection.objects.link(e); e.location = (x, y, z); e.scale = (k,) * 3
    on(e, lathe([(.115, 0), (.125, .03), (.10, .05), (.05, .055)], mat=ir, seg=20), lathe([(.05, .32), (.135, .305), (.135, .322), (.07, .38), (.045, .40), (.045, .43), (.02, .45)], mat=ir, seg=20), torus(.128, .008, (0, 0, .312), mat=br, seg=24), torus(.118, .008, (0, 0, .03), mat=br, seg=24), *[cyl(.008, .27, (.096 * math.cos(a), .096 * math.sin(a), .18), mat=ir, seg=8) for a in [TAU * (i + .5) / 6 for i in range(6)]], torus(.10, .008, (0, 0, .18), mat=ir, seg=24), torus(.045, .008, (0, 0, .47), (PI / 2, 0, .5), ir, 20))
    f = on(e, lathe([(.020, 0), (.046, .05), (.052, .09), (.034, .15), (.012, .20), (0, .215)], (0, 0, .06), mat=emit('ffb45a', 9, 'flame'), seg=16)); glow(f, 'lamp'); f.pass_index = BULB
def clutter():
    """Ledgers for the cat to sit on, silhouettes at the edges."""
    sx, sy = -.875, -1.70; z = 0; pg = paper('d9c08a'); specs = [(.66, .50, .125, '3c0a12', .05), (.60, .46, .10, '183059', -.10), (.63, .47, .115, '4f3205', .08), (.54, .42, .085, '12403f', -.05)]
    for w, d, h, col, a in specs:
        cv = Mat('cover'); v = cv.mapping((1, 1, 1)); cv.color(cv.dirt(cv.edge(cv.mix(col, '0d0b18', cv.math('MULTIPLY', cv.noise(v, 9, 6, .7), .5)), 'bb7d4d', .5, .012))).set(rough=.55); cv = cv.m; e = bpy.data.objects.new('ledger', None); bpy.context.collection.objects.link(e); e.location = (sx + random.Random(col).uniform(-.02, .02), sy, z); e.rotation_euler = (0, 0, a)
        on(e, box((w, d, .016), (0, 0, .008), mat=cv, bevel=.005), box((w, d, .016), (0, 0, h - .008), mat=cv, bevel=.005), box((w - .03, d - .03, h - .03), (.006, 0, h / 2), mat=pg, bevel=.004), box((w, .022, h), (0, -d / 2 + .004, h / 2), mat=cv, bevel=.010))
        for x in (-.36, -.22, .22, .36): on(e, box((.018, .012, h * .98), (x * w, -d / 2 - .009, h / 2), mat=gold('8a5a0c'), bevel=.004))
        z += h
    cat((sx + .02, sy + .02, z + .008), .205, .42)
    # left edge: crate with bottles, coil of chain
    wd = wood('170b08', '472314', '925530', 'X'); cx, cy = -2.35, -2.05
    for i in range(3): box((.70, .03, .095), (cx, cy - .24, .07 + i * .115), (0, 0, 0), wd, .008); box((.03, .48, .095), (cx + .35, cy, .07 + i * .115), mat=wood('170b08', '472314', '925530', 'Y'), bevel=.008)
    for i, c in enumerate(('264f86', '66101b', 'b27d0a', '5a4590')): bottle((cx - .24 + i * .16, cy - .06 + (i % 2) * .1, .05), .46, .068, i, c, rnd=random.Random(i))
    # right edge: a cask on its side and a folded sheet
    lathe([(.20, 0), (.25, .12), (.27, .32), (.25, .52), (.20, .64), (.18, .64), (.18, .60), (0, .60)], (2.30, -2.0, .27), (PI / 2, 0, .5), wood('0d0b18', '1d0f12', '3a2018', 'Z', wear=.3), 20, smooth=False); [torus(.262, .014, (2.30 + math.sin(.5) * k, -2.0 - math.cos(.5) * k, .27), (PI / 2, 0, .5), iron(), 32) for k in (.13, .50)]

def lights():
    lx, ly, lz = 1.14, -.12, 1.56; lantern(lx, ly, lz); ir = iron(); tube([(1.72, .24, 2.10), (1.5, .10, 2.26), (1.25, -.05, 2.30), (lx, ly, 2.27)], .020, ir); tube([(1.72, .24, 1.80), (1.62, .16, 1.98), (1.42, .05, 2.10), (1.38, .02, 2.27)], .013, ir); box((.12, .04, .44), (1.72, .245, 1.96), mat=ir); chain((lx, ly, 2.27), (lx, ly, lz + .64), ir, .030, .009)
    point('lamp', 'ffae52', 130, (lx, ly - .02, lz + .22), .05); spot('lamp', 'ffae52', 820, (1.9, -4.9, 3.2), (-.45, -.6, .95), 44, .7, .22); haze('lamp', 'ff9a3a', 9, (lx, ly - .2, lz + .22), (1.4, 1.4), .008)
    area('cold', '9ab4ff', 260, (-3.3, .05, 3.7), (-3.25, 0, 0), .7, .5, 80); spot('cold', '8fb0ff', 1300, (-3.6, -.75, 3.4), (-.9, -1.4, .5), 36, .6, .05); spot('cold', '8fb0ff', 420, (-2.9, -1.3, 2.3), (-.6, .8, 1.4), 60, .8, .12)
    area('amb', '8f7fd6', 95, (-2.5, -5.5, 4.2), (.4, .6, .8), 4, 3); area('amb', 'ff9a63', 16, (4.2, -2.5, 3.0), (2.4, 1.0, 1.0), 2, 2)

def keep_lamps_out_of_puddles():
    """The mirror should show the mark and the flame, not the bare light sources next to them."""
    c = bpy.data.collections.new('puddles'); [c.objects.link(o) for o in bpy.data.objects if o.pass_index == WET]
    for o in c.collection_objects: o.light_linking.link_state = 'EXCLUDE'
    for o in bpy.data.objects:
        if o.type == 'LIGHT' and o['group'] in ('door', 'lamp'): o.light_linking.receiver_collection = c

def build(door=0.0):
    shell(); frame(); leaf(door); chamber(door); lift(); furniture(); clutter(); lights()
    puddle(blob((.02, -.95), .74, 1.62, 5, -.10)); keep_lamps_out_of_puddles()
    camera((0, -6.95, 1.70), (0, 0, .91), 35)
if __name__ == '__main__':
    a = sys.argv; d = float(a[3]) if len(a) > 3 else None
    reset(int(a[2]) if len(a) > 2 else 48); build(d or 0.0); bake('cellar' if d is None else f'cellar_{round(d * 10):02d}', a[1] if len(a) > 1 else HERE + '/bake')
