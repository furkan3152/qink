"""The yard behind the works on the night the list was cleaned: a magnet lifts the wind-up cats off the heap, all 6,284 of them, and the real one stays where she is.
magnet.py <bake folder> [samples], then magnet.py <bake>/magnet.npz <picture.png>"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
HERE = os.path.dirname(os.path.abspath(__file__)); BOTS, FRAME = 6284, (640, 360); CAT = (-1.02, -4.1, .62)

def build():
    import math, random, kit, paint; from mathutils import Vector, Euler; from kit import bpy, Mat, box, cyl, lathe, torus, tube, ball, plane, wood, iron, metal, emit, glow, area, point, spot, image_mat, camera, cat; from PIL import Image, ImageDraw
    PI, r = math.pi, random.Random(6284); ir = iron()
    def coat(name, a, b, c, m=.35): return metal(a, b, c, .36, m, .42)
    eye = emit('ff2a1c', 7, 'eye'); dark = Mat('slot').color('07060d').set(rough=.8).m; brass = metal('c98f16', '4f3205', 'ffe56b', .3, .7, .2)
    def toy(mat, n): # one wind-up cat: two boxes, two ears, a key
        had = set(bpy.data.objects); box((.19, .14, .17), (0, 0, -.075), mat=mat, bevel=.016); box((.25, .17, .165), (0, -.01, .095), mat=mat, bevel=.022)
        for s in (-1, 1):
            lathe([(.056, 0), (.004, .085)], (s * .078, -.01, .172), (0, 0, PI / 4), mat, 4, smooth=False); cyl(.036, .02, (s * .058, -.098, .105), (PI / 2, 0, 0), dark, 12, .002); glow(ball(.024, (s * .058, -.108, .105), mat=eye, seg=8), 'eyes'); box((.072, .10, .05), (s * .056, -.015, -.18), mat=dark, bevel=.008); cyl(.022, .15, (s * .116, -.03, -.06), (.5, 0, 0), ir, 8, .004)
        box((.10, .012, .022), (0, -.097, .045), mat=dark, bevel=0); cyl(.014, .07, (0, .10, -.05), (PI / 2, 0, 0), brass, 8, .002); [torus(.034, .011, (s * .036, .15, -.05), (PI / 2, 0, 0), brass, 12) for s in (-1, 1)]
        parts = [o for o in bpy.data.objects if o not in had]; dg = bpy.context.evaluated_depsgraph_get(); V, F, M, mats = [], [], [], []
        for o in parts:
            e = o.evaluated_get(dg); me = e.to_mesh(); b = len(V); V += [tuple(o.matrix_basis @ v.co) for v in me.vertices]; m = o.data.materials[0]; mats += [m] if m not in mats else []
            for p in me.polygons: F.append([b + i for i in p.vertices]); M.append(mats.index(m))
        me = bpy.data.meshes.new(f'toy{n}'); me.from_pydata(V, [], F); me.update(); [me.materials.append(m) for m in mats]; me.polygons.foreach_set('material_index', M); [bpy.data.objects.remove(o) for o in parts]; return me
    kinds = [toy(coat(*c), i) for i, c in enumerate((('tin', '8a93b4', '5a2a1c', 'f0f4ff', .6), ('red', '9c2a28', '2c100c', 'ff9a7a'), ('teal', '2c7f7c', '33160c', '9af0e0'), ('mustard', 'b98a24', '4a2208', 'ffe79a')))]
    count = 0
    def put(p, rot, k=1.0):
        nonlocal count; o = bpy.data.objects.new('bot', r.choices(kinds, (5, 2, 2, 2))[0]); bpy.context.collection.objects.link(o); o.location = p; o.rotation_euler = rot; o.scale = (k,) * 3; o['group'] = 'eyes'; count += 1
    any_way = lambda k=.5: (r.gauss(-.25, k), r.gauss(0, k), r.gauss(0, k * 1.3))
    # on the magnet
    mx, my, mz = .55, .9, 3.72
    for i in range(620):
        a = r.uniform(0, 2 * PI); q = math.sqrt(r.random()); d = 1.42 * (1 - q ** 2.2) + .12; z = r.random() ** .55 * d; w = 1.60 * q * (1 - .18 * z); put((mx + w * math.cos(a), my + w * math.sin(a), mz - .24 - z), (r.gauss(.30, .45), r.gauss(0, .5), r.gauss(0, .55)), 1.36)
    # on their way up
    for i in range(40):
        t = (i + r.random()) / 40; a = r.uniform(0, 2 * PI); w = .55 + 1.9 * (1 - t) ** 1.5 * r.uniform(.6, 1.1); put((mx + w * math.cos(a), my - .3 + w * .7 * math.sin(a), .95 + t * 1.55), any_way(.5), 1.45)
    # and the heap, from its skin inwards
    def top(x, y): return .16 + 2.35 * (1 - math.exp(-max(0, y + 2.1) / 6.5)) * (.30 + .70 * min(1, (abs(x - .5) / 4.2) ** 1.5)) + .18 * math.sin(x * 1.9 + y) + .12 * math.sin(y * 2.3 - x * .8)
    layer = 0
    while count < BOTS:
        y = -2.35
        while y < 12.5 and count < BOTS:
            half = 3.3 + (y + 9.4) * .47; x = -half + r.random() * .2
            while x < half and count < BOTS:
                px, py = x + r.uniform(-.07, .07), y + r.uniform(-.07, .07); z = top(px, py) - layer * .22
                if z > .02 or not layer: put((px, py, max(.10, z) + r.uniform(-.03, .05)), any_way(.42), 1.28)
                x += .235
            y += .225
        layer += 1; assert layer < 12
    print('bots', count, 'layers', layer, flush=True)
    # ground, city, sky
    g = Mat('ground'); v = g.mapping((1, 1, 1)); n = g.noise(v, 1.4, 8, .65); g.color(g.ramp(n, [(.3, '15121f'), (.55, '2b2238'), (.75, '453247')])).set(rough=g.ramp(n, [(.42, '202020'), (.60, 'd0d0d0')])).bump(g.noise(v, 9, 6, .7), .5, .03)
    me = bpy.data.meshes.new('ground'); me.from_pydata([(-30, -12, 0), (30, -12, 0), (30, 34, 0), (-30, 34, 0)], [], [(0, 1, 2, 3)]); kit._add(me, 'ground', g.m)
    p = HERE + '/tex/magnet_city.png'; paint.city(p, 1400, 700, 21, (.17, .33, 66), ('05060f', '1b1740', '4a3a86'), None); sky = plane(44, 22, (0, 31, 8.2), mat=image_mat(p, 1.0)); sky.active_material.node_tree.nodes['Principled BSDF'].inputs['Base Color'].links and sky.active_material.node_tree.links.remove(sky.active_material.node_tree.nodes['Principled BSDF'].inputs['Base Color'].links[0]); glow(sky, 'sky')
    # the magnet on its chains
    body = metal('a33226', '2c100c', 'ffb08a', .38, .3, .5); st = metal('565f86', '33160c', 'd5def5', .4, .6, .4)
    lathe([(1.58, 0), (1.66, .05), (1.66, .30), (1.50, .40), (.62, .50), (.50, .72), (.24, .76), (0, .76)], (mx, my, mz - .05), mat=body, seg=72); lathe([(1.66, .05), (1.70, .07), (1.70, .13), (1.66, .15)], (mx, my, mz - .05), mat=st, seg=72)
    [ball(.045, (mx + 1.67 * math.cos(a), my + 1.67 * math.sin(a), mz + .17), mat=brass, seg=10) for a in [2 * PI * i / 28 for i in range(28)]]; glow(torus(1.60, .035, (mx, my, mz - .05), mat=emit('5cf0ff', 9, 'coil'), seg=72), 'pull')
    for a in (-PI / 2, PI / 6, 5 * PI / 6):
        s, e = Vector((mx + 1.2 * math.cos(a), my + 1.2 * math.sin(a), mz + .38)), Vector((mx, my, mz + 2.1))
        for i in range(17): q = s.lerp(e, i / 16); o = torus(.055, .017, q, mat=st, seg=12); o.scale = (1, 1.5, 1); o.rotation_euler = ((e - s).to_track_quat('Y', 'Z') @ Euler((0, PI / 2 * (i % 2), 0)).to_quaternion()).to_euler()
    # crates: one to sit on, one for the counter
    wd = wood('2c150d', '7a4422', 'b5793e', 'X', wear=.6)
    def crate(x, y, w, d, h, a=0):
        for i in range(3): box((w, d, h / 3 - .012), (x, y, h * (i + .5) / 3), (0, 0, a), wd, .010)
        for s in (-1, 1): box((.085, d + .05, h + .01), (x + s * (w / 2 - .05) * math.cos(a), y + s * (w / 2 - .05) * math.sin(a), h / 2), (0, 0, a), wood('2c150d', '6a381d', 'a9713a', 'Z', wear=.6), .010)
    crate(CAT[0], CAT[1], .98, .70, CAT[2], .06); cat(CAT, .262, .1)
    cx, cy, ch = .98, -4.15, .40; crate(cx, cy, 2.14, .66, ch, -.03)
    hs = metal('2a2c4e', '33160c', 'aab4e0', .34, .5, .35); H = .96; box((2.06, .42, H), (cx, cy, ch + H / 2), (0, 0, -.03), hs, .05); f = lambda px: paint.F('sofia-sans-condensed-latin-900-normal', px)
    for i, c in enumerate('6284'): # four wheels behind four windows
        t = HERE + f'/tex/magnet_{c}.png'; im = Image.new('RGB', (200, 280), (255, 214, 48)); d = ImageDraw.Draw(im); d.text((100, 142), c, font=f(300), fill=(16, 12, 26), anchor='mm'); [d.rectangle([0, a, 200, b], fill=k) for a, b, k in ((0, 9, (150, 104, 10)), (270, 280, (110, 74, 8)))]; im.save(t)
        x = cx - .705 + i * .47; box((.45, .03, .62), (x, cy - .20, ch + .58), (0, 0, -.03), brass, .012); glow(plane(.405, .567, (x, cy - .232, ch + .58), (0, 0, -.03), image_mat(t, .55, .5)), 'count')
    t = HERE + '/tex/magnet_plate.png'; im = Image.new('RGB', (1000, 130), (201, 50, 42)); d = ImageDraw.Draw(im); d.text((500, 68), 'BOTS OUT', font=f(128), fill=(255, 240, 214), anchor='mm'); im.save(t); glow(plane(1.80, .234, (cx, cy - .218, ch + .135), (0, 0, -.03), image_mat(t, .5, .6)), 'count')
    [ball(.028, (cx + a, cy - .22, ch + b), mat=brass, seg=10) for a in (-.97, .97) for b in (.06, H - .06)]; cyl(.05, .10, (cx + 1.07, cy, ch + .62), (0, PI / 2, 0), st, 16); tube([(cx + 1.12, cy, ch + .62), (cx + 1.26, cy - .05, ch + .84)], .022, st); ball(.055, (cx + 1.27, cy - .05, ch + .88), mat=body, seg=16)
    # light
    area('moon', '8fa8ff', 900, (-9, -3, 9), (0, 2, 1), 1.5, 1.5); area('moon', '8fa8ff', 900, (-7, 14, 9), (0, 3, 1), 3, 3); area('amb', '7a68d8', 420, (0, -11, 7), (0, 1, 1), 8, 5)
    spot('lamp', 'ffb45a', 1500, (1.2, -7.6, 6.4), (.1, -4.1, .6), 36, .7, .15); spot('lamp', 'ff9a3c', 1900, (8, -2, 5.5), (1.5, 2.5, 1.2), 62, .9, .3)
    spot('pull', '5cf0ff', 1500, (mx, my, mz - .1), (mx, my - .4, 0), 120, .8, 1.2); area('pull', '5cf0ff', 260, (mx, my - 2.6, .7), (mx, my, 2.6), 1.6, 1.0, 120)
    kit.ANCHOR['seat'] = [*CAT]; camera((0, -9.4, 1.72), (0, 0, 1.80), 33.5)

def picture(npz, out, mix=None, cast='attic', yaw=.30):
    """The house palette over the baked light, with the cat from her finished drawings."""
    import json, numpy as np; from PIL import Image; from preview import outline, tone, quant; R = HERE + '/../site/public/rooms/' + cast; un = lambda v: v * v / (1 - v * v * .996)
    mix = {'moon': .55, 'amb': .55, 'lamp': .8, 'pull': .8, 'eyes': .8, 'count': 1, 'sky': 1, **(mix or {})}; d = np.load(npz); c = sum(np.clip(d[k], 0, 40) * mix[k[2:]] for k in d.files if k.startswith('L_')); c = outline(c, np.minimum(d['depth'], 1e4), d['normal'])
    far = np.clip((d['depth'] - 6) / 2, 0, 1); yy, xx = np.mgrid[0:c.shape[0], 0:c.shape[1]]; c = c * (1 - .62 * far * np.exp(-(((xx - 205) / 78) ** 2 + ((yy - 268) / 82) ** 2) ** 1.5))[..., None] # it is darker behind her
    cam, lens = d['cam'][:3], d['cam'][4, 0] / d['cam'][4, 1]; v = (d['at_seat'] - cam[:, 3]) @ cam[:, :3]; H, W = c.shape[:2]; fx, fy = W / 2 + v[0] / -v[2] * lens * W, H / 2 - v[1] / -v[2] * lens * W
    j = json.load(open(R + '-cast.json')); A, B = (np.asarray(Image.open(f'{R}-cast-0{k}.webp').convert('RGBA'), float) / 255 for k in 'ab'); q = min(range(len(j['yaws'])), key=lambda i: abs(j['yaws'][i] - yaw)); base = j['head'][q]
    for x, y, w, h, sx, sy, _ in (j['tail'][4], base):
        a, b = A[sy:sy + h, sx:sx + w][::-1], B[sy:sy + h, sx:sx + w][::-1]; m = un(a[..., :3]) + un(b[..., :3]) * 1.15; X = round(fx - base[2] / 2) + x - base[0]; Y = round(fy) + 5 - (y - base[1]) - h; s = c[Y:Y + h, X:X + w]; k = np.where(a[..., 3:] > .8, 1, np.where(a[..., 3:] > .5, .7, 0)); s[:] = s * (1 - k) + m * k
    im = Image.fromarray((quant(tone(c, 1.6)) * 255 + .5).astype(np.uint8)); im.resize((W * 3, H * 3), 0).save(out, optimize=True)

if __name__ == '__main__':
    a = sys.argv
    if a[1].endswith('.npz'): picture(a[1], a[2], __import__('json').loads(a[3]) if len(a) > 3 else None)
    else: import kit; kit.W, kit.H = FRAME; kit.reset(int(a[2]) if len(a) > 2 else 48); build(); kit.bake('magnet', a[1])
