"""The film that goes down through the house in the old lift. One floor stays shut.
  down.py cues <ride.json> <eyes.json>      for `film.mjs ride` and `film.mjs play`
  down.py draw <bakes> <ride> <eyes> <out> [first last | n,n,n]
  down.py sound <out.wav>"""
import sys, os, json, math, wave
import numpy as np
from makers import ease, mix, hexc, FPS, W, H, sheet, rim, lin
TOTAL = 15.; ROOM, FLOOR = 300, 72; EYES = (6.7, 9.3); OPEN, SLAM = 6.95, 9.0
RIDES = [(1.70, 3.0), (4.95, 6.2), (9.62, 10.9)]; GATE = [(0, 1), (1.10, 1), (1.55, 0), (3.05, 0), (3.45, 1), (4.45, 1), (4.85, 0), (6.25, 0), (6.65, 1), (9.22, 1), (9.50, 0), (10.98, 0), (11.42, 1), (99, 1)]
STOP = (0, .84, 2, 3) # at the press it stops a little higher, so that her head is in the picture
def lift(t, stop=STOP):
    v = stop[0]
    for i, (a, b) in enumerate(RIDES):
        if t >= b: v = stop[i + 1]; u = t - b; v += .012 * math.exp(-u * 9) * math.sin(u * 38) if u < .6 else 0
        elif t > a: k = (t - a) / (b - a); v = mix(stop[i], stop[i + 1], (k * k * (3 - 2 * k)) * .7 + .3 * k)
    return v
def gate(t):
    for (a, x), (b, y) in zip(GATE, GATE[1:]):
        if a <= t < b: return mix(x, y, ease((t - a) / (b - a)))
def cues(p, q):
    out = []
    for i in range(round(TOTAL * FPS)):
        t = i / FPS; f = round(lift(t)); blink = any(b < t < b + .13 for b in (.55, 3.75, 12.9, 14.05)); door = ease((t - 11.35) / 1.7); h, g, l = [.05, .02, 0], [0, 0], [1, 1, .04, 0]
        if f == 0: k = ease((t - .95) / .3); h, g = [.05 + .10 * k, .02 + .10 * k, .10 * k], [0, -.15 * k]
        if f == 1: k = ease((t - 3.3) / .25); h, g = [.35 - .30 * k, .0, .05 * k], [.4 - .4 * k, .1 - .1 * k]
        if f == 3: k = ease((t - 11.3) / .35) - ease((t - 13.2) / .4); h, g, l = [.05 + .5 * k, .02 - .04 * k, 0], [.6 * k, .1 * k], [1.05 + .2 * k, 1.05 + .2 * k, .04, 0]
        if blink: l = [0, 0, .04, 0]
        out.append(dict(t=30 + t, lift=lift(t), door=door, head=h, gaze=g, lids=l, tail=.14 * math.sin(t * 2.4)))
    json.dump(out, open(p, 'w')); out = []
    for i in range(round((EYES[1] - EYES[0]) * FPS)): # behind the hatch: left, right, at you
        t = EYES[0] + i / FPS; at = lambda a, b, d=.10: ease((t - a) / d) - ease((t - b) / d); L, R = at(7.15, 7.6), at(7.6, 8.05); wide = ease((t - 8.42) / .06); shut = 8.25 < t < 8.36 or 7.02 < t < 7.10; k = 0. if shut else .80 + .28 * wide
        out.append(dict(t=20 + t, lift=.05, flash=0, hit=0, head=[-.10 * L + .10 * R, 0, .0], gaze=[-.55 * L + .55 * R, .02], lids=[k, k, .05, .05]))
    json.dump(out, open(q, 'w'))
class Down:
    def __init__(s, bakes, ride, eyes):
        import preview as v; from PIL import Image; s.v, s.I, s.ride, s.eyes = v, Image, ride, eyes; s.car = []; s.load = lambda n: np.asarray(Image.open(n).convert('RGB')) / 255
        def mixd(n, m):
            d = np.load(f'{bakes}/{n}.npz'); z = np.minimum(d['depth'], 1e4); o = v.outline(np.ones((*z.shape, 3)), z, d['normal'])[..., :1]; return {k: np.clip(d['L_' + k], 0, 40) * o for k in m}, d['depth'] > 1e4
        s.car = [mixd(f'car{i}', ('lamp', 'amb', 'room')) for i in range(9)]; s.shut = [mixd(f'shut{i}', ('lamp', 'amb', 'cold', 'red')) for i in (0, 1)]
    def frame(s, n):
        t = n / FPS; lf = lift(t); c = s.load(f'{s.ride}/{n:04d}.png').copy(); top = round((2 - lf) * (ROOM + FLOOR)) # where the shut floor is
        if -ROOM < top < ROOM:
            o = 1 if OPEN + .06 <= t < SLAM else 0; g, hole = s.shut[o]; red = .25 + .9 * max(0, math.sin(t * 5.2)) ** 2; k = s.v.quant(s.v.tone(g['lamp'] * .75 + g['amb'] * .9 + g['cold'] * .8 + g['red'] * red, 1.6)); a, b = max(0, top), min(ROOM, top + ROOM)
            if o:
                e = min(max(round((t - EYES[0]) * FPS), 0), round((EYES[1] - EYES[0]) * FPS) - 1); im = s.load(f'{s.eyes}/{e:04d}.png'); ys, xs = np.nonzero(hole & (np.abs(np.arange(ROOM) - 129) < 24)[:, None] & (np.abs(np.arange(640) - 320) < 70)[None]); cy, cx = (ys.min() + ys.max()) // 2, (xs.min() + xs.max()) // 2; rise = round(26 * (1 - ease((t - OPEN) / .16))); k[ys, xs] = im[np.clip(ys - cy + 107 - rise, 0, 299), np.clip(xs - cx + 146, 0, 639)]
            c[a:b] = k[a - top:b - top]
        jolt = sum(3.2 * math.exp(-(t - q) * 11) * math.sin((t - q) * 60) for q in [b for _, b in RIDES] + [SLAM] if q <= t < q + .5); hum = (n % 2) * .6 if any(a < t < b for a, b in RIDES) else 0
        ox, oy = 44, 22; pic = c[oy:oy + H, ox:ox + W]; g = gate(t); L, hole = s.car[round(g * 8)]; dy = round(jolt + hum); y = np.clip(np.arange(H) + dy, 0, H - 1)
        u_ = lift(t, (0, 1, 2, 3)); f = u_ % 1 if u_ < 2.99 else 0; passing = 1 - abs(2 * f - 1) if .02 < f < .98 else 0; near = min(3, max(0, round(lf))); col = np.array([[1., .75, .6], [1., .85, .6], [.75, .55, .9], [1.1, .85, .45]][near]); sw = (.28, .42, .22, .20 + 1.5 * ease((t - 11.5) / 1.4))[near] * (1 - .8 * passing); fl = 1 if not any(b <= t < b + .16 and n % 3 == 0 for _, b in RIDES) else .55
        w = s.v.tone(L['lamp'] * .62 * fl + L['amb'] * .7 + L['room'] * sw * col, 1.6)
        # the needle
        lf = lift(t, (0, 1, 2, 3))
        yy, xx = np.mgrid[0:H, 0:W]; a = math.radians([157, 116, 64, 23][int(min(lf, 3))] + ([157, 116, 64, 23][min(3, int(lf) + 1)] - [157, 116, 64, 23][int(min(lf, 3))]) * (max(0, lf) % 1) if lf < 3 else 23); px, py = xx - 240, yy - 46.; u = np.clip((px * math.cos(a) - py * math.sin(a)), 0, 30); d = np.hypot(px - u * math.cos(a), py + u * math.sin(a)); m = d < np.where(u < 22, 1.1, 2.6 - (u - 22) * .28); w[m] = hexc('971b22') * (1.1 if fl == 1 else .8)
        w = s.v.quant(np.clip(w, 0, 1)); w, hole = w[y], hole[y]; out = np.where(hole[..., None], pic, w); sh = hole & ~np.roll(hole, 2, 0); out[sh] *= .45
        if SLAM + .02 < t < 11: # a feather, left in the air
            q = t - SLAM - .02; b = np.zeros((H, W, 4)); up = top; x, y_ = 226 + 16 * math.sin(q * 3.1) + 8 * q, 116 + 20 * q + 6 * abs(math.sin(q * 3.1)) + up
            if y_ < H + 20: sheet(b, s.feather(), x, y_, 24, .5 * math.sin(q * 4), .5 * math.cos(q * 3.1), .5 + .7 * math.sin(q * 3.1), .14, 1.1, .4, .2); rim(b, .6); k = b[..., 3] > 0; out[k] = s.v.quant(np.clip(b[..., :3], 0, 1))[k]
        end = TOTAL * FPS - 1 - n; out = out if end > 6 else s.v.quant(np.clip(out * end / 7, 0, 1)); return s.I.fromarray((out * 255 + .5).astype(np.uint8)).resize((W * 4, H * 4), s.I.NEAREST)
    def feather(s):
        h, w = 14, 36; y, x = np.mgrid[0:h, 0:w]; v = np.abs(y - 6.5 - 1.5 * np.sin(x / 11)); r = 5.6 * np.sin(np.clip((x - 5) / 31, 0, 1) * math.pi) ** .6; a = (v < r) | ((v < .8) & (x < 34)); c = np.tile(hexc('ffd21f'), (h, w, 1)); c[(x + (v * 1.6).astype(int)) % 5 == 0] *= .72; c[v < .8] = hexc('fff6c2'); a &= ~((x == 20) & (v > 2)); return np.dstack([c, a.astype(float)])
def sound(path):
    R = 48000; n = int(R * TOTAL); t = np.arange(n) / R; g = np.random.default_rng(6); out = np.zeros(n); noise = lambda m: g.standard_normal(m); soft = lambda x, k: np.convolve(x, np.ones(k) / k, 'same'); ax = lambda d: np.arange(int(R * d)) / R
    def put(at, x, v=1.):
        i = int(at * R); x = x[:max(0, n - i)]; out[i:i + len(x)] += x * v
    def ring(fs, d, cut): x = ax(cut); return sum(np.sin(2 * np.pi * f * x) / (i + 1) ** .7 * np.exp(-x * d * (1 + .35 * i)) for i, f in enumerate(fs))
    def tick(f, d): x = ax(.08); return np.sin(2 * np.pi * f * x) * np.exp(-x * d) + .5 * noise(len(x)) * np.exp(-x * 400)
    def thud(): x = ax(.5); return np.sin(2 * np.pi * (80 * x - 45 * x * x)) * np.exp(-x * 10) + .5 * soft(noise(len(x)), 14) * np.exp(-x * 30)
    clank = lambda: ring([410, 947, 1510, 2333, 3620], 9, .8); ding = lambda: ring([1318.5, 2637, 3951], 2.6, 1.8)
    out += soft(noise(n), 260) * .8
    for a, b in RIDES: # motor, rope and the joints of the rail
        x = ax(b - a + .3); d = b - a; e = np.minimum(1, x / .25) * np.clip((d + .15 - x) / .3, 0, 1); f = 62 + 34 * np.sin(np.pi * np.clip(x / d, 0, 1)); ph = 2 * np.pi * np.cumsum(f) / R; put(a, e * (np.sin(ph) * .5 + .35 * np.sin(2 * ph + 1) + .18 * np.sin(5 * ph) + soft(noise(len(x)), 24) * .9), .34); put(a - .02, clank(), .22); [put(a + d * k / 7, tick(520, 60), .22) for k in range(1, 7)]; put(b, thud(), .8); put(b, clank(), .16); put(b + .10, ding(), .17)
    for (a, x0), (b, x1) in zip(GATE, GATE[1:]): # the gate rattles and hits its end
        if x0 != x1: m = 13; [put(a + (b - a) * k / m, tick(1500 + 260 * (k % 4), 70), .20) for k in range(m)]; put(b - .03, clank(), .25); put(b - .03, thud(), .28)
    x = ax(.18); scrape = (noise(len(x)) - soft(noise(len(x)), 7)) * np.sin(np.pi * x / .18) * (1 + np.sin(2 * np.pi * 60 * x)); put(OPEN - .05, scrape, .22); put(OPEN + .1, clank(), .12)
    for a in (7.15, 7.6, 8.05): put(a, tick(700, 40), .22); put(a + .05, tick(900, 50), .16)
    for a in (7.02, 8.25): put(a, tick(1900, 80), .2)
    x = ax(.35); [put(a, np.sin(2 * np.pi * (f * x + 900 * x * x + 14 * np.sin(2 * np.pi * 26 * x) / 6)) * np.sin(np.pi * x / .35) ** 2, .05) for a, f in ((7.3, 2900), (7.5, 3300), (8.5, 3500))]
    put(SLAM - .02, scrape, .4); put(SLAM, clank(), .55); put(SLAM, thud(), 1.1)
    x = ax(2.4); groan = np.sin(2 * np.pi * (58 * x + 6 * np.sin(2 * np.pi * .7 * x))) * .6 + soft(noise(len(x)), 40) * 1.1; put(11.35, groan * np.sin(np.pi * np.clip(x / 2.2, 0, 1)), .55); put(12.0, ring([196, 293.7, 392, 587.3, 784, 1174.7], .9, 3), .20); put(12.3, ring([1568, 2349, 3136], 1.4, 2), .04)
    x = ax(1.7); put(13.2, soft(noise(len(x)), 26) * np.maximum(0, np.sin(2 * np.pi * 25 * x)) ** 2 * np.sin(np.pi * x / 1.7), 1.6)
    out *= np.clip((TOTAL - t) / .35, 0, 1); out = np.tanh(out * 1.15); out *= .89 / np.abs(out).max(); f = wave.open(path, 'wb'); f.setnchannels(1); f.setsampwidth(2); f.setframerate(R); f.writeframes((out * 32767).astype('<i2').tobytes()); f.close()
if __name__ == '__main__':
    a = sys.argv[1:]
    if a[0] == 'cues': cues(a[1], a[2])
    elif a[0] == 'sound': sound(a[1])
    else:
        d = Down(a[1], a[2], a[3]); os.makedirs(a[4], exist_ok=True); pick = [int(x) for x in a[5].split(',')] if len(a) == 6 else range(int(a[5]) if len(a) > 6 else 0, int(a[6]) if len(a) > 6 else round(TOTAL * FPS))
        for n in pick: d.frame(n).save(f'{a[4]}/{n:04d}.png', compress_level=1)
