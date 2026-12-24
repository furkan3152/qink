"""Painted textures for the sets: the city outside, stencils and labels."""
import numpy as np, os, math
from PIL import Image, ImageDraw, ImageFont, ImageFilter
D = os.path.dirname(os.path.abspath(__file__)); F = lambda n, s: ImageFont.truetype(f'{D}/fonts/{n}.ttf', s)
def c(h): return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], float) / 255
def noise(w, h, cells, seed, octaves=5):
    r = np.random.default_rng(seed); out = np.zeros((h, w)); a, t = 1.0, 0
    for o in range(octaves):
        gx, gy = max(2, int(cells * 2 ** o)), max(2, int(cells * 2 ** o * h / w)); g = Image.fromarray((r.random((gy, gx)) * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC); out += a * np.asarray(g) / 255; t += a; a *= .5
    return out / t
def city(path, w=900, h=700, seed=4, moon=(.68, .24, 70), sky=('080d1e', '2f2554', '7c63b4'), neon=(.24, .30, 44)):
    r = np.random.default_rng(seed); y = np.linspace(0, 1, h)[:, None]; n = noise(w, h, 3, seed); cl = noise(w, h, 5, seed + 1)
    t = np.clip(y * 1.15 + (n - .5) * .5, 0, 1)[..., None]; im = c(sky[0]) * (1 - t) + c(sky[1]) * t; k = np.clip((cl - .5) * 3, 0, 1)[..., None] * .55; im = im * (1 - k) + c(sky[2]) * k * (.4 + .6 * t)
    if moon:
        yy, xx = np.mgrid[0:h, 0:w]; d = np.hypot(xx - moon[0] * w, yy - moon[1] * h); m = noise(w, h, 9, seed + 2); im += (np.exp(-d / (moon[2] * 1.7)) * .75)[..., None] * c('b8dcee'); disk = (d < moon[2])[..., None]; im = np.where(disk, (c('fff6c2') * (.80 + .28 * m[..., None])) * (.86 + .14 * (1 - d / moon[2]))[..., None], im)
        im = np.where(disk & (cl > .56)[..., None], im * .72 + c(sky[1]) * .28, im)
    for layer, (base, top, col) in enumerate([(.60, .34, '2f2554'), (.70, .30, '211a3c'), (.86, .34, '0d0b18')]):
        x = 0
        while x < w:
            bw = int(r.uniform(.035, .10) * w * (1 + .3 * layer)); bh = int((base - r.uniform(0, top) + .06) * h); body = c(col) * r.uniform(.8, 1.25)
            im[bh:, x:x + bw] = body; im[bh:, x:x + 2] = body * 1.6; roof = r.random()
            if roof < .35: rx = x + bw // 2; im[max(0, bh - int(.05 * h)):bh, rx:rx + 3] = body
            elif roof < .55: im[max(0, bh - 22):bh, x + bw // 4:x + bw // 4 + bw // 3] = body
            cw, ch = 9 + 2 * layer, 13 + 3 * layer
            for wy in range(bh + 10, h - 6, ch):
                for wx in range(x + 6, x + bw - cw + 2, cw):
                    if r.random() < .30 - .05 * layer: q = r.random(); im[wy:wy + ch // 2, wx:wx + cw // 2] = c('ffd21f' if q < .45 else 'e0ab14' if q < .7 else 'ff9a63' if q < .85 else '62c2b4') * r.uniform(.45, 1.0)
            x += bw + int(r.uniform(0, 4))
    if neon:
        img = Image.fromarray((np.clip(im, 0, 1) * 255).astype(np.uint8)); g = Image.new('RGB', img.size); d = ImageDraw.Draw(g); px = neon[2]; f = F('sofia-sans-condensed-latin-900-normal', int(px * 1.15)); nx, ny = int(w * neon[0]), int(h * neon[1])
        back = Image.new('L', img.size); ImageDraw.Draw(back).rectangle([nx - px * .62, ny - px * .72, nx + px * .62, ny + px * 2.72], fill=255); m = np.asarray(back, float)[..., None] / 255; im = im * (1 - m) + c('15101f') * m
        for i, ch in enumerate('INK'): d.text((nx, ny + i * px), ch, font=f, fill=(255, 79, 154), anchor='mm')
        d.rectangle([nx - px * .62, ny - px * .72, nx + px * .62, ny + px * 2.72], outline=(98, 194, 180), width=max(2, px // 14)); b = np.asarray(g.filter(ImageFilter.GaussianBlur(px / 4)), float) / 255; im = np.clip(im, 0, 1) + b * .9; s = np.asarray(g, float) / 255; im = np.where(s.max(-1, keepdims=True) > .3, s, im)
    Image.fromarray((np.clip(im, 0, 1) * 255).astype(np.uint8)).save(path)
def stencil(path, text, size=(512, 256), font='saira-stencil-one-latin-400-normal', px=150, col='15151b', wear=.42, seed=1, rot=0):
    im = Image.new('L', size); d = ImageDraw.Draw(im); lines = text.split('\n'); f = F(font, px)
    for i, l in enumerate(lines): d.text((size[0] / 2, size[1] / 2 + (i - (len(lines) - 1) / 2) * px * .95), l, font=f, fill=255, anchor='mm')
    if rot: im = im.rotate(rot, Image.BICUBIC)
    a = np.asarray(im, float) / 255; n = noise(size[0], size[1], 12, seed); a = a * np.clip((n - wear) * 9, 0, 1); rgb = np.ones((size[1], size[0], 3)) * c(col); Image.fromarray((np.dstack([rgb, a]) * 255).astype(np.uint8), 'RGBA').save(path)
def label(path, w=520, h=300, bg='ffd21f', fg='15151b', big='Q!NK', small='CANARY YELLOW  /  KEEP WET', seed=3):
    im = Image.new('RGB', (w, h), tuple(int(v * 255) for v in c(bg))); d = ImageDraw.Draw(im); k = tuple(int(v * 255) for v in c(fg)); d.rectangle([14, 14, w - 15, h - 15], outline=k, width=8); d.text((w / 2, h * .41), big, font=F('sofia-sans-condensed-latin-900-normal', int(h * .72)), fill=k, anchor='mm'); d.rectangle([14, h - 72, w - 15, h - 15], fill=k); d.text((w / 2, h - 43), small, font=F('sofia-sans-condensed-latin-900-normal', 40), fill=tuple(int(v * 255) for v in c(bg)), anchor='mm')
    a = np.asarray(im, float) / 255; n = noise(w, h, 5, seed)[..., None]; g = noise(w, h, 40, seed + 1)[..., None]; a = a * (.72 + .5 * n); a = np.where(g > .74, a * .6 + c('925530') * .4, a); Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).save(path)
