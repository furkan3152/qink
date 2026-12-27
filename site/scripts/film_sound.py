"""The sound of the night shift film, made from nothing: a hum, the locks, the hammer, a stamp. film_sound.py <out.wav> <seconds of the hammer blows, with commas>"""
import sys, wave
import numpy as np
R, L = 48000, 23.25; n = int(R * L); t = np.arange(n) / R; rng = np.random.default_rng(3); out = np.zeros(n)
def put(at, s, v=1.):
    i = int(at * R); s = s[:n - i]; out[i:i + len(s)] += s * v
def soft(x, k): return np.convolve(x, np.ones(k) / k, 'same')
def ring(fs, d, cut): x = np.arange(int(R * cut)) / R; return sum(a * np.sin(2 * np.pi * f * x) * np.exp(-x * dd) for f, a, dd in [(f, 1 / (i + 1) ** .7, d * (1 + .35 * i)) for i, f in enumerate(fs)])
def tick(f=2600, d=90): x = np.arange(int(R * .08)) / R; return np.sin(2 * np.pi * f * x) * np.exp(-x * d) + .5 * rng.standard_normal(len(x)) * np.exp(-x * 400)
def thud(v=1.): x = np.arange(int(R * .4)) / R; return v * (np.sin(2 * np.pi * (95 * x - 60 * x * x)) * np.exp(-x * 13) + .5 * soft(rng.standard_normal(len(x)), 12) * np.exp(-x * 34))
def clank(v=1.): return v * (ring([523, 1187, 1771, 2690, 3980], 6.5, 1.3) * .33 + np.pad(tick(3400, 60) * .5, (0, int(R * 1.3) - int(R * .08))))
def between(a, b, f=.12): return np.clip((t - a) / f, 0, 1) * np.clip((b - t) / f, 0, 1)
def sparks(): x = np.arange(int(R * .7)) / R; w = rng.standard_normal(len(x)); return (w - soft(w, 6)) * np.exp(-x * 7) * (.35 + (np.repeat(rng.random(len(x) // 240 + 1), 240)[:len(x)] > .7))
def paper(): x = np.arange(int(R * .16)) / R; w = rng.standard_normal(len(x)); return (w - soft(w, 9)) * np.minimum(1, x / .05) * np.exp(-np.maximum(0, x - .05) * 45)
def snore(up=True):
    x = np.arange(int(R * .95)) / R; e = np.sin(np.pi * x / .95) ** 1.3; rasp = soft(rng.standard_normal(len(x)), 30) * (np.maximum(0, np.sin(2 * np.pi * 27 * x)) ** 2) * 2.4; blow = soft(rng.standard_normal(len(x)), 9) * .5 + .10 * np.sin(2 * np.pi * (760 * x - 170 * x * x))
    return e * (rasp if up else blow)
CUTS = [0, 2.917, 6., 9.208, 11.708, 14., 16.917]
# the machine hums, the pump beats twice a second; the building site is quiet and warm
machine = between(-1, 6.02) + between(11.68, 14.02) * 1.35; hum = sum(a * np.sin(2 * np.pi * f * t + p) for f, a, p in [(55, .5, 0), (110.4, .32, 1), (165.2, .16, 2), (220.7, .1, .5), (442, .03, 1)]); pump = .5 + .5 * np.maximum(0, np.sin(2 * np.pi * 1.9 * t)) ** 3
air = soft(rng.standard_normal(n), 60); out += machine * (hum * .20 * (.7 + .3 * pump) + air * .5 * pump); out += (between(5.95, 11.72) + between(13.98, 16.95)) * (soft(rng.standard_normal(n), 220) * .7 + .035 * np.sin(2 * np.pi * 73.4 * t))
for a, b, v in [(0, 6, 1), (11.7, 14, 1.8)]:
    x = a
    while x < b - .1: put(x, tick(1900 + 500 * rng.integers(0, 5), 120), .055 * v); x += rng.choice([.07, .11, .16, .22]) / (1 if v == 1 else 1.6)
for i in range(4): put(2.917 + 1.05 + .4 * i, tick(900 + 90 * i, 45), .55); put(2.917 + 1.10 + .4 * i, ring([392 * 1.122 ** i, 784 * 1.122 ** i], 9, .5), .16)
for h in [float(x) for x in (sys.argv[2].split(',') if len(sys.argv) > 2 and sys.argv[2] else [])]: put(h, clank(), .62); put(h, thud(.5), .6); put(h, sparks(), .16)
for a, w in [(CUTS[0], 1), (CUTS[1], 1), (CUTS[2], 1), (CUTS[4], 1), (CUTS[5], 1)]: put(a + .14, paper(), .5); put(a + .22, thud(.8), .5)
# asleep: in, out, and once more under the name
put(15., snore(), 1.2); put(15.95, snore(False), .5); put(20.9, snore(), 1.); put(21.9, snore(False), .42)
# the pass lands, the seal is pressed row by row, then the mark
put(16.917 + .1, thud(1.2), .9)
for i in range(32): put(16.917 + .5 + 1.3 * (np.arccos(1 - 2 * (i + .5) / 32) / np.pi), tick(1300 + 14 * i, 150), .17)
END = 19.667; put(.0, paper(), .8); put(END + .25, thud(1.3), 1.); put(END + .25, ring([146.8, 220, 293.7, 440, 587.3], 1.5, 2.6), .20)
for a in (.65, 1.05): put(END + a - .06, paper(), .5); put(END + a, thud(.8), .55)
out *= np.clip((L - t) / .5, 0, 1); out = np.tanh(out * 1.25); out *= .89 / np.abs(out).max(); w = wave.open(sys.argv[1], 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((out * 32767).astype('<i2').tobytes()); w.close()
