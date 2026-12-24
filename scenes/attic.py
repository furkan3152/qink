"""The attic: a crate of canary ink has been opened and somebody is already sitting on it."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
import paint
HERE = os.path.dirname(os.path.abspath(__file__)); TEX = HERE + '/tex/'
def build():
    rnd = random.Random(7)
    paint.city(TEX + 'city.png', 470, 410, 4, (.76, .20, 31)); paint.label(TEX + 'label.png')
    # shell: floor, back wall, sloping roof
    planks(9, 5, 15, (0, .3, 0), mat=wood('170b08', '472314', '6a381d', 'Y'), along='Y', seed=3)
    wall = plaster('42326f', '161228', '5a4590', .8); bk = 1.75
    for (w, h, x, z) in ((1.3, 4.2, -3.95, 2.1), (6.3, 4.2, 2.05, 2.1), (2.2, .82, -2.2, .41), (2.2, 1.2, -2.2, 3.62)): box((w, .16, h), (x, bk + .08, z), mat=wall, bevel=0)
    for i in range(16): box((.36, .05, .80), (-4.5 + i * .62 + .3, bk - .02, .42), mat=wood('170b08', '2c150d', '6a381d', 'Z', wear=.3), bevel=.01)  # wainscot
    box((9, .10, .07), (0, bk - .05, .86), mat=wood('170b08', '472314', '925530'))
    # window
    wx, wz, ww, wh = -2.2, 1.92, 2.1, 2.16; fr = wood('161228', '2f2554', '7c63b4', 'Z', wear=.7)
    for x in (-ww / 2, ww / 2): box((.13, .26, wh + .2), (wx + x, bk - .02, wz), mat=fr)
    for z in (-wh / 2, wh / 2): box((ww + .3, .28 if z > 0 else .52, .12), (wx, bk - .02 - (0 if z > 0 else .12), wz + z), mat=fr)
    for x in (-ww / 6, ww / 6): box((.05, .10, wh), (wx + x, bk + .02, wz), mat=fr)
    for z in (-.36, .36): box((ww, .10, .05), (wx, bk + .02, wz + z), mat=fr)
    pane = plane(3.7, 3.2, (-3.0, bk + 3.2, 2.05), mat=image_mat(TEX + 'city.png', 1.0), name='city'); pane.pass_index = 1; glow(pane, 'moon'); pane.data.materials[0].node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0, 0, 0, 1)
    for l in list(pane.data.materials[0].node_tree.links):
        if l.to_socket.name == 'Base Color': pane.data.materials[0].node_tree.links.remove(l)
    area('moon', '9ab4ff', 520, (wx - .5, bk + 1.6, 3.6), (-.2, -.7, .4), 1.5, 1.6); area('neon', 'ff4f9a', 60, (wx - 1.1, bk + .8, 2.0), (-.2, -.5, .8), .3, 1.0)
    # beams and rafters
    bm = wood('170b08', '472314', '925530', 'X', wear=.6)
    box((9, .24, .26), (0, .55, 3.18), mat=bm, bevel=.03)
    for i in range(7): x = -3.6 + i * 1.25; box((.15, 2.9, .19), (x, .35, 3.40), (-.16, 0, 0), wood('170b08', '2c150d', '6a381d', 'Y'), .02)
    planks(9, 3.4, 9, (0, .4, 3.60), (-.16, 0, 0), wood('0d0b18', '2c150d', '472314', 'X'), along='X', seed=9)
    for x in (1.35,): box((.24, .24, 3.3), (x, .62, 1.62), mat=wood('170b08', '472314', '925530', 'Z', wear=.6), bevel=.03); box((.16, .16, 1.0), (x - .38, .62, 2.82), (0, .78, 0), bm, .02)
    # the box
    cx, cy, W_, D_, H_ = -.55, -.35, 1.42, 1.0, .72; cr = wood('472314', '925530', 'deae7d', 'X', wear=.55); cz = wood('2c150d', '6a381d', 'bb7d4d', 'Z', wear=.6)
    for side in (-1, 1):
        for i in range(4):
            z = .105 + i * .172; j = rnd.uniform(-.012, .012); box((W_, .035, .146), (cx + j, cy + side * D_ / 2, z), (0, rnd.uniform(-.012, .012), 0), cr, .01); box((.035, D_, .146), (cx + side * W_ / 2, cy + j, z), (rnd.uniform(-.012, .012), 0, 0), wood('472314', '925530', 'deae7d', 'Y', wear=.55), .01)
        for x in (-1, 1): box((.12, .05, H_), (cx + x * (W_ / 2 - .05), cy + side * (D_ / 2 + .035), H_ / 2), mat=cz, bevel=.012)
    for x in (-1, 1):
        for z in (.10, .27, .45, .62): cyl(.014, .02, (cx + x * (W_ / 2 - .05), cy - D_ / 2 - .066, z), (math.pi / 2, 0, 0), iron(), 10)
    for i in range(5): box((W_ + .1, .19, .045), (cx + rnd.uniform(-.02, .02), cy - .40 + i * .20, H_ + .025), (0, rnd.uniform(-.008, .008), 0), cr, .012)
    box((.96, .03, .54), (cx, cy - D_ / 2 - .035, .36), (0, 0, 0), cz, .012); plane(.80, .46, (cx + .01, cy - D_ / 2 - .055, .365), (0, .025, 0), image_mat(TEX + 'label.png', rough=.6), 'label')
    point('box', 'ffc21f', 34, (cx, cy, .40), .16); point('box', 'ffb01f', 7, (cx - .1, cy - .1, .15), .1)
    # lid leaning against the crate, straw, spilled ink
    lid = bpy.data.objects.new('lid', None); bpy.context.collection.objects.link(lid); lid.location = (cx - 1.02, cy + .05, .50); lid.rotation_euler = (-.12, -.33, .30)
    for i in range(4): b = box((.215, .035, 1.05), ((i - 1.5) * .23, 0, rnd.uniform(-.03, .03)), mat=cz, bevel=.012); b.parent = lid
    for z in (-.34, .34): b = box((.95, .035, .10), (0, -.036, z), mat=cr, bevel=.012); b.parent = lid
    ik = ink('0d0b18'); r = random.Random(3); v = []
    me_pts = [(cx + .55 + math.cos(a) * (.55 + .16 * math.sin(3 * a + 1) + .09 * math.sin(5 * a)) * 1.25, cy - .86 + math.sin(a) * (.26 + .07 * math.sin(2 * a + 2)), .030) for a in [2 * math.pi * i / 64 for i in range(64)]]
    me = bpy.data.meshes.new('puddle'); me.from_pydata(me_pts + [(p[0] * .97 + (cx + .55) * .03, p[1] * .97 + (cy - .86) * .03, .042) for p in me_pts], [], [tuple(range(64, 128))] + [(i, (i + 1) % 64, 64 + (i + 1) % 64, 64 + i) for i in range(64)]); me.update(); o = bpy.data.objects.new('puddle', me); bpy.context.collection.objects.link(o); me.materials.append(ik); o.pass_index = 3
    tip = (cx + 1.12, cy - .78, .10); lathe([(.10, 0), (.10, .20), (.045, .26), (.045, .33), (.058, .335), (.058, .36)], tip, (0, math.pi / 2 - .12, 2.75), Mat('g').color('183059').set(rough=.05, coat=1, trans=.3).m, 24)
    st = Mat('straw').color('b27d0a').set(rough=.9).m
    for i in range(70): a = r.uniform(0, 6.3); l = r.uniform(.08, .2); x = cx + r.gauss(0, .62); y = cy - .5 - abs(r.gauss(0, .22)); tube([(x, y, .035), (x + math.cos(a) * l, y + math.sin(a) * l * .6, .035 + r.uniform(0, .05))], .0055, st)
    # shelf of ink bottles, behind and right
    sh = wood('170b08', '472314', 'bb7d4d', 'X', wear=.6)
    for k, z in enumerate((1.32, 1.92, 2.50)):
        box((1.75, .34, .05), (.42, bk - .20, z), mat=sh); [box((.05, .28, .22), (.42 + s * .7, bk - .16, z - .13), (.0, 0, 0), iron(), .01) for s in (-1, 1)]
        x = -.36
        while x < 1.2:
            kd = rnd.randrange(4); s = rnd.uniform(.055, .095); w = s * 2.35; col = rnd.choice(['264f86', '66101b', '5a4590', '1b6460', 'b27d0a', '0d0b18', '961f66', '183059'])
            if rnd.random() < .86: bottle((x + w / 2, bk - .20 + rnd.uniform(-.04, .04), z + .026), rnd.uniform(.26, .40), s, kd, col, rnd=rnd)
            x += w + rnd.uniform(.01, .05)
    # hanging lamp
    lx, ly, lz = .62, -.55, 2.30; tube([(lx, ly, 3.6), (lx + .01, ly, lz + .26)], .010, iron()); cone = enamel('183059', '15151b', '264f86')
    lathe([(.045, .26), (.06, .20), (.11, .17), (.33, 0), (.335, -.012), (.32, -.008), (.10, .15), (.04, .17)], (lx, ly, lz), mat=cone); bulb = ball(.062, (lx, ly, lz + .03), mat=emit('ffc86a', 26, 'bulb')); glow(bulb, 'lamp'); bulb.pass_index = 2
    spot('lamp', 'ffae52', 400, (lx, ly, lz - .06), (lx - .55, ly + .10, 0), 128, .55, .05); point('lamp', 'ffae52', 16, (lx, ly - .02, lz - .10), .06)
    # right side: barrels, pipes, trunk (sits under the sign)
    for (x, y, r_, h) in ((2.55, .75, .42, 1.12), (3.35, .95, .42, 1.12), (3.0, .1, .40, 1.05)): lathe([(r_ * .82, 0), (r_ * .95, h * .2), (r_, h * .5), (r_ * .95, h * .8), (r_ * .82, h), (r_ * .76, h), (r_ * .76, h - .05), (0, h - .05)], (x, y, .02), (0, 0, x), wood('170b08', '472314', '925530', 'Z'), 22, smooth=False); [torus(r_ * k, .018, (x, y, .02 + h * z), mat=iron()) for k, z in ((.96, .2), (.96, .8), (1.0, .38), (1.0, .62))]
    for i, x in enumerate((2.1, 2.32, 3.55)): tube([(x, bk - .12, 0), (x, bk - .12, 2.0), (x, bk - .12, 2.6 + i * .15), (x + 1.8, bk - .12, 2.6 + i * .15), (5, bk - .12, 2.6 + i * .15)], .05, metal('5b5967', '472314')); torus(.062, .02, (x, bk - .12, 1.2 + i * .2), mat=brass())
    # foreground silhouettes
    lathe([(.30, 0), (.30, .42), (.13, .60), (.13, .74), (.16, .75), (.16, .80)], (-2.62, -2.55, .02), mat=Mat('jug').color('183059').set(rough=.08, coat=1).m); bottle((-2.15, -2.35, .02), .5, .11, 0, '66101b', rnd=rnd); box((.9, .5, .16), (2.2, -2.5, .10), (0, 0, .3), wood('170b08', '2c150d', '6a381d')); box((.7, .45, .13), (2.15, -2.5, .25), (0, 0, .1), cloth('183059', '0f1a38'))
    tube([(-3.3, -1.0, .06), (-2.9, -1.3, .06), (-2.5, -1.0, .06), (-2.8, -.7, .07), (-3.2, -.9, .10), (-2.9, -1.2, .12), (-2.55, -.95, .12)], .035, cloth('925530', '472314'))
    area('amb', '8f7fd6', 90, (-2.5, -5.5, 4.6), (.6, .6, .6), 4, 3); area('amb', 'ff9a63', 30, (4.2, -2.5, 3.0), (2.2, 1.2, 1.0), 2, 2)
    cat((cx + .02, cy + .02, H_ + .045), .262)
    camera((-.02, -6.9, 1.58), (-.02, 0, 1.30), 35)
if __name__ == '__main__':
    reset(int(sys.argv[2]) if len(sys.argv) > 2 else 48); build(); bake('attic', sys.argv[1] if len(sys.argv) > 1 else HERE + '/bake')
