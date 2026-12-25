"""The poster room: the old show is still on the wall, and the new one is being pasted over it. Usage: wall.py [out] [samples] [room|cover|header]
room is the floor on the site, cover is the same wall wider, header is a later evening: only the new show, on a wide sheet."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit
from kit import *
import paint
from PIL import Image, ImageDraw, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__)); TEX = HERE + '/tex/'; BK = 1.75
FONT = {'F': '11111 10000 10000 11110 10000 10000 10000', 'H': '10001 10001 10001 11111 10001 10001 10001', 'E': '11111 10000 10000 11110 10000 10000 11111', 'C': '01111 10000 10000 10000 10000 10000 01111', 'A': '01110 10001 10001 11111 10001 10001 10001', 'T': '11111 00100 00100 00100 00100 00100 00100'}
def rgb(h): return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))

# ---------------------------------------------------------------- printed matter
def pixels(d, text, x, y, k, col):
    for ch in text:
        for j, row in enumerate(FONT[ch].split()):
            for i, on in enumerate(row):
                if on == '1': d.rectangle([x + i * k, y + j * k, x + (i + 1) * k - 1, y + (j + 1) * k - 1], fill=col)
        x += 6 * k
def torn(im, seed, edge=26, holes=()):
    """Rips the outline of a poster and leaves the white core of the paper along the tear."""
    w, h = im.size; n = paint.noise(w, h, 7, seed); f = paint.noise(w, h, 40, seed + 1); y, x = np.mgrid[0:h, 0:w]; d = np.minimum(np.minimum(x, w - 1 - x), np.minimum(y, h - 1 - y)).astype(float)
    for cx, cy, rx, ry in holes: d = np.minimum(d, (np.hypot((x - cx * w) / (rx * w), (y - cy * h) / (ry * h)) - 1) * min(rx * w, ry * h))
    d = d - edge * (n * 1.7 - .55) - 9 * (f - .5); a = np.asarray(im.convert('RGB'), float); core = np.clip((13 - d) / 5, 0, 1)[..., None]; a = a * (1 - core) + np.array(rgb('cfc6f2')) * core * (.75 + .4 * f[..., None])
    return Image.fromarray(np.dstack([np.clip(a, 0, 255), np.where(d > 0, 255, 0)]).astype(np.uint8), 'RGBA')
def aged(im, seed, stain='2c150d', k=.30):
    a = np.asarray(im.convert('RGB'), float); h, w = a.shape[:2]; n = paint.noise(w, h, 4, seed)[..., None]; g = paint.noise(w, h, 60, seed + 1)[..., None]; a = a * (.80 + .36 * n); a = np.where(g > .70, a * (1 - k) + np.array(rgb(stain)) * k, a); return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
def old_poster(path):
    """The poster of the show before this one: a navy night, cyan stars and a cat on the 32 pixel grid it was drawn on."""
    W, H, k = 66, 78, 12; im = Image.new('RGB', (W, H), rgb('0a2a4a')); d = ImageDraw.Draw(im); r = random.Random(5)
    for y in range(H): d.line([0, y, W, y], fill=tuple(int(a + (b - a) * y / H) for a, b in zip(rgb('0d1f45'), rgb('1a4a7a'))))
    for (x, y, big) in ((7, 24, 1), (57, 22, 1), (13, 41, 0), (59, 46, 0), (4, 52, 0), (50, 30, 0), (20, 27, 0), (8, 63, 1)):
        d.point((x, y), fill=rgb('7ff4ff'))
        if big: d.point([(x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)], fill=rgb('22d8ff'))
    hill = 62
    for x in range(W): hill += r.choice((-1, 0, 0, 1)); hill = max(58, min(66, hill)); d.line([x, hill, x, H], fill=rgb('0b1a33')); d.point((x, hill), fill=rgb('4a7aa8'))
    pixels(d, 'FHECAT', 16, 9, 1, rgb('22e4ff')); c = Image.open(TEX + 'wall_fhecat.png').convert('RGBA').resize((38, 38), Image.NEAREST); im.paste(c, (6, 32), c)
    im = im.resize((W * k, H * k), Image.NEAREST); torn(aged(im, 21, '0b1a33'), 31, 30, ((.02, .30, .07, .05), (.10, 1.0, .22, .10))).save(path)
def new_poster(path, name):
    W, H = 860, 1100; y, x = np.mgrid[0:H, 0:W]; a = np.ones((H, W, 3)) * rgb('ffd21f'); cx, cy = W * .485, H * .60; q = np.hypot(x - cx, y - cy)
    # a pale sun behind the cat, with its edge breaking up into printer's dots
    g = 26; u, v = (x + y) / g, (x - y) / g; dot = np.hypot(u - np.round(u), v - np.round(v)); size = np.clip((q - 285) / 230, 0, 1); size = np.where(q > 515, 0, size * .62); a = np.where((q < 285)[..., None], rgb('fff0a0'), a); a = np.where(((q >= 285) & (dot > size))[..., None] & (q < 515)[..., None], rgb('ffe56b'), a)
    im = Image.fromarray(a.astype(np.uint8)); d = ImageDraw.Draw(im); d.rectangle([22, 22, W - 23, H - 23], outline=rgb('0d0b18'), width=12)
    n = Image.open(name).convert('RGBA'); n = n.resize((690, int(690 * n.height / n.width)), Image.LANCZOS); im.paste(n, (int(W / 2 - 345), 62), n)
    d.rectangle([22, H - 168, W - 23, H - 23], fill=rgb('0d0b18')); d.text((W / 2, H - 95), 'CATS MADE OF INK', font=paint.F('sofia-sans-condensed-latin-900-normal', 104), fill=rgb('ffd21f'), anchor='mm'); aged(im, 8, 'b3480f', .16).save(path)
def wide_poster(path, name):
    W, H = 1360, 660; y, x = np.mgrid[0:H, 0:W]; a = np.ones((H, W, 3)) * rgb('ffd21f'); cx, cy = W * .765, H * .62; q = np.hypot(x - cx, y - cy); g = 24; u, v = (x + y) / g, (x - y) / g; dot = np.hypot(u - np.round(u), v - np.round(v)); size = np.clip((q - 235) / 210, 0, 1) * .62
    a = np.where((q < 235)[..., None], rgb('fff0a0'), a); a = np.where(((q >= 235) & (dot > size))[..., None] & (q < 445)[..., None], rgb('ffe56b'), a); im = Image.fromarray(a.astype(np.uint8)); d = ImageDraw.Draw(im); d.rectangle([20, 20, W - 21, H - 21], outline=rgb('0d0b18'), width=11)
    n = Image.open(name).convert('RGBA'); n = n.resize((700, int(700 * n.height / n.width)), Image.LANCZOS); im.paste(n, (92, 176), n); d.text((92 + 350, 530), 'CATS MADE OF INK', font=paint.F('sofia-sans-condensed-latin-900-normal', 84), fill=rgb('0d0b18'), anchor='mm'); aged(im, 8, 'b3480f', .16).save(path)
def sign(path):
    k = 14; im = Image.new('RGB', (41 * k, 15 * k), rgb('082038')); d = ImageDraw.Draw(im); pixels(d, 'FHECAT', 3 * k, 4 * k, k, rgb('22e4ff')); d.rectangle([k, k, 40 * k - 1, 14 * k - 1], outline=rgb('0f6a8a'), width=k // 2); im.save(path)
def scrap(path, seed, col, ink):
    r = random.Random(seed); im = Image.new('RGB', (420, 520), rgb(col)); d = ImageDraw.Draw(im)
    for i in range(r.randrange(2, 4)): d.rectangle([40, 50 + i * 74, 40 + r.randrange(160, 340), 92 + i * 74], fill=rgb(ink))
    d.ellipse([120, 270, 320, 470], fill=rgb(ink)); torn(aged(im, seed, '0d0b18', .4), seed + 50, 60, ((r.random(), r.random(), .28, .16),)).save(path)

# ---------------------------------------------------------------- the wall and what sticks to it
def bricks():
    m = Mat('bricks'); v = m.mapping((1, 1, 1), (math.pi / 2, 0, 0)); b = m.n.new('ShaderNodeTexBrick'); b.offset = .5
    for k, x in dict(Scale=1.0, **{'Mortar Size': .010, 'Mortar Smooth': .25, 'Bias': -.1, 'Brick Width': .46, 'Row Height': .165}).items(): b.inputs[k].default_value = x
    b.inputs['Color1'].default_value = hx('42326f'); b.inputs['Color2'].default_value = hx('6a4a7a'); b.inputs['Mortar'].default_value = hx('161228'); wob = m.n.new('ShaderNodeVectorMath'); wob.operation = 'ADD'; m.link(v, wob.inputs[0]); s = m.n.new('ShaderNodeVectorMath'); s.operation = 'SCALE'; s.inputs['Scale'].default_value = .030; n0 = m.n.new('ShaderNodeTexNoise'); n0.inputs['Scale'].default_value = 5; m.link(v, n0.inputs['Vector']); m.link(n0.outputs[1], s.inputs[0]); m.link(s.outputs[0], wob.inputs[1]); m.link(wob.outputs[0], b.inputs['Vector'])
    a = m.noise(v, 1.0, 8, .65, .6); f = m.noise(v, 13, 6, .7); c = m.mix(b.outputs[0], '2c150d', m.math('MULTIPLY', m.math('GREATER_THAN', a, .60), .45)); c = m.mix(c, '161228', m.math('MULTIPLY', f, .55))
    pl = m.math('GREATER_THAN', m.math('ADD', a, m.math('MULTIPLY', f, .12)), .665); c = m.mix(c, m.mix('5a4590', '2f2554', f), pl); m.color(m.dirt(c, amount=.6, dist=.5)).set(rough=.92, spec=.12)
    m.bump(m.math('SUBTRACT', m.math('MULTIPLY', f, .35), m.math('MULTIPLY', b.outputs[1], .9)), .8, .03); return m.m
def printed(path, back='deae7d', rough=.72):
    """A sheet with a picture on the front, bare paper on the back and paste wrinkles all over."""
    m = Mat('printed'); im = m.n.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(path); m.link(m.tc.outputs['UV'], im.inputs[0]); g = m.n.new('ShaderNodeNewGeometry'); m.color(m.mix(im.outputs[0], back, g.outputs['Backfacing'])).set(rough=rough, spec=.25)
    if Image.open(path).mode == 'RGBA': m.link(im.outputs[1], m.b.inputs['Alpha'])
    v = m.mapping((3.2, 1, 1.1)); m.bump(m.noise(v, 3.0, 5, .6, 1.2), .55, .03); return m.m
def sheet(w, h, loc, mat, curl=None, nu=64, nv=80, tilt=0, seed=1, wave=.006, name='sheet', index=0):
    """Pasted paper facing -y. curl = (u, v, du, dv, radius): everything past the line through (u, v) rolls off the wall along (du, dv)."""
    r = random.Random(seed); ph = [r.uniform(0, 6.3) for _ in range(6)]; V, F, U = [], [], []; ct, st = math.cos(tilt), math.sin(tilt)
    for j in range(nv + 1):
        for i in range(nu + 1):
            u, v = i / nu, j / nv; x, z = (u - .5) * w, (v - .5) * h; y = -wave * (1.2 + math.sin(9 * u + ph[0] + 3 * math.sin(4 * v + ph[1])) + .6 * math.sin(23 * v + ph[2]))
            if curl:
                cu, cv, du, dv, R = curl; l = math.hypot(du, dv); du, dv = du / l, dv / l; s = (x - (cu - .5) * w) * du + (z - (cv - .5) * h) * dv
                if s > 0: a = min(s / R, 4.6); k = R * math.sin(a) - s; x, z, y = x + k * du, z + k * dv, y - R * (1 - math.cos(a)) - max(0, s / R - 4.6) * .02
            V.append((x * ct - z * st, y, x * st + z * ct)); U.append((u, v))
    for j in range(nv):
        for i in range(nu): a = j * (nu + 1) + i; F.append((a, a + 1, a + nu + 2, a + nu + 1))
    me = bpy.data.meshes.new(name); me.from_pydata(V, [], F); uv = me.uv_layers.new()
    for p in me.polygons:
        for li, vi in zip(p.loop_indices, p.vertices): uv.data[li].uv = U[vi]
    me.update(); o = kit._add(me, name, mat, loc, smooth=True); o.pass_index = index; return o
def tube_of_paper(p, q, r, mat, end):
    """A rolled poster from p to q, with the hollow end visible."""
    d = Vector(q) - Vector(p); rot = d.to_track_quat('Z', 'Y').to_euler(); lathe([(r, 0), (r, d.length)], p, rot, mat, 20, 'roll'); torus(r * .72, r * .28, q, rot, end, 20); cyl(r * .5, .02, q, rot, ink(), 14)
def lamp_shade(x, y, z, r, mat, yaw=0):
    lathe([(.045, .24), (.06, .20), (.075, .13), (r, 0), (r - .012, 0), (.06, .115)], (x, y, z), (.0, yaw, 0), mat, 40, 'shade'); tube([(x, y, z + .24), (x + .03, y + .06, z + .7), (x, y + .1, z + 1.6)], .011, iron())

def build(view='room'):
    late = view == 'header'  # the old show is gone and the cat has moved along the plank
    X = 2.05 if late else -.26
    rnd = random.Random(11); old_poster(TEX + 'wall_old.png'); new_poster(TEX + 'wall_new.png', TEX + 'wall_name.png'); sign(TEX + 'wall_sign.png')
    for i, (a, b) in enumerate((('8a5a7a', '3c1a3a'), ('3f7d78', '12302f'), ('b07a5a', '472314'))): scrap(TEX + f'wall_scrap{i}.png', 70 + i, a, b)
    planks(14, 5.4, 22, (0, .1, 0), mat=wood('170b08', '472314', '6a381d', 'Y'), along='Y', seed=5); box((14, .2, 4.6), (0, BK + .1, 2.3), mat=bricks(), bevel=0)
    skirt = wood('0d0b18', '2c150d', '6a381d', 'X', wear=.5); box((14, .07, .26), (0, BK - .035, .13), mat=skirt); [box((14, .05, .05), (0, BK - .05, .27), mat=skirt)]
    # ceiling: beam, joists, pipe
    bm = wood('170b08', '472314', '925530', 'X', wear=.6); box((14, .26, .28), (0, .95, 3.20), mat=bm, bevel=.03)
    for i in range(12): box((.15, 3.2, .18), (-6 + i * 1.12, .3, 3.42), mat=wood('170b08', '2c150d', '6a381d', 'Y'), bevel=.02)
    planks(14, 4, 12, (0, .2, 3.56), mat=wood('0d0b18', '2c150d', '472314', 'X'), along='X', seed=2)
    for z in (2.96,): tube([(-7, BK - .10, z), (-3, BK - .10, z), (2, BK - .10, z), (7, BK - .10, z)], .035, metal('3f7d78', '472314', 'aee8d6', .5, .6, .7))
    # layers of old paper under everything
    for i, (x, z, w, h, t) in enumerate(((-3.55, 2.35, .85, 1.05, .06), (-3.95, 1.15, .9, 1.1, -.08), (1.42, 2.30, .8, 1.0, -.05), (1.30, 1.05, .74, .95, .07), (4.75, 1.75, .95, 1.2, .05), (-5.2, 1.9, 1.0, 1.25, .04))): late and i < 4 or sheet(w, h, (x, BK - .012, z), printed(TEX + f'wall_scrap{i % 3}.png'), None, 24, 30, t, 20 + i)
    # the poster of the last show, and the new one going over it
    if late: wide_poster(TEX + 'wall_wide.png', TEX + 'wall_name.png'); sheet(3.90, 1.89, (1.10, BK - .05, 1.90), printed(TEX + 'wall_wide.png', 'e8cf9a', .5), (.925, .86, .62, .78, .13), 128, 72, .006, 4, .007, 'new')
    else: sheet(2.36, 2.80, (-2.06, BK - .022, 1.62), printed(TEX + 'wall_old.png', 'cfc6f2'), (.055, .06, -.85, -.55, .13), 72, 84, .012, 3, .007, 'old')
    if not late: sheet(2.12, 2.71, (-.18, BK - .05, 1.66), printed(TEX + 'wall_new.png', 'e8cf9a', .5), (.86, .885, .62, .78, .15), 84, 96, -.010, 4, .007, 'new')
    # the cats of the new show, pasted up in rows
    paper_ = Mat('slotpaper').color('b9b2a8').set(rough=.8, spec=.12).m; n = 0
    for r, z in enumerate((2.37, 1.43) if late else (2.27, 1.33)):
        for c in (-6.75, -5.82, -4.89, .92, 1.85, 2.78) if late else (0, .93, 1.86, 2.79): sheet(.86, .86, (2.42 + c + rnd.uniform(-.01, .01), BK - .03, z + rnd.uniform(-.012, .012)), paper_, None, 20, 20, rnd.uniform(-.018, .018), 40 + n, .004, 'cat', 100 + n); n += 1
    # trestles and a plank with a lifetime of drips
    leg = wood('472314', '925530', 'deae7d', 'Z', wear=.55); top = wood('6a381d', 'bb7d4d', 'deae7d', 'X', wear=.6); py, pz = .72, .86
    for x in (X - 1.16, X + 1.24):
        for s in (-1, 1):
            for e in (-1, 1): box((.06, .055, .90), (x + e * .13, py + s * .20, .42), (s * .20, e * .16, 0), leg, .01)
            box((.36, .04, .05), (x, py + s * .245, .26), mat=leg, bevel=.008)
        box((.30, .50, .07), (x, py, pz - .035), mat=leg, bevel=.012)
    for i, y in enumerate((-.135, .135)): box((3.02, .255, .055), (X + .06 + i * .05, py + y, pz + .03), (0, rnd.uniform(-.004, .004), 0), top, .012)
    drip = Mat('paint').color('ffc21f').set(rough=.25, coat=.6).m
    for x, l in ((-.86, .10), (-.79, .17), (-.29, .07), (.68, .14), (.76, .22), (.83, .09), (1.12, .12)): x += X; box((.045, .012, l), (x, py - .272, pz + .03 - l / 2 + .02), mat=drip, bevel=.006); ball(.024, (x, py - .272, pz + .05 - l), mat=drip, seg=12)
    for x, y, r in ((.66, -.12, .11), (.88, .02, .07), (-.79, -.10, .09)): b = ball(r, (X + x, py + y, pz + .058), (1, .8, .06), drip, seg=20)
    # paste bucket with the brush across it
    bx, by, bz = X + (-.92 if late else 1.06), py - .01, pz + .058; tinm = metal('5a4590', '472314', 'cfc6f2', .35, .8, .35); lathe([(.135, 0), (.175, .25), (.186, .255), (.186, .272), (.165, .272), (.150, .16), (0, .16)], (bx, by, bz), mat=tinm, seg=40, name='bucket'); cyl(.158, .02, (bx, by, bz + .205), mat=Mat('paste').color('fff0c8').set(rough=.2, coat=.7).m, seg=36)
    tube([(bx - .18, by, bz + .25), (bx - .15, by - .16, bz + .16), (bx, by - .22, bz + .10), (bx + .15, by - .16, bz + .16), (bx + .18, by, bz + .25)], .008, iron()); hb = wood('925530', 'deae7d', 'fff0c8', 'X')
    cyl(.020, .52, (bx + .20, by - .03, bz + .375), (0, 1.22, .15), hb, 14); box((.10, .20, .05), (bx - .045, by + .005, bz + .287), (0, -.35, .15), wood('6a381d', '925530', 'deae7d', 'Y')); box((.13, .19, .034), (bx - .145, by + .02, bz + .250), (0, -.35, .15), Mat('bristle').color('deae7d').set(rough=.95).m)
    # ladder leaning on the wall between the new poster and the cats
    lx_ = -1.24 if late else 1.43
    for s in (-1, 1): box((.055, .085, 3.35), (lx_ + s * .19, 1.17, 1.60), (-.30, 0, 0), leg, .012)
    for i in range(9): z = .28 + i * .345; cyl(.022, .38, (lx_, 1.17 + (z - 1.60) * math.tan(.30), z), (0, math.pi / 2, 0), wood('925530', 'bb7d4d', 'deae7d', 'X'), 12)
    # the sign of the last show, taken down and still flickering
    if late: area('old', 'ff4f9a', 16, (5.6, -1.2, 2.2), (3.6, 1.4, 1.6), .4, 1.6)
    else:
        sx, sy, sz = -2.62, .62, .40; tilt = -.20; box((1.42, .20, .56), (sx, sy + .10, sz), (tilt, 0, .10), enamel('183059', '0d0b18', '62c2b4'), .02); f = plane(1.30, .46, (sx + .0, sy - .012, sz + .002), (tilt, 0, .10), image_mat(TEX + 'wall_sign.png', 3.2), 'sign'); glow(f, 'old')
        area('old', '22d8ff', 16, (sx + .02, sy - .10, sz + .03), (sx + .15, sy - 1.5, .1), 1.2, .4); tube([(sx + .70, sy + .16, .22), (sx + .92, sy - .05, .04), (sx + 1.25, sy - .55, .035), (sx + .95, sy - .95, .035), (sx + 1.35, sy - 1.15, .035)], .016, Mat('cable').color('15151b').set(rough=.5).m)
    # rolled posters in a crate, front left; a barrel of them on the right as a dark shape
    yel = Mat('yrolls').color('ffd21f').set(rough=.6).m; navy = Mat('nrolls').color('1a4a7a').set(rough=.6).m; pap = paper('f4e3b8'); cr = wood('2c150d', '6a381d', 'bb7d4d', 'X', wear=.6)
    cx, cy = -3.12, -1.35
    for s in (-1, 1):
        for i in range(3): box((.92, .035, .17), (cx, cy + s * .30, .12 + i * .20), (0, rnd.uniform(-.015, .015), 0), cr, .01); box((.035, .60, .17), (cx + s * .46, cy, .12 + i * .20), mat=wood('2c150d', '6a381d', 'bb7d4d', 'Y', wear=.6), bevel=.01)
        for e in (-1, 1): box((.07, .07, .66), (cx + e * .43, cy + s * .285, .33), mat=wood('170b08', '472314', '925530', 'Z', wear=.6), bevel=.01)
    for i in range(11): x, y = cx + rnd.uniform(-.34, .34), cy + rnd.uniform(-.18, .18); tube_of_paper((x, y, .08), (x + rnd.uniform(-.16, .16), y + rnd.uniform(-.08, .10), rnd.uniform(.88, 1.22)), rnd.uniform(.045, .062), navy if i in (3, 8) and not late else yel, pap)
    lathe([(.36, 0), (.40, .30), (.41, .55), (.36, .95), (.34, .95), (.34, .10)], (3.55, -1.0, 0), mat=wood('0d0b18', '2c150d', '6a381d', 'Z', wear=.5), seg=36, name='barrel'); [torus(r, .016, (3.55, -1.0, z), mat=iron()) for r, z in ((.375, .14), (.412, .52), (.372, .86))]
    for i in range(9): a = rnd.uniform(0, 6.3); q = rnd.uniform(0, .22); x, y = 3.55 + q * math.cos(a), -1.0 + q * math.sin(a); tube_of_paper((x, y, .3), (x + rnd.uniform(-.18, .18), y + rnd.uniform(-.05, .1), rnd.uniform(1.18, 1.52)), rnd.uniform(.05, .07), paper('925530') if i % 3 else yel, pap)
    # what came off the wall lies on the floor
    for i in range(16):
        a, x, y = rnd.uniform(0, 6.3), rnd.gauss(-1.0, .75), rnd.uniform(-.75, .35); w, h = rnd.uniform(.12, .34), rnd.uniform(.08, .2)
        me = [(math.cos(t) * w * rnd.uniform(.6, 1), math.sin(t) * h * rnd.uniform(.6, 1), .035 + rnd.uniform(0, .05)) for t in [k * 6.283 / 9 for k in range(9)]]; m = bpy.data.meshes.new('scrap'); m.from_pydata(me, [], [tuple(range(9))]); m.update(); kit._add(m, 'scrap', (yel if late else navy, pap, pap if late else navy, yel)[i % 4], (x + (X + .26), y, 0), (0, 0, a))
    for x, y, r, l, w, m in ((.10, -.42, .085, 1.15, .12, yel), (.22, -.22, .075, 1.05, .05, yel), (.16, -.33, .07, 1.1, .09, pap)): e = Vector((math.cos(w), math.sin(w), 0)) * l; z = r + .03 + (.13 if m is pap else 0); x += X + .26 - (2.2 if late else 0); tube_of_paper((x, y, z), (x + e.x, y + e.y, z), r, m, pap)
    pts = [(-.95 + math.cos(a) * (.42 + .12 * math.sin(3 * a + 1)), -.55 + math.sin(a) * (.13 + .03 * math.sin(2 * a)), .032) for a in [2 * math.pi * i / 48 for i in range(48)]]; me = bpy.data.meshes.new('pool'); me.from_pydata(pts, [], [tuple(range(48))]); me.update(); kit._add(me, 'pool', ink('183059')).pass_index = 3
    # work lamp: hangs on the beam and points at the poster
    lx, ly, lz = (3.22 if late else 1.02), -.42, 2.52; lamp_shade(lx, ly, lz, .27, enamel('66101b', '15151b', 'e0283a')); bulb = ball(.055, (lx, ly, lz + .015), mat=emit('ffe0a0', 26, 'bulb'), seg=16); bulb.pass_index = 2; glow(bulb, 'lamp')
    point('lamp', 'ffae52', 70, (lx, ly - .05, lz - .12), .06); spot('lamp', 'ffb85a', 420, (lx + .35, ly - 1.9, lz + .45), (1.0 if late else -.28, BK, 1.62), 76 if late else 62, .8, .10); spot('lamp', 'ffae52', 110, (lx, ly, lz - .03), (lx - .4, ly + .3, 0), 100, .8, .06)
    # cold light through a window behind the viewer: its bars lie across the old poster
    mx, my, mz = -5.4, -5.2, 4.7; to = Vector((-2.95, BK, 1.85)); src = Vector((mx, my, mz)); ax = (to - src).normalized(); spot('moon', '8fa6ff', 2100, src, to, 24, .12, .009); q = ax.to_track_quat('-Z', 'Y').to_euler(); c = src + ax * 2.4; R = q.to_matrix()
    bar = Mat('gobo').color('000000').m
    for i in range(-3, 4):
        for (w, h, dx, dz) in ((.040, 1.8, i * .21, 0), (1.8, .040, 0, i * .25)): o = box((w, h, .02), c + R @ Vector((dx, dz, 0)), tuple(q), bar, 0); o.visible_camera = False
    area('moon', '6c8cff', 60, (-4.6, -3.0, 3.2), (-1.0, .6, .9), 1.4, 1.4, 90)
    area('amb', '8f7fd6', 120, (-2.5, -5.5, 4.4), (.6, .9, .9), 4, 3); area('amb', 'ff9a63', 34, (4.6, -2.6, 2.9), (2.8, 1.7, 1.4), 2.2, 2.2)
    cat((X, py - .01, pz + .058), .262)
    if view == 'room': camera((-.02, -6.9, 1.58), (-.02, 0, 1.30), 35)
    else: camera((.30, -6.9, 1.58), (.30, 0, 1.80 if late else 1.30), 35 * 640 / 750)
SIZE = {'room': (640, 300), 'cover': (750, 300), 'header': (750, 250)}
if __name__ == '__main__':
    a = sys.argv[1:] + [None] * 3; view = a[2] or 'room'; kit.W, kit.H = SIZE[view]; reset(int(a[1] or 48)); build(view); bake('wall' if view == 'room' else 'wall_' + view, a[0] or HERE + '/bake')
