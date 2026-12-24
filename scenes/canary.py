"""The canary room: a watch room high over the city. A cage, a bird that guards an old kind of lock, and a cat that cannot look away."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
import paint
from paint import c as rgb, noise, F
from PIL import Image, ImageDraw, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__)); TEX = HERE + '/tex/canary_'
SANS, STEN = 'sofia-sans-condensed-latin-900-normal', 'saira-stencil-one-latin-400-normal'
def save(a, name): Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).save(TEX + name + '.png')
def t255(h): return tuple(int(v * 255) for v in rgb(h))

# ---------------------------------------------------------------- pictures
def paint_sky(n=440, seed=11):
    """Two pictures of the same view: the night with its lit windows, and the dawn that is added on top of it."""
    r = np.random.default_rng(seed); yy, xx = np.mgrid[0:n, 0:n] / n; hz = .80
    def grad(stops):
        y = np.clip(yy / hz, 0, 1.3); return np.stack([np.interp(y, [s[0] for s in stops], [rgb(s[1])[k] for s in stops]) for k in range(3)], -1)
    im = grad([(0, '080d1e'), (.35, '183059'), (.62, '42326f'), (.80, '5a4590'), (.92, '961f66'), (1.0, 'd53d86'), (1.1, 'ee6141')])
    st = noise(n, n, 3, seed)[:, :]; band = np.asarray(Image.fromarray((r.random((26, 5)) * 255).astype(np.uint8)).resize((n, n), Image.BICUBIC), float) / 255
    cl = np.clip((band * .6 + st * .55 - .56) * 5, 0, 1) * np.clip((yy - .16) * 5, 0, 1); im = im * (1 - .55 * cl[..., None]) + rgb('2f2554') * .55 * cl[..., None]
    for _ in range(46):
        x, y = r.integers(2, n - 3), int(r.uniform(.01, .5) * n); im[y:y + 2, x:x + 2] = rgb('cfc0f0') * r.uniform(.35, 1)
    mx, my, mr = .367, .200, .058; d = np.hypot(xx - mx, yy - my); m = noise(n, n, 11, seed + 2); im += (np.exp(-d / (mr * 1.5)) * .55)[..., None] * rgb('b8dcee'); disk = (d < mr)[..., None]
    im = np.where(disk, rgb('fff6c2') * (.80 + .26 * m[..., None]), im); im = np.where(disk & (noise(n, n, 14, seed + 4) > .56)[..., None], im * .74 + rgb('42326f') * .26, im)
    # dawn: a sun that lifts itself over the roofs, clouds lit from below
    sx, sy = .50, .715; ds = np.hypot(xx - sx, (yy - sy)); an = np.arctan2(yy - sy, xx - sx); ray = .5 + .5 * np.sin(an * 22 + 1.2 * np.sin(an * 7)); g = np.exp(-ds / .30)
    e = lambda r_, p_=1.6: np.exp(-(ds / r_) ** p_)
    dw = rgb('ffb01c') * (1.8 * e(.215) * (.62 + .50 * ray))[..., None] + rgb('ff7a2e') * (.92 * e(.52, 2.4) * (1 - .8 * e(.20)) * (.86 + .22 * ray))[..., None] + rgb('e0605a') * (.40 * np.exp(-((ds - .58) / .20) ** 2))[..., None] + rgb('7c4a9a') * (.30 * np.clip(ds / .7, 0, 1))[..., None]
    edge = np.clip(np.roll(cl, -4, 0) - cl, 0, 1); dw += rgb('ffd21f') * (cl * .30 * (.3 + g) + edge * 1.5 * (.25 + g))[..., None]; dw = np.where((ds < .078)[..., None], rgb('b27d0a') * .7, dw); dw = np.where((ds < .068)[..., None], rgb('ffe56b') * 1.5, dw)
    # roofs
    for layer, (base, top, col, rim) in enumerate([(.80, .20, '42326f', .55), (.86, .19, '2f2554', .30), (.97, .18, '161228', .10)]):
        x = -6
        while x < n:
            bw = int(r.uniform(.045, .10) * n * (1 + .25 * layer)); mid = abs((x + bw / 2) / n - .5); bh = int((base - r.uniform(.02, top) * (.30 + 1.5 * mid)) * n); a, b = max(x, 0), min(x + bw, n); body = rgb(col) * r.uniform(.82, 1.15)
            def put(y0, y1, x0, x1): im[max(0, y0):y1, max(0, x0):max(0, x1)] = body; dw[max(0, y0):y1, max(0, x0):max(0, x1)] = rgb('ff9a63') * rim * .30
            put(bh, n, a, b); k = r.random(); c_ = x + bw // 2
            if k < .28: put(bh - int(.055 * n), bh, c_ - 1, c_ + 2); im[max(0, bh - int(.055 * n)):bh - int(.055 * n) + 3, c_ - 1:c_ + 2] = rgb('e0283a')
            elif k < .50: put(bh - 14, bh, c_ - 8, c_ + 10); put(bh - 20, bh - 14, c_ - 5, c_ + 7)
            elif k < .72:
                for i in range(bw // 2): put(bh - i // 2, bh, x + i, x + bw - i)
            dw[bh:, b - 2 if x < n / 2 else a:b if x < n / 2 else a + 2] += rgb('ffd21f') * rim
            cw, ch = 8 + 2 * layer, 10 + 3 * layer
            for wy in range(bh + 8, n - 6, ch):
                for wx in range(a + 5, b - cw + 2, cw):
                    if r.random() < .30 - .03 * layer: q = r.random(); im[wy:wy + ch // 2, wx:wx + cw // 2] = rgb('ffd21f' if q < .5 else 'ffae52' if q < .82 else '62c2b4') * r.uniform(.5, 1.0)
            x += bw + int(r.uniform(0, 5))
    save(im, 'city'); save(dw, 'dawn')
def aged(a, seed, tint='925530', k=.45, lo=.74):
    h, w = a.shape[:2]; n = noise(w, h, 4, seed)[..., None]; g = noise(w, h, 26, seed + 1)[..., None]; a = a * (.74 + .46 * n); return np.where(g > lo, a * (1 - k) + rgb(tint) * k, a)
def paint_gauge(n=256):
    im = Image.new('RGB', (n, n), t255('f6dcb4')); d = ImageDraw.Draw(im); m = n / 2; ink_ = t255('15151b'); P = lambda a, r: (m + math.cos(a) * r * m, m + math.sin(a) * r * m); A = lambda t: math.radians(135 + 270 * t)
    d.arc([m * .22, m * .22, n - m * .22, n - m * .22], 135 + 270 * .70, 405, fill=t255('c9352c'), width=int(m * .20)); d.arc([m * .22, m * .22, n - m * .22, n - m * .22], 135, 135 + 270 * .24, fill=t255('2f918a'), width=int(m * .20))
    for i in range(11): t = i / 10; d.line([P(A(t), .88), P(A(t), .64 if i % 5 else .56)], fill=ink_, width=9)
    d.text((m, m * 1.52), '!', font=F(SANS, 74), fill=ink_, anchor='mm'); save(aged(np.asarray(im, float) / 255, 5), 'gauge')
def paint_lock(w=300, h=360):
    """The lock that is getting old: a section through a padlock, its keyway bent into the curve that old signatures stand on."""
    im = Image.new('RGB', (w, h), t255('264f86')); d = ImageDraw.Draw(im); L, S, Y = t255('b8dcee'), t255('3f7bb3'), t255('ffd21f')
    for i in range(0, w, 20): d.line([(i, 0), (i, h)], fill=t255('2b588f'), width=1)
    for i in range(0, h, 20): d.line([(0, i), (w, i)], fill=t255('2b588f'), width=1)
    d.rectangle([10, 10, w - 11, h - 11], outline=L, width=4); cx = w / 2
    d.arc([cx - 62, 34, cx + 62, 178], 180, 360, fill=L, width=20); d.line([(cx - 52, 106), (cx - 52, 146)], fill=L, width=20); d.line([(cx + 52, 106), (cx + 52, 146)], fill=L, width=20)
    d.rounded_rectangle([cx - 88, 142, cx + 88, 288], 16, fill=t255('183059'), outline=L, width=8)
    pts = [(t, math.sqrt(max(t ** 3 - 1.05 * t + .72, 0))) for t in np.linspace(-1.268, 1.62, 90)]; q = [(cx + k * y * 30, 206 + x * 32) for k in (-1, 1) for x, y in (pts[::-1] if k < 0 else pts)]
    d.polygon(q, fill=t255('0d0b18')); d.line(q, fill=Y, width=8, joint='curve')
    for x0, y0, x1, y1 in ((24, 142, 24, 288), (cx - 88, 304, cx + 88, 304)): d.line([(x0, y0), (x1, y1)], fill=S, width=4); [d.line([(x - (6 if x0 == x1 else 0), y - (0 if x0 == x1 else 6)), (x + (6 if x0 == x1 else 0), y + (0 if x0 == x1 else 6))], fill=S, width=4) for x, y in ((x0, y0), (x1, y1))]
    d.text((cx, 330), 'THE OLD LOCK', font=F(SANS, 40), fill=L, anchor='mm'); save(aged(np.asarray(im, float) / 255, 8, '0f1a38', .4, .70), 'lock')
def paint_form(w=220, h=240):
    im = Image.new('RGB', (w, h), t255('f6dcb4')); d = ImageDraw.Draw(im); k = t255('472314'); d.rectangle([0, 0, w, 44], fill=t255('183059')); d.text((w / 2, 23), 'WATCH', font=F(SANS, 52), fill=t255('fff6c2'), anchor='mm')
    for i in range(6): y = 70 + i * 27; d.line([(18, y), (w - 18 if i % 3 else w - 70, y)], fill=k, width=5); d.line([(18, y), (40, y)], fill=t255('15151b'), width=9)
    s = Image.new('RGBA', (w, h), (0, 0, 0, 0)); e = ImageDraw.Draw(s); rd = t255('c9352c') + (255,); x, y = 140, 160; e.ellipse([x - 60, y - 60, x + 60, y + 60], fill=t255('f6dcb4') + (255,), outline=rd, width=14); e.polygon([(x - 13, y - 38), (x + 13, y - 38), (x + 5, y + 10), (x - 5, y + 10)], fill=rd); e.ellipse([x - 11, y + 18, x + 11, y + 40], fill=rd); s = s.rotate(12, Image.BICUBIC, center=(x, y)); im.paste(s, (0, 0), s); save(aged(np.asarray(im, float) / 255, 4, k=.25), 'form')
def paint_drum(w=512, h=200):
    im = Image.new('RGB', (w, h), t255('f6dcb4')); d = ImageDraw.Draw(im)
    for i in range(0, w, 32): d.line([(i, 0), (i, h)], fill=t255('deae7d'), width=3)
    for k, (y0, col) in enumerate(((52, '15151b'), (100, 'c9352c'), (148, '15151b'))):
        p = [(x, y0 + math.sin(x * .39) * (3 + 17 * max(0, math.sin(x * .049 + k * 1.7)) ** 4) * (1 if (x // 4) % 2 else -1)) for x in range(0, w, 4)]; d.line(p, fill=t255(col), width=5)
    save(aged(np.asarray(im, float) / 255, 6, k=.2), 'drum')
def paint_fire(w=200, h=240):
    im = Image.new('RGB', (w, h), t255('971b22')); d = ImageDraw.Draw(im); d.rectangle([8, 8, w - 9, h - 9], outline=t255('ff9a63'), width=5); d.text((w / 2, 40), 'FIRE', font=F(SANS, 66), fill=t255('fff6c2'), anchor='mm'); d.rounded_rectangle([28, 74, w - 29, h - 30], 8, fill=t255('0f1a38'), outline=t255('d5d3d8'), width=6)
    d.ellipse([w / 2 - 30, 116, w / 2 + 30, 176], fill=t255('c9352c'), outline=t255('ffe56b'), width=7); d.line([(50, 196), (90, 88)], fill=t255('76aed6'), width=5); save(aged(np.asarray(im, float) / 255, 9, '2c150d', .55, .68), 'fire')
def paint_mug(w=256, h=128):
    """The mark, wrapped round the mug: a tapered slit with a drop under it."""
    im = Image.new('RGB', (w, h), t255('d5d3d8')); d = ImageDraw.Draw(im); k = t255('15151b'); x = w // 2; d.polygon([(x - 13, 22), (x + 13, 22), (x + 4, 74), (x - 4, 74)], fill=k); d.ellipse([x - 9, 82, x + 9, 102], fill=k); d.rectangle([0, 0, w, 9], fill=t255('183059')); save(aged(np.asarray(im, float) / 255, 12, '472314', .5, .76), 'mug')

def paint_seed(w=256, h=120):
    im = np.zeros((h, w, 4)); t = Image.new('L', (w, h)); d = ImageDraw.Draw(t); d.text((w / 2, h / 2), 'SEED', font=F(STEN, 104), fill=255, anchor='mm'); a = np.asarray(t, float) / 255 * np.clip((noise(w, h, 14, 3) - .34) * 9, 0, 1); im[..., :3] = rgb('211a3c'); im[..., 3] = a; Image.fromarray((im * 255).astype(np.uint8), 'RGBA').save(TEX + 'seed.png')
def paint_beam(w=720, h=420):
    """Two sweeps of a turning light through dusty air."""
    yy, xx = np.mgrid[0:h, 0:w]; x, y = (xx - w / 2) / 100, (yy - h / 2) / 100; r = np.hypot(x, y); a = np.arctan2(y, x); f = lambda c_, s_: np.exp(-(np.abs(np.angle(np.exp(1j * (a - c_)))) / s_) ** 3); n = noise(w, h, 5, 31)
    k = (f(math.pi - .22, .17) * np.exp(-r / 2.8) + f(.30, .15) * .40 * np.exp(-r / 1.7)) * (.65 + .7 * n) + .55 * np.exp(-r / .34); e = np.clip(np.minimum(np.minimum(xx, w - xx), np.minimum(yy, h - yy)) / 40, 0, 1); save((k * e)[..., None] ** .6 * rgb('f0301c'), 'beam')
# ---------------------------------------------------------------- shapes
def mesh(v, f, mat, name='mesh', smooth=False, uv=None):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(p) for p in v], [], f); me.update()
    if uv:
        u = me.uv_layers.new()
        for p in me.polygons:
            for li in p.loop_indices: u.data[li].uv = uv[me.loops[li].vertex_index]
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    if mat: me.materials.append(mat)
    if smooth:
        for p in me.polygons: p.use_smooth = True
    return o
def hoop(profile, loc, rot=(math.pi / 2, 0, 0), mat=None, seg=96, name='hoop'):
    """A closed profile [(radius, height)...] turned round z without caps. The default turn makes it a window ring facing the room."""
    n = len(profile); v = [(r * math.cos(2 * math.pi * i / seg), r * math.sin(2 * math.pi * i / seg), z) for r, z in profile for i in range(seg)]
    f = [(j * seg + i, j * seg + (i + 1) % seg, ((j + 1) % n) * seg + (i + 1) % seg, ((j + 1) % n) * seg + i) for j in range(n) for i in range(seg)]
    o = mesh(v, f, mat, name, True); o.location = loc; o.rotation_euler = rot; b = o.modifiers.new('b', 'BEVEL'); b.width = .012; b.segments = 2; b.limit_method = 'ANGLE'; o.modifiers.new('e', 'EDGE_SPLIT').split_angle = math.radians(38); return o
def wall_with_hole(x0, x1, z0, z1, cx, cz, r, y, mat, depth=.4):
    an = sorted([2 * math.pi * i / 96 for i in range(96)] + [math.atan2(z - cz, x - cx) % (2 * math.pi) for x in (x0, x1) for z in (z0, z1)]); v = []
    for a in an:
        c_, s_ = math.cos(a), math.sin(a); t = min(((x1 if c_ > 0 else x0) - cx) / c_ if abs(c_) > 1e-9 else 1e9, ((z1 if s_ > 0 else z0) - cz) / s_ if abs(s_) > 1e-9 else 1e9)
        v += [(cx + c_ * t, y, cz + s_ * t), (cx + c_ * r, y, cz + s_ * r), (cx + c_ * r, y + depth, cz + s_ * r)]
    n = len(an); return mesh(v, [q for i in range(n) for k in (((i + 1) % n) * 3,) for q in ((i * 3, i * 3 + 1, k + 1, k), (i * 3 + 1, i * 3 + 2, k + 2, k + 1))], mat, 'wall')
def prism(poly, x0, x1, mat, bevel=.015, name='prism'):
    """A side view [(y, z)...] pulled along x."""
    n = len(poly); o = mesh([(x, y, z) for x in (x0, x1) for y, z in poly], [tuple(range(n))[::-1], tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], mat, name); b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 2; return o
def ribbon(path, side, mat, name='ribbon', uv=False):
    """A strip of paper: a path and the direction of its width."""
    s = Vector(side) / 2; v = [q for p in path for q in (Vector(p) - s, Vector(p) + s)]; n = len(path)
    o = mesh(v, [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(n - 1)], mat, name, True, [(k / (n - 1), j) for k in range(n) for j in (0, 1)] if uv else None); return o
def disc(r, loc, mat, name='disc', n=56):
    """A round picture facing the room."""
    p = [(math.cos(2 * math.pi * i / n), math.sin(2 * math.pi * i / n)) for i in range(n)]; o = mesh([(a * r, 0, b * r) for a, b in p], [tuple(range(n))], mat, name, uv=[(.5 + a / 2, .5 + b / 2) for a, b in p]); o.location = loc; return o
def wrap(o, mid, half, z0, z1):
    """Lays a picture on a turned shape: centred on angle `mid`, `half` radians to each side; the rest of the shape is cut away."""
    me = o.data; u = me.uv_layers.new(); drop = []
    for p in me.polygons:
        c_ = p.center; a = (math.atan2(c_.y, c_.x) - mid + math.pi) % (2 * math.pi) - math.pi
        if abs(a) > half or len(p.vertices) != 4: drop.append(p.index)
        for li in p.loop_indices: q = me.vertices[me.loops[li].vertex_index].co; b = (math.atan2(q.y, q.x) - mid + math.pi) % (2 * math.pi) - math.pi; u.data[li].uv = (.5 + b / half / 2, (q.z - z0) / (z1 - z0))
    import bmesh; bm = bmesh.new(); bm.from_mesh(me); bm.faces.ensure_lookup_table(); bmesh.ops.delete(bm, geom=[bm.faces[i] for i in drop], context='FACES'); bm.to_mesh(me); bm.free(); return o
def rod(a, b, r, mat, seg=10, name='rod'):
    a, b = Vector(a), Vector(b); d = b - a; o = cyl(r, d.length, tuple((a + b) / 2), mat=mat, seg=seg, bevel=r * .3, name=name); o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); return o
def bolt(x, y, z, r=.018, mat=None): return cyl(r, .03, (x, y, z), (math.pi / 2, 0, 0), mat or iron(), 8, name='bolt')

# ---------------------------------------------------------------- materials
@once
def brickwork():
    """Violet plaster that has come away from the bricks in patches."""
    m = Mat('brickwork'); v = m.mapping((1, 1, 1), (math.pi / 2, 0, 0)); br = m.n.new('ShaderNodeTexBrick'); m.link(v, br.inputs['Vector'])
    br.inputs['Scale'].default_value = 1.0; br.inputs['Mortar Size'].default_value = .010; br.inputs['Mortar Smooth'].default_value = .3; br.inputs['Brick Width'].default_value = .34; br.inputs['Row Height'].default_value = .125
    br.inputs['Color1'].default_value = hx('66101b'); br.inputs['Color2'].default_value = hx('472314'); br.inputs['Mortar'].default_value = hx('161228'); w = m.mapping((1, 1, 1)); a = m.noise(w, .85, 7, .62, .5); b = m.noise(w, 9, 6, .7); f = m.noise(w, 26, 4, .7)
    bc = m.mix(br.outputs['Color'], '211a3c', m.math('MULTIPLY', b, .75)); pl = m.ramp(m.noise(w, 1.7, 8, .65), [(.30, '211a3c'), (.52, '42326f'), (.72, '5a4590')]); pl = m.mix(pl, '161228', m.math('MULTIPLY', b, .4))
    on = m.ramp(a, [(.500, (0, 0, 0, 1)), (.512, (1, 1, 1, 1))]); c = m.mix(bc, pl, on); rim = m.ramp(a, [(.488, (0, 0, 0, 1)), (.503, (1, 1, 1, 1)), (.518, (0, 0, 0, 1))]); c = m.mix(c, '0d0b18', m.math('MULTIPLY', rim, .7)); c = m.dirt(c, amount=.6, dist=.5)
    h = m.math('ADD', m.math('MULTIPLY', on, 1.2), m.math('ADD', m.math('MULTIPLY', br.outputs['Fac'], -.7), m.math('MULTIPLY', f, .35))); m.color(c).set(rough=.92, spec=.12).bump(h, .55, .035); return m.m
@once
def gilt():
    """Brass for thin bars: enough plain colour left in it to catch light at a pixel and a half."""
    m = Mat('gilt'); a = m.noise(m.mapping((1, 1, 1)), 9, 5, .6); m.color(m.ramp(a, [(.3, 'b27d0a'), (.6, 'e0ab14'), (.8, 'ffe56b')])).set(rough=.34, metal=.45, spec=.7); return m.m
@once
def burlap():
    m = Mat('burlap'); v = m.mapping((1, 1, 1)); a = m.noise(v, 5, 6, .65); w = m.math('ADD', m.math('MULTIPLY', m.wave(v, 26, 1.5, 1, 'Z'), .3), m.math('MULTIPLY', m.noise(v, 60, 3, .7), .5)); m.color(m.ramp(m.math('ADD', m.math('MULTIPLY', a, .7), m.math('MULTIPLY', w, .4)), [(.30, '472314'), (.55, '925530'), (.80, 'bb7d4d')])).set(rough=.95, spec=.05).bump(w, .5, .015); return m.m
@once
def seed_mat():
    m = Mat('grain'); v = m.mapping((1, 1, 1)); h = m.voronoi(v, 34); m.color(m.ramp(h, [(.1, 'deae7d'), (.45, 'b27d0a'), (.7, '4f3205')])).set(rough=.8).bump(h, .8, .02); return m.m
def lit(col, base, strength, name, rough=.12):
    """Coloured glass that also shines when its light group is on."""
    m = Mat(name); m.color(base).set(rough=rough, coat=1.0, spec=.8); m.b.inputs['Emission Color'].default_value = hx(col); m.b.inputs['Emission Strength'].default_value = strength; return m.m
def shade_glass():
    """Green lamp glass: dark over the top, glowing towards the open edge."""
    m = Mat('shade'); x = m.n.new('ShaderNodeSeparateXYZ'); m.link(m.tc.outputs['Object'], x.inputs[0]); z = m.math('MULTIPLY', x.outputs[2], 7.4); m.link(m.ramp(z, [(.0, '62c2b4'), (.35, '2f918a'), (.95, '12403f')]), m.b.inputs['Emission Color']); m.color('12403f').set(rough=.10, coat=1.0, spec=.8); m.b.inputs['Emission Strength'].default_value = .85; return m.m
def beacon_glass():
    m = Mat('beacon'); lw = m.n.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .5; m.link(m.ramp(lw.outputs[1], [(.0, 'ff9a63'), (.28, 'ee4a34'), (.75, 'c9202c')]), m.b.inputs['Emission Color']); m.color('971b22').set(rough=.10, coat=1.0, spec=.8); m.b.inputs['Emission Strength'].default_value = 3.4; return m.m
def added(path, strength):
    """A see-through picture whose light is added to whatever is behind it."""
    m = Mat('added'); im = m.n.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(path); m.link(m.tc.outputs['UV'], im.inputs[0]); m.link(im.outputs[0], m.b.inputs['Emission Color']); m.color((0, 0, 0, 1)).set(rough=1, spec=0); m.b.inputs['Emission Strength'].default_value = strength
    t = m.n.new('ShaderNodeBsdfTransparent'); s = m.n.new('ShaderNodeAddShader'); m.link(t.outputs[0], s.inputs[0]); m.link(m.b.outputs[0], s.inputs[1]); m.link(s.outputs[0], next(n for n in m.n if n.type == 'OUTPUT_MATERIAL').inputs[0]); return m.m
def picture_only(o):
    t = o.data.materials[0].node_tree; b = t.nodes['Principled BSDF']; [t.links.remove(l) for l in list(t.links) if l.to_socket == b.inputs['Base Color']]; b.inputs['Base Color'].default_value = (0, 0, 0, 1); b.inputs['Specular IOR Level'].default_value = 0; return o

# ---------------------------------------------------------------- the cage
def cage(x, y, z, r=.36, wall=.58, dome=.46, bars=14):
    g, b = gilt(), brass(); at = lambda a, k, h: (x + math.sin(a) * r * k, y - math.cos(a) * r * k, z + h)   # angle 0 looks at the camera
    lathe([(.0, -.075), (r * .55, -.075), (r * .70, -.055), (r * .98, -.035), (r * 1.10, -.010), (r * 1.10, .022), (r * 1.02, .034), (r * .97, .020), (0, .018)], (x, y, z), mat=b, seg=56, name='tray')
    for h, k, t in ((.050, 1.0, .013), (wall * .985, 1.0, .013), (wall * .985 + .045, 1.012, .009), (.262, 1.0, .008)): torus(r * k, t, (x, y, z + h), mat=g, seg=72)
    for i in range(bars):
        a = 2 * math.pi * (i + .5) / bars; pr = [(1, .03), (1, .2), (1, wall * .7), (1, wall), (.985, wall + dome * .22), (.88, wall + dome * .46), (.66, wall + dome * .68), (.36, wall + dome * .83), (.13, wall + dome * .93), (.05, wall + dome)]
        tube([at(a, k, h) for k, h in pr], .0088, g, 'bar', res=5)
    top = wall + dome; lathe([(.055, -.055), (.062, -.03), (.045, -.005), (.022, .02), (.034, .045), (.030, .065), (.012, .085), (0, .09)], (x, y, z + top), mat=b, seg=24, name='finial'); torus(.045, .010, (x, y, z + top + .125), (math.pi / 2, 0, .3), g, 32)
    # door: an arched frame a hair outside the bars, two hinges, and an old padlock
    dA, w, h0, h1 = -.40, .40, .065, .325; P = lambda u, h: at(dA + u * w, 1.045, h)
    tube([P(-1, h0), P(-1, .14), P(-1, .20), P(-.92, .26), P(-.6, .308), P(0, h1), P(.6, .308), P(.92, .26), P(1, .20), P(1, .14), P(1, h0)], .0125, g, 'door'); tube([P(u, h0) for u in (-1, -.5, 0, .5, 1)], .0125, g, 'door'); [tube([P(u, h0), P(u, .16), P(u, .24), P(u, t)], .0075, g, 'door') for u, t in ((-.5, .308), (0, h1 - .004), (.5, .308))]
    for h in (.10, .19): cyl(.020, .05, P(-1.03, h), mat=b, seg=12)
    px, py, pz = P(1.05, .17); py -= .035; k = metal('7f7c8a', '472314', 'd5d3d8', .35, .6, .3); torus(.030, .0095, (px, py, pz + .005), (math.pi / 2, 0, -.2), k, 24, arc=.5); [rod((px + s * .030, py, pz + .006), (px + s * .030, py, pz - .03), .0095, k) for s in (-1, 1)]; box((.098, .042, .085), (px, py, pz - .065), (0, 0, -.2), b, .012); cyl(.012, .01, (px - .004, py - .024, pz - .060), (math.pi / 2, 0, -.2), ink(), 12); box((.009, .01, .028), (px - .004, py - .024, pz - .074), (0, 0, -.2), ink(), 0)
    # inside: perch, swing, two cups
    ph = .355; rod((x - r * .99, y + .01, z + ph), (x + r * .99, y + .01, z + ph), .017, wood('925530', 'bb7d4d', 'deae7d')); sw = z + wall + .10; sx, sy = x + .020, y + .09
    for s in (-1, 1): tube([(x, y + .03, z + top - .06), (sx + s * .065, sy, sw + .16), (sx + s * .085, sy, sw + .02)], .0055, g)
    rod((sx - .11, sy, sw + .006), (sx + .11, sy, sw - .006), .013, wood('925530', 'bb7d4d', 'deae7d'))
    for a, col in ((1.05, 'd5d3d8'), (-1.25, '76aed6')): q = at(a, .86, .20); lathe([(.030, 0), (.052, .03), (.055, .07), (.048, .07), (.040, .035), (0, .03)], q, mat=enamel(col, '3d3c49', 'f4f3f0'), seg=20)
    for i in range(26): rn = random.Random(i); a = rn.uniform(0, 6.3); k = rn.uniform(0, .8); ball(.008, at(a, k, .026), mat=Mat('seed').color('deae7d').m if i == 0 else bpy.data.materials['seed'], seg=6)
    ANCHOR['bird'] = [x + .01, y + .01, z + ph + .017, 1.0, -.55]
    if os.environ.get('SHOWCAT'): ball(.11, (x + .01, y + .01, z + ph + .12), (1, 1, 1.05), Mat('bird').color('ffd21f').set(rough=.7).m)
    return z + top + .17

# ---------------------------------------------------------------- the room
def build():
    rnd = random.Random(21); paint_sky(); paint_gauge(); paint_lock(); paint_form(); paint_drum(); paint_fire(); paint_mug(); paint_beam(); paint_seed()
    bk = 1.5; wx, wz, R = -.78, 1.80, 1.34; br, ir = brass(), iron(); oak = lambda ax='X', w=.55: wood('170b08', '472314', '925530', ax, wear=w)
    # shell
    box((12, 9, .05), (0, 1.5, -.08), mat=ink('0d0b18', .9), bevel=0)
    planks(9, 5, 15, (0, .3, 0), mat=wood('170b08', '2c150d', '6a381d', 'Y'), along='Y', seed=5); wall_with_hole(-5, 5, -.1, 4.3, wx, wz, R + .02, bk, brickwork())
    for i in range(17): box((.36, .05, .80), (-4.6 + i * .60, bk - .02, .42), mat=wood('170b08', '2c150d', '6a381d', 'Z', wear=.3), bevel=.01)
    box((9.4, .10, .07), (0, bk - .05, .86), mat=oak())
    # the round window: a riveted ring, a hub and spokes like the back of a clock
    fr = metal('42326f', '211a3c', 'cfc0f0', .5, .30, .3); hoop([(R - .05, -.05), (R + .13, -.05), (R + .13, .06), (R + .07, .10), (R - .05, .10)], (wx, bk - .02, wz), mat=fr); hoop([(R - .10, -.02), (R + .03, -.02), (R + .03, .05), (R - .10, .05)], (wx, bk + .16, wz), mat=fr)
    for i in range(12): a = 2 * math.pi * i / 12; cyl(.040 if i % 3 == 0 else .026, .05, (wx + math.sin(a) * (R + .045), bk - .13, wz + math.cos(a) * (R + .045)), (math.pi / 2, 0, 0), br, 14)
    hoop([(.40, -.03), (.455, -.03), (.455, .03), (.40, .03)], (wx, bk + .14, wz), mat=fr)
    for i in range(8):
        a = 2 * math.pi * i / 8; l = R - .10 - .44; q = .44 + l / 2; box((.046, .06, l), (wx + math.sin(a) * q, bk + .14, wz + math.cos(a) * q), (0, a, 0), fr, .012)
    for a in (0, math.pi / 2): box((.040, .05, .84), (wx, bk + .14, wz), (0, a, 0), fr, .012)
    city = picture_only(plane(4.15, 4.15, (-1.06, bk + 3, 1.87), mat=image_mat(TEX + 'city.png', 1.0), name='city')); city.pass_index = WINDOW; glow(city, 'moon'); dawn = plane(4.15, 4.15, (-1.06, bk + 2.98, 1.87), mat=added(TEX + 'dawn.png', 1.0), name='dawn'); glow(dawn, 'dawn'); dawn.pass_index = WINDOW
    # the desk: a flat top at the back, a sloping instrument board in front
    dx0, dx1, top, yf = -2.30, 1.22, .84, -.84; al = math.atan2(.37, .30); ca, sa = math.cos(al), math.sin(al); T = lambda x, u, h=0: (x, -.99 + u * ca - h * sa, .655 + u * sa + h * ca); up = (0, ca, sa); stand, lie = -(math.pi / 2 - al), al
    for i in range(5): box((dx1 - dx0 + .10, .335, .055), ((dx0 + dx1) / 2, yf + .145 + i * .34, top - .028), (0, 0, 0), wood('2c150d', '6a381d', 'bb7d4d', wear=.55), .012)
    box((dx1 - dx0 + .14, .05, .075), ((dx0 + dx1) / 2, yf - .02, top - .03), mat=br, bevel=.02)
    prism([(-1.12, .49), (-.86, .81), (.9, .81), (.9, .02), (-1.02, .02), (-1.02, .40)], dx0, dx1, oak('X', .4), name='desk'); box((dx1 - dx0 - .10, .455, .03), T((dx0 + dx1) / 2, 0, -.004), (lie, 0, 0), cloth('12403f', '0b2528', sheen=.2), .008)
    for x in (dx0, dx1): prism([(-1.20, .42), (-1.17, .51), (-.84, .90), (.9, .90), (.9, .0), (-1.06, .0), (-1.06, .38)], x - .04, x + .04, oak('Z'), .018)
    box((dx1 - dx0 + .06, .075, .075), ((dx0 + dx1) / 2, -1.155, .452), mat=oak('X', .7), bevel=.015)
    for i in range(4):
        w = (dx1 - dx0 - .10) / 4; x = dx0 + .05 + w * (i + .5); box((w - .05, .04, .29), (x, -1.03, .225), mat=wood('2c150d', '6a381d', '925530', wear=.6), bevel=.014); box((w - .17, .02, .19), (x, -1.052, .225), mat=oak('X', .6), bevel=.01)
        torus(.045, .012, (x, -1.075, .215), (math.pi / 2, 0, 0), br, 20, arc=1); box((.12, .012, .05), (x, -1.066, .285), mat=br, bevel=.006)
    # recording drum and its strip
    pr = metal('b27d0a', '4f3205', 'ffe56b', .30, .55, .2)
    pp = paper('f6dcb4'); dr = -1.60; dR = .135; sh = .022; W_ = .30
    o = lathe([(dR, -.165), (dR, .165)], T(dr, 0, sh + dR), (stand, 0, 0), image_mat(TEX + 'drum.png'), 40, 'drum'); u = o.data.uv_layers.new()
    for p in o.data.polygons:
        for li in p.loop_indices: vi = o.data.loops[li].vertex_index; k = (vi % 40) / 40; k = 1.0 if k == 0 and p.index % 40 == 39 else k; u.data[li].uv = (k * 2, vi // 40)
    for s in (-1, 1): cyl(dR + .020, .030, T(dr, s * .180, sh + dR), (stand, 0, 0), pr, 40); cyl(.040, .05, T(dr, s * .205, sh + dR), (stand, 0, 0), pr, 20)
    rod(T(dr - .20, -.17, .09), T(dr - .20, .17, .09), .016, pr); [rod(T(dr - .20, s * .13, .0), T(dr - .20, s * .13, .10), .016, pr) for s in (-1, 1)]; [rod(T(dr - .20, s, .09), T(dr - .02, s, sh + dR * 2.02), .008, ir) for s in (-.075, .0, .075)]
    sx0, sw = dr + .125, 1.20; slot(plane(sw, W_, T(sx0 + sw / 2, 0, sh), (stand, 0, 0), Mat('strip').color('a9a9a9').set(rough=.9, spec=.1).m, 'strip'), 0); ribbon([T(dr, 0, sh), T(sx0, 0, sh)], Vector(up) * W_, pp)
    e = sx0 + sw; pa = [T(e, 0, sh)]
    for i in range(1, 44): a = i / 43 * 9.6; q = .092 - .0054 * a; pa.append(T(e + .10 + math.sin(a) * q, 0, sh + .092 - math.cos(a) * q))
    ribbon(pa, Vector(up) * W_, pp)
    for s in (-1, 1): rod(T(sx0 + .02, s * .168, sh + .012), T(e - .02, s * .168, sh + .012), .010, br)
    # board: knobs, jewels, the form pad
    for i, (x, u_) in enumerate(((-2.11, .10), (-1.90, .10), (-2.11, -.11), (-1.90, -.11))): lathe([(.070, 0), (.070, .012), (.052, .016), (.046, .055), (.036, .062), (0, .062)], T(x, u_, .012), (lie, 0, 0), ink('15151b', .3) if i % 3 else br, 24); torus(.074, .008, T(x, u_, .016), (lie, 0, 0), br, 32); box((.012, .05, .01), T(x + .010, u_ + .012, .078), (lie, 0, rnd.uniform(-.8, .8)), paper('f6dcb4'), .003)
    fx = .50; box((.44, .42, .03), T(fx, .0, .026), (lie, 0, 0), oak('Y', .6), .01); [plane(.36, .385, T(fx + d, -.010 + d * .4, .046 + k * .006), (stand, 0, 0), paper('deae7d' if k < 2 else 'f6dcb4')).__setattr__('rotation_euler', Euler((stand, d * 2, 0))) for k, d in enumerate((.02, -.012, .006))]; o = plane(.355, .385, T(fx, -.010, .068), mat=image_mat(TEX + 'form.png'), name='form'); o.rotation_euler = (stand, .03, 0); box((.20, .06, .03), T(fx, .188, .075), (lie, 0, 0), br, .012); cyl(.028, .05, T(fx, .205, .09), (lie, 0, 0), br, 14)
    for i, (g, cl, bs) in enumerate((('lamp', 'ffae52', '7d5207'), ('lamp', '62c2b4', '12403f'), ('alarm', 'e0283a', '3c0a12'))): x = .88 + i * .125; q = T(x, .12, .02); torus(.040, .011, q, (lie, 0, 0), br, 24); j = ball(.036, q, mat=lit(cl, bs, 1.0 if g == 'lamp' else 3.2, 'jewel' + str(i))); glow(j, g); j.pass_index = BULB; cyl(.016, .04, T(x, -.07, .02), (lie, 0, 0), br, 10); rod(T(x, -.07, .03), T(x, -.045 if i < 2 else -.10, .10), .009, ir)
    # cat and cage
    cat((-1.12, -.30, top), .262, .74); kx, ky = -.13, -.30; hook = cage(kx, ky, top + .175)
    px = kx + .52; lathe([(.19, 0), (.19, .02), (.15, .035), (.06, .055), (.035, .10), (.022, .13)], (px, ky, top), mat=br, seg=36); R_ = .26; zt = hook + .06
    tube([(px, ky, top + .08), (px, ky, top + .6), (px, ky, zt - .4), (px, ky, zt - .05)] + [(px - R_ + math.cos(a) * R_, ky, zt + math.sin(a) * R_) for a in [math.pi * i / 10 for i in range(0, 10)]] + [(kx, ky, zt), (kx, ky, hook - .01), (kx + .03, ky, hook - .045), (kx + .055, ky, hook - .01)], .020, pr, 'crook', res=8)
    for h in (.42, .95): lathe([(.022, -.03), (.036, -.015), (.036, .015), (.022, .03)], (px, ky, top + h), mat=br, seg=16)
    # gauge on its pipe
    gx, gy, gz, gr = -2.10, .05, 1.56, .30; tube([(gx, gy + .10, top), (gx, gy + .10, 1.1), (gx, gy + .10, 1.3), (gx, gy + .10, gz)], .045, metal('925530', '1b6460', 'ff9a63', .4, .7, .6)); torus(.058, .02, (gx, gy + .10, .98), mat=br); cyl(gr, .12, (gx, gy + .03, gz), (math.pi / 2, 0, 0), br, 56, .02)
    hoop([(gr - .035, 0), (gr + .025, 0), (gr + .025, .06), (gr - .035, .05)], (gx, gy - .02, gz), mat=br, seg=64); disc(gr * .97, (gx, gy - .034, gz), image_mat(TEX + 'gauge.png', rough=.5), 'dial'); a = .62; box((.020, .012, .27), (gx + math.sin(a) * .08, gy - .052, gz + math.cos(a) * .08), (0, a, 0), ink('15151b', .3), .004); cyl(.030, .025, (gx, gy - .055, gz), (math.pi / 2, 0, 0), br, 16)
    # banker's lamp
    lx, ly, lz = .86, -.12, 1.30; lathe([(.17, 0), (.17, .025), (.13, .045), (.05, .06), (.022, .10)], (lx, ly + .05, top), mat=br, seg=36); rod((lx, ly + .05, top + .05), (lx, ly + .05, lz + .14), .016, br); lathe([(.016, -.03), (.034, 0), (.016, .03)], (lx, ly + .05, 1.05), mat=br, seg=16)
    v, f = [], []; n1, n2 = 24, 18
    for i in range(n1 + 1):
        t = -1 + 2 * i / n1; k = max(.18, (1 - abs(t) ** 5)) ** .5
        for j in range(n2 + 1): b = math.radians(-98 + 196 * j / n2); v.append((t * .33, math.sin(b) * .135 * k, math.cos(b) * .125 * k))
    f = [(i * (n2 + 1) + j, (i + 1) * (n2 + 1) + j, (i + 1) * (n2 + 1) + j + 1, i * (n2 + 1) + j + 1) for i in range(n1) for j in range(n2)]; gm = shade_glass(); shade = mesh(v, f, gm, 'shade', True); shade.location = (lx, ly, lz); shade.rotation_euler = (-.16, 0, 0); glow(shade, 'lamp'); so = shade.modifiers.new('s', 'SOLIDIFY'); so.thickness = .008
    cyl(.028, .44, (lx, ly - .01, lz + .03), (0, math.pi / 2, 0), emit('ffc86a', 9, 'tube'), 16).pass_index = BULB; glow(bpy.context.collection.objects[-1], 'lamp'); [ball(.022, (lx + s * .335, ly, lz), mat=br, seg=16) for s in (-1, 1)]; tube([(lx + .16, ly - .11, lz - .02), (lx + .16, ly - .115, lz - .14)], .005, br); ball(.014, (lx + .16, ly - .115, lz - .15), mat=br, seg=12)
    # mug, telegraph key, a feather
    mx, my = .60, -.62; o = lathe([(.082, 0), (.088, .012), (.088, .19), (.080, .19), (.076, .03), (0, .03)], (mx, my, top), mat=image_mat(TEX + 'mug.png', rough=.25), seg=40, name='mug'); u = o.data.uv_layers.new()
    for p in o.data.polygons:
        for li in p.loop_indices: vi = o.data.loops[li].vertex_index; k = ((vi % 40) / 40 + .75) % 1; u.data[li].uv = (k, min(1, o.data.vertices[vi].co.z / .19))
    torus(.055, .013, (mx + .095, my, top + .10), (math.pi / 2, 0, 0), enamel('d5d3d8', '472314', 'f4f3f0'), 24)
    # alarm station: beacon in its guard, bell, conduit
    ax = 1.24; ay = bk - .02; ac = metal('3d3c49', '472314', '7f7c8a', .45, .6, .5); bz = 2.44; k = 1.32; by = ay - .24
    box((.34, .05, .46), (ax, ay, bz - .06), mat=ac, bevel=.02); [bolt(ax + sx_ * .13, ay - .035, bz - .06 + sz * .18, mat=br) for sx_ in (-1, 1) for sz in (-1, 1)]; prism([(ay, bz - .20), (ay, bz - .02), (by - .16, bz - .02), (by - .16, bz - .05)], ax - .05, ax + .05, ac); cyl(.16 * k, .09, (ax, by, bz + .03), mat=ac, seg=36); cyl(.125 * k, .05, (ax, by, bz + .09), mat=br, seg=36)
    bc = lathe([(r_ * k, bz + .11 + h * k) for r_, h in ((.100, 0), (.104, .10), (.100, .17), (.078, .225), (.040, .252), (0, .258))], (ax, by, 0), mat=beacon_glass(), seg=36, name='beacon'); glow(bc, 'alarm'); bc.pass_index = BULB; gz0 = bz + .08
    for i in range(6): a = math.pi * i / 3 + .30; tube([(ax + math.cos(a) * r_ * k, by + math.sin(a) * r_ * k, gz0 + h * k) for r_, h in ((.140, 0), (.140, .10), (.140, .20), (.125, .27), (.07, .315), (.0, .325))], .0105, ir)
    for h in (.09, .20): torus(.141 * k, .0105, (ax, by, gz0 + h * k), mat=ir)
    lathe([(.05, 0), (.05, .03), (.02, .05), (0, .055)], (ax, by, gz0 + .315 * k), mat=ir, seg=20)
    bl, bh = 1.18, 1.76; lathe([(r_ * bl, bh + h * bl) for r_, h in ((.170, .0), (.196, -.012), (.202, .006), (.190, .030), (.160, .075), (.142, .14), (.134, .20), (.118, .245), (.080, .275), (.030, .288), (.030, .32), (0, .325))], (ax, by, 0), mat=pr, seg=48, name='bell'); [torus(r_ * bl, .008, (ax, by, bh + h * bl), mat=pr) for r_, h in ((.165, .068), (.139, .17))]
    ball(.042, (ax, by, bh - .035), mat=ir); tube([(ax, by, bh - .05), (ax + .01, by, bh - .15), (ax - .01, by, bh - .28), (ax, by, bh - .36)], .010, paper('f6dcb4')); ball(.022, (ax, by, bh - .37), mat=paper('f6dcb4'))
    tube([(ax, ay, bh + .30), (ax, ay - .06, bh + .42), (ax, by, bh + .44), (ax, by, bh + .37)], .018, ir); box((.10, .04, .20), (ax, ay, bh + .28), mat=ac, bevel=.015)
    pc = metal('5b5967', '472314', 'a9a6b0', .5, .6, .5); [tube([(ax + d, ay - .02, 4), (ax + d, ay - .02, 2.9), (ax + d, ay - .02, 2.0), (ax + d, ay - .02, .9)], .026, pc) for d in (.24, .32)]; [box((.22, .03, .05), (ax + .28, ay, z), mat=ac, bevel=.01) for z in (3.0, 2.24, 1.50)]; tube([(ax + .16, ay - .02, bz - .12), (ax + .24, ay - .02, bz - .12)], .022, pc)
    bm = plane(7.2, 4.2, (ax, ay - .50, bz + .26), mat=added(TEX + 'beam.png', .55), name='beam'); glow(bm, 'alarm')
    tube([(px, ky, zt - .10), (px + .12, ky + .3, zt - .30), (ax - .30, by - .3, bz - .26), (ax - .10, by + .05, bz - .06)], .008, ir); torus(.030, .012, (px, ky, zt - .10), mat=ir, seg=20)
    # left wall: the lock diagram, a fire point, conduits
    lx_, lz_ = -3.28, 2.28; box((1.14, .06, 1.34), (lx_, bk - .03, lz_), mat=oak('Z', .7), bevel=.025); o = plane(.98, 1.18, (lx_, bk - .066, lz_), mat=image_mat(TEX + 'lock.png', rough=.5), name='lock'); cyl(.02, .04, (lx_, bk - .03, lz_ + .82), (math.pi / 2, 0, 0), br, 10); [rod((lx_, bk - .04, lz_ + .82), (lx_ + s * .40, bk - .04, lz_ + .66), .007, ir) for s in (-1, 1)]
    box((.46, .16, .56), (-3.90, bk - .08, 1.22), mat=enamel('971b22', '2c150d', 'c9352c'), bevel=.02); plane(.40, .48, (-3.90, bk - .165, 1.22), mat=image_mat(TEX + 'fire.png', rough=.3))
    for i, x in enumerate((-2.52, -2.40)): tube([(x, bk - .07, .9), (x, bk - .07, 2.6), (x, bk - .07, 3.0 + i * .12), (x - 1, bk - .07, 3.05 + i * .12), (-5, bk - .07, 3.05 + i * .12)], .035, pc); [box((.12, .03, .05), (x, bk - .03, z), mat=ac, bevel=.01) for z in (1.3, 2.0, 2.7)]
    # right side: a card cabinet, ledgers, pipes (sits under the interface panel)
    qx, qy = 3.0, 1.02; box((2.1, .70, 1.16), (qx, qy, .60), mat=oak('X', .4), bevel=.02); box((2.2, .80, .06), (qx, qy, 1.20), mat=oak('X', .7), bevel=.02)
    for i in range(6):
        for j in range(4): x = qx - .86 + i * .344; z = .20 + j * .265; box((.305, .03, .225), (x, qy - .36, z), mat=wood('2c150d', '6a381d', '925530', wear=.6), bevel=.012); box((.12, .012, .05), (x, qy - .378, z + .045), mat=br, bevel=.005); ball(.018, (x, qy - .39, z - .045), mat=br, seg=12)
    z = 1.23
    for i, (w, h, cl) in enumerate(((.62, .11, '183059'), (.56, .09, '66101b'), (.58, .12, '12403f'), (.48, .08, '4f3205'))): box((w, .42, h), (2.50 + rnd.uniform(-.03, .03), qy - .02, z + h / 2), (0, 0, rnd.uniform(-.12, .12)), cloth(cl, '0d0b18'), .015); box((w - .02, .40, h - .035), (2.50, qy - .035, z + h / 2), mat=paper(), bevel=0); z += h
    for i, x in enumerate((3.25, 3.52, 4.05)): tube([(x, bk - .12, 0), (x, bk - .12, 2.0), (x, bk - .12, 2.55 + i * .17), (x + 1.8, bk - .12, 2.55 + i * .17), (5.2, bk - .12, 2.55 + i * .17)], .055, metal('5b5967', '472314')); torus(.068, .02, (x, bk - .12, 1.75 + i * .16), mat=br)
    # things left standing about: seed sack, basket full of old strips, telegraph sounder, a feather
    sk = burlap(); qx_, qy_, qz = -2.25, -1.95, .13; box((.9, .7, .20), (qx_ - .1, qy_, qz - .10), (0, 0, .12), oak('X')); prf = ((0, 0), (.27, 0), (.34, .08), (.365, .24), (.355, .40), (.325, .52), (.315, .60)); body = lathe(prf, (qx_, qy_, qz), mat=sk, seg=72, name='sack'); prints = lathe([(r_ * 1.012, z) for r_, z in prf[3:6]], (qx_, qy_, qz), mat=image_mat(TEX + 'seed.png', alpha=True), seg=72, name='stencil'); wrap(prints, -math.pi / 2 + .27, .66, .27, .52)
    rim = torus(.318, .034, (qx_, qy_, qz + .60), mat=sk, seg=72); lathe([(0, .74), (.10, .725), (.20, .68), (.30, .60)][::-1], (qx_, qy_, qz), mat=seed_mat(), seg=48, name='heap')
    for o in (body, prints, rim):
        for v in o.data.vertices: a = math.atan2(v.co.y, v.co.x); k = 1 + (.022 * math.sin(7 * a + 6 * v.co.z) + .014 * math.sin(13 * a - 4 * v.co.z)) * min(1, v.co.z * 4 if o is not rim else 1); v.co.x *= k; v.co.y *= k; v.co.z += .018 * math.sin(3 * a + .5) if o is rim else 0
    lathe([(.0, -.07), (.045, -.055), (.062, 0), (.062, .05), (.055, .05), (.055, 0), (0, -.05)], (qx_ + .06, qy_ - .10, qz + .75), (.5, .9, 0), metal('7f7c8a', '472314', 'd5d3d8', .35, .5, .2), 24, 'scoop'); rod((qx_ + .01, qy_ - .09, qz + .77), (qx_ - .17, qy_ - .05, qz + .90), .016, wood('2c150d', '6a381d', 'bb7d4d'))
    bx, by_ = 1.80, -.55
    for i in range(18): a = 2 * math.pi * i / 18; rod((bx + math.cos(a) * .19, by_ + math.sin(a) * .19, .03), (bx + math.cos(a) * .27, by_ + math.sin(a) * .27, .50), .008, ir, 6)
    for z, r_ in ((.03, .19), (.27, .232), (.50, .27)): torus(r_, .012, (bx, by_, z), mat=ir)
    rn = random.Random(5)
    for i in range(9):
        a0, r_, w = rn.uniform(0, 6.3), rn.uniform(.05, .13), rn.uniform(.05, .08); q = (bx + rn.uniform(-.13, .13), by_ + rn.uniform(-.12, .12), rn.uniform(.36, .58)); ribbon([(q[0] + math.cos(a0 + t * .35) * r_ * (1 - t * .012), q[1] + t * .003, q[2] + math.sin(a0 + t * .35) * r_ * (1 - t * .012)) for t in range(30)], (rn.uniform(-.02, .02), w, .01), pp, 'curl')
    ribbon([(bx - .12 + .05 * math.sin(t * .5) - t * .004, by_ - .25 - t * .003, .52 - .30 * min(t, 14) / 14 - .18 * max(0, t - 14) / 16 + .012 * math.sin(t * .9)) for t in range(31)], (.06, .02, 0), pp, 'tail')
    ex, ey = -2.13, -.60; box((.34, .22, .04), (ex, ey, top + .02), mat=wood('2c150d', '6a381d', '925530'), bevel=.01)
    for s in (-1, 1): cyl(.048, .15, (ex - .06 + s * .055, ey, top + .115), mat=metal('925530', '472314', 'ff9a63', .35, .5, .1), seg=24); cyl(.052, .014, (ex - .06 + s * .055, ey, top + .195), mat=br, seg=24)
    box((.30, .05, .018), (ex - .01, ey, top + .222), (0, -.05, 0), br, .006); box((.03, .06, .20), (ex + .12, ey, top + .14), mat=br, bevel=.006); cyl(.03, .02, (ex + .12, ey, top + .255), mat=ink('15151b', .3), seg=16)
    tx, ty = -1.68, -.48; box((.40, .26, .045), (tx, ty, top + .022), mat=wood('2c150d', '6a381d', 'bb7d4d'), bevel=.012); box((.26, .16, .13), (tx - .02, ty, top + .11), mat=pr, bevel=.012); rz = top + .315
    for x, z, r_ in ((-.075, .10, .040), (.025, .125, .030)): cyl(r_, .02, (tx + x, ty - .088, top + z), (math.pi / 2, 0, 0), ir, 20); torus(r_, .007, (tx + x, ty - .096, top + z), (math.pi / 2, 0, 0), pr, 20)
    [box((.030, .02, .22), (tx, ty + s * .075, top + .26), mat=pr, bevel=.005) for s in (-1, 1)]; cyl(.128, .085, (tx, ty, rz), (math.pi / 2, 0, 0), paper('f6dcb4'), 40); cyl(.055, .10, (tx, ty, rz), (math.pi / 2, 0, 0), ir, 24); torus(.150, .010, (tx, ty - .055, rz), (math.pi / 2, 0, 0), pr, 40); cyl(.022, .15, (tx, ty, rz), (math.pi / 2, 0, 0), pr, 14)
    for i in range(5): a = 2 * math.pi * i / 5 + .3; rod((tx, ty - .055, rz), (tx + math.cos(a) * .15, ty - .055, rz + math.sin(a) * .15), .008, pr, 6)
    ribbon([(tx - .128 + .01 * math.sin(t * .8), ty - .02 * t, rz - .05 * t) for t in range(3)] + [(tx - .10, ty - .16, top + .20), (tx - .06, ty - .26, top + .12), (tx - .02, ty - .36, top + .045), T(dr + .03, .20, sh + 2 * dR + .01)], (.07, 0, .0), pp, 'tape')
    fe = Mat('feather').color('ffd21f').set(rough=.8, sheen=.4).m
    n = 14; w_ = lambda t: .040 * math.sin(math.pi * min(1, .06 + t / n * 1.02)) ** .8
    for (x, u_, a, l) in ((.145, -.04, 1.15, .24), (.10, .12, .2, .10)): mesh([T(x + math.cos(a) * l * (t / n - .5) - math.sin(a) * s_ * w_(t) * l * 4.2 + .02 * (t / n) ** 2, u_ + math.sin(a) * l * (t / n - .5) + math.cos(a) * s_ * w_(t) * l * 4.2, .022 + .05 * (t / n - .4) ** 2 + (.010 if s_ == 0 else 0)) for t in range(n + 1) for s_ in (-1, 0, 1)], [q for t in range(n) for q in ((3 * t, 3 * t + 3, 3 * t + 4, 3 * t + 1), (3 * t + 1, 3 * t + 4, 3 * t + 5, 3 * t + 2))], fe, 'feather', True)
    for i, (x, a) in enumerate(((3.62, .10), (3.72, -.12), (3.80, .22), (3.68, .02))): rod((x, qy, 1.24), (x + a * .7, qy + .05 * i, 1.92 + .07 * (i % 3)), .045, paper('deae7d' if i % 2 else 'f6dcb4'), 14)
    lathe([(.15, 0), (.19, .06), (.19, .30), (.17, .33), (.15, .31), (.15, .05), (0, .05)], (3.72, qy, 1.23), mat=enamel('183059', '15151b', '3f7bb3'), seg=28)
    # ceiling beam and cable
    box((9.6, .24, .24), (0, .9, 3.36), mat=wood('170b08', '472314', '925530', 'X', wear=.6), bevel=.03)
    # light
    area('moon', '9ab4ff', 520, (wx - 1.0, bk + 1.7, 3.5), (-.4, -.7, .8), 1.4, 1.4)
    area('moon', 'a8c4ff', 46, (wx - .95, bk - .25, 2.95), (-.6, -.3, 1.35), .5, .5, 60)
    point('lamp', 'ffae52', 15, (lx, ly - .03, lz - .06), .10); area('lamp', 'ffae52', 105, (1.25, -3.1, 2.9), (-.6, -.5, .9), .5, .5, 70); point('lamp', '62c2b4', 9, (lx + .20, .72, 1.62), .12)
    area('dawn', 'ffcf3a', 300, (wx, bk + 1.9, 1.7), (-.4, -1.2, .9), 1.6, 1.0); area('dawn', 'ffd21f', 45, (wx, bk - .15, 1.75), (wx + .2, -3, 1.0), 2.2, 2.0); area('dawn', 'ffc21f', 15, (-1.2, -4.6, 3.6), (-.2, 1.2, 1.2), 3, 2)
    point('alarm', 'f0301c', 90, (ax, by - .30, bz + .30), .05); spot('alarm', 'ff3a20', 520, (ax - .10, by - .40, bz + .42), (-.75, -.35, 1.25), 58, .5, .04); spot('alarm', 'f0301c', 900, (3.0, -1.9, 2.35), (-.9, -.25, 1.15), 75, .6, .05); area('alarm', 'f0301c', 150, (1.6, -4.2, 3.0), (-.6, 0, 1.0), .6, .6, 90)
    area('amb', '8f7fd6', 95, (-2.5, -5.5, 4.4), (.2, .6, .8), 4, 3); area('amb', 'ff9a63', 26, (4.2, -2.5, 3.0), (2.2, 1.2, 1.0), 2, 2); spot('amb', 'ffb98a', 150, (2.1, -3.2, 2.6), (ax, by, 2.24), 17, .9, .2)
    camera((0, -6.9, 1.62), (0, 0, 1.35), 35)
if __name__ == '__main__':
    reset(int(sys.argv[2]) if len(sys.argv) > 2 else 48); build(); bake('canary', sys.argv[1] if len(sys.argv) > 1 else HERE + '/bake')
