"""Set building kit for the Ink Works: materials, shapes, lights and the light-by-light bake."""
import bpy, math, random, os, sys, time
import numpy as np
from mathutils import Vector, Euler

W, H = 640, 300

def reset(samples=220):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = samples
    s.cycles.use_denoising = True; s.cycles.denoiser = 'OPENIMAGEDENOISE'
    s.cycles.max_bounces = 6; s.cycles.sample_clamp_indirect = 6; s.cycles.caustics_reflective = False; s.cycles.caustics_refractive = False
    s.render.resolution_x, s.render.resolution_y = W, H; s.render.resolution_percentage = int(os.environ.get('PCT', 100))
    s.render.film_transparent = False; ANCHOR.clear()
    s.view_settings.view_transform = 'Raw'
    w = bpy.data.worlds.new('w'); s.world = w
    w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (0, 0, 0, 1)
    return s

def hx(h, a=1.0):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple((v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4) for v in c) + (a,)

# ---------------------------------------------------------------- materials
class Mat:
    """Small node-graph helper so materials read like recipes."""
    def __init__(self, name):
        self.m = bpy.data.materials.new(name); self.m.use_nodes = True
        self.t = self.m.node_tree; self.n = self.t.nodes; self.b = self.n['Principled BSDF']
        self.tc = self.n.new('ShaderNodeTexCoord')
    def link(self, a, b): self.t.links.new(a, b)
    def mapping(self, scale=(1, 1, 1), rot=(0, 0, 0), space='Object'):
        m = self.n.new('ShaderNodeMapping'); m.inputs['Scale'].default_value = scale; m.inputs['Rotation'].default_value = rot
        self.link(self.tc.outputs[space], m.inputs[0]); return m.outputs[0]
    def noise(self, vec, scale=5, detail=6, rough=.6, dist=0):
        n = self.n.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = detail
        n.inputs['Roughness'].default_value = rough; n.inputs['Distortion'].default_value = dist; self.link(vec, n.inputs['Vector']); return n.outputs[0]
    def wave(self, vec, scale=2, dist=6, detail=3, bands='X'):
        n = self.n.new('ShaderNodeTexWave'); n.bands_direction = bands; n.inputs['Scale'].default_value = scale; n.inputs['Distortion'].default_value = dist
        n.inputs['Detail'].default_value = detail; self.link(vec, n.inputs['Vector']); return n.outputs[1]
    def voronoi(self, vec, scale=5, feature='F1', out=0):
        n = self.n.new('ShaderNodeTexVoronoi'); n.feature = feature; n.inputs['Scale'].default_value = scale; self.link(vec, n.inputs['Vector']); return n.outputs[out]
    def ramp(self, fac, stops):
        r = self.n.new('ShaderNodeValToRGB'); e = r.color_ramp.elements
        while len(e) > 1: e.remove(e[-1])
        for i, (p, c) in enumerate(stops):
            x = e[0] if i == 0 else e.new(p); x.position = p; x.color = hx(c) if isinstance(c, str) else c
        self.link(fac, r.inputs[0]); return r.outputs[0]
    def mix(self, a, b, fac, mode='MIX'):
        m = self.n.new('ShaderNodeMix'); m.data_type = 'RGBA'; m.blend_type = mode
        for sock, v in ((m.inputs['Factor'], fac),) if False else ():
            pass
        f = m.inputs[0]; A = m.inputs[6]; B = m.inputs[7]
        for s, v in ((f, fac), (A, a), (B, b)):
            if hasattr(v, 'links'): self.link(v, s)
            else: s.default_value = hx(v) if isinstance(v, str) else v
        return m.outputs[2]
    def math(self, op, a, b=0.0):
        m = self.n.new('ShaderNodeMath'); m.operation = op
        for s, v in ((m.inputs[0], a), (m.inputs[1], b)):
            if hasattr(v, 'links'): self.link(v, s)
            else: s.default_value = v
        return m.outputs[0]
    def random(self):
        return self.n.new('ShaderNodeObjectInfo').outputs['Random']
    def color(self, c):
        s = self.b.inputs['Base Color']
        if hasattr(c, 'links'): self.link(c, s)
        else: s.default_value = hx(c) if isinstance(c, str) else c
        return self
    def set(self, **k):
        names = dict(rough='Roughness', metal='Metallic', trans='Transmission Weight', ior='IOR', coat='Coat Weight', sheen='Sheen Weight', spec='Specular IOR Level', alpha='Alpha', sub='Subsurface Weight')
        for a, v in k.items():
            s = self.b.inputs[names[a]]
            if hasattr(v, 'links'): self.link(v, s)
            else: s.default_value = v
        return self
    def bump(self, h, strength=.4, dist=.02):
        n = self.n.new('ShaderNodeBump'); n.inputs['Strength'].default_value = strength; n.inputs['Distance'].default_value = dist
        self.link(h, n.inputs['Height']); self.link(n.outputs[0], self.b.inputs['Normal']); return self
    def dirt(self, col, tint='0d0b18', amount=.75, dist=.25):
        """Darkens creases and lifts worn edges, the thing that makes a prop look used."""
        ao = self.n.new('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value = dist; ao.samples = 8
        f = self.math('SUBTRACT', 1.0, ao.outputs[1]); f = self.math('MULTIPLY', f, amount * 1.6)
        return self.mix(col, tint, self.math('MINIMUM', f, 1.0))
    def edge(self, col, light='deae7d', amount=.6, radius=.015):
        bv = self.n.new('ShaderNodeBevel'); bv.inputs['Radius'].default_value = radius; bv.samples = 6
        g = self.n.new('ShaderNodeNewGeometry'); d = self.n.new('ShaderNodeVectorMath'); d.operation = 'DOT_PRODUCT'
        self.link(bv.outputs[0], d.inputs[0]); self.link(g.outputs['Normal'], d.inputs[1])
        f = self.math('SUBTRACT', 1.0, d.outputs['Value']); f = self.math('MULTIPLY', f, 9 * amount); return self.mix(col, light, self.math('MINIMUM', f, amount))

_cache = {}
def once(f):
    def g(*a, **k):
        key = (f.__name__, a, tuple(sorted(k.items())))
        if key not in _cache or _cache[key].name not in bpy.data.materials: _cache[key] = f(*a, **k)
        return _cache[key]
    return g

@once
def wood(dark='2c150d', mid='6a381d', light='925530', axis='X', scale=1.0, rough=.55, wear=.45):
    m = Mat('wood'); s = {'X': (.35, 3.2, 3.2), 'Y': (3.2, .35, 3.2), 'Z': (3.2, 3.2, .35)}[axis]
    v = m.mapping(tuple(scale * k for k in s)); off = m.n.new('ShaderNodeVectorMath'); off.operation = 'ADD'; r = m.math('MULTIPLY', m.random(), 37.0)
    m.link(v, off.inputs[0]); m.link(r, off.inputs[1]); v = off.outputs[0]
    n = m.noise(v, 3.2, 8, .62, 1.4); fine = m.noise(v, 22, 4, .7)
    f = m.math('ADD', m.math('MULTIPLY', n, .72), m.math('MULTIPLY', fine, .30))
    c = m.ramp(f, [(.30, dark), (.50, mid), (.66, light), (.72, dark), (.78, mid)])
    c = m.mix(c, dark, m.math('MULTIPLY', m.random(), .45)); c = m.edge(c, light, wear, .012); c = m.dirt(c)
    m.color(c).set(rough=rough, spec=.35).bump(f, .5, .02); return m.m

@once
def plaster(base='3d3c49', stain='211a3c', light='5b5967', scale=1.0):
    m = Mat('plaster'); v = m.mapping((scale,) * 3)
    a = m.noise(v, 1.1, 8, .62, .6); b = m.noise(v, 9, 6, .7); cr = m.voronoi(m.mapping((scale * 1.0,) * 3), 1.3, 'DISTANCE_TO_EDGE')
    c = m.ramp(a, [(.32, stain), (.52, base), (.72, light)]); c = m.mix(c, stain, m.math('MULTIPLY', b, .5))
    crack = m.math('LESS_THAN', cr, .008); c = m.mix(c, '0d0b18', m.math('MULTIPLY', crack, m.math('GREATER_THAN', a, .52)))
    c = m.dirt(c, amount=.6, dist=.6); m.color(c).set(rough=.95, spec=.1).bump(b, .35, .03); return m.m

@once
def metal(base='3d3c49', rust='472314', light='a9a6b0', rough=.42, metallic=.85, rustiness=.5):
    m = Mat('metal'); v = m.mapping((1, 1, 1)); a = m.noise(v, 3.5, 9, .7); b = m.noise(v, 24, 5, .7)
    c = m.mix(base, rust, m.math('MULTIPLY', m.math('GREATER_THAN', a, 1 - .5 * rustiness), .8)); c = m.mix(c, '0d0b18', m.math('MULTIPLY', b, .45)); c = m.edge(c, light, .8, .014); c = m.dirt(c)
    m.color(c).set(rough=m.math('ADD', rough - .15, m.math('MULTIPLY', a, .4)), metal=metallic).bump(b, .18, .01); return m.m

@once
def brass(): return metal('b27d0a', '4f3205', 'ffe56b', .30, .95, .25)
@once
def iron(): return metal('211a3c', '2c150d', '7f7c8a', .45, .7, .5)
@once
def enamel(col='2f2554', chip='15151b', light='7c63b4', rough=.22):
    m = Mat('enamel'); v = m.mapping((1, 1, 1)); a = m.noise(v, 7, 8, .75); c = m.mix(col, chip, m.math('GREATER_THAN', a, .66)); c = m.edge(c, chip, .9, .02); c = m.dirt(c)
    m.color(c).set(rough=rough, coat=.6); return m.m
@once
def paper(col='deae7d', ink=None, scale=1.0):
    m = Mat('paper'); v = m.mapping((scale,) * 3); a = m.noise(v, 6, 6, .6); c = m.mix(col, '925530', m.math('MULTIPLY', a, .35))
    m.color(m.dirt(c, '472314', .5)).set(rough=.9, spec=.1); return m.m
@once
def cloth(col='66101b', col2='3c0a12', scale=1.0, sheen=.6):
    m = Mat('cloth'); v = m.mapping((scale,) * 3); a = m.noise(v, 14, 5, .7); w = m.wave(v, 40, 1, 1, 'X'); c = m.ramp(m.math('ADD', m.math('MULTIPLY', a, .7), m.math('MULTIPLY', w, .25)), [(.25, col2), (.7, col)])
    m.color(m.dirt(c)).set(rough=.95, sheen=sheen, spec=.1).bump(a, .3, .02); return m.m
@once
def glass(tint='aee8d6', rough=.05):
    m = Mat('glass'); m.color(tint).set(rough=rough, trans=1.0, ior=1.35); return m.m
@once
def ink(col='0d0b18', rough=.06):
    m = Mat('ink'); m.color(col).set(rough=rough, coat=1.0, spec=.8); return m.m
def emit(col, strength, name='emit'):
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree.nodes; b = n['Principled BSDF']; b.inputs['Base Color'].default_value = (0, 0, 0, 1); b.inputs['Emission Color'].default_value = hx(col); b.inputs['Emission Strength'].default_value = strength; return m
ANCHOR = {}
def slot(obj, i):
    """Marks a sheet whose picture is filled in while the site runs. The bake stores which slot covers a pixel and where on the sheet it is."""
    obj.pass_index = 100 + i; return obj
WINDOW, BULB, WET = 1, 2, 3   # pass_index values the site animates: rain on glass, flicker, ripples
def cat(loc, scale=.262, yaw=0, file='cat_sit.npz', name='cat'):
    """Stand-in for the live cat: casts its shadow and reflection but is not drawn (SHOWCAT=1 draws it). Its place is stored with the bake."""
    d = np.load(os.path.join(os.path.dirname(os.path.abspath(__file__)), file)); me = bpy.data.meshes.new('cat'); me.from_pydata(d['v'].tolist(), [], d['f'].tolist()); me.update(); m = Mat('catproxy'); m.color('0d0b18').set(rough=.6)
    o = bpy.data.objects.new('cat', me); bpy.context.collection.objects.link(o); me.materials.append(m.m); o.location = loc; o.scale = (scale,) * 3; o.rotation_euler = (0, 0, yaw); o.visible_camera = bool(os.environ.get('SHOWCAT')); ANCHOR[name] = [*loc, scale, yaw]; return o

# ---------------------------------------------------------------- pictures
def image_mat(path, emission=0.0, rough=.9, alpha=False):
    m = Mat('img'); im = m.n.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(path); im.interpolation = 'Closest'; m.link(m.tc.outputs['UV'], im.inputs[0])
    m.link(im.outputs[0], m.b.inputs['Base Color']); m.set(rough=rough, spec=.1)
    if emission: m.link(im.outputs[0], m.b.inputs['Emission Color']); m.b.inputs['Emission Strength'].default_value = emission
    if alpha: m.link(im.outputs[1], m.b.inputs['Alpha'])
    return m.m

# ---------------------------------------------------------------- shapes
def _add(mesh, name, mat, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1), smooth=False):
    o = bpy.data.objects.new(name, mesh); bpy.context.collection.objects.link(o); o.location = loc; o.rotation_euler = rot; o.scale = scale
    if mat: o.data.materials.append(mat)
    if smooth:
        for p in o.data.polygons: p.use_smooth = True
    return o
def box(size, loc=(0, 0, 0), rot=(0, 0, 0), mat=None, bevel=.012, name='box'):
    x, y, z = (s / 2 for s in size); me = bpy.data.meshes.new(name)
    me.from_pydata([(a * x, b * y, c * z) for a in (-1, 1) for b in (-1, 1) for c in (-1, 1)], [], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]); me.update()
    o = _add(me, name, mat, loc, rot)
    if bevel: b = o.modifiers.new('b', 'BEVEL'); b.width = min(bevel, min(size) * .45); b.segments = 2
    return o
def lathe(profile, loc=(0, 0, 0), rot=(0, 0, 0), mat=None, seg=48, name='lathe', smooth=True):
    """profile: [(radius, z)...] turned around z."""
    v, f = [], []
    for r, z in profile:
        for i in range(seg): a = 2 * math.pi * i / seg; v.append((r * math.cos(a), r * math.sin(a), z))
    n = len(profile)
    for j in range(n - 1):
        for i in range(seg): k = (i + 1) % seg; f.append((j * seg + i, j * seg + k, (j + 1) * seg + k, (j + 1) * seg + i))
    if profile[0][0] > 1e-4: f.append(tuple(range(seg))[::-1])
    if profile[-1][0] > 1e-4: f.append(tuple((n - 1) * seg + i for i in range(seg)))
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); me.update(); o = _add(me, name, mat, loc, rot, smooth=smooth)
    if smooth: o.modifiers.new('e', 'EDGE_SPLIT').split_angle = math.radians(38)
    return o
def cyl(r, h, loc=(0, 0, 0), rot=(0, 0, 0), mat=None, seg=32, bevel=.01, name='cyl'):
    b = min(bevel, r * .4, h * .4); return lathe([(r - b, -h / 2), (r, -h / 2 + b), (r, h / 2 - b), (r - b, h / 2)], loc, rot, mat, seg, name)
def torus(R, r, loc=(0, 0, 0), rot=(0, 0, 0), mat=None, seg=64, name='torus', arc=1.0):
    v, f = [], []; m = 12; cnt = seg if arc >= 1 else seg + 1
    for i in range(cnt):
        a = 2 * math.pi * arc * i / seg
        for j in range(m): b = 2 * math.pi * j / m; v.append(((R + r * math.cos(b)) * math.cos(a), (R + r * math.cos(b)) * math.sin(a), r * math.sin(b)))
    for i in range(seg):
        k = (i + 1) % cnt
        for j in range(m): l = (j + 1) % m; f.append((i * m + j, k * m + j, k * m + l, i * m + l))
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); me.update(); return _add(me, name, mat, loc, rot, smooth=True)
def tube(points, r=.02, mat=None, name='tube', cyclic=False, res=6):
    c = bpy.data.curves.new(name, 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 3; s = c.splines.new('NURBS' if len(points) > 3 else 'POLY'); s.points.add(len(points) - 1)
    for p, q in zip(s.points, points): p.co = (*q, 1)
    s.use_endpoint_u = True; s.use_cyclic_u = cyclic; s.order_u = 4; c.resolution_u = res; o = bpy.data.objects.new(name, c); bpy.context.collection.objects.link(o)
    if mat: c.materials.append(mat)
    return o
def ball(r, loc=(0, 0, 0), scale=(1, 1, 1), mat=None, name='ball', seg=32):
    o = lathe([(math.sin(math.pi * i / 16) * r, -math.cos(math.pi * i / 16) * r) for i in range(17)], loc, (0, 0, 0), mat, seg, name); o.scale = scale; return o
def plane(w, h, loc=(0, 0, 0), rot=(0, 0, 0), mat=None, name='plane', flip=False):
    """Vertical picture plane facing -y, with UVs."""
    me = bpy.data.meshes.new(name); me.from_pydata([(-w / 2, 0, -h / 2), (w / 2, 0, -h / 2), (w / 2, 0, h / 2), (-w / 2, 0, h / 2)], [], [(0, 1, 2, 3)]); uv = me.uv_layers.new()
    for l, c in zip(uv.data, [(0, 0), (1, 0), (1, 1), (0, 1)]): l.uv = ((1 - c[0]) if flip else c[0], c[1])
    me.update(); return _add(me, name, mat, loc, rot)
def planks(w, d, n, loc=(0, 0, 0), rot=(0, 0, 0), mat=None, thick=.05, gap=.012, along='Y', seed=1, jitter=.01):
    """A floor or wall of loose boards. Lies in xy, boards run `along`."""
    rnd = random.Random(seed); e = bpy.data.objects.new('planks', None); bpy.context.collection.objects.link(e); e.location = loc; e.rotation_euler = rot; out = [e]
    k = (w if along == 'Y' else d) / n
    for i in range(n):
        c = -(w if along == 'Y' else d) / 2 + k * (i + .5); L = d if along == 'Y' else w; a = -L / 2
        while a < L / 2 - 1e-3:
            l = min(L / 2 - a, rnd.uniform(.35, .7) * L); size = (k - gap, l - gap, thick) if along == 'Y' else (l - gap, k - gap, thick)
            o = box(size, (0, 0, 0), (rnd.uniform(-1, 1) * jitter, rnd.uniform(-1, 1) * jitter, 0), mat, .008, 'plank'); o.location = (c, a + l / 2, rnd.uniform(-1, 1) * jitter * .6) if along == 'Y' else (a + l / 2, c, rnd.uniform(-1, 1) * jitter * .6); o.parent = e; out.append(o); a += l
    return e
def bottle(loc, h=.34, r=.09, kind=0, col='264f86', fill=.6, mat_label=True, rnd=random):
    """Ink bottle: glass shell, ink body, cork or cap, paper label."""
    x, y, z = loc
    prof = {0: [(r, 0), (r, h * .62), (r * .42, h * .74), (r * .42, h * .92), (r * .52, h * .93), (r * .52, h)], 1: [(r * 1.25, 0), (r * 1.25, h * .34), (r * .5, h * .56), (r * .5, h * .66), (r * .6, h * .67), (r * .6, h * .74)], 2: [(r * .8, 0), (r * .8, h * .8), (r * .35, h * .95), (r * .35, h * 1.15), (r * .45, h * 1.16), (r * .45, h * 1.22)], 3: [(r * .6, 0), (r * 1.15, h * .22), (r * 1.15, h * .42), (r * .36, h * .66), (r * .36, h * .95), (r * .48, h * .96), (r * .48, h)]}[kind % 4]
    seg = 4 if kind == 1 and rnd.random() < .5 else 24; rot = (0, 0, rnd.uniform(0, 6.3) if seg > 4 else math.pi / 4 + rnd.uniform(-.2, .2))
    m = Mat('inkglass'); m.color(col).set(rough=.08, coat=.8, spec=.8); m.b.inputs['Emission Color'].default_value = hx(col); m.b.inputs['Emission Strength'].default_value = .02; m.set(trans=.35)
    lathe(prof, loc, rot, m.m, seg, 'bottle'); top = prof[-1]; cyl(top[0] * .8, h * .14, (x, y, z + top[1] + h * .05), mat=wood('472314', 'bb7d4d', 'deae7d') if rnd.random() < .6 else metal(), seg=12)
    if mat_label and kind != 3: rr = prof[0][0] * 1.015; lathe([(rr, h * .14), (rr, h * .44 if kind != 1 else h * .28)], loc, rot, paper(), seg, 'label')

# ---------------------------------------------------------------- light and camera
def area(group, col, power, loc, target, size=.5, size_y=None, spread=None):
    l = bpy.data.lights.new(group, 'AREA'); l.energy = power; l.color = hx(col)[:3]; l.size = size
    if size_y: l.shape = 'RECTANGLE'; l.size_y = size_y
    if spread: l.spread = math.radians(spread)
    o = bpy.data.objects.new('L:' + group, l); bpy.context.collection.objects.link(o); o.location = loc; o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); o['group'] = group; o.visible_camera = False; return o
def point(group, col, power, loc, r=.05):
    l = bpy.data.lights.new(group, 'POINT'); l.energy = power; l.color = hx(col)[:3]; l.shadow_soft_size = r; o = bpy.data.objects.new('L:' + group, l); bpy.context.collection.objects.link(o); o.location = loc; o['group'] = group; return o
def spot(group, col, power, loc, target, angle=60, blend=.5, r=.05):
    l = bpy.data.lights.new(group, 'SPOT'); l.energy = power; l.color = hx(col)[:3]; l.spot_size = math.radians(angle); l.spot_blend = blend; l.shadow_soft_size = r; o = bpy.data.objects.new('L:' + group, l); bpy.context.collection.objects.link(o)
    o.location = loc; o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); o['group'] = group; return o
def glow(obj, group):
    """Marks an emissive object as belonging to a light group."""
    obj['group'] = group; return obj
def camera(loc, target, lens=35, shift=(0, 0)):
    c = bpy.data.cameras.new('cam'); c.lens = lens; c.sensor_width = 36; c.shift_x, c.shift_y = shift; o = bpy.data.objects.new('cam', c); bpy.context.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.camera = o; return o

# ---------------------------------------------------------------- bake
def _exr(path):
    import OpenEXR
    with OpenEXR.File(path) as f:
        out = {}
        for part in f.parts:
            for k, ch in part.channels.items(): out[k] = np.asarray(ch.pixels, dtype=np.float32)
    return out
def bake(name, out, samples=None, groups=None, border=None, aux=True):
    """Renders the set once per light group plus albedo, normal and depth. Writes <out>/<name>.npz (linear floats)."""
    s = bpy.context.scene; os.makedirs(out, exist_ok=True)
    if samples: s.cycles.samples = samples
    vl = s.view_layers[0]; vl.use_pass_normal = aux; vl.use_pass_z = aux; vl.use_pass_diffuse_color = aux; vl.use_pass_glossy_color = aux
    im = s.render.image_settings
    try: im.media_type = 'MULTI_LAYER_IMAGE'
    except Exception: pass
    im.file_format = 'OPEN_EXR_MULTILAYER'; im.color_depth = '32'
    lit = [o for o in bpy.data.objects if 'group' in o]; names = groups or sorted({o['group'] for o in lit}); res = {}
    keep = {m.name: m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value for m in bpy.data.materials if m.use_nodes and 'Principled BSDF' in m.node_tree.nodes}
    for g in names:
        for o in lit:
            on = o['group'] == g
            if o.type == 'LIGHT': o.hide_render = not on
            else:
                for sl in o.material_slots:
                    if sl.material: sl.material.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = keep[sl.material.name] if on else 0
        p = os.path.join(out, f'_{name}_{g}.exr'); s.render.filepath = p; t = time.time(); bpy.ops.render.render(write_still=True); d = _exr(p); os.remove(p)
        def ch(pref, comps):
            for k in d:
                pass
            r = []
            for c in comps:
                key = next((k for k in d if k.endswith(f'{pref}.{c}')), None)
                if key is None:
                    base = next((k for k in d if k.endswith(pref)), None)
                    if base is None: return None
                    a = d[base]; return a if a.ndim == 3 else a[..., None]
                r.append(d[key])
            return np.stack(r, -1)
        res['L_' + g] = ch('Combined', 'RGB')[..., :3]
        if aux and 'normal' not in res:
            res['normal'] = ch('Normal', 'XYZ'); z = ch('Depth', 'Z'); z = z if z is not None else ch('Depth', 'V'); res['depth'] = z[..., 0]; a = ch('Diffuse Color', 'RGB'); b = ch('Glossy Color', 'RGB')
            a = a if a is not None else ch('DiffCol', 'RGB'); b = b if b is not None else ch('GlossCol', 'RGB'); res['albedo'] = a + (b * .35 if b is not None else 0); aux_done = True
        print(f'{name}:{g} {time.time() - t:.1f}s', flush=True)
    if aux:
        keepn = s.cycles.samples; s.cycles.samples = 1; s.cycles.use_denoising = False; s.cycles.pixel_filter_type = 'BOX'; vl.use_pass_uv = True; vl.use_pass_object_index = True; p = os.path.join(out, f'_{name}_ids.exr'); s.render.filepath = p; bpy.ops.render.render(write_still=True); d = _exr(p); os.remove(p); s.cycles.samples = keepn; s.cycles.use_denoising = True
        f = lambda q: next((np.asarray(d[k]) for k in d if k.endswith(q)), None); ix = f('Object Index.X'); ix = ix if ix is not None else f('IndexOB.X'); ix = ix if ix is not None else f('Object Index'); u = f('UV.X'); u = u if u is not None else f('UV.U'); w = f('UV.Y'); w = w if w is not None else f('UV.V')
        if ix is None or u is None: print('id passes missing', list(d)); 
        else: res['index'] = ix.reshape(ix.shape[0], ix.shape[1]).astype(np.float32); res['uv'] = np.stack([u, w], -1).reshape(*res['index'].shape, 2)
    for k, v in ANCHOR.items(): res['at_' + k] = np.array(v, dtype=np.float32)
    cam = s.camera; res['cam'] = np.array([list(r) for r in cam.matrix_world] + [[cam.data.lens, cam.data.sensor_width, 0, 0]], dtype=np.float32)
    np.savez_compressed(os.path.join(out, name + '.npz'), **res); print('saved', name, list(res)); return res
