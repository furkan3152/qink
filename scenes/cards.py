"""The walls that a name from the list can hang on: a gilded frame, a vault door, a sign on a roof. The cat and the name are put in by the site.
One set says that a name has a place, the other that it is a person. cards.py <bake folder> [samples] [frame human-frame ...], then cards.py <bake folder> all, which writes every wall in both of its lights to site/public/wall"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
HERE = os.path.dirname(os.path.abspath(__file__)); SIZE = (400, 225); KINDS, WORDS = ('frame', 'vault', 'roof'), {'': 'ON THE LIST', 'human-': 'NOT A BOT'}

def build(kind, words='ON THE LIST'):
    import math, random, kit, paint; from kit import bpy, Mat, box, cyl, lathe, torus, tube, ball, plane, wood, iron, brass, metal, enamel, emit, glow, area, point, spot, image_mat, camera; from PIL import Image
    PI, TAU, r = math.pi, 2 * math.pi, random.Random(3333); X = lambda p: (p - 200) / 50; Z = lambda p: 2.25 + (112.5 - p) / 50   # one unit is 50 pixels on the wall at y = 0
    FONT = bpy.data.fonts.load(HERE + '/fonts/' + next(f for f in sorted(os.listdir(HERE + '/fonts')) if 'extra-condensed' in f and '900' in f or 'condensed' in f and '900' in f))
    gold = metal('d09a1c', '5a3206', 'fff0a0', .26, .9, .15); steel = metal('6a76a6', '3a2030', 'dfe7ff', .34, .6, .3); dark = metal('2a2c4e', '33160c', '8f9cd0', .36, .5, .35)
    def sign(s, x0, x1, y, mat, back, group, depth=.05, at=-.08):
        c = bpy.data.curves.new('sign', 'FONT'); c.body = s; c.font = FONT; c.extrude = depth; c.align_x = 'CENTER'; c.align_y = 'CENTER'; o = bpy.data.objects.new('sign', c); bpy.context.collection.objects.link(o); o.rotation_euler = (PI / 2, 0, 0); bpy.context.view_layer.update(); k = min((x1 - x0) / 50 / o.dimensions.x, 29 / 50 / o.dimensions.y)
        o.scale = (k, k, 1); o.location = (X((x0 + x1) / 2), at, Z(y)); c.materials.append(mat); glow(o, group)
        b = o.copy(); b.data = c.copy(); b.data.materials.clear(); b.data.materials.append(back); b.data.offset = .018; b.location.y = at + .05; del b['group']; bpy.context.collection.objects.link(b); return o
    def plate(x0, y0, x1, y1, mat, y=-.05, d=.08, screws=True, sm=gold):
        box(((x1 - x0) / 50, d, (y1 - y0) / 50), (X((x0 + x1) / 2), y, Z((y0 + y1) / 2)), mat=mat, bevel=.03)
        if screws: [ball(.045, (X(a), y - d / 2, Z(b)), (1, .5, 1), sm, seg=12) for a in (x0 + 5, x1 - 5) for b in (y0 + 5, y1 - 5)]
    def bricks(a, b, c, w=.52, h=.235):
        m = Mat('brick'); v = m.mapping((1, 1, 1)); n = m.noise(v, 7, 7, .7); t = m.ramp(m.random(), [(0, a), (.5, b), (1, c)]); t = m.mix(t, '0d0b18', m.math('MULTIPLY', n, .55)); m.color(m.dirt(m.edge(t, 'c9a0b0', .35, .02))).set(rough=.9, spec=.2).bump(n, .5, .03)
        for j in range(22):
            for i in range(-10, 11): box((w - .03, .22, h - .03), ((i + .5 * (j % 2)) * w, .12 + r.uniform(0, .05), j * h - .2), (r.gauss(0, .01), r.gauss(0, .012), r.gauss(0, .01)), m.m, .02)
        box((12, .1, 6), (0, .24, 2), mat=Mat('mortar').color('120e1c').set(rough=1).m, bevel=0)

    if kind == 'frame':
        bricks('5a2c3c', '3c2450', '7a3c34'); x0, y0 = 30, 46; cx, cz = X(x0 + 80), Z(y0 + 80)
        for k, (w, d, y) in enumerate(((.13, .16, -.02), (.10, .30, -.06), (.07, .20, -.04))):   # three mouldings, one inside the other
            s = 1.6 + (.07, .17, .255)[2 - k] - (0, 0, .02)[k]
            for a in range(4): L = 2 * s + w; box((w, d, L) if a % 2 else (L, d, w), (cx + (0, s, 0, -s)[a], y, cz + (s, 0, -s, 0)[a]), mat=gold, bevel=.03)
        n = 19; s = 1.77
        for i in range(n): [ball(.055, (cx + a, -.22, cz + b), mat=gold, seg=12) for t in [-s + 2 * s * i / n] for a, b in ((t, s), (s, -t), (-t, -s), (-s, t))]
        for a in (-1, 1):
            for b in (-1, 1): [ball(q, (cx + a * (1.79 + e), -.24, cz + b * (1.79 + f)), mat=gold, seg=16) for q, e, f in ((.13, 0, 0), (.08, .10, -.11), (.08, -.11, .10))]
        box((3.2, .03, 3.2), (cx, .02, cz), mat=Mat('back').color('0d0b18').set(rough=1).m, bevel=0)
        tube([(cx, 0, Z(22)), (cx, -.45, Z(9)), (cx, -.75, Z(12)), (cx, -.80, Z(17))], .03, gold); o = cyl(.09, 1.5, (cx, -.80, Z(19)), (0, PI / 2, 0), gold, 20, .02); glow(box((1.35, .05, .03), (cx, -.80, Z(24)), mat=emit('ffd889', 9, 'tube'), bevel=.01), 'lamp')
        area('lamp', 'ffc46a', 190, (cx, -.85, Z(25)), (cx, .1, cz - .5), 1.5, .2, 165)
        sign(words, 224, 386, 52, emit('ff3d6e', 3.4, 'neon'), dark, 'neon'); area('neon', 'ff3d6e', 42, (X(305), -.55, Z(52)), (X(305), .2, Z(56)), 2.8, .4, 170)
        for a in (224, 386): tube([(X(a - 3 if a < 300 else a + 3), -.02, Z(66)), (X(a - 6 if a < 300 else a + 6), -.05, Z(40)), (X(a - 5 if a < 300 else a + 5), -.03, Z(-10))], .016, dark)
        plate(222, 84, 388, 144, metal('e0b030', '8a5a10', 'fff6c0', .38, .25, .2), -.06, .10, sm=steel); plate(222, 160, 300, 204, enamel('2c46b8', '0d0b18', 'a9b8ff'), -.05, .07)
        area('key', 'ffd9a0', 330, (X(330), -4.5, 5.6), (X(305), 0, Z(130)), .8, .8); area('fill', '6a5cff', 90, (-7, -7, 1), (0, 0, 2), 4, 4)

    if kind == 'vault':
        cx, cz = X(114), Z(112); wall = metal('3c4472', '3a1a1c', '9aa8e0', .42, .5, .55)
        for i in range(-3, 4):
            for j in range(-1, 4): box((1.66, .12, 1.5), (i * 1.7 + .5, .14, j * 1.54 + .1), (0, 0, r.gauss(0, .004)), wall, .03); [ball(.045, (i * 1.7 + .5 + a, .07, j * 1.54 + .1 + b), (1, .6, 1), steel, seg=10) for a in (-.74, 0, .74) for b in (-.66, .66)]
        R = lambda *p: [(a, b) for a, b in p]; rot = (PI / 2, 0, 0)
        lathe(R((1.62, -.30), (1.62, .22), (1.70, .30), (1.80, .30), (1.84, .22), (1.84, -.05)), (cx, 0, cz), rot, gold, 128); lathe(R((1.84, -.05), (1.84, .16), (2.24, .16), (2.30, .08), (2.30, -.05)), (cx, 0, cz), rot, steel, 128)
        for i in range(12): a = TAU * i / 12 + .13; box((.06, .06, .44), (cx + 2.06 * math.cos(a), -.16, cz + 2.06 * math.sin(a)), (0, PI / 2 - a, 0), dark, .01); a += TAU / 24; cyl(.10, .10, (cx + 2.06 * math.cos(a), -.19, cz + 2.06 * math.sin(a)), rot, gold, 6, .02)
        cyl(1.63, .02, (cx, .06, cz), rot, Mat('back').color('0d0b18').set(rough=1).m, 96)
        for i in range(24): a = TAU * i / 24; area('gold', 'ffb52e', 3.2, (cx + 1.50 * math.cos(a), -.42, cz + 1.50 * math.sin(a)), (cx + 2.1 * math.cos(a), 0, cz + 2.1 * math.sin(a)), .3, .2, 170)
        # the desk beside it: three lamps, the last one is on
        plate(238, 20, 388, 72, dark, -.06, .12); sign(words, 250, 346, 46, emit('ffd21f', 2.6, 'lit'), steel, 'panel', .03, -.15)
        cyl(.27, .10, (X(366), -.15, Z(46)), rot, steel, 28, .02); glow(ball(.20, (X(366), -.20, Z(46)), (1, .7, 1), emit('49ff8a', 5, 'go'), seg=24), 'panel'); point('panel', '49ff8a', 5, (X(366), -.65, Z(46)), .1); area('panel', 'ffd21f', 9, (X(298), -.5, Z(46)), (X(298), 0, Z(50)), 1.8, .3, 170)
        plate(238, 86, 388, 142, enamel('ffd21f', '6a3a08', 'fff2a0', .3), -.05, .09, sm=steel); plate(238, 158, 312, 202, enamel('c42a34', '0d0b18', 'ff9a8a'), -.05, .07)
        wx, wz = X(352), Z(182); cyl(.16, .34, (wx, -.15, wz), rot, steel, 24); torus(.52, .055, (wx, -.34, wz), rot, gold, 48); [tube([(wx, -.32, wz), (wx + .52 * math.cos(a), -.34, wz + .52 * math.sin(a))], .035, gold) for a in [TAU * i / 5 + .3 for i in range(5)]]; ball(.11, (wx, -.34, wz), mat=gold, seg=16)
        tube([(X(394), .0, 6), (X(394), -.1, 2), (X(394), -.1, -1)], .07, metal('8a3a2a', '2c100c', 'ffb08a', .4, .4, .5)); area('key', 'ffe9c9', 330, (4.5, -5, 6), (X(310), 0, 2), 1.2, 1.2); area('fill', '8a5cff', 190, (-7, -6, 5), (-1, 0, 2), 3, 3)

    if kind == 'roof':
        p = HERE + '/tex/card_city.png'; paint.city(p, 1600, 900, 33, (.86, .07, 60), ('05060f', '1b1740', '5a3f96'), None); k = (12 + 9) / 12; sky = plane(8 * k * 1.02, 4.5 * k * 1.02, (0, 9, 2.25), mat=image_mat(p, 1.0)); t = sky.active_material.node_tree; t.links.remove(t.nodes['Principled BSDF'].inputs['Base Color'].links[0]); glow(sky, 'sky')
        x0, y0, x1, y1 = 30, 44, 386, 204
        box(((x1 - x0 + 30) / 50, .22, (y1 - y0 + 30) / 50), (X((x0 + x1) / 2), .14, Z((y0 + y1) / 2)), mat=metal('a33226', '2c100c', 'ffb08a', .38, .3, .5), bevel=.05); box((.14, .26, 3.3), (X(196), .06, Z(124)), mat=metal('a33226', '2c100c', 'ffb08a', .38, .3, .5), bevel=.03)
        box((3.2, .03, 3.2), (X(110), .02, Z(124)), mat=Mat('back').color('0d0b18').set(rough=1).m, bevel=0)
        cream = Mat('cream'); cream.color('fff1cf').set(rough=.5); cream.b.inputs['Emission Color'].default_value = kit.hx('ffe2a0'); cream.b.inputs['Emission Strength'].default_value = .42
        glow(box((3.60, .05, 2.30), (X(294), .01, Z(146)), mat=cream.m, bevel=.01), 'board'); [box((3.60, .05, .035), (X(294), -.03, Z(q)), mat=dark, bevel=.005) for q in (88, 148, 203)]
        box((3.60, .08, .82), (X(294), 0, Z(65)), mat=enamel('2a1d66', '0d0b18', '9a86ff'), bevel=.02); sign(words, 214, 374, 65, emit('ffd21f', 2.8, 'lit'), dark, 'bulbs', .03, -.08)
        glass = emit('ffdf8a', 7, 'bulb'); W, Hh = x1 - x0 + 18, y1 - y0 + 18; per = [(x0 - 9 + W * i / 28, y) for i in range(29) for y in (y0 - 9, y1 + 9)] + [(x, y0 - 9 + Hh * i / 13) for i in range(1, 13) for x in (x0 - 9, x1 + 9, 196)]
        for a, b in per: cyl(.05, .05, (X(a), .0, Z(b)), (PI / 2, 0, 0), gold, 12); glow(ball(.046, (X(a), -.06, Z(b)), mat=glass, seg=12), 'bulbs')
        for q, w in ((y0 - 9, W), (y1 + 9, W)): area('bulbs', 'ffb648', 22, (X(208), -.5, Z(q)), (X(208), .1, Z(q)), w / 50, .1, 170)
        # the night shift sits on top and looks at the town
        import numpy as np; d = np.load(HERE + '/cat_sit.npz'); me = bpy.data.meshes.new('sitter'); me.from_pydata(d['v'].tolist(), [], d['f'].tolist()); me.update(); fur = Mat('fur').color('020104').set(rough=.9, spec=.05).m; me.materials.append(fur)
        for a, s, yaw in ((66, .150, .5), (100, .115, -.3), (346, .165, -.35)): o = bpy.data.objects.new('sitter', me); bpy.context.collection.objects.link(o); o.location = (X(a), .16, Z(y0 - 15)); o.scale = (s,) * 3; o.rotation_euler = (0, 0, yaw)
        box((8.6, .7, .06), (0, -.25, Z(221)), mat=dark, bevel=.01)
        for a in (70, 155, 245, 335): cyl(.11, .22, (X(a), -.62, Z(219)), (.9, 0, 0), steel, 16); spot('flood', 'ffe0a8', 90, (X(a), -1.3, Z(222)), (X(a), 0, Z(110)), 95, .9, .1)
        area('moon', '8fa8ff', 420, (6, 5, 7), (1, 0, 3), 2, 2); area('moon', '8fa8ff', 130, (-6, -5, 7), (0, 0, 2), 2, 2)
    camera((0, -12, 2.25), (0, 0, 2.25), 54)

def picture(npz, out, mix=None):
    import numpy as np; from PIL import Image; from preview import outline, tone, quant
    d = np.load(npz); mix = {**(mix or {})}; ex = mix.pop('ex', 1.5); tint, gain = mix.pop('tint', {}), mix.pop('gain', {}); L = {k[2:]: np.clip(d[k], 0, 40) for k in d.files if k.startswith('L_')}
    for k, h in tint.items(): t = np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]) ** 2.2; L[k] = L[k] @ np.array([.35, .5, .15])[:, None] * t / (t @ np.array([.35, .5, .15]))   # the same lamp with another glass
    for k, g in gain.items(): L[k] = L[k] * np.array(g)
    c = sum(v * mix.get(k, 1) for k, v in L.items()); c = outline(c, np.minimum(d['depth'], 1e4), d['normal']); Image.fromarray((quant(tone(c, ex)) * 255 + .5).astype(np.uint8)).save(out, **({'lossless': True, 'quality': 100} if out.endswith('.webp') else {}))

LIGHTS = {'frame-a': {}, 'frame-b': {'neon': 1.1, 'tint': {'neon': '19d8c8'}, 'gain': {'fill': (.5, 1, 1.1)}},
          'vault-a': {}, 'vault-b': {'gain': {'key': (.75, 1, .9), 'fill': (.12, 1.9, .75)}},
          'roof-a': {}, 'roof-b': {'gain': {'sky': (3.4, .95, 1.1), 'moon': (1.6, .6, .7)}}}

if __name__ == '__main__':
    a = sys.argv
    if a[2:] == ['all']: os.makedirs(HERE + '/../site/public/wall', exist_ok=True); [picture(f"{a[1]}/card-{p}{k.split('-')[0]}.npz", f'{HERE}/../site/public/wall/{p}{k}.webp', m) for p in WORDS for k, m in LIGHTS.items()]; sys.exit()
    if a[1].endswith('.npz'): picture(a[1], a[2], __import__('json').loads(a[3]) if len(a) > 3 else None)
    else:
        import kit; kit.W, kit.H = SIZE
        for p, w in WORDS.items():
            for k in KINDS:
                if not a[3:] or p + k in a[3:]: kit._cache.clear(); kit.reset(int(a[2]) if len(a) > 2 else 64); build(k, w); kit.bake(f'card-{p}{k}', a[1])
