"""The film for people who make things. No words: three windows, three letters, one anvil, and a house full of light.
  makers.py cues <cues.json>            what the cat does, for `node site/scripts/film.mjs play`
  makers.py draw <bakes> <cat> <out> [first last]   puts the pictures together (24 a second)
  makers.py sound <out.wav>"""
import sys, os, json, math, random
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); FPS = 24; W, H = 480, 270; A, B, C = 4.0, 4.75, 6.5; TOTAL = A + B + C
LAND, HIT = [.75, 1.95, 2.62, 3.10, 3.42, 3.74, 4.04], [1.50, 2.32, 2.92, 3.28, 3.60, 3.92, 4.22]; SEND = [2.30, 2.55, 2.80]
ease = lambda x: (lambda x: x * x * (3 - 2 * x))(min(1., max(0., x))); mix = lambda a, b, k: a + (b - a) * k

def cues(path):
    out = []; n = round(B * FPS); done = set()
    for i in range(n):
        t = i / FPS; nxt = next((h for h in HIT if h > t - 1e-6), None); prev = max([h for h in HIT if h <= t + 1e-6], default=-9); lift = .06
        if nxt is not None:
            gap = nxt - max(prev, 0); up = min(.42, gap * .55); d = nxt - t
            if d < .085: lift = 1 - (1 - d / .085) ** 2
            elif d < .085 + .06: lift = 1.05
            elif d < .145 + up: lift = ease(1 - (d - .145) / up)
            elif t - prev < .3: lift = .10 * math.sin((t - prev) / .3 * math.pi)
        hit = [h for h in HIT if h not in done and t >= h - 1e-6]; done |= set(hit)
        if hit: lift = 0
        look = ease((t - .10) / .25) * (1 - ease((t - .48) / .24)); grin = ease((t - 1.62) / .2) * (1 - ease((t - 1.95) / .15)) # up at the letter, down with it, then after the tickets
        head = [.40 - .85 * look + .15 * grin, .10 - .30 * look - .22 * grin, .03 - .08 * look]; gaze = [.30 - .65 * look + .1 * grin, -.32 + .75 * look + .7 * grin]; lid = 1. if look > .2 or grin > .2 else .92
        if t < .12: head, gaze, lid = [.1, .06, 0], [0, 0], 1.
        fl = 1.5 * math.exp(-(t - prev) * 7) if prev > 0 else 0; out.append(dict(t=20 + t, lift=lift, flash=fl, hit=1 if hit else 0, head=head, gaze=gaze, lids=[lid, lid, .06, .06]))
    json.dump(out, open(path, 'w'))

# ---------------------------------------------------------------- pictures
lin = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
def hexc(h): return np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)])
ICON = {'cam': ('..###....', '.#######.', '#########', '###...###', '##.###.##', '##.###.##', '###...###', '.#######.'),
        'mic': ('...###...', '..#####..', '..#####..', '#.#####.#', '#..###..#', '.##...##.', '...###...', '..#####..'),
        'art': ('.......##', '......###', '.....###.', '....###..', '..##.#...', '.####....', '.####....', '###......')}
def letter(icon):
    """A letter as it looks from the back: flap, airmail edge, and a seal with what its sender does."""
    w, h = 72, 48; y, x = np.mgrid[0:h, 0:w]; r = np.random.default_rng(len(icon) + ord(icon[0])); c = np.tile(hexc('efe2c2'), (h, w, 1)) * (.93 + .09 * r.random((h, w, 1))); fx = np.abs(x - 35.5) / 35.5; flap = y < 31 - fx * 31
    c[flap] *= 1.04; c[(np.abs(y - (31 - fx * 31)) < 1.1)] *= .55; low = (np.abs((h - 1 - y) - (22 - fx * 22)) < .8) & ~flap; c[low] *= .78; e = (x < 3) | (x >= w - 3) | (y < 3) | (y >= h - 3); k = ((x + y) // 5) % 4; c[e & (k == 0)] = hexc('c8322c'); c[e & (k == 2)] = hexc('2b4fae')
    d = np.hypot(x - 35.5, y - 25); rim = 17 + .9 * np.sin(np.arctan2(y - 25, x - 35.5) * 7); m = d < rim; c[(np.hypot(x - 36.5, y - 26.8) < rim)] *= .6; c[m] = hexc('c4221f'); c[m & (d > rim - 2.6)] = hexc('8e1319'); c[m & (d > rim - 2.6) & (x + y < 56)] = hexc('ff6a4a')
    for j, row in enumerate(ICON[icon]):
        for i, q in enumerate(row):
            if q == '#': c[17 + 2 * j:19 + 2 * j, 27 + 2 * i:29 + 2 * i] = hexc('ffeecb')
    return np.dstack([np.clip(c, 0, 1), np.ones((h, w))])
def ticket(n, z=1):
    """Yellow stock, torn along the holes: a cat from the collection and the mark."""
    from PIL import Image
    w, h = 64 * z, 34 * z; y, x = np.mgrid[0:h, 0:w]; r = np.random.default_rng(n); c = np.tile(hexc('ffd21f'), (h, w, 1)) * (.92 + .10 * r.random((h, w, 1))); im = Image.open(f'{HERE}/../site/public/cats/awake/{n}.png').convert('RGB').crop((22, 12, 138, 128)).resize((26 * z, 26 * z), Image.LANCZOS if z == 1 else Image.NEAREST); c[3 * z:31 * z, 4 * z:32 * z] = hexc('0d0b18'); c[4 * z:30 * z, 5 * z:31 * z] = np.asarray(im) / 255
    q = Image.open(f'{HERE}/../brand/x/profile.png').convert('L'); q = np.asarray(q.crop((150, 130, 850, 870)).resize((22 * z, 23 * z), Image.LANCZOS)) / 255; k = np.clip((.72 - q) / .4, 0, 1)[..., None]; c[5 * z:28 * z, 38 * z:60 * z] = c[5 * z:28 * z, 38 * z:60 * z] * (1 - k) + hexc('0d0b18') * k; hole = lambda m: np.arange(m) // z % 4 < 2; c[:, 34 * z:36 * z][hole(h)] *= .45
    a = np.ones((h, w)); a[hole(h), :z] = 0; a[hole(h), -z:] = 0; a[:z, hole(w)] = 0; a[-z:, hole(w)] = 0; return np.dstack([np.clip(c, 0, 1), a])
L1, L2 = np.array([.55, .62, .56]), np.array([-.85, .40, .35])
def sheet(buf, tex, x, y, w, rx=0, ry=0, rz=0, bend=0., warm=1., cold=.5, glow=0., back=None):
    """One piece of paper in the air. `buf` is rgb (straight to the eye) and cover; the paper bends along its length."""
    th, tw = tex.shape[:2]; h = w * th / tw; N = 6 if bend and w > 14 else 1; ca, sa, cb, sb, cc, sc = math.cos(rx), math.sin(rx), math.cos(ry), math.sin(ry), math.cos(rz), math.sin(rz)
    R = np.array([[cc, -sc, 0], [sc, cc, 0], [0, 0, 1]]) @ np.array([[1, 0, 0], [0, ca, -sa], [0, sa, ca]]) @ np.array([[cb, 0, sb], [0, 1, 0], [-sb, 0, cb]]); parts = []
    for i in range(N):
        u0, u1 = i / N, (i + 1) / N; z = [bend * w * (4 * (u - .5) ** 2 - .33) for u in (u0, u1)]; P = np.array([[(u - .5) * w, v * h, zz] for u, zz in ((u0, z[0]), (u1, z[1])) for v in (.5, -.5)]) @ R.T; n = np.cross(P[2] - P[0], P[0] - P[1]); n = n / (np.linalg.norm(n) + 1e-9); f = 620 / (620 - P[:, 2]); parts.append((P[:, 2].mean(), np.stack([x + P[:, 0] * f, y - P[:, 1] * f], -1), n, u0, u1))
    HH, WW = buf.shape[:2]
    for _, q, n, u0, u1 in sorted(parts, key=lambda p: p[0]):
        face = n[2] >= 0; T = tex if face or back is None else back; m = n if face else -n; li = .42 + .78 * warm * max(0, float(m @ L1)) + np.array([.55, .62, 1.0]) * cold * max(0, float(m @ L2)) + glow
        x0, y0 = np.floor(q.min(0)).astype(int); x1, y1 = np.ceil(q.max(0)).astype(int); x0, y0, x1, y1 = max(x0, 0), max(y0, 0), min(x1 + 1, WW), min(y1 + 1, HH)
        if x0 >= x1 or y0 >= y1: continue
        yy, xx = np.mgrid[y0:y1, x0:x1]; a, b, c_, d = q[0], q[1], q[2], q[3]; e1, e2 = (c_ - a + d - b) / 2, (b - a + d - c_) / 2; det = e1[0] * e2[1] - e1[1] * e2[0]
        if abs(det) < .4: continue
        o = (a + b + c_ + d) / 4; dx, dy = xx + .5 - o[0], yy + .5 - o[1]; s = (dx * e2[1] - dy * e2[0]) / det + .5; v = (dy * e1[0] - dx * e1[1]) / det + .5; pad = .02 if N > 1 else 0; ok = (s >= -pad) & (s < 1 + pad) & (v >= 0) & (v < 1); u = u0 + np.clip(s, 0, .999) * (u1 - u0); u = u if face else 1 - u
        t = T[np.clip((v * th).astype(int), 0, th - 1), np.clip((u * tw).astype(int), 0, tw - 1)]; ok &= t[..., 3] > .5; g = buf[y0:y1, x0:x1]; g[ok, :3] = np.clip(t[..., :3][ok] * np.minimum(li, 1.35), 0, 1); g[ok, 3] = 1
def rim(buf, k=.45):
    """A dark edge, like everything else in the house has."""
    a = buf[..., 3] > 0; e = np.zeros_like(a); e[1:] |= ~a[:-1]; e[:-1] |= ~a[1:]; e[:, 1:] |= ~a[:, :-1]; e[:, :-1] |= ~a[:, 1:]; m = a & e; buf[m, :3] *= k; return buf
def blur(a, r):
    k = np.exp(-np.arange(-3 * r, 3 * r + 1) ** 2 / (2 * r * r)); k /= k.sum(); a = np.apply_along_axis(lambda v: np.convolve(v, k, 'same'), 0, a); return np.apply_along_axis(lambda v: np.convolve(v, k, 'same'), 1, a)
def push(c, z, cx, cy):
    """Moves the camera in, before the picture is reduced to the palette. (cx, cy) stays where it is."""
    from PIL import Image
    h, w = c.shape[:2]; bw, bh = W / z, H / z; x, y = min(max(cx - bw / 2, 0), w - bw), min(max(cy - bh / 2, 0), h - bh)
    return np.dstack([np.asarray(Image.fromarray(c[..., i].astype(np.float32)).resize((W, H), Image.BILINEAR if z > 1.001 else Image.NEAREST, box=(x, y, x + bw, y + bh))) for i in range(c.shape[2])]), x, y

FACE = ['..#........', '..##.......', '..####.....', '..######...', '..#########', '.##########', '.##########', '.###OOO####', '.##OO@OO###', '.##OO@OO###', '.##OO@OO###', '.###OOO####', '.#########P', '.######.##.', '..######..#', '....#######']
WHO = [(1523, 'cam'), (213, 'mic'), (1010, 'art')]
class Film:
    def __init__(s, bakes, cat):
        import preview as v; from PIL import Image; s.v, s.cat, s.I = v, cat, Image; s.load = lambda n: np.asarray(Image.open(n).convert('RGB')) / 255; s.d = {}
        for n in ('near', 'far'):
            d = np.load(f'{bakes}/{n}.npz'); z = np.minimum(d['depth'], 1e4); o = v.outline(np.ones((*z.shape, 3)), z, d['normal'])[..., :1]; s.d[n] = {k[2:]: np.clip(d[k], 0, 40) * o for k in d.files if k.startswith('L_')} | {'index': d['index'].astype(int), 'uv': d['uv'], 'albedo': d['albedo'], 'sky': d['depth'] > 1e4}
        s.letters = {k: letter(k) for k in ICON}; s.tickets = [ticket(n) for n in (1047, 2552, 3039, 1469, 2659, 3179, 1922, 643, 2228, 119, 1560, 2172)]; s.pic = {(n, k): s.load(f'{HERE}/../site/public/cats/{k}/{n}.png') for n, _ in WHO for k in ('awake', 'asleep')}; s.hero = ticket(213, 4); s.art = s.load(f'{HERE}/../site/public/cats/awake/2659.png')
    def near(s, t):
        D = s.d['near']; ON = [.35, .70, 1.0]; on = [0 if t < q else (.5 if t < q + .05 else .15 if t < q + .10 else 1.) for q in ON]; rec = 1. if (t * 2.2) % 1 < .55 else .1; shot = max(0, 1 - (t - 1.45) / .30) if t >= 1.45 else 0; shot = max(shot, max(0, 1 - (t - 2.02) / .22) if t >= 2.02 else 0)
        h, w = D['index'].shape; X = np.arange(w)[None, :, None]; zone = [np.clip(1 - np.abs(X - c) / 150, 0, 1) ** .7 for c in (113, 280, 447)]; win = sum(z * k for z, k in zip(zone, on)); c = D['moon'] * .9 + D['street'] * .8 + D['amb'] * .8 + D['win'] * win * .85 + D['rec'] * rec * on[0]
        c = c + (D['win'] * np.array([.8, 1.1, 2.4]) * 3 + D['albedo'] * .8) * zone[0] ** 2 * shot; c = s.v.tone(c, 1.6)
        for i, (n, k) in enumerate(WHO):
            m = D['index'] == 100 + i; uv = D['uv'][m]; blink = (t > 1.6 and i == 1 and 1.85 < t < 1.97) or (i == 2 and 1.3 < t < 1.42) or (i == 0 and 1.02 < t < 1.12); p = s.pic[(n, 'asleep' if blink else 'awake')]; bob = [0, round(1.2 * math.sin(t * 9)) if on[1] == 1 and t > 1.1 else 0, 0][i]
            px = np.clip((uv[:, 0] * 124 + [24, 26, 22][i]).astype(int), 0, 159); py = np.clip(((1 - uv[:, 1]) * 136 + 12 + bob).astype(int), 0, 159); g = p[py, px] * np.array([1.12, 1.05, .98]); ed = np.minimum(np.minimum(uv[:, 0], 1 - uv[:, 0]) * 7, (1 - uv[:, 1]) * 6)[:, None]; g = g * np.clip(.45 + .55 * ed, 0, 1); dark = p[py, px] * np.array([.16, .17, .34]); g = dark * (1 - on[i]) + g * on[i]
            if i == 0: g = g + (1 - g) * .65 * shot
            c[m] = np.clip(g, 0, 1)
        m = D['index'] == 120; uv = D['uv'][m]; k = (t - 1.15) / 1.15; px = np.clip((uv[:, 0] * 116 + 22).astype(int), 0, 159); py = np.clip(((1 - uv[:, 1]) * 116 + 12).astype(int), 0, 159); row = (1 - uv[:, 1]); edge = np.clip(k, 0, 1) * 1.05 + .035 * np.sin(uv[:, 0] * 21 + t * 13) * (0 < k < 1); g = np.where((row < edge)[:, None], s.art[py, px] * 1.1, np.array([.86, .80, .70])); c[m] = np.clip(g * mix(np.array([.16, .17, .34]), np.ones(3), on[2]), 0, 1)
        c, ox, oy = push(np.clip(c, 0, 1), mix(1.0, 1.10, ease(t / A)), 280 - 6 + 12 * ease(t / A), 146); z = W / (W / mix(1.0, 1.10, ease(t / A))); P = lambda x, y: ((x - ox) * z, (y - oy) * z)
        yy, xx = np.mgrid[0:H, 0:W]
        if shot > 0: lx, ly = P(131, 163); r = np.hypot(xx - lx, yy - ly); star = np.exp(-r / 9) * 2.2 + np.exp(-np.abs(yy - ly) / 1.3) * np.exp(-np.abs(xx - lx) / 46) + np.exp(-np.abs(xx - lx) / 1.3) * np.exp(-np.abs(yy - ly) / 34); c = np.clip(c + star[..., None] * shot * np.array([.9, .97, 1.1]), 0, 1)
        if t > 1.25: # what the microphone hears
            mx, my = P(309, 150)
            for q in range(6):
                a = t - 1.25 - q * .22
                if 0 < a < .62: r = np.hypot(xx - mx, yy - my); an = np.arctan2(yy - my, xx - mx); f = (np.abs(r - (13 + a * 62)) < 1.0) & (np.abs(np.abs(an) - (0 if q % 2 else math.pi)) < .75); c[f] = c[f] * a / .62 + hexc('ffd21f') * (1 - a / .62)
        buf = np.zeros((H, W, 4)); order = []
        for i, a in enumerate(SEND):
            u = (t - a) / 1.18
            if 0 < u < 1.05: k = u ** 1.7; x0, y0 = P((113, 280, 447)[i], 196); x = mix(x0, 505 + 40 * i, k) ; y = mix(y0, 40 + 34 * i, k) - 58 * math.sin(math.pi * min(1, k)); order.append((k, i, x, y, u))
        for k, i, x, y, u in sorted(order): sheet(buf, s.letters[WHO[i][1]], x, y, 16 + 150 * k, .35 + .9 * math.sin(u * 5 + i), .6 * math.sin(u * 7 + i * 2), -.5 + 1.4 * u, .10 * math.sin(u * 9), .95, .5, .28)
        rim(buf); return c, buf
    def forge(s, t, n):
        im = s.load(f'{s.cat}/{n:04d}.png'); prev = max([h for h in HIT if h <= t + 1e-6], default=-9); sh = 4 * math.exp(-(t - prev) * 13) if prev > 0 else 0; ox, oy = round(26 + 6 * ease(t / B) + sh * math.sin(n * 2.4)), round(22 + sh * math.cos(n * 3.1)); c = im[oy:oy + H, ox:ox + W].copy(); fl = math.exp(-(t - prev) * 8) if prev > 0 else 0; ax, ay = 257 - ox, 199 - oy; buf = np.zeros((H, W, 4)); kinds = ['cam', 'mic', 'art', 'mic', 'cam', 'art', 'mic']
        for i, (l, h) in enumerate(zip(LAND, HIT)): # each letter comes over her head, lies on the iron, and is gone with the blow
            T = .62 if i == 0 else .45 if i < 3 else .34; u = (t - (l - T)) / T
            if 0 < u <= 1: k = u; x = mix(-50, ax, k); y = mix(70 - 20 * (i % 3), ay - 3, k * k) - 78 * math.sin(math.pi * k) ** .8; s.paper(buf, kinds[i], x, y, mix(96, 58, k), mix(-.5, -.95, k) + (1 - k) * math.sin(k * 11), (1 - k) * .9 * math.sin(k * 8), (1 - k) * -1.6, .10 * (1 - k), fl)
            elif t > l and t < h - 1e-6: b = max(0, 1 - (t - l) / .16); s.paper(buf, kinds[i], ax, ay - 3 - 5 * math.sin(b * math.pi), 58, -.95, 0, 0, 0, fl)
        for i, h in enumerate(HIT):
            a = t - h; N = 7 if i == 0 else 8 + i
            if a < 0: continue
            for j in range(N):
                r = random.Random(i * 97 + j); an = math.pi * (.10 + .80 * (j + .5) / N) + r.uniform(-.1, .1); v = r.uniform(250, 400); near_ = r.uniform(.6, 1.0) if j % 3 else 1.7; e = 1 - math.exp(-a * 3.2); x = ax + math.cos(an) * v * e * .62 * near_ + 150 * a * a; y = ay - 6 - math.sin(an) * v * e * .50 * near_ - 24 * a + 42 * a * a; w = (12 + 44 * min(1, a * 3.2)) * near_ * (1 + a * .25)
                if -90 < x < W + 90 and -90 < y < H + 60: sheet(buf, s.tickets[(i * 5 + j) % 12], x, y, w, .9 * math.sin(a * r.uniform(4, 8) + j), 1.0 * math.sin(a * r.uniform(5, 9) + j * 2), r.uniform(-.7, .7) + a * r.uniform(-2, 2), .14 * math.sin(a * 9 + j), 1.0, .45, .12 + .5 * math.exp(-a * 7))
        if t > B - .50: # one of them comes straight at us
            k = (t - (B - .50)) / .50; g = np.zeros((H, W, 4)); sheet(g, s.hero, mix(ax, 240 - 60 * k, k ** .7), mix(ay, 135, k ** .7), 40 * (1 + 60 * k ** 4.2) , .5 * (1 - k), .3 * (1 - k), .5 - .4 * k, .05 * (1 - k), 1, .3, .15); rim(g); m = g[..., 3] > 0; rim(buf); buf[m] = g[m]; return c, buf
        rim(buf); return c, buf
    def paper(s, buf, kind, x, y, w, rx, ry, rz, bend, fl): sheet(buf, s.letters[kind], x, y, w, rx, ry, rz, bend, 1.05, .5, .12 + .3 * fl)
    def plan(s):
        """Which window gets a ticket, when, and in what colour."""
        r = random.Random(12); COLS = 36; out = []; ix = s.d['far']['index']
        for j, row in enumerate(FACE):
            for i, q in enumerate(row + row[::-1]):
                if q in '#OP': out.append((j, i + 7, q))
        out += [(j, i, '#') for j, xs in ((10, (2, 3, 4, 5)), (12, (2, 3, 4, 5)), (14, (3, 4, 5))) for i in xs] + [(j, 35 - i, '#') for j, xs in ((10, (2, 3, 4, 5)), (12, (2, 3, 4, 5)), (14, (3, 4, 5))) for i in xs]; L = []
        for j, i, q in out:
            ys, xs = np.nonzero(ix == 200 + j * COLS + i); d = math.hypot(i - 17.5, (j - 13)) / 19; when = .95 + 2.05 * d ** .85 + r.uniform(0, .45) + (.55 if q in 'OP' else 0); L.append(dict(q=q, m=(ys, xs), x=xs.mean(), y=ys.mean(), t=when, r=r.random(), k=r.randrange(12), c=r.random())) if len(xs) else None
        for l in sorted([l for l in L if l['q'] == '#'], key=lambda l: abs(l['x'] - 240) + abs(l['y'] - 215))[:3]: l['t'] = -1
        return L
    def far(s, t):
        D = s.d['far']; L = s.__dict__.setdefault('L', s.plan()); mask = np.zeros((H, W)); pane = []; BL, SG = 4.55, 3.95
        shut = lambda y, t: 0 if any(b < t < b + .20 for b in (BL, BL + .42)) and True else (1 if not any(b - .05 < t < b + .25 for b in (BL, BL + .42)) else int(abs(y) < .5))
        eyes = [l for l in L if l['q'] == 'O']; mid = np.mean([l['y'] for l in eyes])
        for l in L:
            a = t - l['t']
            if a < 0: continue
            k = 1 + .9 * math.exp(-a * 6); 
            if l['q'] == 'O': k *= shut((l['y'] - mid) / 13, t)
            if k == 0: continue
            mask[l['m']] = k; pane.append((l, k))
        glow = blur(mask, 5) * 2.4; sg = 0 if t < SG else (1 if t > SG + .32 else [1, .1, .8, .05, 1, .2, 1, 1][int((t - SG) * 24) % 8]); yy, xx = np.mgrid[0:H, 0:W]; sky = np.stack([.004 + .020 * (yy / 60), .005 + .010 * (yy / 60), .020 + .050 * (yy / 60)], -1); st = np.random.default_rng(4).random((H, W)); tw = st > .9965; sky[tw] = np.array([.5, .55, .8]) * (.35 + .65 * (np.sin(t * 3 + st[tw] * 9e4) * .5 + .5))[:, None]; md = np.hypot(xx - 92, yy - 19); sky += np.where(md < 10.5, 1, .22 * np.exp(-np.maximum(md - 10, 0) / 9))[..., None] * np.array([.95, .9, .75]) * np.where((md < 10.5) & ((np.hypot(xx - 89, yy - 17) < 2.6) | (np.hypot(xx - 95, yy - 23) < 1.8)), .7, 1)[..., None]
        c = D['moon'] + D['street'] * .8 + D['amb'] * .8 + D['win'] * glow[..., None] * .9 + D['sign'] * sg * .9; c = np.where((D['sky'] & (yy < 200))[..., None], sky, c); c = s.v.tone(c, 1.6)
        for l, k in pane:
            ys, xs = l['m']; dy = (ys - ys.min()) / max(1, np.ptp(ys)); base = hexc({'#': ['ffb52e', 'ffc93f', 'ff9d2a', 'ffd76a'][int(l['c'] * 4)], 'O': '8dfbff', 'P': 'ff5f8a'}[l['q']]); g = base[None] * ((1.22 if l['q'] != '#' else 1.06) - .24 * dy[:, None]) * (.86 + .14 * k)
            if l['q'] == '#' and l['r'] < .62: # somebody is in
                cx, by = xs.min() + round((np.ptp(xs)) / 2 + (l['c'] - .5) * 2), ys.max(); u, v = np.abs(xs - cx), by - ys; g[(v <= 3) & (u <= 2) | (v == 4) & (u == 2)] = hexc('2a1420')
            c[ys, xs] = np.clip(g, 0, 1)
        if t >= SG: # the mark on the roof
            q = s.__dict__.setdefault('mark', s.sign()); h, w = q.shape[:2]; x0, y0 = 240 - w // 2, 4; a = q[..., 3:] ; r = c[y0:y0 + h, x0:x0 + w]; c[y0:y0 + h, x0:x0 + w] = r * (1 - a) + q[..., :3] * a * (.25 + .75 * sg); al = np.zeros((H, W)); al[y0:y0 + h, x0:x0 + w] = q[..., 3]; c = np.clip(c + (blur(al, 7) * .30 * sg)[..., None] * np.array([1, .72, .15]), 0, 1)
        z = mix(1.75, 1, ease(t / 2.3)); c, ox, oy = push(np.clip(c, 0, 1), z, 240, mix(205, 135, ease(t / 2.3))); buf = np.zeros((H, W, 4))
        for n, l in enumerate(L): # every ticket flies to its own window
            T = 1.15; u = 1 - (l['t'] - t) / T
            if l['t'] < 0 or not 0 < u < 1: continue
            r = random.Random(n); k = ease(u) * .55 + u * .45; tx, ty = (l['x'] - ox) * z, (l['y'] - oy) * z; sx, sy = r.uniform(-60, 130), r.uniform(275, 330); mx, my = tx + r.uniform(20, 130), ty + r.uniform(-10, 70); x = (1 - k) ** 2 * sx + 2 * k * (1 - k) * mx + k * k * tx; y = (1 - k) ** 2 * sy + 2 * k * (1 - k) * my + k * k * ty; sheet(buf, s.tickets[l['k']], x, y, mix(46, 9, k ** .6) * (.8 + .2 * z), math.sin(u * 9 + n), math.sin(u * 11 + n * 2), math.sin(u * 5 + n) * .8, 0, 1.0, .4, .22)
        if t < .30: # the ticket that filled the picture falls away
            g = np.zeros((H, W, 4)); k = t / .30; sheet(g, s.hero, 200 - 60 * k, 135 + 420 * k * k, 2400 * (1 - k) ** 2 + 60, .9 * k, 0, .1 + .8 * k, 0, 1, .3, .15); m = g[..., 3] > 0; buf[m] = g[m]
        rim(buf, .6); return c, buf
    def sign(s):
        im = s.I.open(f'{HERE}/../brand/name.png').convert('RGBA'); im = im.crop(im.getchannel('A').getbbox()); h = 44; im = im.resize((round(im.width * h / im.height), h), s.I.LANCZOS); a = np.asarray(im) / 255.; a = a.copy(); a[..., 3] = a[..., 3] > .5; return a
    def frame(s, n):
        t = n / FPS; a, b = round(A * FPS), round((A + B) * FPS); c, buf = s.near(t) if n < a else s.forge((n - a) / FPS, n - a) if n < b else s.far((n - b) / FPS); m = buf[..., 3] > 0; f = np.where(m[..., None], buf[..., :3], c); q = s.v.quant(np.clip(f, 0, 1))
        if a <= n < b: q = np.where(m[..., None], q, c) # the cat comes from the site, already in its colours
        end = TOTAL * FPS - 1 - n; q = q if end > 5 else s.v.quant(np.clip(f * end / 6, 0, 1)); return s.I.fromarray((q * 255 + .5).astype(np.uint8)).resize((W * 4, H * 4), s.I.NEAREST)

def sound(path):
    """Night outside, a click for every lamp, paper in the air, the anvil, and one note for every window. Then the cat is content."""
    import wave; R = 48000; n = int(R * TOTAL); t = np.arange(n) / R; g = np.random.default_rng(3); out = np.zeros(n); noise = lambda m: g.standard_normal(m); soft = lambda x, k: np.convolve(x, np.ones(k) / k, 'same')
    def put(at, x, v=1.):
        i = int(at * R)
        if 0 <= i < n: x = x[:n - i]; out[i:i + len(x)] += x * v
    ax = lambda d: np.arange(int(R * d)) / R
    def ring(fs, d, cut): x = ax(cut); return sum(np.sin(2 * np.pi * f * x) / (i + 1) ** .7 * np.exp(-x * d * (1 + .35 * i)) for i, f in enumerate(fs))
    def tick(f, d): x = ax(.08); return np.sin(2 * np.pi * f * x) * np.exp(-x * d) + .5 * noise(len(x)) * np.exp(-x * 400)
    def thud(): x = ax(.4); return np.sin(2 * np.pi * (95 * x - 60 * x * x)) * np.exp(-x * 13) + .5 * soft(noise(len(x)), 12) * np.exp(-x * 34)
    def whoosh(d, k=14): x = ax(d); w = noise(len(x)); return (soft(w, k) - soft(w, k * 6)) * np.sin(np.pi * x / d) ** 2 * (1 + .2 * np.sin(2 * np.pi * 9 * x))
    def flutter(d): x = ax(d); w = noise(len(x)); return (w - soft(w, 9)) * np.maximum(0, np.sin(2 * np.pi * 23 * x)) ** 3 * np.sin(np.pi * x / d)
    out += soft(noise(n), 240) * .9 * (.6 + .2 * np.sin(t * .9)); crick = np.maximum(0, np.sin(2 * np.pi * 28 * t)) ** 4 * (np.sin(2 * np.pi * 1.1 * t) > .3); out += crick * np.sin(2 * np.pi * 4300 * t) * .010 * ((t < A) | (t > A + B))
    for i, q in enumerate((.35, .70, 1.0)): put(q, tick(1500, 60), .5); put(q + .03, ring([[196, 392], [246.9, 493.9], [293.7, 587.3]][i], 5, .7), .13)
    for q, v in ((1.45, 1), (2.02, .7)): put(q, tick(2600, 90), .8 * v); put(q + .04, tick(1700, 70), .6 * v); x = ax(.5); put(q + .05, np.sin(2 * np.pi * (3000 * x + 5200 * x * x)) * np.exp(-x * 5), .025)
    for q in range(6): x = ax(.2); put(1.25 + q * .22, np.sin(2 * np.pi * [220, 277, 330, 277, 370, 440][q] * x) * np.sin(np.pi * x / .2) ** .6, .10)
    for q in np.arange(1.15, 2.3, .16): put(q, whoosh(.13, 3), .16)
    for a in SEND: put(a, whoosh(.9), .42); put(a + .05, flutter(.8), .16)
    for i, (l, h) in enumerate(zip(LAND, HIT)): v = 1 if i < 3 else .8; put(A + l - .4, flutter(.4), .13); put(A + l, whoosh(.10, 5), .5); put(A + l, thud(), .22); f = 1.06 ** [0, 2, 4, 5, 7, 9, 12][i]; put(A + h, ring([523 * f, 1187 * f, 1771 * f, 2690 * f, 3980 * f], 6.5, 1.3), .24 * v); put(A + h, thud(), .75 * v); put(A + h, tick(3400, 60), .4); put(A + h + .03, flutter(.7), .22)
    put(A + B - .50, whoosh(.85, 22), 1.0); film = Film.__new__(Film); film.d = {'far': {'index': np.load(sys.argv[3] + '/far.npz')['index'].astype(int)}}; notes = [196, 220, 246.9, 293.7, 329.6, 392, 440, 493.9, 587.3, 659.3, 784, 880, 987.8]; last = -1
    for l in sorted(film.plan(), key=lambda l: l['t']):
        if l['t'] > 0 and l['t'] - last > .035: last = l['t']; k = min(12, max(0, int((205 - l['y']) / 13) + 1)); put(A + B + l['t'], ring([notes[k], notes[k] * 2.001, notes[k] * 3.01], 6, .8), .12 + (.06 if l['q'] == 'O' else 0))
    put(A + B + .1, flutter(3.0), .10); x = ax(2.6); q = A + B + 3.95
    for i in range(3): put(q + [0, .08, .16][i], tick(900, 30), .3)
    buzz = np.sign(np.sin(2 * np.pi * 100 * x)) * .5 + np.sin(2 * np.pi * 200 * x); put(q, soft(buzz, 14) * np.minimum(1, x / .3) * np.exp(-x * .9), .022); put(q + .3, ring([196, 293.7, 392, 493.9, 587.3], 1.4, 2.4), .15)
    for b in (4.55, 4.97): put(A + B + b, tick(700, 50), .22); put(A + B + b + .2, tick(1100, 60), .2)
    x = ax(2.0); purr = soft(noise(len(x)), 26) * (np.maximum(0, np.sin(2 * np.pi * 25 * x)) ** 2) * (.55 + .45 * np.sin(2 * np.pi * .9 * x - 1)); put(A + B + 4.4, purr * np.minimum(1, x / .3), 1.7)
    out *= np.clip((TOTAL - t) / .4, 0, 1); out = np.tanh(out * 1.2); out *= .89 / np.abs(out).max(); f = wave.open(path, 'wb'); f.setnchannels(1); f.setsampwidth(2); f.setframerate(R); f.writeframes((out * 32767).astype('<i2').tobytes()); f.close()
if __name__ == '__main__':
    a = sys.argv[1:]
    if a[0] == 'cues': cues(a[1])
    elif a[0] == 'sound': sound(a[1])
    else:
        film = Film(a[1], a[2]); os.makedirs(a[3], exist_ok=True); pick = [int(x) for x in a[4].split(',')] if len(a) == 5 else range(int(a[4]) if len(a) > 5 else 0, int(a[5]) if len(a) > 5 else round(TOTAL * FPS))
        for n in pick: film.frame(n).save(f'{a[3]}/{n:04d}.png', compress_level=1)
