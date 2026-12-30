"""The inside of the old lift, for the film that goes down through the house. `car` is what stands around the opening, once for every step of the gate, and `shut` is the floor nobody may look at."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit
from story import *
L_, R_, Z0, Z1 = -1.98, 1.98, .30, 2.18; STEPS = 9
def wd(ax='Z'): return wood('241009', '5a2c14', 'b06a30', ax, wear=.8)
def car(g):
    """g is how far the gate is pushed aside, 0 to 1."""
    br, ir, dk = gold(), steel('39406a', '14162c', '93a4d6', .4, .5), steel('20243e', '0b0c1a', '7480b8', .35, .4)
    for s in (-1, 1): # the walls, seen from the side
        x = s * 2.02; box((.10, 1.5, 3.4), (x + s * .05, -.75, 1.35), mat=wd(), bevel=.01); [box((.05, .34, z1 - z0), (x - s * .01, y, (z0 + z1) / 2), mat=wd(), bevel=.02) for y in (-.35, -.78, -1.2) for z0, z1 in ((.25, 1.02), (1.16, 2.5))]
        box((.09, .10, 3.2), (x - s * .06, -.02, 1.35), mat=br, bevel=.02); pole((x - s * .10, -.25, 1.09), (x - s * .10, -1.6, 1.09), .030, br); [pole((x, y, 1.09), (x - s * .10, y, 1.09), .018, br, 8) for y in (-.4, -.95)]
    box((4.3, 1.5, .10), (0, -.75, .20), mat=wd('X'), bevel=.01); box((4.1, .16, .05), (0, -.04, .27), mat=br, bevel=.01); [box((4.0, .02, .012), (0, -.12 - i * .05, .256), mat=dk, bevel=0) for i in range(3)]
    # the panel over the opening, with the dial
    box((4.3, .20, .74), (0, -.12, 2.56), mat=wd('X'), bevel=.02); box((4.1, .05, .05), (0, -.24, 2.20), mat=br, bevel=.012); box((4.1, .05, .03), (0, -.23, 2.27), mat=br, bevel=.008)
    a = [math.pi * i / 28 for i in range(29)]; cutplate([[(.40 * math.cos(t), .40 * math.sin(t)) for t in a] + [(-.40, -.03), (.40, -.03)]], .03, Mat('dial').color('f3dca0').set(rough=.6).m, (0, -.26, 2.235)); torus(.41, .024, (0, -.29, 2.235), (PI / 2, 0, 0), br, 48, arc=.5); pole((-.43, -.29, 2.215), (.43, -.29, 2.215), .022, br)
    im = Image.new('RGBA', (460, 240), (0, 0, 0, 0)); d = ImageDraw.Draw(im); k = t255('1a0e14')
    for n, t in ((4, 157), (3, 116), (2, 64), (1, 23)): q = math.radians(t); d.text((230 + 165 * math.cos(q), 226 - 165 * math.sin(q)), str(n), font=paint.F(BOLD, 96), fill=t255('c9322a') if n == 2 else k, anchor='mm')
    im.save(TEX + 'lift_dial.png'); plane(.80, .4174, (0, -.296, 2.419), (0, 0, 0), image_mat(TEX + 'lift_dial.png', 0, .8, True)); ball(.045, (0, -.33, 2.25), mat=br)
    for x in (-1.45, -1.02, 1.02, 1.45): box((.30, .03, .30), (x, -.23, 2.52), mat=wd(), bevel=.02)
    # the gate: crossed bars that fold up against the left wall
    n = 9; w = (R_ - L_ - .06) * (1 - .84 * g) / n; h = 1.86; m = 4; hz = h / m; y = -.02
    for i in range(n + 1): x = L_ + .05 + i * w; box((.026, .03, h), (x, y, Z0 + h / 2), mat=br if i == n else dk, bevel=.006)
    for i in range(n):
        x = L_ + .05 + i * w
        for j in range(m): z = Z0 + j * hz; pole((x, y - .025, z + .03), (x + w, y - .025, z + hz - .03), .011, br, 6); pole((x, y - .045, z + hz - .03), (x + w, y - .045, z + .03), .011, br, 6); ball(.018, (x + w / 2, y - .05, z + hz / 2), mat=br, seg=8)
    x = L_ + .05 + n * w; box((.05, .07, h + .02), (x, y, Z0 + h / 2), mat=br, bevel=.012); pole((x - .01, y - .10, 1.02), (x - .01, y - .10, 1.34), .024, br); [pole((x - .01, y - .10, z), (x, y, z), .016, br, 8) for z in (1.05, 1.31)]
    pole((L_, .02, Z0 - .01), (R_, .02, Z0 - .01), .02, br)
    # the switch on the right
    box((.05, .30, .46), (1.99, -.62, 1.34), mat=dk, bevel=.02); cyl(.15, .05, (1.95, -.62, 1.38), (0, PI / 2, 0), br, 32); pole((1.93, -.62, 1.38), (1.84, -.68, 1.58), .020, br); ball(.045, (1.835, -.685, 1.60), mat=wood('5a1018', '971b22', 'ee6141'))
    area('lamp', 'ffb050', 60, (0, -1.5, 2.9), (0, -.1, 1.3), .5, .5, 160); area('lamp', 'ffc070', 16, (0, -1.7, 2.3), (0, -.2, 2.4), .4, .2, 150); area('amb', '6a5cc8', 26, (0, -5, 1.6), (0, 0, 1.4), 4, 3); area('room', 'ffb648', 70, (0, .9, 1.3), (0, -1.5, 1.1), 3, 1.6, 170)
    camera((0, -8, 1.35), (0, 0, 1.35), 36 * 8 / 4.8)
def shut(open_):
    """A roller door with a hatch in it. The hatch is where the eyes are."""
    st, dk, br = steel('3f4870', '1a1d38', 'a3b2da', .45, .5), steel('20243e', '0b0c1a', '7480b8', .35, .4), gold(); q = []; hx0, hx1, hz0, hz1 = -.62, .62, 1.52, 1.90
    for i in range(24):
        z = .10 + i * .13
        for a, b in ([(-3.4, hx0 - .03), (hx1 + .03, 3.4)] if hz0 - .06 < z < hz1 + .06 else [(-3.4, 3.4)]): q.append(cuboid(((a + b) / 2, .02 * (i % 2), z), (b - a, .10, .115)))
    blocks(q, st, .035, 'slats'); [box((.16, .30, 3.4), (s * 2.55, -.06, 1.5), mat=dk, bevel=.02) for s in (-1, 1)]; studs([((s * 2.55, -.22, .2 + k * .3), (0, -1, 0)) for s in (-1, 1) for k in range(10)], .035, br, .02)
    [box((1.44, .16, .09), (0, -.06, z), mat=dk, bevel=.02) for z in (hz0 - .045, hz1 + .045)]; [box((.10, .16, .52), (s * .68, -.06, (hz0 + hz1) / 2), mat=dk, bevel=.02) for s in (-1, 1)]; studs([((s * .68, -.15, z), (0, -1, 0)) for s in (-1, 1) for z in (hz0 - .02, hz1 + .02)], .022, br, .012)
    e = 1.27 if open_ else 0; box((1.24, .03, .38), (e, -.045 if not open_ else .12, (hz0 + hz1) / 2), mat=steel('6a3440', '2c1020', 'd58a7a', .45, .4), bevel=.01)
    if not open_: pole((-.10, -.12, 1.71), (.10, -.12, 1.71), .022, br)
    # a sign: an eye, crossed out
    im = Image.new('RGB', (420, 300), t255('ffd21f')); d = ImageDraw.Draw(im); k = t255('0d0b18'); d.rectangle([10, 10, 409, 289], outline=k, width=10); pts = [(60 + 300 * i / 40, 150 - 78 * math.sin(math.pi * i / 40)) for i in range(41)] + [(360 - 300 * i / 40, 150 + 78 * math.sin(math.pi * i / 40)) for i in range(41)]; d.polygon(pts, fill=k); d.ellipse([146, 86, 274, 214], fill=t255('fff6c2')); d.ellipse([190, 92, 230, 208], fill=k); d.line([(70, 256), (350, 44)], fill=t255('c9322a'), width=34); worn(im, TEX + 'lift_sign.png', 6); plane(.98, .70, (0, -.12, .92), (0, .05, 0), image_mat(TEX + 'lift_sign.png', 0, .8)); box((1.02, .02, .74), (0, -.10, .92), (0, .05, 0), dk, .01); studs([((s * .44, -.13, .92 + v * .30 - s * .022), (0, -1, 0)) for s in (-1, 1) for v in (-1, 1)], .022, br, .012)
    im = Image.new('RGB', (1600, 90), t255('ffd21f')); d = ImageDraw.Draw(im); [d.polygon([(x, 0), (x + 45, 0), (x - 15, 90), (x - 60, 90)], fill=k) for x in range(0, 1700, 90)]; worn(im, TEX + 'lift_stripe.png', 8); plane(4.94, .22, (0, -.10, .20), (0, 0, 0), image_mat(TEX + 'lift_stripe.png', 0, .8))
    area('lamp', 'ffb050', 60, (0, -2.6, 2.9), (0, 0, 1.2), .6, .6, 150); area('amb', '6a5cc8', 90, (0, -6, 2), (0, 0, 1.4), 5, 3); area('cold', '7f9cff', 60, (-4, -2.5, 2.6), (0, 0, 1.3), .8, .8, 150); area('red', 'ff3a22', 40, (2.1, -1.3, 2.7), (.6, 0, 1.5), .3, .3, 150)
    camera((0, -9, 1.5), (0, 0, 1.5), 36 * 9 / 6.4)
if __name__ == '__main__':
    out, n = sys.argv[1], int(sys.argv[2]); only = sys.argv[3] if len(sys.argv) > 3 else ''
    for name, wh, f in [(f'car{i}', (480, 270), lambda i=i: car(i / (STEPS - 1))) for i in range(STEPS)] + [(f'shut{o}', (640, 300), lambda o=o: shut(o)) for o in (0, 1)]:
        if name.startswith(only): kit._cache.clear(); kit.W, kit.H = wh; reset(n); f(); bake(name, out, aux=True)
