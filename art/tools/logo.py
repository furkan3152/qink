"""Draws the name in wet ink: the Q is a cat looking out of its own hole, the rest has not dried either.
   python3 tools/logo.py <out.png> [pixels per letter height] [yellow|red|ink] [frames] [only-q]
   With two frames the second one, below the first, has its eyes shut."""
import sys
import numpy as np
from PIL import Image
OUT, U, TONE = sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 22, sys.argv[3] if len(sys.argv) > 3 else 'yellow'
FRAMES = int(sys.argv[4]) if len(sys.argv) > 4 else 1
X0, X1, Y0, Y1 = (-.12, 3.98, -.40, 1.30) if 'only-q' not in sys.argv else (-.21, 1.37, -.38, 1.20)
W, H, SS = round((X1 - X0) * U), round((Y1 - Y0) * U), max(3, 240 // U)
hx = lambda s: np.array([int(s[i:i + 2], 16) for i in (0, 2, 4)], float)
RAMP = {'yellow': ['7a3f0c', 'b9650b', 'e0980c', 'ffc414', 'ffdc3c', 'fff09a', 'ffffff'], 'red': ['4a0713', '8c1022', 'c81c33', 'f03a3c', 'ff6a4a', 'ffb08a', 'ffffff'], 'ink': ['0b0916', '14101f', '1d1830', '2f2650', '55459a', 'a79be0', 'ffffff']}[TONE]
RAMP = np.array([hx(c) for c in RAMP]); INK = hx('0d0b18')
x, y = np.meshgrid(X0 + (np.arange(W * SS) + .5) / (U * SS), Y1 - (np.arange(H * SS) + .5) / (U * SS))
smin = lambda a, b, k: (lambda h: b * (1 - h) + a * h - k * h * (1 - h))(np.clip(.5 + .5 * (b - a) / k, 0, 1))
def cap(ax, ay, bx, by, r1, r2):
    bax, bay = bx - ax, by - ay; h = np.clip(((x - ax) * bax + (y - ay) * bay) / (bax * bax + bay * bay + 1e-9), 0, 1); return np.hypot(x - ax - bax * h, y - ay - bay * h) - (r1 + (r2 - r1) * h)
def path(pts, k=.01):
    d = None
    for (ax, ay, r1), (bx, by, r2) in zip(pts, pts[1:]): c = cap(ax, ay, bx, by, r1, r2); d = c if d is None else smin(d, c, k)
    return d
ang = np.arctan2(y - .47, x - .50)
ring = np.abs(np.hypot((x - .50) / 1.04, y - .47) - .352) - (.142 + .020 * np.sin(ang * 2 + .5))
ears = np.minimum(path([(.20, .80, .145), (.105, 1.13, .034)]), path([(.80, .80, .145), (.895, 1.13, .034)]))
tail = path([(.735, .165, .095), (.85, .03, .112), (.98, -.10, .100), (1.12, -.16, .078), (1.245, -.10, .052), (1.27, -.02, .034)], .07)
Q = smin(smin(ring, ears, .10), tail, .04)
B = np.minimum(path([(1.50, .97, .188), (1.462, .46, .082)]), np.hypot((x - 1.452) / 1.04, y - .145) - .148)
N = path([(1.98, .08, .172), (1.95, .50, .134), (1.92, .88, .158), (2.20, .50, .148), (2.485, .11, .156), (2.49, .55, .130), (2.515, .96, .170)], .03)
K = smin(path([(3.03, .11, .172), (3.00, .55, .134), (2.97, .94, .168)], .03), path([(3.56, .97, .160), (3.36, .70, .120), (3.17, .50, .118), (3.42, .27, .128), (3.63, .07, .176)], .05), .07)
drip = lambda px, top, end, r: smin(cap(px, top, px, end + .06, r * 1.5, r * .8), np.hypot(x - px, (y - end - .02) * .85) - r * 1.35, .03)
N = smin(N, drip(1.985, .02, -.27, .040), .10); K = smin(K, drip(3.60, .02, -.20, .036), .10); Q = smin(Q, drip(.30, .02, -.17, .034), .09)
D = np.minimum.reduce([Q, B, N, K]) if 'only-q' not in sys.argv else Q
e = 1 / (U * SS); gy, gx = np.gradient(D, -e, e); R = .150; t = np.clip(-D / R, 0, 1); z = np.sqrt(np.clip(1 - (1 - t) ** 2, 0, 1)); n = np.stack([gx * (1 - t), gy * (1 - t), z * .95 + .05]); n /= np.linalg.norm(n, axis=0)
L = np.array([-.42, .72, .55]); L /= np.linalg.norm(L); dif = np.clip(np.tensordot(L, n, 1), 0, 1); hv = L + [0, 0, 1]; hv /= np.linalg.norm(hv); spec = np.clip(np.tensordot(hv, n, 1), 0, 1)
bounce = np.clip(np.tensordot(np.array([.60, -.62, .50]), n, 1), 0, 1)
tone = .13 + .62 * dif + .16 * np.clip((y + .1) / 1.2, 0, 1) + .20 * bounce ** 5 + .75 * np.clip((spec - .955) / .03, 0, 1)
inside = D < 0; eye = np.zeros_like(D) - 1
for cx in (.392, .608): eye = np.maximum(eye, 1 - np.hypot((x - cx) / .074, (y - .485) / .108))
slit = np.minimum(np.hypot((x - .392) / .023, (y - .485) / .072), np.hypot((x - .608) / .023, (y - .485) / .072)) < 1
hole = np.hypot((x - .50) / 1.04, y - .47) < .33
box = lambda a: a.reshape(H, SS, W, SS).mean((1, 3))
cov, T = box(inside * 1.), box(np.where(inside, tone, 0)) / np.maximum(box(inside * 1.), 1e-6); by = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]); th = (by[np.arange(H)[:, None] % 4, np.arange(W) % 4] + .5) / 16 - .5
idx = np.clip(np.round(T * (len(RAMP) - 1) + th * (.55 if U > 40 else .30)), 0, len(RAMP) - 1).astype(int); on = cov > .5
near, w = on.copy(), max(1, U // 40)
for _ in range(w):
    m = near.copy(); m[1:] |= near[:-1]; m[:-1] |= near[1:]; m[:, 1:] |= near[:, :-1]; m[:, :-1] |= near[:, 1:]; near = m
def frame(shut):
    out = np.zeros((H, W, 4), np.uint8); out[near | (box(hole * 1.) > .3)] = [*INK, 255]; out[on] = np.concatenate([RAMP[idx[on]], np.full((on.sum(), 1), 255)], 1)
    white = [*(RAMP[4] if TONE != 'ink' else hx('ffd21f')), 255]; look = eye > 0
    if shut: out[(box((look & (np.abs(y - .455 - 2.2 * np.minimum((x - .392) ** 2, (x - .608) ** 2)) < max(.016, .5 / U))) * 1.) > .4) & ~on] = white; return out
    out[(box(look * 1.) > .5) & ~on] = white
    if U > 30: out[(box(slit * 1.) > .5) & ~on] = [*INK, 255]
    return out
out = np.concatenate([frame(i == 1) for i in range(FRAMES)])
Image.fromarray(out).save(OUT); print(OUT, W, H)
