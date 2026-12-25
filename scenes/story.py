"""Three sets for the story of the old cat: `door`, where it waits in the rain, `vat`, where it comes out as somebody else, and `strike`, a close look at it making a plate."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cellar import *
from mathutils import Matrix
from PIL import Image, ImageDraw
import paint
TEX = HERE + '/tex/'; BOLD = 'sofia-sans-condensed-latin-900-normal'
def worn(im, path, seed, lo=.76, k=.42):
    w, h = im.size; a = np.asarray(im.convert('RGB'), float) / 255; n = paint.noise(w, h, 5, seed)[..., None]; Image.fromarray((np.clip(a * (lo + k * n), 0, 1) * 255).astype(np.uint8)).save(path)
def lettered(path, w, h, text, size, bg, fg, seed, frame=0):
    im = Image.new('RGB', (w, h), t255(bg)); d = ImageDraw.Draw(im); d.text((w / 2, h / 2), text, font=paint.F(BOLD, size), fill=t255(fg), anchor='mm')
    if frame: d.rectangle([frame, frame, w - frame, h - frame], outline=t255(fg), width=frame // 2 + 2)
    worn(im, path, seed)
def t255(h): return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
def pole(a, b, r=.03, mat=None, seg=14): v = Vector(b) - Vector(a); return cyl(r, v.length, (Vector(a) + Vector(b)) / 2, v.to_track_quat('Z', 'Y').to_euler(), mat or iron(), seg, .006)
def course(x0, x1, z0, z1, y, skip, bw=.30, bh=.112, d=.10, seed=1):
    r = random.Random(seed); out = []; z = z0; k = 0
    while z < z1:
        x = x0 - (bw / 2 if k % 2 else 0)
        while x < x1:
            l = bw * r.uniform(.9, 1.05)
            if not skip(x + l / 2, z + bh / 2): out.append(cuboid((x + l / 2, y + d / 2 + r.uniform(-.022, .010), z + bh / 2), (l - .018, d, bh - .017), (r.uniform(-.02, .02), r.uniform(-.012, .012), r.uniform(-.02, .02))))
            x += l
        z += bh; k += 1
    return out
def rain(n, box_, seed, group='moon'):
    r = random.Random(seed); m = emit('8fb0f0', .26, 'rain'); (x0, x1), (y0, y1), (z0, z1) = box_; v, f = [], []
    for _ in range(n):
        x, y, z, l = r.uniform(x0, x1), r.uniform(y0, y1), r.uniform(z0, z1), r.uniform(.16, .42); w = .0042; k = len(v); s = -.16 * l
        v += [(x - w, y, z), (x + w, y, z), (x + s + w, y, z - l), (x + s - w, y, z - l)]; f.append((k, k + 1, k + 2, k + 3))
    o = rawmesh(v, f, m, 'rain'); glow(o, group)
    for q in ('visible_shadow', 'visible_diffuse', 'visible_glossy'): setattr(o, q, False)
def rings(pts):
    """Where drops land."""
    m = Mat('drop').color('8fa6d8').set(rough=.2, spec=.8).m; [torus(r, .006, (x, y, z), (0, 0, 0), m, 28).__setattr__('scale', (1, .8, .5)) for x, y, z, r in pts]

# ---------------------------------------------------------------- a door that does not open
def door():
    FY, DXX, HW, TOPZ = 1.05, 1.42, .74, 2.12
    lettered(TEX + 'story_mainnet.png', 620, 132, 'MAINNET', 122, '071a2e', '8df3ff', 4)
    im = Image.new('RGB', (300, 420), t255('f1e4c4')); d = ImageDraw.Draw(im); k = t255('120d1e'); d.text((150, 58), 'LIST', font=paint.F(BOLD, 116), fill=k, anchor='mm'); r = random.Random(4)
    for i in range(6):
        y = 142 + i * 45; d.rectangle([64, y, 64 + r.randrange(120, 200), y + 15], fill=k)
        d.line([(22, y + 5), (33, y + 17), (52, y - 9)], fill=t255('c9352c'), width=9)
    worn(im, TEX + 'story_list.png', 9)
    inside = lambda x, z, g=0: abs(x - DXX) < HW + g and (z < TOPZ - .02 or math.hypot(x - DXX, (z - TOPZ) * 1.5) < HW + g)
    # the wall and the corner where the queue comes from
    blocks(course(-2.35, 5.2, -.05, 4.3, FY, lambda x, z: inside(x, z, .16), seed=2), brick('241331', '4a2338', '6a3440', '2a2450'), .010, 'wall'); cutplate([[(-2.35, -.1), (5.2, -.1), (5.2, 4.3), (-2.35, 4.3)], [(DXX + HW + .05, -.2), (DXX + HW + .05, TOPZ)] + [(DXX + (HW + .05) * math.cos(t), TOPZ + (HW + .05) / 1.5 * math.sin(t)) for t in [PI * i / 24 for i in range(25)]] + [(DXX - HW - .05, -.2)]], .30, mortar(), (0, FY + .25, 0), name='back')
    blocks([cuboid((-2.35, FY + .06, .14 + i * .30), (.34 if i % 2 else .24, .26, .28)) for i in range(15)], stone(), .02, 'quoins')
    # frame of stone, a step up, and the door itself
    st = stone('5a5880', '8a88ac', '34305a'); vs = []
    for i in range(8): vs += [cuboid((DXX + s * (HW + .13), FY - .02, .30 + .14 + i * .235), (.26 if i % 2 else .32, .24, .225)) for s in (-1, 1)]
    n = 11
    for i in range(n):
        t0, t1 = PI * (i + .03) / n, PI * (i + .97) / n; g = .30 if i == n // 2 else .24; P = lambda t, e: (DXX + (HW + e) * math.cos(t), TOPZ + (HW + e) / 1.5 * math.sin(t) + e * .3 * math.sin(t)); q = [P(t0, 0), P(t0, g), P(t1, g), P(t1, 0)]; vs.append([(q[m][0], y, q[m][1]) for y in (FY - .15, FY + .12) for m in range(4)])
    blocks(vs, st, .016, 'frame'); blocks([cuboid((DXX, FY - .32, .225), (2.3, .75, .15)), cuboid((DXX - .02, FY - .62, .075), (2.9, 1.2, .15))], st, .022, 'steps')
    wd = wood('10131f', '26345a', '4d6a9a', 'Z', wear=.7); z0 = .32; e = .012
    for i in range(6): x = DXX - HW + (i + .5) * 2 * HW / 6; h = TOPZ - z0 + math.sqrt(max(0, 1 - ((x - DXX) / HW) ** 2)) * HW / 1.5 - .02; box((2 * HW / 6 - e, .10, h), (x, FY + .16, z0 + h / 2), mat=wd, bevel=.014)
    ir = steel('39406a', '181a38', '93a4d6', .42, .5)
    for z in (.72, 1.86): box((2 * HW - .04, .03, .13), (DXX, FY + .095, z), mat=ir, bevel=.01); studs([((DXX + x, FY + .08, z), (0, -1, 0)) for x in (-.6, -.36, -.12, .12, .36, .6)], .030, steel('7683ad', '3a4170', 'dfe8f6', .30, .5), .026)
    # a hatch with light behind its bars, a big ring, and a keyhole that glows
    lit = emit('ffc14a', 6, 'inside'); box((.46, .05, .24), (DXX, FY + .09, 1.56), mat=ir, bevel=.012); glow(box((.36, .02, .14), (DXX, FY + .060, 1.56), mat=lit, bevel=0), 'inside'); [pole((DXX + x, FY + .045, 1.48), (DXX + x, FY + .045, 1.64), .011, ir, 8) for x in (-.09, 0, .09)]
    torus(.11, .020, (DXX - .47, FY + .06, 1.14), (PI / 2, 0, 0), gold(), 32); ball(.045, (DXX - .47, FY + .08, 1.25), mat=gold())
    cyl(.085, .02, (DXX - .47, FY + .09, .93), (PI / 2, 0, 0), gold(), 24); glow(ball(.026, (DXX - .47, FY + .070, .945), mat=lit, seg=12), 'inside'); glow(box((.018, .012, .05), (DXX - .47, FY + .072, .915), mat=lit, bevel=0), 'inside')
    glow(box((2 * HW - .06, .03, .030), (DXX, FY + .10, z0 - .004), mat=lit, bevel=0), 'inside'); area('inside', 'ffae3a', 42, (DXX, FY - .02, z0 + .03), (DXX - .25, -3, .05), 1.2, .05, 150); area('inside', 'ffae3a', 20, (DXX, FY - .02, 1.56), (DXX - 1.0, -2.6, .6), .34, .12, 80)
    # the sign, its lamp, the list and the bell
    e = bpy.data.objects.new('sign', None); bpy.context.collection.objects.link(e); sg = image_mat(TEX + 'story_mainnet.png', 1.5, .4); on(e, box((1.62, .10, .40), (0, 0, 0), mat=ir, bevel=.02), glow(plane(1.52, .324, (0, -.054, 0), mat=sg), 'sign')); e.location = (DXX, FY - .20, 3.03); [pole((DXX + s * .6, FY - .20, 3.22), (DXX + s * .6, FY + .05, 3.42), .014, ir) for s in (-1, 1)]
    area('sign', '5fe6ff', 60, (DXX, FY - .34, 2.98), (DXX - .3, -1.6, 0), 1.4, .25, 160)
    x, y, z = DXX - 2.02, FY - .02, 1.66; lx = plane(.52, .728, (x, y - .012, z), (0, .035, 0), image_mat(TEX + 'story_list.png', 0, .8)); box((.60, .02, .80), (x, y, z), (0, .035, 0), wood('2c150d', '6a381d', 'a9713a', 'Z', wear=.5), .01); studs([((x - .01, y - .018, z + .325), (0, -1, 0))], .024, gold(), .02)
    ax = DXX + 1.32; pole((ax, FY, 2.06), (ax, FY - .30, 2.10), .016, ir); lathe([(.030, .30), (.075, .27), (.105, .15), (.120, .05), (.165, 0), (.150, -.012), (.10, .05)], (ax, FY - .28, 1.78), mat=gold('e0a81c'), seg=32); ball(.035, (ax, FY - .28, 1.77), mat=gold()); tube([(ax, FY - .28, 1.76), (ax + .01, FY - .28, 1.5), (ax - .015, FY - .28, 1.25), (ax, FY - .28, 1.02)], .013, Mat('rope').color('b98a50').set(rough=.95).m); ball(.036, (ax, FY - .28, 1.0), mat=wood('5a1018', '971b22', 'ee6141'))
    # street: wet stones, a gutter pipe, the town behind the corner
    r = random.Random(4); fl = []; y = -4.2
    while y < 9.5:
        dd = r.uniform(.34, .48); x = -9 - r.uniform(0, .5)
        while x < 5.5:
            l = r.uniform(.42, .78)
            if not (y > FY + .3 and x > -2.3): fl.append(cuboid((x + l / 2, y + dd / 2, -.05 + r.uniform(-.008, .008)), (l - .024, dd - .024, .1), (r.uniform(-.01, .01), r.uniform(-.01, .01), 0)))
            x += l
        y += dd
    blocks(fl, flags(), .016, 'street'); box((22, 18, .05), (0, 3, -.09), mat=mortar(), bevel=0)
    puddle(blob((-.75, -2.0), 1.15, .24, 5)); puddle(blob((1.60, -1.15), .95, .24, 9)); puddle(blob((-2.45, -1.0), .70, .17, 3)); rings([(-1.25, -2.0, .012, .10), (-.35, -2.08, .012, .15), (-.33, -2.08, .012, .07), (1.9, -1.15, .012, .13), (1.9, -1.15, .012, .06), (1.25, -1.2, .012, .08), (-2.6, -1.0, .012, .09), (-2.2, -.95, .012, .05)])
    paint.city(TEX + 'story_city.png', 470, 410, 8, (.62, .17, 26)); pane = plane(9.5, 7.6, (-6.2, 11.5, 3.6), mat=image_mat(TEX + 'story_city.png', .9), name='city'); glow(pane, 'moon'); [pane.data.materials[0].node_tree.links.remove(l) for l in list(pane.data.materials[0].node_tree.links) if l.to_socket.name == 'Base Color']; pane.data.materials[0].node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0, 0, 0, 1)
    blocks(course(-9, -4.3, -.05, 4.6, 3.4, lambda x, z: False, .34, .13, seed=8), brick('1a1030', '2e1c3e', '402748', '221d44'), .012, 'far wall')
    px = -1.95; pole((px, FY - .10, 0.1), (px, FY - .10, 4.3), .055, steel('39406a', '181a38', '7a8cc0', .45, .4), 18); [cyl(.075, .07, (px, FY - .10, z), mat=ir) for z in (.5, 1.9, 3.3)]
    # a street lamp at the corner, the only thing that is awake
    lx, ly = -2.78, -.35; ir2 = steel('2c3358', '12142c', '7a8cc0', .45, .4); lathe([(.17, 0), (.17, .10), (.10, .16), (.075, .60), (.05, .66), (.042, 2.45), (.075, 2.50), (.05, 2.56), (.13, 2.62)], (lx, ly, 0), mat=ir2, seg=20)
    lathe([(.10, 2.62), (.165, 2.98), (.20, 2.99), (.21, 3.02), (.05, 3.17), (.03, 3.24), (0, 3.25)], (lx, ly, 0), mat=ir2, seg=6, smooth=False); g = lathe([(.105, 2.635), (.160, 2.97)], (lx, ly - .004, 0), (0, 0, .26), emit('ffc46a', 9, 'street'), 6, smooth=False); g.scale = (1.03, 1.03, 1); glow(g, 'lamp')
    spot('lamp', 'ffb45a', 420, (lx, ly - .05, 2.72), (lx + .25, ly - .3, 0), 105, .8, .10); point('lamp', 'ffb45a', 46, (lx + .02, ly - .42, 2.80), .10); haze('lamp', 'ffa040', 5, (lx, ly - .2, 2.8), (1.7, 1.7), .012)
    # its box: shut, with something in it
    bx, by, s = -.62, -.62, .50; cd = wood('4a2a14', '9a6434', 'd9a868', 'X', wear=.7); e = bpy.data.objects.new('crate', None); bpy.context.collection.objects.link(e); parts = []
    for i in range(3):
        z = .085 + i * .148; parts += [box((s, .024, .134), (0, k * s / 2, z), mat=cd, bevel=.008) for k in (-1, 1)] + [box((.024, s, .134), (k * s / 2, 0, z), mat=wood('4a2a14', '9a6434', 'd9a868', 'Y', wear=.7), bevel=.008) for k in (-1, 1)]
    parts += [box((s + .05, (s + .05) / 3 - .012, .03), (0, (i - 1) * (s + .05) / 3, .475), mat=cd, bevel=.008) for i in range(3)]; parts += [glow(box((s - .04, s - .04, .40), (0, 0, .235), mat=emit('22d8ff', 5.0, 'secret'), bevel=0), 'sign')]
    parts += [box((.06, .05, .11), (0, -s / 2 - .025, .40), mat=gold(), bevel=.01), torus(.030, .009, (0, -s / 2 - .025, .465), (PI / 2, 0, 0), ir, 20)]; on(e, *parts); e.location = (bx, by, 0); e.rotation_euler = (0, 0, .24); point('sign', '22d8ff', 6, (bx, by - .1, .66), .1)
    rain(1050, ((-6, 4.5), (-3.6, .9), (.05, 4.6)), 6); rain(600, ((-7, -2.4), (1, 8), (.1, 6)), 7)
    # light: the sign is cold, the leak is warm, the town is far away
    area('moon', '7f9cff', 420, (-5.5, -.6, 4.6), (-.4, -1.0, .5), 1.2, 1.2, 100); spot('moon', '8fb0ff', 900, (-4.2, 4.6, 4.8), (-1.6, 0, .4), 50, .7, .2); area('amb', '7f74d6', 120, (-2, -6.5, 4.4), (.2, .4, .8), 4, 3); area('amb', '4a6ad8', 34, (4.6, -3, 3.2), (2, 1, 1), 2, 2)
    cat((.34, -.06, .152), .455, .95); camera((-.05, -7.0, 1.52), (-.05, 0, 1.46), 35)

# ---------------------------------------------------------------- the vat
def splash(c, r0, seed, mat, n=180):
    """A crown of ink around something that has just come up."""
    r = random.Random(seed); teeth = 15; hs = [r.uniform(.45, 1.0) for _ in range(teeth)]; v, f = [], []; rows = 9
    for j in range(rows):
        q = j / (rows - 1)
        for i in range(n):
            a = TAU * i / n; u = a / TAU * teeth; k = int(u) % teeth; w = u - int(u); peak = max(0, 1 - abs(w - .5) * 2) ** 1.6; front = .55 + .45 * (.5 + .5 * math.sin(a)); h = (.08 + .26 * hs[k] * peak) * front
            z = h * q; rad = r0 + .02 + .30 * z + .10 * q * q * (1 + .4 * peak); v.append((c[0] + rad * math.cos(a), c[1] + rad * math.sin(a), c[2] - .015 + z))
    for j in range(rows - 1):
        for i in range(n): f.append((j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i))
    o = rawmesh(v, f, mat, 'crown', smooth=True, split=80); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .030; s.offset = 0; u = o.modifiers.new('u', 'SUBSURF'); u.levels = u.render_levels = 1
    for k in range(teeth):
        a = TAU * (k + .5) / teeth; h = (.10 + .30 * hs[k]) * (.62 + .38 * (.5 + .5 * math.sin(a))); rad = r0 + .16 + .30 * h; ball(r.uniform(.022, .042), (c[0] + rad * math.cos(a), c[1] + rad * math.sin(a), c[2] + h), mat=mat, seg=16)
    for _ in range(46):
        a = r.uniform(0, TAU); d = r0 + r.uniform(.25, .95); z = c[2] + r.uniform(.12, 1.05) * (1.25 - .55 * d); s = r.uniform(.010, .034); o = ball(s, (c[0] + d * math.cos(a), c[1] + d * math.sin(a) * .8, z), (1, 1, r.uniform(1, 1.7)), mat, seg=14)
def vat():
    planks(10, 7, 17, (0, .1, 0), mat=wood('1a0d0a', '4a2616', '7a4422', 'Y', wear=.6), along='Y', seed=3); bk = 2.1
    blocks(course(-5, 5, 0, 4.3, bk, lambda x, z: False, seed=6), brick('3a1420', '7a3a28', 'a05a3a', '4a2f60', .2), .010, 'wall'); box((10, .1, 4.4), (0, bk + .14, 2.1), mat=mortar(), bevel=0)
    cx, cy, R, H, lvl = -.05, -.75, 1.06, 1.02, .90; ik = Mat('ink'); v = ik.mapping((1, 1, 1)); ik.color('0b0916').set(rough=.07, coat=1.0, spec=.9, ior=1.9).bump(ik.noise(v, 5, 3, .5), .10, .03)
    # staves, hoops, the ink and what ran over the edge
    n = 26; sv = []
    for i in range(n):
        a0, a1 = TAU * (i + .02) / n, TAU * (i + .98) / n; prof = [(0, .95), (.45, 1.0), (.8, 1.0), (1, .985)]
        for (z0, k0), (z1, k1) in zip(prof, prof[1:]): sv.append([(cx + (R * k + d) * math.cos(a), cy + (R * k + d) * math.sin(a), H * z) for z, k in ((z0, k0), (z1, k1)) for a, d in ((a0, 0), (a1, 0), (a1, -.07), (a0, -.07))])
    blocks(sv, wood('4a2410', '9a5a2a', 'd99a50', 'Z', wear=.8), .006, 'staves'); [turn_hoop(cx, cy, R * k + .012, H * z, .05) for z, k in ((.16, .966), (.80, 1.0))]
    m = 90; me = [(cx, cy, lvl)] + [(cx + (R - .06) * math.cos(TAU * i / m), cy + (R - .06) * math.sin(TAU * i / m), lvl) for i in range(m)]; o = rawmesh(me, [(0, 1 + i, 1 + (i + 1) % m) for i in range(m)], ik.m, 'surface'); o.pass_index = WET
    r = random.Random(8)
    for _ in range(15):
        a = r.uniform(PI * 1.03, PI * 1.97); l = r.uniform(.12, .62); w = r.uniform(.018, .038); p = lambda z, k=0: (cx + (R + .012 + k) * math.cos(a), cy + (R + .012 + k) * math.sin(a), z); tube([(cx + (R - .06) * math.cos(a), cy + (R - .06) * math.sin(a), H - .01), p(H + .018), p(H - .04, .012), p(H - l * .5, .008), p(H - l, .008)], w, ik.m); ball(w * 1.35, p(H - l, .008), (1, 1, 1.35), ik.m, seg=16)
    lettered(TEX + 'story_ink.png', 520, 230, 'INK', 210, 'f2c21c', '120d1e', 6, 12); e = bpy.data.objects.new('label', None); bpy.context.collection.objects.link(e); on(e, box((.80, .03, .36), (0, .018, 0), mat=wood('2c150d', '6a381d', 'a9713a', 'X', wear=.6), bevel=.01), plane(.76, .336, (0, 0, 0), mat=image_mat(TEX + 'story_ink.png', rough=.5))); e.location = (cx + .10, cy - R - .035, .45); e.rotation_euler = (0, .02, .05)
    splash((cx, cy, lvl), .46, 5, ik.m)
    # what the grey cat had on: headphones on the edge, a scarf that slipped off
    dk = enamel('3a4672', '1b2136', '9fb0e0', .3); a = PI * 1.29; hxx, hyy = cx + R * math.cos(a), cy + R * math.sin(a); hp = bpy.data.objects.new('headphones', None); bpy.context.collection.objects.link(hp); arc = torus(.27, .038, (0, 0, 0), (PI / 2, 0, 0), dk, 40, arc=.5); parts = [arc]
    for s in (-1, 1): parts += [cyl(.115, .085, (s * .275, 0, -.05), (0, PI / 2, 0), dk, 28, .02), glow(torus(.078, .017, (s * .325, 0, -.05), (0, PI / 2, 0), emit('22e4ff', 7, 'cups'), 28), 'cold'), cyl(.10, .05, (s * .215, 0, -.05), (0, PI / 2, 0), cloth('2c3350', '161a30'), 24, .02)]
    on(hp, *parts); hp.scale = (1.25,) * 3; hp.location = (hxx, hyy - .03, H - .16); hp.rotation_euler = (.20, .08, a + PI / 2 + .10); point('cold', '22d8ff', 1.6, (hxx - .25, hyy - .40, H - .05), .06)
    b = PI * 1.72; sc = Mat('scarf'); w_ = sc.wave(sc.mapping((1, 1, 1)), 2.2, .4, 1, 'Z'); sc.color(sc.ramp(w_, [(.80, 'c4202c'), (.84, 'f1e4e4'), (.93, 'c4202c')])).set(rough=.95, sheen=.6); vv, ff = [], []; path = [(-.30, H - .10), (-.10, H + .012), (.035, H + .02), (.055, H - .10), (.05, H - .30), (.065, H - .52), (.05, H - .70)]
    for j, (d, z) in enumerate(path):
        for i in range(7): t = b + (i - 3) * .043 + .02 * math.sin(j * 1.3); k = R + d + .016 * math.sin(i * 2.1 + j * .8); vv.append((cx + k * math.cos(t), cy + k * math.sin(t), z))
    for j in range(len(path) - 1):
        for i in range(6): ff.append((j * 7 + i, j * 7 + i + 1, (j + 1) * 7 + i + 1, (j + 1) * 7 + i))
    o = rawmesh(vv, ff, sc.m, 'scarf', smooth=True, split=80); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .022; u = o.modifiers.new('u', 'SUBSURF'); u.levels = u.render_levels = 2
    # the ladder it came up
    ld = wood('3a1f10', '86562c', 'c9965a', 'Z', wear=.7); A, B = Vector((cx - 2.02, cy - 1.02, 0)), Vector((cx - .93, cy - .42, 1.30)); g = Vector((.48, -.87, 0)) * .19
    for s in (-1, 1): pole(A + g * s, B + g * s * .9, .034, ld)
    for i in range(5): q = (i + .7) / 5.4; pole(A.lerp(B, q) - g, A.lerp(B, q) + g, .024, ld)
    # barrels and paper, waiting for their turn
    for x, y, q, h in ((2.55, 1.05, .40, 1.02), (3.36, 1.25, .42, 1.10), (3.02, .42, .38, .96)):
        lathe([(q * .82, 0), (q * .95, h * .2), (q, h * .5), (q * .95, h * .8), (q * .82, h), (q * .76, h), (q * .76, h - .05), (0, h - .05)], (x, y, .02), (0, 0, x), wood('2c150d', '6a381d', 'a9713a', 'Z', wear=.5), 22, smooth=False); [torus(q * k, .018, (x, y, .02 + h * z), mat=iron()) for k, z in ((.96, .2), (.96, .8), (1.0, .38), (1.0, .62))]
    for i in range(9): box((.62, .46, .035), (1.92 + r.uniform(-.02, .02), -.35 + r.uniform(-.02, .02), .035 + i * .037), (0, 0, .18 + r.uniform(-.05, .05)), paper('e8dcc0' if i % 3 else 'd9b98a'), .004)
    # ink on the floor
    [puddle(blob(p, a_, b_, s), .012) for p, a_, b_, s in (((.55, -2.18), .52, .13, 4), ((-1.0, -2.05), .26, .08, 6), ((1.62, -1.75), .20, .07, 7))]; rr = random.Random(3)
    for _ in range(26): x, y = rr.uniform(-2.2, 2.4), rr.uniform(-2.5, -1.75); s = rr.uniform(.012, .04); ball(s, (x, y, .026), (1, .8, .25), ik.m, seg=12)
    # shelves of ink, a window, a lamp right over the vat
    sh = wood('170b08', '472314', 'bb7d4d', 'X', wear=.6); rn = random.Random(5)
    for sx, w, zs in ((2.62, 2.0, (.95, 1.62, 2.30)), (-1.15, 1.3, (1.75, 2.42))):
        for z in zs:
            box((w, .36, .055), (sx, bk - .20, z), mat=sh); x = sx - w / 2 + .06
            while x < sx + w / 2 - .22:
                s = rn.uniform(.065, .105); ww = s * 2.35
                if rn.random() < .9: bottle((x + ww / 2, bk - .20 + rn.uniform(-.04, .04), z + .028), rn.uniform(.30, .46), s, rn.randrange(4), rn.choice(['264f86', '66101b', '5a4590', '1b6460', 'b27d0a', '961f66', '183059']), rnd=rn)
                x += ww + rn.uniform(.01, .05)
    wx, wz, ww, wh = -2.95, 2.05, 1.35, 1.75; fr = wood('161228', '2f2554', '7c63b4', 'Z', wear=.7); paint.city(TEX + 'story_roofs.png', 330, 430, 15, (.62, .22, 30)); pn = plane(ww, wh, (wx, bk - .05, wz), mat=image_mat(TEX + 'story_roofs.png', 1.0), name='night'); glow(pn, 'cold'); pn.pass_index = WINDOW
    for x in (-ww / 2, 0, ww / 2): box((.10 if x else .05, .14, wh + .1), (wx + x, bk - .09, wz), mat=fr)
    for z in (-wh / 2, 0, wh / 2): box((ww + .2, .14 if z > -.1 else .30, .09 if z else .05), (wx, bk - .09, wz + z), mat=fr)
    lx, ly, lz = cx + .10, cy + .30, 2.56; tube([(lx, ly, 4.6), (lx, ly, lz + .3)], .012, iron()); lathe([(.05, .30), (.07, .24), (.14, .20), (.44, 0), (.445, -.014), (.42, -.008), (.13, .18), (.05, .20)], (lx, ly, lz), mat=enamel('6a1420', '15151b', 'c9352c'), seg=40); bb = ball(.075, (lx, ly, lz + .03), mat=emit('ffd28a', 22, 'bulb')); glow(bb, 'lamp'); bb.pass_index = BULB
    spot('lamp', 'ffb050', 720, (lx, ly, lz - .06), (cx, cy - .1, 0), 118, .6, .06); haze('lamp', 'ff9a3a', 6, (lx, ly - .2, lz - .1), (2.2, 2.2), .010)
    spot('back', 'ff8a2a', 620, (cx + .3, .35, .75), (cx + .05, bk, 1.75), 105, .9, .10); area('back', 'ff9a3a', 34, (cx + 2.6, .6, 2.6), (cx, cy, 1.3), .7, .7, 110)
    spot('cold', '8fb0ff', 760, (-4.2, -.5, 3.0), (cx, cy, 1.2), 44, .7, .10); area('amb', '8f7fd6', 110, (-2.2, -6, 4.2), (.2, .2, .8), 4, 3); area('amb', 'ff9a63', 22, (4.4, -3, 2.6), (2, .6, .9), 2, 2)
    cat((cx, cy, lvl - 1.62 * .40), .40, .05); camera((0, -6.9, 1.92), (0, 0, 1.24), 35)
def turn_hoop(x, y, r, z, h): return lathe([(r - .03, z - h / 2), (r + .012, z - h / 2), (r + .012, z + h / 2), (r - .03, z + h / 2)], (x, y, 0), mat=steel('4a5278', '1e2140', '9aa8d6', .36, .5), seg=72)
def strike():
    import works
    works.build(8); ANCHOR['anvil'] = [*works.HIT]; camera((1.30, -4.72, .70), (.16, -.7, 1.27), 34)
if __name__ == '__main__':
    a = sys.argv; reset(int(a[2]) if len(a) > 2 else 48); {'door': door, 'vat': vat, 'strike': strike}[a[3]](); bake(a[3], a[1])
