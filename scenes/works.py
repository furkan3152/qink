"""The cellar before it is finished: the vault is a ring of steel plates that the cat forges one by one. build(n) has n plates in place, the last one still hot."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cellar import *
from mathutils import Matrix
from PIL import Image, ImageDraw
import paint
N, FIRST = 10, 3                          # plates in the whole ring, and how many are up when you arrive
CX, CY, TOP = -.44, -1.74, .50            # where the cat sits, and the height of the bench
HIT = (.115, -1.80, .845)                 # the spot on the anvil that the hammer meets

def blueprint(path, w=640, h=256):
    im = Image.new('RGB', (w, h), (24, 66, 128)); d = ImageDraw.Draw(im); f = lambda px: paint.F('sofia-sans-condensed-latin-900-normal', px); k = (214, 232, 246)
    for i in range(0, w, 32): d.line([(i, 0), (i, h)], fill=(38, 84, 150), width=2)
    for i in range(0, h, 32): d.line([(0, i), (w, i)], fill=(38, 84, 150), width=2)
    x, y = 150, 128
    for r, t in ((104, 8), (72, 7)): d.ellipse([x - r, y - r, x + r, y + r], outline=k, width=t)
    for i in range(N): a = TAU * (i + .5) / N; d.line([(x + 72 * math.cos(a), y + 72 * math.sin(a)), (x + 104 * math.cos(a), y + 104 * math.sin(a))], fill=k, width=7)
    d.polygon([(x - 15, y - 48), (x + 15, y - 48), (x + 6, y + 16), (x - 6, y + 16)], fill=(255, 210, 31)); d.ellipse([x - 13, y + 26, x + 13, y + 52], fill=(255, 210, 31))
    d.text((300, 92), 'VAULT', font=f(104), fill=k, anchor='lm'); d.line([(300, 158), (600, 158)], fill=k, width=7)
    for i, l in enumerate((210, 150)): d.line([(300, 188 + i * 28), (300 + l, 188 + i * 28)], fill=(140, 176, 214), width=7)
    px, py = 566, 204; d.ellipse([px - 19, py - 10, px + 19, py + 22], fill=(255, 210, 31)); [d.ellipse([px + a - 9, py + b - 10, px + a + 9, py + b + 10], fill=(255, 210, 31)) for a, b in ((-28, -10), (-11, -26), (11, -26), (28, -10))]
    a = np.asarray(im, float) / 255; n = paint.noise(w, h, 7, 3)[..., None]; Image.fromarray((np.clip(a * (.75 + .45 * n), 0, 1) * 255).astype(np.uint8)).save(path)
def board(path, w=560, h=400):
    im = Image.new('RGB', (w, h), (255, 210, 31)); d = ImageDraw.Draw(im); k = (17, 14, 28)
    for i in range(-2, 14): d.polygon([(i * 80, 0), (i * 80 + 40, 0), (i * 80 - 24, 64), (i * 80 - 64, 64)], fill=k); d.polygon([(i * 80, h - 64), (i * 80 + 40, h - 64), (i * 80 - 24, h), (i * 80 - 64, h)], fill=k)
    for i, t in enumerate(('CAT AT', 'WORK')): d.text((w / 2, 140 + i * 122), t, font=paint.F('sofia-sans-condensed-latin-900-normal', 168), fill=k, anchor='mm')
    a = np.asarray(im, float) / 255; n = paint.noise(w, h, 5, 8)[..., None]; g = paint.noise(w, h, 34, 9)[..., None]; a = a * (.78 + .4 * n); a = np.where(g > .76, a * .55 + paint.c('925530') * .4, a); Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).save(path)

# ---------------------------------------------------------------- the ring
def sector(t0, t1, r0, r1, n=14): return [(r1 * math.cos(t0 + (t1 - t0) * i / n), r1 * math.sin(t0 + (t1 - t0) * i / n)) for i in range(n + 1)] + [(r0 * math.cos(t1 - (t1 - t0) * i / n), r0 * math.sin(t1 - (t1 - t0) * i / n)) for i in range(n + 1)]
def turned(i): return -PI / 2 + TAU * (1 - i) / N        # plates go up clockwise, the first three lie at the bottom
def hotmat(k=1.5):
    m = Mat('hot'); v = m.mapping((1, 1, 1)); c = m.ramp(m.noise(v, 4, 4, .6), [(.28, 'f03800'), (.50, 'ff6a04'), (.74, 'ffa81c')]); m.color('2c0d08').set(rough=.6); m.link(c, m.b.inputs['Emission Color']); m.b.inputs['Emission Strength'].default_value = k; return m.m
def ring(n):
    c = (DX, FACE, DZ); R0, R1 = .97, 1.325; primer = steel('7a3420', '3a1420', 'c9764a', .75, .1); lt = steel('7c8bb8', '3a4576', 'e8effa', .30, .45); br = gold(); hole = Mat('hole').color('06050c').set(rough=1).m
    turn([(R1, .02), (R1, -.01), (R0 - .02, -.01), (R0 - .05, .03), (R0 - .05, .34), (1.05, .36), (1.05, .5), (R1, .5)], primer, c, 120)
    for i in range(N):
        t = turned(i); a0, a1 = t - PI / N + .014, t + PI / N - .014; at = [(r, t + s * TAU / N) for r, s in ((1.235, -.34), (1.235, 0), (1.235, .34), (1.055, -.25), (1.055, .25))]; pos = lambda y: [((DX + r * math.cos(a), y, DZ + r * math.sin(a)), (0, -1, 0)) for r, a in at]
        if i >= n: studs(pos(FACE - .008), .030, hole, .004, name='holes'); continue
        hot = i == n - 1 and n > FIRST and n < N + 1; o = cutplate([sector(a0, a1, R0, R1)], .12, hotmat() if hot else lt, (DX, FACE - .068, DZ), .016, name='sheet'); s = studs(pos(FACE - .128), .040, br, .034)
        if hot: glow(o, 'hot'); s.data.materials.clear(); s.data.materials.append(emit('ffd257', 2.2, 'hotstud')); glow(s, 'hot'); area('hot', 'ff6a1a', 26, (DX + 1.14 * math.cos(t), FACE - .20, DZ + 1.14 * math.sin(t)), (DX + 1.14 * math.cos(t), -3, DZ + 1.14 * math.sin(t) - .4), .34, .34, 170)
        elif i >= FIRST: tube([(DX + r * math.cos(a0 - .014), FACE - .13, DZ + r * math.sin(a0 - .014)) for r in (R0 + .02, R1 - .02)], .013, steel('a9b6d8', '4a5488', 'f4f3f0', .26, .5))   # the seam it was welded with
    st = steel(); [box((.05, .10, .11), (DX + .945 * math.cos(a), FACE + .20, DZ + .945 * math.sin(a)), (0, -a, 0), st) for a in [TAU * (i + .5) / 16 for i in range(16)]]

def leaning():
    """The door waits against the wall until there is a ring to hang it in."""
    e = leaf(0); inlay = Mat('inlay'); inlay.color(inlay.dirt(inlay.mix('ffd21f', 'c98f16', inlay.noise(inlay.mapping((1, 1, 1)), 6, 4, .6)), '4f3205', .7, .05)).set(rough=.35, coat=.5)
    for o in list(e.children_recursive):
        if o.type == 'LIGHT': bpy.data.objects.remove(o)
        elif 'group' in o: del o['group']; o.data.materials.clear(); o.data.materials.append(inlay.m)
    for o in [o for o in bpy.data.objects if o.name.startswith('haze')]: bpy.data.objects.remove(o)
    k = .74; r = 1.075 * k; e.scale = (k,) * 3; tilt = -.13; x, z = -2.06, r * math.cos(tilt) + .02; e.rotation_euler = (tilt, 0, .10); e.location = Vector((x, -.02, z)) - Euler((tilt, 0, .10)).to_matrix() @ (Vector((-HX, -HY, 0)) * k); return e

# ---------------------------------------------------------------- the site
def pole(a, b, r=.045, mat=None): v = Vector(b) - Vector(a); return cyl(r, v.length, (Vector(a) + Vector(b)) / 2, v.to_track_quat('Z', 'Y').to_euler(), mat or wood('2c150d', '7a4a26', 'c08a4e', 'Z', wear=.6), 14, .01)
def lash(p, mat): [torus(.060, .012, (p[0], p[1], p[2] + k * .022), (.2 * k, .25, 0), mat, 18) for k in (-1, 0, 1)]
def scaffold():
    rope = Mat('rope').color('b98a50').set(rough=.95).m; y = .28; x0, x1, z = DX - 1.62, DX + 1.66, 2.62
    for x in (x0, x1): pole((x, y, -.02), (x + .02, y, 3.3)); lash((x, y, z), rope); lash((x, y, .95), rope)
    pole((x0 - .4, y - .06, z), (x1 + .5, y - .06, z + .01)); pole((x1 - .03, y - .07, .32), (x1 + .62, y - .02, 1.7), .035)
    bd = wood('4a2a14', '9a6434', 'd9a868', 'X', wear=.7)
    for i in range(3): box((3.9, .17, .045), (DX + .05 + (i - 1) * .11, y - .22 + i * .18, z + .075 + (i % 2) * .008), (0, .004 * (i - 1), 0), bd, .008)
    # what stands on the boards
    b = metal('4a5170', '472314', 'a9b4cf', .45, .5, .45); lathe([(.085, 0), (.115, .19), (.122, .195), (.10, .19), (0, .16)], (DX - 1.02, y - .1, z + .10), mat=b, seg=24); torus(.105, .008, (DX - 1.02, y - .1, z + .29), (PI / 2, .1, 0), iron(), 24, arc=.5)
    [torus(.13 - .012 * i, .022, (DX + 1.12, y - .1, z + .12 + i * .032), (.05 * i, 0, 0), rope, 28) for i in range(4)]
    # ladder on the right
    for s in (-1, 1): pole((x1 + .32 + s * .17, -.42, 0), (x1 + .30 + s * .15, .10, 2.95), .030, wood('3a1f10', '86562c', 'c9965a', 'Z', wear=.6))
    for i in range(9): q = (i + .7) / 9.6; pole((x1 + .15, -.42 + .52 * q, 2.95 * q), (x1 + .47, -.42 + .52 * q, 2.95 * q), .020)
    # hoist: a wheel under the top pole with its hook, waiting for the door
    hx_, hz = DX - 1.05, z - .20; ir = iron(); torus(.10, .030, (hx_, y - .16, hz), (PI / 2, 0, 0), gold(), 28); cyl(.09, .04, (hx_, y - .16, hz), (PI / 2, 0, 0), ir); box((.05, .05, .20), (hx_, y - .16, hz + .10), mat=ir); hc = steel('5a648c', '262a4a', 'c9d3e6'); chain((hx_ - .10, y - .16, hz), (hx_ - .10, y - .16, hz - .36), hc, .030, .009); torus(.055, .015, (hx_ - .10, y - .16, hz - .44), (PI / 2, 0, 0), hc, 20, arc=.72)
def spare(n):
    """Plates that are not up yet, in a pile on two battens."""
    lt = steel('7c8bb8', '3a4576', 'e8effa', .30, .45); r = random.Random(3); x, y = 1.16, -1.02; wd = wood('2c150d', '7a4422', 'b5793e', 'Y', wear=.6); [box((.07, .46, .07), (x + s * .24, y, .035), mat=wd) for s in (-1, 1)]
    for i in range(N - n):
        a, z = r.uniform(-.10, .10), .10 + i * .066; m = Matrix.Translation((x + r.uniform(-.03, .03), y, z)) @ Matrix.Rotation(a, 4, 'Z') @ Matrix.Translation((0, -1.14, 0)); o = cutplate([sector(PI / 2 - PI / N, PI / 2 + PI / N, .97, 1.325)], .056, lt, bevel=.012, name='spare'); o.matrix_world = m
        if i == N - n - 1: studs([(m @ Vector((q * math.cos(t), q * math.sin(t), .028)), (0, 0, 1)) for q, t in ((1.235, PI / 2 - .2), (1.235, PI / 2), (1.235, PI / 2 + .2), (1.055, PI / 2 - .15), (1.055, PI / 2 + .15))], .032, Mat('hole').color('06050c').set(rough=1).m, .004, name='holes')

def bench():
    fr = wood('2c150d', '7a4422', 'b5793e', 'X', wear=.6); x0, x1, y0, y1 = -.98, .66, -2.06, -1.42; w = x1 - x0; mx = (x0 + x1) / 2
    for i in range(3): box((w + .06, (y1 - y0) / 3 - .01, .06), (mx, y0 + (y1 - y0) * (i + .5) / 3, TOP - .03), mat=fr, bevel=.010)
    for i in range(3): box((w - .06, .04, .135), (mx, y0 + .06, .075 + i * .145), mat=wood('1d0f12', '4f2c16', '86562c', 'X', wear=.5), bevel=.010)
    for x in (x0 + .07, x1 - .07): box((.10, .10, TOP - .06), (x, y0 + .05, (TOP - .06) / 2), mat=wood('2c150d', '6a381d', 'a9713a', 'Z', wear=.6), bevel=.012)
    p = HERE + '/tex/works_plan.png'; blueprint(p); plane(1.02, .408, (-.17, y0 + .028, .235), (0, .012, 0), image_mat(p, rough=.8)); br = gold(); studs([((-.17 + sx * .48, y0 + .026, .235 + sz * .175 - sx * .006), (0, -1, 0)) for sx in (-1, 1) for sz in (-1, 1)], .020, br, .014)
def anvil(n):
    dk = steel('4a5278', '1e2140', 'c9d3e6', .34, .5); lt = steel('9aa8cf', '4a5488', 'f4f3f0', .24, .55); x, y = HIT[0] + .10, HIT[1] + .04; z = TOP
    box((.34, .26, .06), (x, y, z + .03), mat=dk, bevel=.02); lathe([(.150, .05), (.105, .10), (.085, .15), (.105, .20), (.16, .235)], (x, y, z), (0, 0, PI / 4), dk, 4, smooth=False); box((.44, .19, .085), (x - .02, y, z + .272), mat=dk, bevel=.012); box((.44, .185, .016), (x - .02, y, z + .318), mat=lt, bevel=.005)
    lathe([(.088, 0), (.080, .08), (.055, .20), (.018, .32), (0, .33)], (x + .19, y, z + .270), (0, PI / 2, 0), dk, 24)
    o = box((.26, .13, .045), (HIT[0], HIT[1], HIT[2] - .002), (0, 0, .12), hotmat(3.2), .010, 'billet'); glow(o, 'hot'); point('hot', 'ff7a1f', 9, (HIT[0], HIT[1] - .06, HIT[2] + .14), .05); spot('hot', 'ff7a1f', 46, (HIT[0], HIT[1] - .05, HIT[2] + .10), (HIT[0], -4, 0), 150, .9, .06); haze('hot', 'ff6a1a', 9, (HIT[0], HIT[1] + .02, HIT[2] + .04), (.75, .75), .012)
    # tongs and two loose rivets on the bench
    ir = iron(); [tube([(.33, -1.96 + s * .012, TOP + .02), (.44, -1.96 - s * .015, TOP + .022), (.60, -1.95 - s * .035, TOP + .02)], .012, ir) for s in (-1, 1)]; studs([((.52 + i * .06, -1.80 - .05 * i, TOP), (0, 0, 1)) for i in range(2)], .026, gold(), .03)
def sign():
    x, y = -1.36, -2.42; w, h = .62, .443; p = HERE + '/tex/works_sign.png'; board(p); wd = wood('2c150d', '7a4422', 'b5793e', 'Z', wear=.6); e = bpy.data.objects.new('sign', None); bpy.context.collection.objects.link(e); e.location = (x, y, 0); e.rotation_euler = (-.10, 0, .10)
    on(e, box((w + .03, .025, h + .03), (0, .016, .34), mat=wd, bevel=.008), plane(w, h, (0, 0, .34), (0, 0, 0), image_mat(p, rough=.55)), box((.055, .035, .62), (-w / 2 + .05, .04, .30), mat=wd), box((.055, .035, .62), (w / 2 - .05, .04, .30), mat=wd)); [on(e, pole((s * (w / 2 - .05), .06, .56), (s * (w / 2 - .05), .34, -.02), .022, wd)) for s in (-1, 1)]
def heaps():
    """Bricks, mortar and a barrow at the edges."""
    r = random.Random(7); bs = []
    for k, (cx, cy, rows) in enumerate(((1.75, -1.55, 4), (2.55, -1.15, 5))):
        for j in range(rows):
            for i in range(3 - (j > rows - 2)): bs.append(cuboid((cx + (i - 1) * .27 + (.13 if j % 2 else 0) + r.uniform(-.015, .015), cy + r.uniform(-.02, .02), .055 + j * .107), (.25, .14, .10), (0, 0, r.uniform(-.06, .06))))
    bs += [cuboid((1.18, -2.2, .05), (.25, .13, .10), (0, 0, .5)), cuboid((-1.86, -1.72, .05), (.25, .13, .10), (0, 0, -.4)), cuboid((-1.95, -1.55, .05), (.25, .13, .10), (0, 0, .3)), cuboid((-1.90, -1.62, .155), (.25, .13, .10), (0, 0, -.1))]
    blocks(bs, brick('5a2430', '96482c', 'c2683e', '5a3a70', .2), .010, 'loose bricks')
    b = metal('4a5170', '472314', 'a9b4cf', .45, .5, .45); lathe([(.13, 0), (.175, .25), (.186, .255), (.16, .25), (0, .21)], (1.55, -2.28, 0), mat=b, seg=28); lathe([(.158, .235), (.07, .27), (0, .275)], (1.55, -2.28, 0), mat=Mat('mortarmix').color('8a83a0').set(rough=.95).m, seg=24); pole((1.58, -2.24, .2), (1.80, -2.1, .72), .016)

def lights():
    lx, ly, lz = .86, -.35, 2.02; ir = iron(); tube([(lx, .1, 2.64), (lx, ly, 2.60), (lx, ly, lz + .16)], .010, ir); lathe([(.03, .18), (.05, .16), (.19, .06), (.20, .045), (.18, .055), (.03, .13)], (lx, ly, lz), mat=enamel('1b6460', '15151b', '62c2b4'), seg=32); b = ball(.052, (lx, ly, lz + .035), mat=emit('ffc873', 11, 'bulb')); glow(b, 'lamp'); b.pass_index = BULB
    point('lamp', 'ffae52', 75, (lx, ly - .02, lz - .03), .05); spot('lamp', 'ffae52', 900, (1.7, -4.9, 3.3), (-.25, -.6, .95), 42, .7, .22); haze('lamp', 'ff9a3a', 9, (lx, ly - .2, lz + .02), (1.4, 1.4), .008)
    spot('cold', '8fb0ff', 1300, (-3.6, -.95, 3.4), (-.7, -1.5, .6), 40, .6, .05); spot('cold', '8fb0ff', 620, (-3.2, -2.6, 2.7), (-1.9, .2, .8), 56, .8, .12); area('cold', '9ab4ff', 90, (-3.4, -.4, 3.3), (-2.4, 0, .4), .8, .8, 90)
    spot('lamp', 'ffc070', 260, (-.6, -4.6, 2.2), (-1.36, -2.42, .36), 22, .8, .1)
    area('amb', '8f7fd6', 95, (-2.5, -5.5, 4.2), (.4, .6, .8), 4, 3); area('amb', 'ff9a63', 16, (4.2, -2.5, 3.0), (2.4, 1.0, 1.0), 2, 2)

def build(n=FIRST):
    shell(); leaning(); ring(n); chamber(1); ANCHOR.pop('cushion', None); scaffold(); spare(n); bench(); anvil(n); sign(); heaps(); lights()
    cat((CX, CY, TOP + .004), .275, .30); ANCHOR['anvil'] = [*HIT]; camera((0, -6.95, 1.70), (0, 0, .91), 35)
if __name__ == '__main__':
    a = sys.argv; n = int(a[3]) if len(a) > 3 else FIRST
    reset(int(a[2]) if len(a) > 2 else 48); build(n); bake('works' if n == FIRST else f'works_{n:02d}', a[1] if len(a) > 1 else HERE + '/bake')
