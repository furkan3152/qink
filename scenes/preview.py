"""Quick look: mixes the baked light passes and reduces them to the house palette, like the site shader does."""
import sys, json, numpy as np, re, os
from PIL import Image
pal = re.search(r'PALETTE = `([^`]+)`', open(os.path.join(os.path.dirname(__file__), '../art/lib/palette.js')).read()).group(1).split()
P = np.array([[int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)] for h in pal])
def lab(c):
    c = np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4); r, g, b = c[..., 0], c[..., 1], c[..., 2]
    l = np.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b); m = np.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b); s = np.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b)
    return np.stack([.2104542553 * l + .793617785 * m - .0040720468 * s, 1.45 * (1.9779984951 * l - 2.428592205 * m + .4505937099 * s), 1.45 * (.0259040371 * l + .7827717662 * m - .808675766 * s)], -1)
def lut(n=32):
    f = os.path.join('/tmp', 'qink_lut.npy')
    g = np.linspace(0, 1, n); B, G, R = np.meshgrid(g, g, g, indexing='ij'); C = lab(np.stack([R, G, B], -1)).reshape(-1, 3); L = lab(P)
    if os.path.exists(f): return np.load(f)
    d = ((C[:, None] - L[None]) ** 2).sum(-1); near = np.argsort(d, 1)[:, :9]; best = d[np.arange(len(C)), near[:, 0]].copy(); I = near[:, 0].copy(); J = I.copy(); T = np.zeros(len(C))
    for a in range(9):
        for b in range(9):
            if a == b: continue
            A, Bq = L[near[:, a]], L[near[:, b]]; dd = ((A - Bq) ** 2).sum(-1); t = ((C - A) * (Bq - A)).sum(-1) / dd; ok = (t > 0) & (t <= .5); m = A + (Bq - A) * t[:, None]; e = ((m - C) ** 2).sum(-1) + dd * .36 * t; ok &= e < best
            best[ok] = e[ok]; I[ok] = near[ok, a]; J[ok] = near[ok, b]; T[ok] = t[ok]
    sw = L[I, 0] > L[J, 0]; I2, J2 = np.where(sw, J, I), np.where(sw, I, J); T = np.where(sw, 1 - T, T); o = np.stack([I2, J2, T], -1); np.save(f, o); return o
def bayer(h, w):
    y, x = np.mgrid[0:h, 0:w]; v = np.zeros((h, w), int)
    for i in range(3): a, b = (x >> i) & 1, (y >> i) & 1; v |= ((a ^ b) << (5 - 2 * i)) | (b << (4 - 2 * i))
    return (v + .5) / 64
def tone(v, ex): v = np.maximum(v * ex, 0); v = v * (1 + v * .18) / (1 + v * .78); return np.minimum(v, 1) ** (1 / 2.2)
def quant(c):
    T = lut(); i = np.clip(np.round(c * 31), 0, 31).astype(int); k = T[i[..., 2] * 1024 + i[..., 1] * 32 + i[..., 0]]; th = bayer(*c.shape[:2]); return P[np.where(k[..., 2] > th, k[..., 1], k[..., 0]).astype(int)]
def outline(c, z, n):
    o = np.ones(z.shape); hi = np.zeros(z.shape)
    for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
        zz = np.roll(z, (dy, dx), (0, 1)); nn = np.roll(n, (dy, dx), (0, 1)); d = (zz - z) / z; o = np.where(d < -.03, np.minimum(o, .55), o); nd = (nn * n).sum(-1)
        if dy == 1: hi = np.where((d > .02) | ((nd < .6) & (n[..., 2] > .5)), .30, hi)
        o = np.where((nd < .5) & (d < -.004), np.minimum(o, .74), o)
    return c * (o * (1 + hi))[..., None]
if __name__ == '__main__':
    f = sys.argv[1]; mix = json.loads(sys.argv[3]) if len(sys.argv) > 3 else {}; ex = mix.pop('ex', 1.6); zoom = mix.pop('zoom', 2); raw = mix.pop('raw', 0)
    d = np.load(f); c = sum(np.clip(d[k], 0, 40) * mix.get(k[2:], 1.0) for k in d.files if k.startswith('L_')); c = outline(c, np.minimum(d['depth'], 1e4), d['normal']); c = tone(c, ex)
    if not raw: c = quant(c)
    im = Image.fromarray((c * 255 + .5).astype(np.uint8)); im.resize((im.width * zoom, im.height * zoom), Image.NEAREST).save(sys.argv[2])
