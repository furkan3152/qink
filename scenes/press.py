"""The press room: the night press has just let go of a fresh print, the others hang to dry."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
import paint
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); TEX = HERE + '/tex/press_'; HALF = math.pi / 2
SIDE = (HALF, 0, HALF)   # turns a drawing in xy into one in yz, thickness along x
ALONG = (0, HALF, 0)     # turns a lathe axis into x

# ---------------------------------------------------------------- pictures
def textures():
    F = paint.F; C = lambda h: tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
    paint.city(TEX + 'city.png', 420, 520, 11, (.37, .315, 30), ('0f1a38', '42326f', 'a48cd6'), None)
    # maker's plate: raised letters on worn brass
    im = Image.new('RGB', (560, 104), C('b27d0a')); d = ImageDraw.Draw(im); d.rectangle([5, 5, 554, 98], outline=C('2a1a04'), width=7); d.text((280, 50), 'NIGHT PRESS', font=F('sofia-sans-condensed-latin-900-normal', 108), fill=C('1a1008'), anchor='mm')
    a = np.asarray(im, float) / 255 * (.8 + .5 * paint.noise(560, 104, 6, 2))[..., None]; Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).save(TEX + 'plate.png')
    # the form on the cylinder: letters in reverse, wet with ink, on a canary bed
    im = Image.new('RGB', (900, 420), C('e0ab14')); d = ImageDraw.Draw(im); d.text((450, 150), 'Q!NK', font=F('sofia-sans-condensed-latin-900-normal', 300), fill=C('0d0b18'), anchor='mm')
    for y in (10, 402): d.rectangle([0, y - 8, 900, y + 8], fill=C('2a1a04'))
    im = im.transpose(Image.FLIP_LEFT_RIGHT); a = np.asarray(im, float) / 255 * (.72 + .5 * paint.noise(900, 420, 5, 6))[..., None]; Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).save(TEX + 'form.png')
    paint.label(TEX + 'drum.png', 620, 200, big='INK', small='STILL WET', seed=5)
    # wood type blocks
    for i, (ch, bg, fg) in enumerate((('!', 'bb7d4d', '170b08'), ('?', '925530', '0d0b18'), ('&', 'bb7d4d', '170b08'))):
        im = Image.new('RGB', (128, 160), C(bg)); ImageDraw.Draw(im).text((64, 82), ch, font=F('sofia-sans-condensed-latin-900-normal', 170), fill=C(fg), anchor='mm'); a = np.asarray(im, float) / 255 * (.7 + .55 * paint.noise(128, 160, 3, i + 3))[..., None]; Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).save(TEX + f'type{i}.png')

# ---------------------------------------------------------------- shapes this room needs
class group:
    """Everything made inside hangs on one empty, so a machine can be built square and turned afterwards."""
    def __init__(s, loc, yaw=0): s.loc, s.yaw = loc, yaw
    def __enter__(s): s.old = {o.name for o in bpy.data.objects}; return s
    def __exit__(s, *a):
        new = [o for o in bpy.data.objects if o.name not in s.old and o.parent is None]; e = bpy.data.objects.new('group', None); bpy.context.collection.objects.link(e); e.location = s.loc; e.rotation_euler = (0, 0, s.yaw)
        for o in new: o.parent = e
    def at(s, x, y, z): c, n = math.cos(s.yaw), math.sin(s.yaw); return (s.loc[0] + c * x - n * y, s.loc[1] + n * x + c * y, s.loc[2] + z)
def curve(pts, n=6):
    """Smooth closed outline through the points."""
    P = [Vector((*p, 0)) for p in pts]; k = len(P); out = []
    for i in range(k):
        a, b, c, d = P[i - 1], P[i], P[(i + 1) % k], P[(i + 2) % k]
        for j in range(n): t = j / n; q = .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3); out.append((q.x, q.y))
    return out
def ring_pts(r, n=28, c=(0, 0), sx=1, sy=1): return [(c[0] + r * sx * math.cos(2 * math.pi * i / n), c[1] + r * sy * math.sin(2 * math.pi * i / n)) for i in range(n)]
def cut(loops, thick, loc=(0, 0, 0), rot=(0, 0, 0), mat=None, bevel=.008, name='cut'):
    """A plate cut along the first outline, the other outlines are holes."""
    c = bpy.data.curves.new(name, 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'; c.extrude = thick / 2 - bevel; c.bevel_depth = bevel; c.bevel_resolution = 1; c.offset = -bevel
    for l in loops:
        s = c.splines.new('POLY'); s.points.add(len(l) - 1); s.use_cyclic_u = True
        for p, q in zip(s.points, l): p.co = (*q, 0, 1)
    o = bpy.data.objects.new(name, c); bpy.context.collection.objects.link(o); o.location = loc; o.rotation_euler = rot
    if mat: c.materials.append(mat)
    return o
def revolve(prof, loc=(0, 0, 0), rot=(0, 0, 0), mat=None, seg=72, name='ring'):
    """Closed profile turned around z: a real ring, open in the middle."""
    n = len(prof); v = [(r * math.cos(2 * math.pi * i / seg), r * math.sin(2 * math.pi * i / seg), z) for r, z in prof for i in range(seg)]
    f = [(j * seg + i, j * seg + (i + 1) % seg, (j + 1) % n * seg + (i + 1) % seg, (j + 1) % n * seg + i) for j in range(n) for i in range(seg)]
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); me.update(); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); o.location = loc; o.rotation_euler = rot; me.materials.append(mat)
    for p in me.polygons: p.use_smooth = True
    o.modifiers.new('e', 'EDGE_SPLIT').split_angle = math.radians(35); return o
def gear(R, teeth, thick, loc, mat, holes=0, turn=0.0, tooth=.035):
    out = []
    for i in range(teeth):
        a = 2 * math.pi * i / teeth + turn; s = 2 * math.pi / teeth
        out += [((R + e) * math.cos(a + k * s), (R + e) * math.sin(a + k * s)) for k, e in ((-.30, -tooth / 2), (-.17, tooth / 2), (.17, tooth / 2), (.30, -tooth / 2))]
    h = [[(R * .56 * math.cos(b) + R * .22 * math.cos(t), R * .56 * math.sin(b) + R * .22 * math.sin(t)) for t in [2 * math.pi * j / 18 for j in range(18)]] for b in [2 * math.pi * i / max(holes, 1) + turn for i in range(holes)]]
    o = cut([out] + h, thick, loc, SIDE, mat, .006, 'gear'); cyl(R * .24, thick * 1.9, loc, ALONG, mat, 20); return o
def ribbon(points, across, w, mat, name='belt', thick=.012):
    """Flat band through the points; `across` gives the width direction at each one."""
    n = len(points); v = []
    for p, a in zip(points, across): p, a = Vector(p), Vector(a).normalized() * w / 2; v += [tuple(p - a), tuple(p + a)]
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], [(2 * i, 2 * i + 1, 2 * ((i + 1) % n) + 1, 2 * ((i + 1) % n)) for i in range(n)]); me.update(); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); me.materials.append(mat); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = thick; s.offset = 0; return o
def uvgrid(fn, nu, nv, mat, name='sheet', thick=0):
    """Bent sheet: fn(u, v) gives the place, uv runs along with it."""
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(fn(i / nu, j / nv)) for j in range(nv + 1) for i in range(nu + 1)], [], [(j * (nu + 1) + i, j * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i) for j in range(nv) for i in range(nu)]); uv = me.uv_layers.new()
    for l in me.loops: k = l.vertex_index; uv.data[l.index].uv = ((k % (nu + 1)) / nu, (k // (nu + 1)) / nv)
    me.update(); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); me.materials.append(mat)
    for p in me.polygons: p.use_smooth = True
    if thick: o.modifiers.new('s', 'SOLIDIFY').thickness = thick
    return o
def haze(col, strength, mask):
    """Light hanging in the dusty air: only adds, never hides what is behind it."""
    m = Mat('haze'); m.color('000000').set(rough=1, spec=0); m.b.inputs['Emission Strength'].default_value = strength; m.link(m.mix('000000', col, mask(m)), m.b.inputs['Emission Color'])
    t = m.n.new('ShaderNodeBsdfTransparent'); a = m.n.new('ShaderNodeAddShader'); out = next(n for n in m.n if n.type == 'OUTPUT_MATERIAL'); m.link(t.outputs[0], a.inputs[0]); m.link(m.b.outputs[0], a.inputs[1]); m.link(a.outputs[0], out.inputs[0]); return m.m
def unseen(o):
    for k in ('visible_shadow', 'visible_diffuse', 'visible_glossy', 'visible_transmission'): setattr(o, k, False)
    return o
def puddle(cx, cy, rx, ry, seed, mat, z=.030, n=72):
    r = random.Random(seed); ph = [r.uniform(0, 6.3) for _ in range(4)]; e = [(cx + math.cos(a) * rx * k, cy + math.sin(a) * ry * k) for a in [2 * math.pi * i / n for i in range(n)] for k in [1 + .20 * math.sin(2 * a + ph[0]) + .16 * math.sin(3 * a + ph[1]) + .09 * math.sin(7 * a + ph[2]) + .05 * math.sin(11 * a + ph[3])]]
    me = bpy.data.meshes.new('puddle'); me.from_pydata([(*p, z) for p in e] + [(p[0] * .95 + cx * .05, p[1] * .95 + cy * .05, z + .012) for p in e], [], [tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]); me.update(); o = bpy.data.objects.new('puddle', me); bpy.context.collection.objects.link(o); me.materials.append(mat); o.pass_index = WET; return o
def tin(loc, col, r=.075, h=.15, turn=0, lid=True):
    x, y, z = loc; body = enamel(col, '15151b', 'd5d3d8', .3); st = metal('7f7c8a', '472314', 'd5d3d8', .35, .8, .3)
    cyl(r, h, (x, y, z + h / 2), (0, 0, turn), body, 24, .006, 'tin'); [torus(r, .007, (x, y, z + k), mat=st, seg=24) for k in (.008, h - .004)]
    if lid: cyl(r * .86, .018, (x, y, z + h + .006), mat=st, seg=24)
    else: cyl(r * .86, .012, (x, y, z + h - .002), mat=ink(col, .1), seg=24)
def hang(i, x, y, top, size, yaw=0, tilt=0, lean=.05):
    """A print pegged to the line: the live sheet with a paper margin behind it."""
    m = .035; sheet = Mat('proof'); sheet.color('8a8790').set(rough=.85, spec=.1)
    e = bpy.data.objects.new('print', None); bpy.context.collection.objects.link(e); e.location = (x, y, top); e.rotation_euler = (lean, tilt, yaw); z = -size / 2 - m + .02
    a = plane(size, size, (0, -.004, z), mat=sheet.m, name='slot'); slot(a, i); b = plane(size + 2 * m, size + 2 * m, (0, .003, z), mat=paper('f6dcb4'), name='margin'); parts = [a, b]
    for k in (-1, 1): parts.append(box((.028, .045, .105), (k * size * .36, 0, -.005), (0, k * .06, 0), wood('925530', 'bb7d4d', 'f6dcb4', 'Z'), .006, 'peg'))
    for o in parts: o.parent = e
    return e
def line(a, b, sag=.08, n=14):
    p = [tuple(Vector(a).lerp(Vector(b), i / n) - Vector((0, 0, sag * 4 * (i / n) * (1 - i / n)))) for i in range(n + 1)]; tube(p, .009, cloth('bb7d4d', '6a381d'), 'line'); return lambda t: Vector(a).lerp(Vector(b), t) - Vector((0, 0, sag * 4 * t * (1 - t)))

# ---------------------------------------------------------------- the press
def press(loc, yaw):
    cast = metal('2f2554', '2c150d', 'a48cd6', .40, .45, .35); frame = metal('12403f', '2c150d', '62c2b4', .38, .30, .30); steel = metal('7f7c8a', '472314', 'f4f3f0', .24, .9, .25); br = brass(); red = metal('971b22', '3c0a12', 'ff9a63', .32, .15, .30); wet = ink('42326f', .16); dark = iron()
    L = 1.18; X = L / 2   # length of the rollers, and half of it
    with group(loc, yaw) as g:
        # feet and bed
        for s in (-1, 1): box((.15, 1.56, .15), (s * X, 0, .085), mat=dark, bevel=.03)
        for y in (-.52, .52): box((L, .12, .12), (0, y, .17), mat=dark, bevel=.02)
        # side frames, cast with holes to save iron
        out = curve([(-.70, .14), (-.66, .30), (-.52, .46), (-.46, .70), (-.55, .90), (-.60, 1.10), (-.55, 1.30), (-.40, 1.36), (0, 1.36), (.40, 1.36), (.54, 1.30), (.56, 1.10), (.48, .88), (.48, .62), (.60, .36), (.70, .14), (.46, .13), (.30, .26), (0, .31), (-.30, .26), (-.46, .13)])
        holes = [curve([(.10, 1.02), (.28, .94), (.36, 1.04), (.38, 1.20), (.20, 1.25), (.04, 1.20)]), curve([(-.40, .40), (-.18, .38), (-.24, .50), (-.36, .60)]), curve([(.30, .40), (.44, .44), (.36, .60), (.22, .48)])]
        for s in (-1, 1): cut([out] + holes, .075, (s * X, 0, 0), SIDE, frame, .014, 'frame')
        for (y, z) in ((-.10, .66), (-.35, 1.075), (.33, .70)): cyl(.085, .06, (-X - .05, y, z), ALONG, br, 24); cyl(.085, .06, (X + .05, y, z), ALONG, br, 24)
        # impression cylinder with the form around it
        cy, cz, R = -.10, .66, .305; cyl(R, L - .10, (0, cy, cz), ALONG, steel, 64, .012, 'cylinder')
        uvgrid(lambda u, v: (-.49 + .98 * u, cy - (R + .014) * math.cos(-.98 + 1.55 * v), cz + (R + .014) * math.sin(-.98 + 1.55 * v)), 2, 24, image_mat(TEX + 'form.png', rough=.28), 'form')
        # inking rollers, wet
        for (y, z, r, m) in ((-.350, .955, .070, wet), (-.380, 1.110, .092, wet), (-.350, 1.262, .062, wet), (-.20, 1.20, .07, steel)): cyl(r, L - .12, (0, y, z), ALONG, m, 40, .010, 'roller'); cyl(.024, L + .10, (0, y, z), ALONG, steel, 14)
        # ink vat, filled to the lip with canary ink
        box((L - .10, .035, .16), (0, -.565, .905), (-.22, 0, 0), cast, .012); box((L - .10, .22, .03), (0, -.47, .828), mat=cast)
        for s in (-1, 1): box((.03, .24, .17), (s * (X - .06), -.47, .90), mat=cast)
        vat = box((L - .18, .17, .014), (0, -.465, .945), mat=emit('ffc21f', 3.0, 'vat'), bevel=0); glow(vat, 'glow'); box((L - .10, .03, .025), (0, -.585, .988), (-.22, 0, 0), br, .008)
        run = Mat('run').color('ffd21f').set(rough=.12, coat=1); run.b.inputs['Emission Color'].default_value = hx('ffc21f'); run.b.inputs['Emission Strength'].default_value = .35; low = [(-.52, .030)]
        for x, l, w in ((-.45, .095, .022), (-.31, .045, .018), (-.13, .125, .024), (.05, .050, .016), (.17, .075, .018), (.35, .135, .026), (.46, .055, .016)): low += [(x - w * 2.1, .032), (x - w, .052 + l * .25), (x - w * .9, l - w * .6), (x, l + w * .5), (x + w * .9, l - w * .6), (x + w, .052 + l * .25), (x + w * 2.1, .032)]
        skirt = curve([(x, -y) for x, y in low + [(.52, .030)]], 3)[:-3] + [(.53, .012), (-.53, .012)]; glow(cut([skirt], .022, (0, -.600, .995), (HALF - .22, 0, 0), run.m, .009, 'run'), 'glow')  # canary ink over the lip
        area('glow', 'ffc21f', 9, (0, -.50, .965), (0, -.40, 1.5), 1.0, .10); area('glow', 'ffb01f', 7, (0, -.66, .80), (0, -.40, .62), 1.0, .08); area('glow', 'ffb01f', 3, (0, -.70, .84), (0, -.90, .30), .9, .08)
        # head: beam with the maker's plate, feed board, paper
        box((L + .16, .07, .15), (0, -.575, 1.362), mat=frame, bevel=.018); plane(.86, .135, (0, -.615, 1.362), (0, 0, 0), image_mat(TEX + 'plate.png', rough=.38), 'plate').data.materials[0].node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = .35
        for x in (-.40, .40): [cyl(.011, .014, (x, -.62, 1.362 + k), (HALF, 0, 0), br, 10) for k in (-.045, .045)]
        box((L + .26, 1.24, .05), (0, 0, 1.462), mat=wood('472314', '925530', 'deae7d', 'X', wear=.6), bevel=.014, name='board')
        rnd = random.Random(5); z = 1.49
        for i in range(7): t = rnd.uniform(.014, .022); box((.80 + rnd.uniform(-.02, .02), .80 + rnd.uniform(-.02, .02), t - .003), (.02 + rnd.uniform(-.015, .015), -.05 + rnd.uniform(-.015, .015), z + t / 2), (0, 0, rnd.uniform(-.035, .035)), paper('f6dcb4' if i % 2 else 'deae7d'), .002, 'ream'); z += t
        g.top = z
        # delivery: a sloping rack with the freshest print
        a = math.radians(35); top = (-.47, .545); d = lambda s, off=0: (top[0] - math.cos(a) * s - math.sin(a) * off, top[1] - math.sin(a) * s + math.cos(a) * off)
        for i in range(8): y, zz = d(.38, -.02); box((.045, .80, .025), (-.455 + i * .13, y, zz), (a, 0, 0), wood('472314', '925530', 'deae7d', 'Y'), .006)
        for s in (.03, .73): y, zz = d(s, -.045); box((1.06, .05, .035), (0, y, zz), (a, 0, 0), dark, .008)
        y, zz = d(.785, .03); box((1.02, .03, .09), (0, y, zz), (a, 0, 0), br, .008)
        for s in (-1, 1): tube([(s * .50, d(.70, -.06)[0], d(.70, -.06)[1]), (s * .52, -1.00, .05)], .022, dark); tube([(s * .50, d(.30, -.06)[0], d(.30, -.06)[1]), (s * .52, -.60, .20)], .018, dark)
        y, zz = d(.40, .006); box((.74, .74, .008), (.03, y, zz), (a, 0, .03), paper('f6dcb4'), .001, 'fresh'); y, zz = d(.40, .018); m = Mat('proof'); m.color('8a8790').set(rough=.5, spec=.3); slot(plane(.66, .66, (.03, y, zz), (a - HALF, 0, .03), m.m, 'slot0'), 0)
        # drive side: gears and flywheel
        gx = -X - .115; gear(.315, 30, .055, (gx, cy, cz), steel, 6, .05); gear(.118, 11, .055, (gx, -.35, 1.073), br, 0, .2); gear(.10, 10, .055, (gx, .315, .70), br, 0, .1); gear(.085, 8, .05, (gx, -.19, 1.21), steel, 0, 0)
        fx, fy, fz, FR = -X - .27, .315, .72, .62; cyl(.045, .62, (fx + .15, fy, fz), ALONG, steel, 20)
        revolve([(FR - .105, -.045), (FR - .012, -.055), (FR, -.045), (FR, .045), (FR - .012, .055), (FR - .105, .045)], (fx, fy, fz), ALONG, red, 96, 'rim'); [torus(FR - .055, .014, (fx + s * .05, fy, fz), ALONG, steel, 96) for s in (-1, 1)]
        for i in range(6):
            b = 2 * math.pi * i / 6 + .22; q = lambda r, w, bend: (r * math.cos(b + bend) - w * math.sin(b + bend), r * math.sin(b + bend) + w * math.cos(b + bend))
            rs = [(.08, .062, 0), (.22, .050, .17), (.38, .040, .10), (FR - .06, .056, 0)]; side = lambda s: [q(r, s * w, bb) for r, w, bb in rs]; cut([curve(side(1) + side(-1)[::-1], 5)], .05, (fx, fy, fz), SIDE, red, .014, 'spoke')
        lathe([(.13, -.05), (.12, .05), (.07, .07), (.06, .11), (.02, .12)], (fx, fy, fz), (0, -HALF, 0), br, 28)
        # throw-off lever, oil cups, guard bolts
        tube([(X + .10, -.10, .92), (X + .16, -.28, 1.12), (X + .22, -.52, 1.30), (X + .24, -.66, 1.36)], .020, steel); ball(.050, (X + .245, -.70, 1.385), mat=enamel('c9352c', '3c0a12', 'ff9a63'))
        for (x, y, z) in ((-X - .05, -.10, .77), (-X - .05, .33, .81), (X + .05, -.35, 1.18)): lathe([(.018, 0), (.018, .03), (.034, .04), (.034, .08), (.012, .095)], (x, y, z), mat=br, seg=16)
        for (y, z) in ((-.60, .20), (.60, .20), (-.52, 1.22), (.48, 1.22), (0, .345)): cyl(.024, .03, (-X - .045, y, z), ALONG, br, 8, .004)
        g.wheel = (fx, fy, fz, FR)
    return g

# ---------------------------------------------------------------- furniture
def tail(x, y, r, l, yaw, run=.55, z=.03):
    """The loose end of a roll, down over its side and out on the floor."""
    path = [((r + .008) * math.cos(a), (r + .008) * math.sin(a)) for a in [math.radians(95 - 105 * i / 12) for i in range(13)]] + [(r + .02, -r * .55), (r + .07, -r * .82), (r + .17, -r + .012), (r + .17 + run * .5, -r + .010), (r + .17 + run * .85, -r + .03), (r + .17 + run, -r + .10)]
    with group((x, y, z + r), yaw): uvgrid(lambda u, v: ((u - .5) * l * .97, *path[min(int(round(v * 18)), 18)]), 1, 18, paper('deae7d'), 'tail', .004)
def block(i, x, y, z, yaw, lean=0, s=.24):
    with group((x, y, z), yaw): box((s * .8, .09, s), (0, .05, s / 2), (lean, 0, 0), wood('472314', '925530', 'deae7d', 'Z'), .008, 'type'); plane(s * .74, s * .92, (0, .05 - .0465 * math.cos(lean), s / 2 - .0465 * math.sin(lean)), (lean, 0, 0), image_mat(TEX + f'type{i}.png', rough=.6), 'face')
def cabinet(x, y, w, h, cols, rows, seed, depth=.42, open_=(), old=False):
    rnd = random.Random(seed); body = wood('170b08', '2c150d', '6a381d', 'Z', wear=.5); front = wood('170b08', '2c150d', '6a381d', 'X', wear=.6) if old else wood('2c150d', '6a381d', 'bb7d4d', 'X', wear=.7); br = metal('4f3205', '2a1a04', 'b27d0a', .4, .8, .4) if old else brass(); tag = paper('925530') if old else paper()
    box((w, depth, h), (x, y, h / 2 + .06), mat=body, bevel=.015, name='cabinet'); box((w + .07, depth + .06, .05), (x, y - .01, h + .085), mat=front, bevel=.014); box((w + .05, depth + .05, .09), (x, y - .01, .06), mat=body, bevel=.014)
    dw, dh = (w - .06) / cols, (h - .10) / rows
    for c in range(cols):
        for r in range(rows):
            px, pz = x - w / 2 + .03 + dw * (c + .5), .13 + dh * (r + .5); out = .02 + (rnd.uniform(.10, .22) if (c, r) in open_ else rnd.uniform(0, .012)); yy = y - depth / 2 - out
            box((dw - .018, .03, dh - .016), (px, yy, pz), (0, rnd.uniform(-.006, .006), 0), front, .007, 'drawer')
            if (c, r) in open_: box((dw - .04, out, dh - .05), (px, yy + out / 2, pz - .01), mat=body, bevel=.004)
            box((dw * .34, .022, .034), (px, yy - .024, pz - dh * .10), mat=br, bevel=.010, name='pull'); box((dw * .34, .008, .030), (px, yy - .017, pz + dh * .20), mat=tag, bevel=.002, name='card')
def clock(x, y, z, r):
    """No numbers, and at midnight the hands are an exclamation mark."""
    dk = Mat('hand').color('0d0b18').set(rough=.4).m; cyl(r, .06, (x, y, z), (HALF, 0, 0), paper('f6dcb4'), 48, .004, 'face'); torus(r, .034, (x, y - .03, z), (HALF, 0, 0), brass()); torus(r * 1.10, .020, (x, y - .01, z), (HALF, 0, 0), wood('170b08', '472314', '925530'))
    for i in range(12): a = math.pi * i / 6; box((.018, .008, .045 if i % 3 else .07), (x + math.sin(a) * r * .82, y - .034, z + math.cos(a) * r * .82), (0, a, 0), dk, .002)
    cut([curve([(-.052 * r / .3, .20 * r / .3), (0, .225 * r / .3), (.052 * r / .3, .20 * r / .3), (.030 * r / .3, .02 * r / .3), (0, -.015 * r / .3), (-.030 * r / .3, .02 * r / .3)], 6)], .012, (x, y - .05, z), (HALF, 0, 0), dk, .002); cyl(.040 * r / .3, .012, (x, y - .05, z - .085 * r / .3), (HALF, 0, 0), dk, 20, .002)
def roll(x, y, r, l, yaw, z=.03):
    """A roll of newsprint lying on its side."""
    with group((x, y, z + r), yaw):
        pm = paper('bb7d4d'); lathe([(r - .01, -l / 2), (r, -l / 2 + .01), (r, l / 2 - .01), (r - .01, l / 2)], (0, 0, 0), ALONG, pm, 48, 'roll')
        for s in (-1, 1): [torus(r * k, .0045, (s * l / 2, 0, 0), ALONG, paper('925530'), 40) for k in (.97, .84, .70, .56, .42)]; cyl(r * .27, .02, (s * l / 2, 0, 0), ALONG, paper('925530'), 24, .004); cyl(r * .19, .03, (s * l / 2, 0, 0), ALONG, Mat('core').color('0d0b18').m, 20)
        for k in (-.28, .28): cyl(r + .004, .05, (k * l, 0, 0), ALONG, cloth('66101b', '3c0a12'), 48, .001)

# ---------------------------------------------------------------- the room
def build():
    rnd = random.Random(11); textures(); bk = 1.75
    box((10, 6, .04), (0, 0, -.07), mat=wood('0d0b18', '170b08', '2c150d'), bevel=0); planks(10, 5.4, 17, (0, .1, 0), mat=wood('170b08', '472314', '6a381d', 'Y'), along='Y', seed=8)
    wall = plaster('42326f', '161228', '5a4590', .8); wx, wz, ww, wh = -2.98, 2.12, 1.62, 2.50
    for (w, h, x, z) in ((1.6, 4.2, wx - ww / 2 - .8, 2.1), (7.6, 4.2, wx + ww / 2 + 3.8, 2.1), (ww, wz - wh / 2, wx, (wz - wh / 2) / 2), (ww, .9, wx, wz + wh / 2 + .45)): box((w, .16, h), (x, bk + .08, z), mat=wall, bevel=0)
    for i in range(17): box((.36, .05, .80), (-4.9 + i * .62 + .3, bk - .02, .42), mat=wood('170b08', '2c150d', '6a381d', 'Z', wear=.3), bevel=.01)
    box((10, .10, .07), (0, bk - .05, .86), mat=wood('170b08', '472314', '925530'))
    # tall window, iron bars, three by five panes
    fr = wood('161228', '2f2554', '7c63b4', 'Z', wear=.7)
    for x in (-ww / 2, ww / 2): box((.12, .26, wh + .2), (wx + x, bk - .02, wz), mat=fr)
    for z in (-wh / 2, wh / 2): box((ww + .3, .28 if z > 0 else .46, .11), (wx, bk - .02 - (0 if z > 0 else .09), wz + z), mat=fr)
    for x in (-ww / 6, ww / 6): box((.040, .10, wh), (wx + x, bk + .02, wz), mat=fr)
    for k in range(1, 5): box((ww, .10, .040), (wx, bk + .02, wz - wh / 2 + wh * k / 5), mat=fr)
    pane = plane(3.4, 4.2, (wx - 1.15, bk + 3.0, 2.32), mat=image_mat(TEX + 'city.png', 1.0), name='city'); pane.pass_index = WINDOW; glow(pane, 'moon'); t = pane.data.materials[0].node_tree
    for l in list(t.links):
        if l.to_socket.name == 'Base Color': t.links.remove(l)
    t.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0, 0, 0, 1)
    # moonlight through it, and the shaft it draws in the dust
    dirn = Vector((1.60, -2.50, -2.35)); src = Vector((wx, bk, wz)) - dirn * .95; area('moon', '6c8cff', 900, src, (wx + dirn.x * .4, bk + dirn.y * .4, wz + dirn.z * .4), 1.0, 1.0); spot('moon', '8fa6ff', 1500, (-4.2, -3.0, 2.7), (-.95, 0, 1.25), 36, .6, .35)
    def mask(m):
        s = m.n.new('ShaderNodeSeparateXYZ'); m.link(m.tc.outputs['UV'], s.inputs[0]); f = m.math('POWER', m.math('SUBTRACT', 1.0, s.outputs[1]), 2.0); p = m.math('ABSOLUTE', m.math('SUBTRACT', m.math('FRACT', m.math('MULTIPLY', s.outputs[0], 3.0)), .5)); return m.math('MULTIPLY', f, m.ramp(p, [(.22, 'ffffff'), (.44, '000000')]))
    hz = [haze('7f9cff', q, mask) for q in (.0010, .0060, .0190, .0260)]; bpy.context.scene.cycles.transparent_max_bounces = 40
    for k in range(24):
        z = wz - wh / 2 + wh * (k + .5) / 24; o = uvgrid(lambda u, v: Vector((wx - ww / 2 + ww * u, bk - .1, z)) + dirn * (v * z / 2.35), 1, 1, hz[k // 6], 'haze'); unseen(glow(o, 'moon'))
    # ceiling: joists, a big beam, the line shaft with pulleys
    planks(10, 3.6, 9, (0, .4, 3.62), mat=wood('0d0b18', '2c150d', '472314', 'X'), along='X', seed=9)
    for i in range(8): box((.14, 3.2, .20), (-4.0 + i * 1.2, .3, 3.50), mat=wood('170b08', '2c150d', '6a381d', 'Y'), bevel=.02)
    box((10, .22, .26), (0, 1.15, 3.36), mat=wood('170b08', '472314', '925530', 'X', wear=.6), bevel=.03)
    sy, sz = .55, 2.89; steel = metal('5b5967', '472314', 'd5d3d8', .3, .85, .3); cyl(.035, 10, (0, sy, sz), ALONG, steel, 16)
    for x in (-2.75, -.95, 1.75, 3.3): box((.07, .10, .62), (x, sy + .10, sz + .28), mat=iron(), bevel=.015); cyl(.085, .10, (x, sy, sz), ALONG, iron(), 20)
    # the press
    g = press((-.30, .02, .02), math.radians(33)); fx, fy, fz, FR = g.wheel; PX, PR = -1.98, .19
    lathe([(PR, -.09), (PR + .012, 0), (PR, .09)], (PX, sy, sz), ALONG, wood('472314', '925530', 'deae7d', 'X'), 40); [cyl(PR + .03, .02, (PX + s * .10, sy, sz), ALONG, iron(), 40) for s in (-1, 1)]
    [cyl(q, .07, (2.22 + i * .075, sy, sz), ALONG, wood('472314', '925530', 'deae7d', 'X'), 32) for i, q in enumerate((.10, .15, .20))]
    # belt: down to the flywheel, half around it and back up
    pts, acr = [], []; ax = Vector(g.at(1, 0, 0)) - Vector(g.at(0, 0, 0))
    for i in range(33): b = math.radians(145 + 200 * i / 32); pts.append(Vector(g.at(fx, fy + (FR + .010) * math.cos(b), fz + (FR + .010) * math.sin(b)))); acr.append(ax)
    for i in range(17): b = math.radians(-15 + 160 * i / 16); pts.append(Vector((PX, sy + (PR + .018) * math.cos(b), sz + (PR + .018) * math.sin(b)))); acr.append(Vector((1, 0, 0)))
    ribbon(pts, acr, .085, wood('472314', '925530', 'bb7d4d', 'X', rough=.6))
    # type cabinets, tins and wood type on top
    cabinet(1.02, bk - .24, 1.30, 1.92, 4, 11, 2, open_=((1, 8), (3, 5))); cabinet(2.52, bk - .24, 1.55, 2.28, 5, 13, 4, open_=((2, 9),), old=True); cabinet(4.05, bk - .24, 1.40, 1.80, 4, 10, 6, old=True)
    # clock
    clock(1.28, bk - .06, 2.73, .29)
    # ink tins
    cols = ['ffd21f', '7c63b4', 'c9352c', '2f918a']
    for x, z, c in ((.47, 0, 1), (.63, 0, 0), (1.02, 0, 2), (1.19, 0, 3), (1.36, 0, 1), (1.53, 0, 0), (1.10, 1, 0), (1.27, 1, 1), (1.44, 1, 2), (.55, 1, 3)): tin((x, bk - .30, 2.03 + z * .165), cols[c], turn=x * 9)
    # rack of tins under the window
    rk = wood('170b08', '472314', 'bb7d4d', 'X', wear=.6)
    for z in (.10, .46, .82): box((1.75, .36, .045), (-3.05, bk - .30, z), mat=rk)
    for x in (-3.92, -2.18): box((.06, .36, .95), (x, bk - .30, .45), mat=rk)
    for z in (.125, .485, .845):
        x = -3.80
        while x < -2.28: r = rnd.choice((.07, .085, .095)); tin((x + r, bk - .32, z), rnd.choice(cols), r, rnd.uniform(.14, .22)) if rnd.random() < .92 else None; x += 2 * r + .015
    # iron column
    lathe([(.17, 0), (.17, .10), (.13, .14), (.105, .20), (.095, 1.4), (.090, 2.55), (.12, 2.60), (.10, 2.66), (.17, 2.86), (.19, 2.90), (.19, 3.6)], (1.78, .35, 0), mat=metal('211a3c', '2c150d', '7c63b4', .45, .4, .4), seg=20)
    # lines and prints
    l1 = line((-4.5, .92, 2.74), (1.70, .45, 2.46), .14); l2 = line((1.80, .35, 2.33), (4.4, -.7, 2.42), .10); l3 = line((1.3, 1.30, 2.93), (4.8, 1.25, 2.95), .06)
    p = l1(.562); hang(2, p.x, p.y, p.z, .56, .06, .03); p = l1(.803); hang(1, p.x, p.y, p.z, .58, -.05, -.04); p = l1(.137); hang(7, p.x, p.y, p.z, .50, .10, .04)
    for i, (l, t, s, yw, tl) in enumerate(((l2, .14, .54, -.25, .03), (l2, .44, .58, -.30, -.04), (l3, .43, .36, 0, .03), (l3, .73, .36, .05, -.04))): p = l(t); hang(3 + i, p.x, p.y, p.z, s, yw, tl)
    # lamp over the press
    lx, ly, lz = .42, -.62, 2.50; tube([(lx, ly, 3.6), (lx + .01, ly, lz + .22)], .010, iron()); lathe([(.045, .24), (.06, .19), (.10, .16), (.28, 0), (.285, -.012), (.27, -.008), (.09, .14), (.04, .16)], (lx, ly, lz), mat=enamel('183059', '15151b', '264f86')); bulb = ball(.056, (lx, ly, lz + .02), mat=emit('ffc86a', 26, 'bulb')); glow(bulb, 'lamp'); bulb.pass_index = BULB
    spot('lamp', 'ffae52', 340, (lx, ly, lz - .06), (lx - .75, ly + .20, 0), 104, .7, .05); point('lamp', 'ffae52', 16, (lx, ly - .02, lz - .10), .06); spot('lamp', 'ffae52', 90, (lx - .02, ly - .55, lz + .05), (-.24, -.10, 2.25), 44, .8, .10)
    # right: rolls of newsprint
    roll(2.72, .35, .36, .9, 1.22); roll(3.48, .30, .36, .9, 1.30); roll(3.10, .36, .36, .9, 1.25, .655)
    tail(2.72, .35, .36, .9, 1.22)
    block(1, 1.55, -.40, .03, .20); block(0, 1.80, -.46, .03, -.12); block(2, 1.69, -.40, .272, .06)
    # stool with a rag and a tin
    sx, sY, sh = 1.12, -.55, .60; cyl(.19, .045, (sx, sY, sh), mat=wood('472314', '925530', 'deae7d', 'X', wear=.7), seg=32, bevel=.015)
    for i in range(4): a = math.pi / 4 + i * HALF + .3; tube([(sx + .12 * math.cos(a), sY + .12 * math.sin(a), sh - .02), (sx + .21 * math.cos(a), sY + .21 * math.sin(a), .02)], .019, wood('2c150d', '6a381d', 'bb7d4d', 'Z'))
    torus(.165, .011, (sx, sY, .24), mat=iron(), seg=32); tin((sx + .02, sY, sh + .024), 'ffd21f', .085, .15, lid=False)
    # floor: ink, scraps, foreground drum
    ik = ink('161228', .05); puddle(-.62, -1.12, .60, .15, 3, ik); puddle(-1.72, -.92, .40, .17, 5, ik); puddle(.72, -1.0, .16, .06, 8, ik); puddle(.66, -.86, .24, .075, 9, ink('e0ab14', .12))
    r = random.Random(4)
    for i in range(26): puddle(r.gauss(-.3, .9), -1.0 + r.gauss(0, .22), r.uniform(.015, .05), r.uniform(.010, .025), i + 20, ik, .028, 20)
    for i in range(9):
        x, y, a, s = r.uniform(-2.6, 1.9), r.uniform(-1.3, -.5), r.uniform(0, 3), r.uniform(.10, .2); bend = r.uniform(.02, .06); o = uvgrid(lambda u, v: ((u - .5) * s, (v - .5) * s * 1.3, .035 + bend * abs(u - .5) * 2), 6, 1, paper('f6dcb4'), 'scrap', .002); o.location = (x, y, 0); o.rotation_euler = (0, 0, a)
    lathe([(.29, 0), (.30, .02), (.30, .26), (.312, .28), (.30, .30), (.30, .54), (.312, .56), (.30, .58), (.30, .80), (.31, .82), (.28, .82), (.28, .78), (0, .78)], (-2.34, -1.95, .02), mat=enamel('183059', '15151b', '3f7bb3', .3), seg=40)
    uvgrid(lambda u, v: (-2.34 + .306 * math.sin(-.72 + 2.3 * u), -1.95 - .306 * math.cos(-.72 + 2.3 * u), .34 + .20 * v), 20, 1, image_mat(TEX + 'drum.png', rough=.5), 'band')
    area('amb', 'ffd9a8', 5, (-2.3, -.3, 1.9), (-3.05, 1.45, .5), .5, .3, 90)
    area('amb', '8f7fd6', 95, (-2.5, -5.5, 4.6), (.6, .6, .6), 4, 3); area('amb', 'ff9a63', 9, (4.2, -2.5, 3.0), (2.2, 1.2, 1.0), 2, 2)
    area('moon', 'a48cd6', 40, (-2.6, -4.2, 2.5), (-.2, -.4, 1.1), 1.8, .16, 40)
    cat(g.at(.02, -.05, g.top + .010), .24, .12)
    camera((-.02, -6.9, 1.58), (-.02, 0, 1.30), 35)
if __name__ == '__main__':
    reset(int(sys.argv[2]) if len(sys.argv) > 2 else 48); build(); bake('press', sys.argv[1] if len(sys.argv) > 1 else HERE + '/bake')
